import { useEffect, useState, useCallback, useRef } from "react";
import { getStateEquipment } from "../services/stateEquimentService";
import { getAllTypeEquipment } from "../services/typeEquipmentService";
import { getAllEquipments } from "../services/equipmentService";
import {
    CheckCircleIcon,
    UserIcon,
    WrenchScrewdriverIcon,
    ExclamationTriangleIcon,
    XCircleIcon,
    ShieldCheckIcon,
    CubeIcon,
    ArchiveBoxIcon,
    ClockIcon,
} from "@heroicons/react/24/outline";

interface UseEquipmentOptions {
    includeAllEquipments?: boolean;
}

export function useEquipment(options: UseEquipmentOptions = {}) {
    const { includeAllEquipments = true } = options;

    const [estateEquipment, setEstateEquipment] = useState<any[]>([]);
    const [typeEquipment, setTypeEquipment] = useState<any[]>([]);
    const [equipments, setEquipments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    const fetchEquipmentData = useCallback(async () => {
        if (!mountedRef.current) return;
        setLoading(true);

        try {
            const [estados, tipos, equiposData] = await Promise.all([
                getStateEquipment(),
                getAllTypeEquipment(),
                includeAllEquipments ? getAllEquipments() : Promise.resolve([]),
            ]);

            if (!mountedRef.current) return;

            setEstateEquipment(estados || []);
            setTypeEquipment(tipos || []);
            setEquipments(includeAllEquipments ? equiposData || [] : []);
        } catch (err) {
            console.error("Error cargando datos de equipos:", err);
        } finally {
            if (mountedRef.current) {
                setLoading(false);
            }
        }
    }, [includeAllEquipments]);

    useEffect(() => {
        fetchEquipmentData();
    }, [fetchEquipmentData]);

    return {
        estateEquipment,
        loading,
        typeEquipment,
        equipments,
        refetchEquipment: fetchEquipmentData,
    };
}

export function getEstadoConfig(idEstado: number) {
    switch (idEstado) {
        case 1: // Activo
            return {
                texto: "Activo",
                color: "text-green-600 bg-green-50 border-green-200",
                icon: <CheckCircleIcon className="w-3.5 h-3.5 text-green-500 shrink-0" />,
            };
        case 2: // En reparación
            return {
                texto: "En reparación",
                color: "text-amber-600 bg-amber-50 border-amber-200",
                icon: <WrenchScrewdriverIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />,
            };
        case 3: // Fuera de servicio
            return {
                texto: "Fuera de servicio",
                color: "text-red-600 bg-red-50 border-red-200",
                icon: <ExclamationTriangleIcon className="w-3.5 h-3.5 text-red-500 shrink-0" />,
            };
        case 4: // Baja definitiva
            return {
                texto: "Baja definitiva",
                color: "text-gray-500 bg-gray-100 border-gray-300",
                icon: <XCircleIcon className="w-3.5 h-3.5 text-gray-400 shrink-0" />,
            };
        case 5: // En garantía
            return {
                texto: "En garantía",
                color: "text-blue-600 bg-blue-50 border-blue-200",
                icon: <ShieldCheckIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />,
            };
        case 7: // Asignado a usuario
            return {
                texto: "Asignado a usuario",
                color: "text-indigo-600 bg-indigo-50 border-indigo-200",
                icon: <UserIcon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />,
            };
        case 8: // En stock
            return {
                texto: "En stock",
                color: "text-teal-600 bg-teal-50 border-teal-200",
                icon: <CubeIcon className="w-3.5 h-3.5 text-teal-500 shrink-0" />,
            };
        case 9: // Obsoleto
            return {
                texto: "Obsoleto",
                color: "text-purple-600 bg-purple-50 border-purple-200",
                icon: <ArchiveBoxIcon className="w-3.5 h-3.5 text-purple-500 shrink-0" />,
            };
        case 10: // Pendiente de revisión
            return {
                texto: "Pendiente de revisión",
                color: "text-orange-600 bg-orange-50 border-orange-200",
                icon: <ClockIcon className="w-3.5 h-3.5 text-orange-500 shrink-0" />,
            };
        default:
            return {
                texto: "Desconocido",
                color: "text-gray-500 bg-gray-50 border-gray-200",
                icon: <ClockIcon className="w-3.5 h-3.5 text-gray-400 shrink-0" />,
            };
    }
}