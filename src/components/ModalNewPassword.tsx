import React, { useState, useEffect } from "react";
import { supabase } from "../services/supabase";

interface ModalChangePasswordProps {
  user: {
    idusuario: number;
    uid?: string | null;
    nombre?: string | null;
    apellido?: string | null;
    correo?: string | null;
  } | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ModalChangePassword({
  user,
  onClose,
  onSuccess,
}: ModalChangePasswordProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setPassword("");
    setConfirmPassword("");
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 6) {
      setErrorMsg("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Las contraseñas no coinciden.");
      return;
    }

    setSaving(true);
    try {

      
      // Llama a tu Edge Function con service_role para actualizar auth.users
      const { error } = await supabase.functions.invoke("reset-user-password", {
        body: {
          idusuario: user.idusuario,
          uid: user.uid,
          newPassword: password,
        },
      });

      if (error) throw error;
      setSuccessMsg("Contraseña actualizada correctamente.");
      onSuccess?.();
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error("Error al cambiar contraseña:", err);
      setErrorMsg(err?.message || "No se pudo actualizar la contraseña.");
    } finally {
      setSaving(false);
    }
  };

  return (
    
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-900">
          Cambiar contraseña
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Usuario:{" "}
          <span className="font-semibold text-gray-800">
            {user.nombre || ""} {user.apellido || ""}
          </span>{" "}
         
          ({user.correo})
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <p className="rounded-md bg-red-100 px-3 py-2 text-xs font-medium text-red-700 border border-red-300">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="rounded-md bg-green-100 px-3 py-2 text-xs font-medium text-green-700 border border-green-300">
              {successMsg}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nueva contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirmar contraseña
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Guardando..." : "Guardar contraseña"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}