import { useEffect, useState, type FormEvent } from "react";
import {
    getEstablishments,
    type assignEstablishment,
    updateEstablishment,
    type Establishment,
} from "../services/establishmentService";
import { getAllCompanies, type Companie } from "../services/companiesServices";
import Swal from "sweetalert2";

interface UserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave?: (data: any) => void;
}

const INITIAL_FORM: assignEstablishment = {
    id_establecimiento: undefined,
    id_empresa: undefined,
    updated_at: "",
};

export default function ModalAssignEstablishment({
    isOpen,
    onClose,
    onSave,
}: UserModalProps) {
    const [dataForm, setDataForm] = useState<assignEstablishment>(INITIAL_FORM);
    const [companies, setCompanies] = useState<Companie[]>([]);
    const [establishments, setEstablishments] = useState<Establishment[]>([]);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        let active = true;

        const loadOptions = async () => {
            setLoadingOptions(true);
            try {
                const [companiesData, establishmentsData] = await Promise.all([
                    getAllCompanies(),
                    getEstablishments(),
                ]);
                if (!active) return;
                setCompanies(companiesData || []);
                setEstablishments(establishmentsData || []);
            } catch (err) {
                console.error("Error cargando empresas o establecimientos:", err);
            } finally {
                if (active) setLoadingOptions(false);
            }
        };

        loadOptions();

        return () => {
            active = false;
        };
    }, [isOpen]);

    const handleClose = () => {
        setDataForm(INITIAL_FORM);
        onClose();
    };

    const updateEstablishmentF = async (e: FormEvent) => {
        e.preventDefault();

        if (!dataForm.id_establecimiento || !dataForm.id_empresa) {
            await Swal.fire({
                title: "Datos incompletos",
                text: "Debes seleccionar un establecimiento y una empresa.",
                icon: "warning",
                confirmButtonText: "Aceptar",
                confirmButtonColor: "#2563eb",
                customClass: { popup: "rounded-2xl" },
            });
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                id_empresa: dataForm.id_empresa,
                updated_at: new Date().toISOString(),
            };

            const updated = await updateEstablishment(dataForm.id_establecimiento, payload);

            onSave?.(updated);
            handleClose();

            await Swal.fire({
                title: "¡Establecimiento Actualizado!",
                text: `El establecimiento #${dataForm.id_establecimiento} fue asignado correctamente.`,
                icon: "success",
                confirmButtonText: "Aceptar",
                confirmButtonColor: "#2563eb",
                customClass: { popup: "rounded-2xl" },
            });
        } catch (err) {
            console.error("Error al actualizar establecimiento:", err);
            await Swal.fire({
                title: "¡Error al actualizar el establecimiento!",
                text: "Hubo un inconveniente al actualizar el establecimiento.",
                icon: "error",
                confirmButtonText: "Aceptar",
                confirmButtonColor: "#2563eb",
                customClass: { popup: "rounded-2xl" },
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl p-6">
                <h2 className="text-xl font-bold text-center text-blue-900 mb-4">
                    Asignar empresa
                </h2>

                <form onSubmit={updateEstablishmentF}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 border-t border-gray-200 pt-4">
                        {/* Establecimiento */}
                        <div>
                            <label className="block mb-2 font-semibold text-gray-700">
                                Establecimiento
                            </label>
                            <select
                                name="id_establecimiento"
                                value={dataForm.id_establecimiento ?? ""}
                                disabled={loadingOptions || submitting}
                                onChange={(e) =>
                                    setDataForm({
                                        ...dataForm,
                                        id_establecimiento: e.target.value
                                            ? Number(e.target.value)
                                            : undefined,
                                    })
                                }
                                className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white"
                            >
                                <option value="">
                                    {loadingOptions ? "Cargando..." : "Seleccione establecimiento"}
                                </option>
                                {establishments.map((est) => (
                                    <option key={est.id_establecimiento} value={est.id_establecimiento}>
                                        {est.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Empresa */}
                        <div>
                            <label className="block mb-2 font-semibold text-gray-700">
                                Empresa
                            </label>
                            <select
                                name="id_empresa"
                                value={dataForm.id_empresa ?? ""}
                                disabled={loadingOptions || submitting}
                                onChange={(e) =>
                                    setDataForm({
                                        ...dataForm,
                                        id_empresa: e.target.value
                                            ? Number(e.target.value)
                                            : undefined,
                                    })
                                }
                                className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white"
                            >
                                <option value="">
                                    {loadingOptions ? "Cargando..." : "Seleccione empresa"}
                                </option>
                                {companies.map((comp) => (
                                    <option key={comp.id_empresa} value={comp.id_empresa}>
                                        {comp.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Botones */}
                    <div className="flex flex-col md:flex-row justify-end gap-2 mt-6">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={handleClose}
                            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors duration-200 cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loadingOptions || submitting}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-60 transition-colors duration-200 cursor-pointer"
                        >
                            {submitting ? "Guardando..." : "Guardar"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}