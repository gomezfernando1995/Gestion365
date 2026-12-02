import { motion, AnimatePresence } from "framer-motion";
import type { Station } from "../services/stationsService";
import type { Equipment } from "../services/equipmentService";
import type { Sector } from "../services/sectorsServices";
import type { Incidente } from "../types/Incidente";
import { useEquipment } from "../hooks/useEquipment";
import { getCurrentUserLocalStorage } from "../utils/auth";
import { useEstablishment } from "../hooks/useEstablishment";
import { useMemo, useState } from "react";

interface PanelEstablishmentProps {
    incidentsByEstablishment?: Incidente[];
    sectores?: Sector[];
    puestos?: Station[];
    equipos?: Equipment[];
    usersByEstablishment?: any[];
    navigate: (path: string) => void;
    formatFechaCustom: (fecha: string) => string;
    onSelectSector?: (sector: Sector) => void;
    activeTab?: string;
    onTabChange?: (tab: string) => void;
}

export default function PanelEstablishment({
    incidentsByEstablishment = [],
    sectores = [],
    puestos = [],
    navigate,
    formatFechaCustom,
    activeTab = "Historial Incidentes",
    onSelectSector = () => { },
    onTabChange = () => { },
}: PanelEstablishmentProps) {
    const { equipments } = useEquipment();
    const [openSector, setOpenSector] = useState<number | null>(null);
    const [openPuesto, setOpenPuesto] = useState<number | null>(null);
    const [busquedaIncidente, setBusquedaIncidente] = useState("");

    const safeIncidents = incidentsByEstablishment ?? [];
    const safeSectores = sectores ?? [];
    const safePuestos = puestos ?? [];
    const safeEquipos = equipments ?? [];
    const { usersByEstablishment } = useEstablishment();
    const safeUsers = usersByEstablishment ?? [];

    const userLocalStorage = getCurrentUserLocalStorage();
    const idRol = userLocalStorage?.idrol;
    const isAdmin = idRol === 6 || idRol === 13 || idRol === 2;

    const filteredIncidents = useMemo(() => {
        const query = busquedaIncidente.trim().toLowerCase().replace(/^#/, "");
        if (!query) return safeIncidents;

        return safeIncidents.filter((inc) => {
            const idStr = String(inc.id_incidente ?? "").toLowerCase();
            const tituloStr = String(inc.titulo ?? "").toLowerCase();
            return idStr.includes(query) || tituloStr.includes(query);
        });
    }, [safeIncidents, busquedaIncidente]);

    const hayFiltroActivo = busquedaIncidente.trim() !== "";

    return (
        <div className="bg-white shadow rounded-xl p-3 sm:p-4 flex flex-col">
            {/* Tabs */}
            <div className="bg-gray-200 p-1 grid text-xs sm:text-sm grid-cols-3 border-b rounded-xl border-gray-200 gap-1">
                {["Historial Incidentes", "Sectores", "Usuarios"].map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => onTabChange(tab)}
                        className={`py-2 px-2 text-center font-semibold flex items-center justify-center gap-1.5 rounded-lg transition-all duration-300 cursor-pointer ${activeTab === tab
                                ? "bg-blue-500 text-white shadow-md"
                                : "bg-white text-gray-700 hover:bg-gray-100"
                            }`}
                    >
                        <span className="truncate">
                            {tab === "Historial Incidentes"
                                ? `${tab} (${filteredIncidents.length})`
                                : tab === "Usuarios"
                                    ? `${tab} (${safeUsers.length})`
                                    : tab}
                        </span>
                    </button>
                ))}
            </div>

            {/* Contenido dinámico */}
            <div className="mt-3 overflow-y-auto flex flex-col mb-2 max-h-150 pr-0.5">
                <AnimatePresence mode="wait">
                    {activeTab === "Historial Incidentes" && (
                        <motion.div
                            key="incidentes"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-2.5"
                        >
                            {/* Barra de búsqueda */}
                            <header className="bg-gray-100 border border-gray-200 p-2.5 sm:px-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sticky top-0 w-full z-10 rounded-lg backdrop-blur-xs">
                                <div className="relative flex items-center flex-1 max-w-md">
                                    <svg
                                        className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        viewBox="0 0 24 24"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
                                        />
                                    </svg>
                                    <input
                                        type="text"
                                        value={busquedaIncidente}
                                        onChange={(e) => setBusquedaIncidente(e.target.value)}
                                        placeholder="Buscar incidente por ID o título..."
                                        className="bg-white text-gray-800 text-sm border border-gray-300 rounded-lg pl-9 pr-8 py-1.5 w-full focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                                    />
                                    {hayFiltroActivo && (
                                        <button
                                            type="button"
                                            onClick={() => setBusquedaIncidente("")}
                                            className="text-xs font-semibold text-gray-500 hover:text-red-600 px-2 py-1 transition cursor-pointer"
                                            title="Limpiar búsqueda"
                                        >
                                            Limpiar
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-gray-500">
                                    <span>
                                        Mostrando{" "}
                                        <strong className="text-gray-800">
                                            {filteredIncidents.length}
                                        </strong>{" "}
                                        de{" "}
                                        <strong className="text-gray-800">
                                            {safeIncidents.length}
                                        </strong>
                                    </span>
                                </div>
                            </header>

                            {/* Listado de incidentes */}
                            {filteredIncidents.length === 0 ? (
                                <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 text-center space-y-2">
                                    <p className="text-gray-600 text-sm font-medium">
                                        {hayFiltroActivo
                                            ? `No se encontraron incidentes para "${busquedaIncidente.trim()}".`
                                            : "No hay incidentes registrados para este establecimiento."}
                                    </p>
                                    {hayFiltroActivo && (
                                        <button
                                            type="button"
                                            onClick={() => setBusquedaIncidente("")}
                                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline cursor-pointer"
                                        >
                                            Mostrar todos los incidentes
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {filteredIncidents.map((inc: any) => {
                                        const creador = inc.usuario_reporta?.nombre || "—";
                                        const asignado = inc.usuario_asignado?.nombre || "Sin asignar";
                                        const estadoDesc = inc.estado_incidentes?.descripcion || "Sin estado";

                                        return (
                                            <motion.div
                                                key={inc.id_incidente}
                                                onClick={() => navigate(`/incidents/${inc.id_incidente}`)}
                                                whileHover={{ y: -1 }}
                                                className="group bg-white hover:bg-blue-50/40 border border-gray-200 hover:border-blue-300 rounded-xl p-3 shadow-2xs hover:shadow-sm transition-all cursor-pointer"
                                            >
                                                <div className="grid grid-cols-1 sm:grid-cols-[118px_72px_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_24px] gap-2 sm:gap-3 items-center text-sm">
                                                    {/* Fecha */}
                                                    <div className="flex sm:flex-col items-center sm:items-start justify-between border-b sm:border-b-0 pb-1.5 sm:pb-0 ">
                                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold sm:hidden">
                                                            Fecha
                                                        </span>
                                                        <span className="text-xs font-medium text-gray-700  group-hover:bg-blue-100/70 group-hover:text-blue-800 px-2.5 py-1 rounded-md transition whitespace-nowrap">
                                                            {formatFechaCustom(inc.created_at ?? "")}
                                                        </span>
                                                    </div>

                                                    {/* ID */}
                                                    <div className="flex sm:flex-col items-center justify-between sm:justify-center">
                                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                                                            ID
                                                        </span>
                                                        <span className="font-mono font-bold text-xs sm:text-sm text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                                                            #{inc.id_incidente}
                                                        </span>
                                                    </div>

                                                    {/* Título */}
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold block">
                                                            Título
                                                        </span>
                                                        <p
                                                            className="font-semibold text-gray-900 group-hover:text-blue-700 truncate transition"
                                                            title={inc.titulo}
                                                        >
                                                            {inc.titulo || "Sin título"}
                                                        </p>
                                                    </div>

                                                    {/* Creado por */}
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold block">
                                                            Creado por
                                                        </span>
                                                        <p
                                                            className="text-xs sm:text-sm font-medium text-gray-700 truncate"
                                                            title={creador}
                                                        >
                                                            {creador}
                                                        </p>
                                                    </div>

                                                    {/* Asignado a */}
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold block">
                                                            Asignado a
                                                        </span>
                                                        <p
                                                            className="text-xs sm:text-sm font-medium text-gray-700 truncate"
                                                            title={asignado}
                                                        >
                                                            {asignado}
                                                        </p>
                                                    </div>

                                                    {/* Estado */}
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold block">
                                                            Estado
                                                        </span>
                                                        <span
                                                            className="inline-block text-xs font-semibold text-gray-700  py-0.5 rounded-md truncate max-w-full"
                                                            title={estadoDesc}
                                                        >
                                                            {estadoDesc}
                                                        </span>
                                                    </div>

                                                    {/* Acción */}
                                                    <div className="hidden sm:flex items-center justify-end text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition">
                                                        <svg
                                                            className="w-4 h-4"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth={2}
                                                            viewBox="0 0 24 24"
                                                            aria-hidden="true"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M9 5l7 7-7 7"
                                                            />
                                                        </svg>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {activeTab === "Sectores" && (
                        <motion.div
                            key="sectores"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className="p-1"
                        >
                            {safeSectores.length === 0 ? (
                                <p className="p-4 text-center text-gray-500 text-sm">
                                    No hay sectores configurados para este establecimiento.
                                </p>
                            ) : (
                                safeSectores.map((sector: any) => {
                                    const currentSectorId = sector.id_sector ?? sector.idSector;
                                    const puestosDelSector = safePuestos.filter((p: any) => {
                                        const pSectorId = p.id_sector ?? p.idSector ?? p.id_sectores;
                                        if (pSectorId === undefined || pSectorId === null) return false;
                                        return String(pSectorId) === String(currentSectorId);
                                    });

                                    return (
                                        <div key={currentSectorId} className="mb-3">
                                            <div className="w-full text-left font-bold text-md bg-gray-50 p-3 rounded-lg shadow-sm hover:bg-blue-50 transition flex justify-between items-center border border-gray-200">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpenSector(openSector === currentSectorId ? null : currentSectorId);

                                                        if (onSelectSector) {
                                                            onSelectSector({
                                                                ...sector,
                                                                puestos: puestosDelSector.map((puesto: any) => ({
                                                                    ...puesto,
                                                                    equipos: safeEquipos.filter(
                                                                        (e: any) =>
                                                                            Number(e.id_puesto ?? e.idPuesto) ===
                                                                            Number(puesto.id_puesto ?? puesto.idPuesto)
                                                                    ),
                                                                })),
                                                            });
                                                        }
                                                    }}
                                                    className="flex-1 text-left cursor-pointer"
                                                >
                                                    <span className="text-gray-800">{sector.nombre}</span>
                                                </button>

                                                <span className="text-xs bg-blue-100 text-blue-700 py-1 px-2.5 rounded-full font-semibold mr-2">
                                                    {puestosDelSector.length} Puestos
                                                </span>
                                            </div>

                                            <AnimatePresence>
                                                {openSector === currentSectorId && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: "auto" }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        transition={{ duration: 0.3 }}
                                                        className="ml-4 mt-2 border-l-2 border-blue-200 pl-3 space-y-2"
                                                    >
                                                        {puestosDelSector.length === 0 ? (
                                                            <p className="text-xs text-gray-400 italic py-1">
                                                                Sin puestos asignados a este sector.
                                                            </p>
                                                        ) : (
                                                            puestosDelSector.map((puesto: any) => {
                                                                const currentPuestoId = puesto.id_puesto ?? puesto.idPuesto;
                                                                const equiposDelPuesto = safeEquipos.filter((e: any) => {
                                                                    const ePuestoId = e.id_puesto ?? e.idPuesto;
                                                                    return Number(ePuestoId) === Number(currentPuestoId);
                                                                });

                                                                return (
                                                                    <div key={currentPuestoId} className="bg-white p-2 rounded border border-gray-100 shadow-xs">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setOpenPuesto(
                                                                                    openPuesto === currentPuestoId ? null : currentPuestoId
                                                                                )
                                                                            }
                                                                            className="w-full text-left font-semibold text-gray-700 flex justify-between items-center text-sm cursor-pointer"
                                                                        >
                                                                            <span>{puesto.descripcion || puesto.puestored || `Puesto #${currentPuestoId}`}</span>
                                                                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                                                                {equiposDelPuesto.length} Equipos
                                                                            </span>
                                                                        </button>

                                                                        <AnimatePresence>
                                                                            {openPuesto === currentPuestoId && (
                                                                                <motion.ul
                                                                                    initial={{ opacity: 0, y: -5 }}
                                                                                    animate={{ opacity: 1, y: 0 }}
                                                                                    exit={{ opacity: 0, y: -5 }}
                                                                                    transition={{ duration: 0.2 }}
                                                                                    className="mt-2 ml-2 space-y-1 border-t pt-2"
                                                                                >
                                                                                    {equiposDelPuesto.length === 0 ? (
                                                                                        <li className="text-xs text-gray-400 italic">
                                                                                            Sin equipos registrados
                                                                                        </li>
                                                                                    ) : (
                                                                                        equiposDelPuesto.map((equipo: any) => {
                                                                                            const eqId = equipo.id_equipo ?? equipo.idEquipo;
                                                                                            return (
                                                                                                <li key={eqId} className="text-xs text-gray-600 bg-gray-50 p-1.5 rounded">
                                                                                                    <span className="font-bold">#{eqId}</span> {equipo.nombre} {equipo.marca ? `| ${equipo.marca}` : ""}
                                                                                                </li>
                                                                                            );
                                                                                        })
                                                                                    )}
                                                                                </motion.ul>
                                                                            )}
                                                                        </AnimatePresence>
                                                                    </div>
                                                                );
                                                            })
                                                        )}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })
                            )}
                        </motion.div>
                    )}

                    {activeTab === "Usuarios" && (
                        <motion.div
                            key="usuarios"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className="p-1"
                        >
                            {safeUsers.length === 0 ? (
                                <p className="p-4 text-center text-gray-500 text-sm">
                                    No hay usuarios asignados a este establecimiento.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {safeUsers.map((usuario: any) => {
                                        const userId = usuario.id_usuario || usuario.idusuario || usuario.id;
                                        return (
                                            <div
                                                key={userId}
                                                onClick={() => {
                                                    if (isAdmin && userId) {
                                                        navigate(`/users/${userId}`);
                                                    }
                                                }}
                                                className={`flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-100 shadow-sm transition ${isAdmin ? "cursor-pointer hover:bg-gray-100" : "cursor-default"
                                                    }`}
                                            >
                                                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                                                    {usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : "U"}
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="font-semibold text-gray-800 text-sm truncate">
                                                        {usuario.nombre} {usuario.apellido}
                                                    </p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {usuario.email || usuario.correo}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}