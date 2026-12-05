import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Incidente } from "../types/Incidente";

interface ReportSummary {
  periodoLabel: string;
  totalTickets: number;
  ticketsCumplen: number;
  ticketsVencidos: number;
  porcentajeSLA: string;
  mttrCalculado: string;
  resueltos: number;
  cerrados: number;
  cancelados: number;
  porcentajeResueltos: number;
  porcentajeCerrados: number;
  porcentajeCancelados: number;
}

type CellValue = string | number;
type RowRecord = Record<string, CellValue>;

const formatBooleanSla = (sla?: boolean): string => {
  if (sla === true) return "Sí";
  if (sla === false) return "No";
  return "Sin dato";
};

const formatDate = (dateStr?: string): string => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return Number.isNaN(date.getTime()) ? dateStr : date.toLocaleString("es-AR");
};

const getSectorSummary = (incidents: Incidente[]) => {
  const map = new Map<
    string,
    {
      Sector: string;
      Establecimiento: string;
      Cantidad: number;
      CumplenSLA: number;
    }
  >();

  for (const inc of incidents) {
    const sectorName = inc.sectores?.nombre || "Sin sector";
    const establecimientoName = inc.establecimientos?.nombre || "—";
    const key = `${establecimientoName}__${sectorName}`;

    const current = map.get(key) || {
      Sector: sectorName,
      Establecimiento: establecimientoName,
      Cantidad: 0,
      CumplenSLA: 0,
    };

    current.Cantidad += 1;
    if (inc.sla_cumple === true) {
      current.CumplenSLA += 1;
    }

    map.set(key, current);
  }

  const total = incidents.length;

  return Array.from(map.values())
    .sort((a, b) => b.Cantidad - a.Cantidad)
    .map((item) => ({
      Sector: item.Sector,
      Establecimiento: item.Establecimiento,
      Incidentes: item.Cantidad,
      "Porcentaje (%)": total > 0 ? Number(((item.Cantidad / total) * 100).toFixed(1)) : 0,
      "Cumplimiento SLA (%)":
        item.Cantidad > 0 ? Number(((item.CumplenSLA / item.Cantidad) * 100).toFixed(1)) : 0,
    }));
};

const populateWorksheet = (sheet: ExcelJS.Worksheet, rows: RowRecord[]) => {
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const headerRow = sheet.addRow(headers);
  headerRow.font = { bold: true };

  for (const row of rows) {
    sheet.addRow(headers.map((header) => row[header] ?? ""));
  }

  sheet.columns.forEach((column, index) => {
    const headerLength = headers[index]?.length ?? 10;
    let maxLength = headerLength;

    column.eachCell?.({ includeEmpty: false }, (cell) => {
      const textLength = String(cell.value ?? "").length;
      if (textLength > maxLength) {
        maxLength = textLength;
      }
    });

    column.width = Math.min(Math.max(maxLength + 4, 12), 45);
  });
};

