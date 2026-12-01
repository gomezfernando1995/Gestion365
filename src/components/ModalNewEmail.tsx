import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { getCurrentUserLocalStorage } from "../utils/auth";
import { newEmail } from "../services/newEmailServices";

interface ModalSendMessageProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  email?: string;
  idUsuarioDestino?: number | null;
  initialSubject?: string;
  initialMessage?: string;
  senderId?: number | null;
  onSuccess?: () => void;
}

export const ModalSendMessage: React.FC<ModalSendMessageProps> = ({
  isOpen,
  onClose,
  name,
  email,
  idUsuarioDestino,
  initialSubject = "",
  initialMessage = "",
  senderId,
  onSuccess,
}) => {
  const [asunto, setAsunto] = useState(initialSubject);
  const [mensaje, setMensaje] = useState(initialMessage);
  const [saving, setSaving] = useState(false);

  const userLocalStorage = getCurrentUserLocalStorage();
  const remitenteId = senderId ?? userLocalStorage?.idusuario ?? null;

  useEffect(() => {
    if (isOpen) {
      setAsunto(initialSubject);
      setMensaje(initialMessage);
    } else {
      setAsunto("");
      setMensaje("");
      setSaving(false);
    }
  }, [isOpen, initialSubject, initialMessage]);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      Swal.fire("Atención", "El perfil seleccionado no tiene correo registrado.", "warning");
      return;
    }

    if (!asunto.trim() || !mensaje.trim()) {
      Swal.fire("Atención", "Completa el asunto y el mensaje.", "warning");
      return;
    }

    setSaving(true);
    try {
      const resultado = await newEmail({
        destinatarioEmail: email,
        asunto,
        mensaje,
        idUsuarioDestino: idUsuarioDestino ?? null,
        idUsuarioRemitente: remitenteId,
        abrirMailto: true,
      });

      if (!resultado.ok) {
        Swal.fire("Error", resultado.errorMessage || "No se pudo registrar el mensaje.", "error");
        return;
      }

      onClose();
      onSuccess?.();

      await Swal.fire({
        title: "Mensaje registrado",
        text: `Correo enviado correctamente para ${email}.`,
        icon: "success",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#2563eb",
        customClass: { popup: "rounded-2xl" },
      });
    } catch {
      Swal.fire("Error", "Ocurrió un error al procesar el envío.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-lg p-6 w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-center text-blue-900 mb-2">
          Enviar Mensaje
        </h2>
        <p className="text-xs text-center text-gray-500 mb-4">
          Para: <span className="font-semibold text-gray-700">{name}</span> ({email || "Sin correo"})
        </p>

        <form onSubmit={handleSend} className="space-y-4 border-t border-gray-200 pt-4">
          <div>
            <label className="block mb-2 font-semibold text-sm">Asunto</label>
            <input
              type="text"
              value={asunto}
              onChange={(e) => setAsunto(e.target.value)}
              placeholder="Ingrese el asunto..."
              className="w-full border rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold text-sm">Mensaje</label>
            <textarea
              rows={5}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escriba su mensaje..."
              className="w-full border rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col md:flex-row justify-end gap-2 mt-6 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400 transition-colors duration-200 font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !email}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors duration-200 font-medium cursor-pointer"
            >
              {saving ? "Enviando..." : "Enviar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};