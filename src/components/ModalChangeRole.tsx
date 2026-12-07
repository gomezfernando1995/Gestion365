import React, { useState, useEffect, useRef, useMemo } from "react";
import { getAllRoles, getRolesByType, type Roles } from "../services/rolesService";
import { useUsers } from "../hooks/useUsers";
import { getCurrentUserLocalStorage } from "../utils/auth";
import type { Usuario } from "../types/Usuario";

interface ModalChangeRoleProps {
  user: Partial<Usuario> | null;
  roles?: Roles[];
  tipoPerfil?: number | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const getUserId = (user: Partial<Usuario>): number | undefined => {
  return user.idUsuario ?? (user as { idusuario?: number }).idusuario;
};

const isCompanyRole = (role: any): boolean => {
  const roleType = role?.tipo ?? role?.id_tipo_rol ?? role?.tipo_perfil;
  if (roleType === 1) return true;
  if (roleType === 2) return false;

  const roleName = String(role?.nombre ?? "").toLowerCase();
  return roleName.includes("empresa");
};

export default function ModalChangeRole({
  user,
  roles: externalRoles,
  tipoPerfil,
  onClose,
  onSuccess,
}: ModalChangeRoleProps) {
  const { changeUserRole, updatingRole } = useUsers();

  const [rolesList, setRolesList] = useState<Roles[]>(externalRoles || []);
  const [selectedRoleId, setSelectedRoleId] = useState<number | "">("");
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const currentUser = getCurrentUserLocalStorage();
  const isLocalAdmin = Number(currentUser?.idrol) === 2;

  useEffect(() => {
    setSelectedRoleId(user?.idrol ?? user?.roles?.id_rol ?? "");
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [user]);

  useEffect(() => {
    if (!user) return;

    if (externalRoles && externalRoles.length > 0) {
      setRolesList(externalRoles);
      return;
    }

    let active = true;
    const loadExistingRoles = async () => {
      setLoadingRoles(true);
      try {
        const effectiveType = isLocalAdmin ? 2 : tipoPerfil ?? undefined;
        const data = effectiveType
          ? await getRolesByType(effectiveType)
          : await getAllRoles();

        if (active) {
          setRolesList(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error al cargar roles existentes:", err);
        if (active) {
          setErrorMsg("No se pudieron cargar los roles existentes.");
        }
      } finally {
        if (active) {
          setLoadingRoles(false);
        }
      }
    };

    loadExistingRoles();
    return () => {
      active = false;
    };
  }, [user, externalRoles, tipoPerfil, isLocalAdmin]);

  const availableRoles = useMemo(() => {
    if (!isLocalAdmin) return rolesList;
    return rolesList.filter((role) => !isCompanyRole(role));
  }, [rolesList, isLocalAdmin]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!user) return null;

  const targetUserId = getUserId(user);
  const currentRoleId = user.idrol ?? user.roles?.id_rol;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!targetUserId) {
      setErrorMsg("No se encontró el ID del usuario seleccionado.");
      return;
    }

    if (!selectedRoleId) {
      setErrorMsg("Selecciona un rol válido.");
      return;
    }

    if (Number(selectedRoleId) === currentRoleId) {
      setErrorMsg("El usuario ya tiene asignado ese rol.");
      return;
    }

    try {
      await changeUserRole(targetUserId, Number(selectedRoleId));
      setSuccessMsg("Rol actualizado correctamente.");
      onSuccess?.();
      timerRef.current = window.setTimeout(() => {
        onClose();
      }, 1000);
      window.location.reload();
    } catch (err: any) {
      console.error("Error al cambiar rol:", err);
      setErrorMsg(err?.message || "No se pudo actualizar el rol.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-900">Cambiar rol</h2>
        <p className="mt-1 text-sm text-gray-600">
          Usuario:{" "}
          <span className="font-semibold text-gray-800">
            {user.nombre || ""} {user.apellido || ""}
          </span>{" "}
          {user.correo ? `(${user.correo})` : ""}
        </p>
        <p className="mt-0.5 text-xs text-gray-500">
          ID: {targetUserId ?? "-"}
          {currentRoleId ? ` · Rol actual ID: ${currentRoleId}` : ""}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <p className="rounded-md border border-red-300 bg-red-100 px-3 py-2 text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="rounded-md border border-green-300 bg-green-100 px-3 py-2 text-xs font-medium text-green-700">
              {successMsg}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nuevo rol
            </label>
            <select
              required
              disabled={updatingRole || loadingRoles}
              value={selectedRoleId}
              onChange={(e) =>
                setSelectedRoleId(e.target.value ? Number(e.target.value) : "")
              }
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
            >
              <option value="">
                {loadingRoles ? "Cargando roles..." : "Seleccione un rol"}
              </option>
              {availableRoles.map((role) => (
                <option key={role.id_rol} value={role.id_rol}>
                  {role.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={updatingRole}
              className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={updatingRole || loadingRoles}
              className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {updatingRole ? "Guardando..." : "Guardar rol"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}