export const exportReportToExcel = async (
  incidents: Incidente[],
  summary: ReportSummary
) => {
  const wb = new ExcelJS.Workbook();
  const fechaExportacion = new Date().toLocaleString("es-AR");

  // 1. Hoja Resumen
  const resumenRows: RowRecord[] = [
    { Métrica: "Período", Valor: summary.periodoLabel },
    { Métrica: "Fecha de exportación", Valor: fechaExportacion },
    { Métrica: "Total Tickets Periodo", Valor: summary.totalTickets },
    { Métrica: "Cumplimiento SLA (%)", Valor: `${summary.porcentajeSLA}%` },
    { Métrica: "Tickets que cumplen SLA", Valor: summary.ticketsCumplen },
    { Métrica: "Tickets vencidos (Fuera SLA)", Valor: summary.ticketsVencidos },
    { Métrica: "Tiempo Prom. Cierre (MTTR)", Valor: summary.mttrCalculado },
    { Métrica: "Resueltos", Valor: `${summary.resueltos} (${summary.porcentajeResueltos}%)` },
    { Métrica: "Cerrados", Valor: `${summary.cerrados} (${summary.porcentajeCerrados}%)` },
    { Métrica: "Cancelados", Valor: `${summary.cancelados} (${summary.porcentajeCancelados}%)` },
  ];
  populateWorksheet(wb.addWorksheet("Resumen"), resumenRows);

  // 2. Hoja Por Sector
  const sectorRows: RowRecord[] = getSectorSummary(incidents);
  populateWorksheet(
    wb.addWorksheet("Por_Sector"),
    sectorRows.length > 0
      ? sectorRows
      : [
          {
            Sector: "Sin datos",
            Establecimiento: "—",
            Incidentes: 0,
            "Porcentaje (%)": 0,
            "Cumplimiento SLA (%)": 0,
          },
        ]
  );

  // 3. Hoja Detalle de Incidentes
  const detalleRows: RowRecord[] = incidents.map((inc) => ({
    ID: inc.id_incidente ?? "—",
    Título: inc.titulo || "—",
    Estado: inc.estado_incidentes?.descripcion || inc.id_estado_incidente || "—",
    "Tipo Ticket": inc.tipo_tickets?.nombre || "—",
    Categoría: inc.categoria_incidentes?.descripcion || "—",
    Prioridad: inc.prioridad_incidentes?.descripcion || "—",
    "Cumple SLA": formatBooleanSla(inc.sla_cumple),
    "Tiempo Resolución": inc.tiempo_resolucion ?? "—",
    Establecimiento: inc.establecimientos?.nombre || "—",
    Sector: inc.sectores?.nombre || "—",
    "Ubicación Sector": inc.sectores?.ubicacion || "—",
    "Puesto / Red": inc.puestos?.puesto_red || "—",
    Equipo: inc.equipos?.nombre || "—",
    "N° Serie Equipo": inc.equipos?.numero_serie || "—",
    "Reportado Por": inc.usuario_reporta?.nombre || "—",
    "Asignado A": inc.usuario_asignado?.nombre || "—",
    "Fecha Creación": formatDate(inc.created_at),
    "Fecha Cierre": formatDate(inc.fecha_cierre),
    Resolución: inc.resolucion || "—",
  }));
  populateWorksheet(
    wb.addWorksheet("Detalle_Incidentes"),
    detalleRows.length > 0
      ? detalleRows
      : [{ Mensaje: "No hay incidentes en el período seleccionado" }]
  );

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slugPeriodo = summary.periodoLabel.toLowerCase().replace(/\s+/g, "_");
  link.href = url;
  link.download = `reporte_operaciones_${slugPeriodo}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const exportReportToPDF = (incidents: Incidente[], summary: ReportSummary) => {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const fechaExportacion = new Date().toLocaleString("es-AR");

  doc.setFontSize(15);
  doc.text("Reporte Ejecutivo de Operaciones", 14, 16);

  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(`Período: ${summary.periodoLabel}  |  Generado: ${fechaExportacion}`, 14, 22);
  doc.setTextColor(0);

  // Tabla 1: KPIs y Estados
  autoTable(doc, {
    startY: 28,
    head: [["Indicador / Estado", "Valor"]],
    body: [
      ["Cumplimiento SLA", `${summary.porcentajeSLA}%`],
      ["Tiempo Prom. Cierre (MTTR)", summary.mttrCalculado],
      ["Total Tickets Periodo", String(summary.totalTickets)],
      ["Tickets Vencidos (Fuera SLA)", String(summary.ticketsVencidos)],
      ["Resueltos", `${summary.resueltos} (${summary.porcentajeResueltos}%)`],
      ["Cerrados", `${summary.cerrados} (${summary.porcentajeCerrados}%)`],
      ["Cancelados", `${summary.cancelados} (${summary.porcentajeCancelados}%)`],
    ],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [30, 41, 59] },
  });

  // Tabla 2: Incidentes por Sector
  const sectorData = getSectorSummary(incidents);
  const afterFirstTable =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 85;

  doc.setFontSize(11);
  doc.text("Distribución por Sector", 14, afterFirstTable + 9);

  autoTable(doc, {
    startY: afterFirstTable + 12,
    head: [["Sector", "Establecimiento", "Incidentes", "% Total", "SLA %"]],
    body:
      sectorData.length > 0
        ? sectorData.map((row) => [
            row.Sector,
            row.Establecimiento,
            String(row.Incidentes),
            `${row["Porcentaje (%)"]}%`,
            `${row["Cumplimiento SLA (%)"]}%`,
          ])
        : [["Sin datos en el período", "—", "0", "0%", "0%"]],
    styles: { fontSize: 8.5 },
    headStyles: { fillColor: [51, 65, 85] },
  });

  doc.save(`reporte_operaciones_${summary.periodoLabel.toLowerCase().replace(/\s+/g, "_")}.pdf`);
};