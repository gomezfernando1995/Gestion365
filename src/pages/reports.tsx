import React, { useState, useMemo } from "react";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  TrendingUp,
} from "lucide-react";
import {
  calcularMTTR,
  useClosedIncidentsByMonth,
  useClosedIncidentsByQuarter,
  useClosedIncidentsByYear,
} from "../hooks/useReports";
import { exportReportToExcel, exportReportToPDF } from "../utils/exportReports";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const PERIODO_LABELS: Record<string, string> = {
  este_mes: "Este Mes",
  ultimo_q: "Último Trimestre",
  anio_actual: "Año 2026",
};

export const Reports: React.FC = () => {
  const [period, setPeriod] = useState<string>("este_mes");
  const [activeSeries, setActiveSeries] = useState<string | null>(null);

  // Parámetros de año y trimestre actual
  const anio = new Date().getFullYear();
  const trimestreActual = Math.floor(new Date().getMonth() / 3) + 1;
  const mesActual = new Date().getMonth(); // 0 al 11

  // Llamada a los 3 hooks personalizados
  const { incidentsByMonth, loading: loadingMonth, error: errorMonth } =
    useClosedIncidentsByMonth(mesActual, anio);
  const { incidentsByQuarter, loading: loadingQuarter, error: errorQuarter } =
    useClosedIncidentsByQuarter(trimestreActual, anio);
  const { incidentsByYear, loading: loadingYear, error: errorYear } =
    useClosedIncidentsByYear(anio);

  // Seleccionar los incidentes y estados de carga según el período elegido en el select
  const getActiveData = () => {
    switch (period) {
      case "este_mes":
        return {
          incidents: incidentsByMonth,
          loading: loadingMonth,
          error: errorMonth,
        };
      case "ultimo_q":
        return {
          incidents: incidentsByQuarter,
          loading: loadingQuarter,
          error: errorQuarter,
        };
      case "anio_actual":
        return {
          incidents: incidentsByYear,
          loading: loadingYear,
          error: errorYear,
        };
      default:
        return {
          incidents: incidentsByMonth,
          loading: loadingMonth,
          error: errorMonth,
        };
    }
  };
  const { incidents, loading, error } = getActiveData();

  const sectorChartData = useMemo(() => {
    const map = new Map<
      string,
      { sector: string; total: number; cumpleSla: number; fueraSla: number }
    >();

    for (const inc of incidents) {
      const sectorName = inc.sectores?.nombre || "Sin sector";
      const current = map.get(sectorName) || {
        sector: sectorName,
        total: 0,
        cumpleSla: 0,
        fueraSla: 0,
      };

      current.total += 1;
      if (inc.sla_cumple === true) {
        current.cumpleSla += 1;
      } else {
        current.fueraSla += 1;
      }

      map.set(sectorName, current);
    }

    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [incidents]);

  const getSeriesOpacity = (dataKey: string) => {
    if (!activeSeries) return 1;
    return activeSeries === dataKey ? 1 : 0.25;
  };

  const totalTickets = incidents.length;
  const ticketsCumplen = incidents.filter((inc) => inc.sla_cumple === true).length;
  const ticketsVencidos = incidents.filter((inc) => inc.sla_cumple === false).length;

  // Conteo según tus estados reales
  const resueltos = incidents.filter((inc) => inc.id_estado_incidente === 7).length;
  const cerrados = incidents.filter((inc) => inc.id_estado_incidente === 8).length;
  const cancelados = incidents.filter((inc) => inc.id_estado_incidente === 10).length;

  // Porcentajes calculados dinámicamente
  const porcentajeResueltos =
    totalTickets > 0 ? Math.round((resueltos / totalTickets) * 100) : 0;
  const porcentajeCerrados =
    totalTickets > 0 ? Math.round((cerrados / totalTickets) * 100) : 0;
  const porcentajeCancelados =
    totalTickets > 0 ? Math.round((cancelados / totalTickets) * 100) : 0;

  const mttrCalculado = calcularMTTR(incidents);

  const porcentajeSLA =
    totalTickets > 0
      ? ((ticketsCumplen / totalTickets) * 100).toFixed(1)
      : "0.0";

  const reportSummary = {
    periodoLabel: PERIODO_LABELS[period] ?? "Período",
    totalTickets,
    ticketsCumplen,
    ticketsVencidos,
    porcentajeSLA,
    mttrCalculado,
    resueltos,
    cerrados,
    cancelados,
    porcentajeResueltos,
    porcentajeCerrados,
    porcentajeCancelados,
  };

  const stats = [
    {
      title: "Cumplimiento SLA",
      value: `${porcentajeSLA}%`,
      change: "+2.4%",
      status: Number(porcentajeSLA) >= 90 ? "positive" : "negative",
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      title: "Tiempo Prom. Cierre (MTTR)",
      value: mttrCalculado,
      change: "-1.1 hr",
      status: "positive",
      icon: Clock,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Total Tickets Periodo",
      value: totalTickets.toString(),
      change: "Cerrados",
      status: "positive",
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      title: "Tickets Vencidos (Fuera SLA)",
      value: ticketsVencidos.toString(),
      change: `${ticketsVencidos} tickets`,
      status: ticketsVencidos === 0 ? "positive" : "negative",
      icon: AlertTriangle,
      color: "text-rose-600 bg-rose-50",
    },
  ];

  if (loading) {
    return <div className="p-6 text-center text-slate-500">Cargando reportes...</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-center text-rose-600">
        Error al cargar datos: {error}
      </div>
    );
  }

  return (
    <div className="overflow-y-auto p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 min-h-screen">
      {/* 1. Header y Filtros Globales */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-blue-900">
            Reporte Ejecutivo de Operaciones
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Métricas clave de rendimiento y nivel de servicio (SLA)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl text-xs font-medium text-slate-700 border border-slate-200">
            <Calendar className="w-4 h-4 text-slate-500 ml-1" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-transparent outline-none pr-2 cursor-pointer font-semibold text-slate-800"
            >
              <option value="este_mes">Este Mes</option>
              <option value="ultimo_q">Último Trimestre</option>
              <option value="anio_actual">Año 2026</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => exportReportToPDF(incidents, reportSummary)}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-red-600 text-white hover:bg-red-700 hover:text-white transition cursor-pointer"
          >
            Exportar PDF
          </button>
          <button
            type="button"
            onClick={() => exportReportToExcel(incidents, reportSummary)}
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-green-600 text-white hover:bg-green-700 transition cursor-pointer"
          >
            Exportar Excel
          </button>
        </div>
      </div>

      {/* 2. Tarjetas de KPIs (Stat Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {stat.title}
                </span>
                <div className={`p-2 rounded-xl ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-slate-900">
                  {stat.value}
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    stat.status === "positive"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Sección de Gráficos (Panel Táctico) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Distribución por Sector */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">
              Volumen de Incidentes por Sector
            </h3>
            <span className="text-xs font-medium text-slate-400">
              Total: {incidents.length} tickets en el periodo
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {sectorChartData.length > 0 ? (
              <BarChart
                style={{ width: "100%", height: "100%" }}
                responsive
                data={sectorChartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="sector" tick={{ fill: "#475569", fontSize: 12 }} />
                <YAxis width="auto" allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "6px", cursor: "pointer" }}
                  onMouseEnter={(entry) => {
                    if (entry?.dataKey) {
                      setActiveSeries(String(entry.dataKey));
                    }
                  }}
                  onMouseLeave={() => setActiveSeries(null)}
                  formatter={(value, entry) => {
                    const isDimmed =
                      activeSeries !== null && activeSeries !== String(entry.dataKey);
                    return (
                      <span
                        className={`transition-opacity font-medium ${
                          isDimmed ? "opacity-35 text-slate-400" : "opacity-100 text-slate-700"
                        }`}
                      >
                        {value}
                      </span>
                    );
                  }}
                />
                <Bar
                  dataKey="cumpleSla"
                  name="Cumple SLA"
                  fill="#10b981"
                  fillOpacity={getSeriesOpacity("cumpleSla")}
                  radius={[10, 10, 0, 0]}
                />
                <Bar
                  dataKey="fueraSla"
                  name="Fuera SLA"
                  fill="#3b82f6"
                  fillOpacity={getSeriesOpacity("fueraSla")}
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-400">
                  No hay datos de incidentes para mostrar en el periodo seleccionado.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Desglose de Motivos de Cierre */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">
              Resolución vs Cierre
            </h3>
            <span className="text-xs font-medium text-slate-400">
              Distribución %
            </span>
          </div>
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Resueltos - Total: {resueltos}</span>
                <span className="font-bold text-slate-900">
                  {porcentajeResueltos}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${porcentajeResueltos}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Cerrados - Total: {cerrados}</span>
                <span className="font-bold text-slate-900">
                  {porcentajeCerrados}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${porcentajeCerrados}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Cancelados - Total: {cancelados}</span>
                <span className="font-bold text-slate-900">
                  {porcentajeCancelados}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-rose-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${porcentajeCancelados}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};