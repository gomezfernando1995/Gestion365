import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
  KeyIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/solid";

import { useUsers } from "../hooks/useUsers";
import Loader from "../components/Loader";
import ModalNewUser from "../components/ModalNewUser";
import ModalChangePassword from "../components/ModalNewPassword";
import ModalChangeRole from "../components/ModalChangeRole";

export default function Users() {
  const { users = [], loadingUsers } = useUsers();
  const [openModal, setOpenModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const userLocalStorage = JSON.parse(localStorage.getItem("currentUser") || "{}");
  const [userToResetPassword, setUserToResetPassword] = useState<any | null>(null);
  const [userToChangeRole, setUserToChangeRole] = useState<any | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    user: any;
    top: number;
    left: number;
  } | null>(null);

  const isAdmin =
    userLocalStorage.idrol === 6 ||
    userLocalStorage.idrol === 13 ||
    userLocalStorage.idrol === 2;

  const showEmpresaColumn =
    userLocalStorage?.idrol === 6 || userLocalStorage?.idrol === 13;
  const colCount = showEmpresaColumn ? 10 : 9;

  // Filtrado de usuarios memorizado para optimizar rendimiento
  const filteredUsers = useMemo(() => {
    if (!users) return [];

    const sinUsuarioActual = users.filter(
      (u) => u.idusuario !== userLocalStorage.idusuario
    );

    if (!searchTerm.trim()) return sinUsuarioActual;

    const term = searchTerm.toLowerCase().trim();

    return sinUsuarioActual.filter((u) => {
      const id = u.idusuario?.toString() || "";
      const nombre = u.nombre?.toLowerCase() || "";
      const apellido = u.apellido?.toLowerCase() || "";
      const correo = u.correo?.toLowerCase() || "";
      const rol = u.roles?.nombre?.toLowerCase() || "";
      const estado = u.estado_usuarios?.descripcion?.toLowerCase() || "";
      const establecimiento = u.establecimientos?.nombre?.toLowerCase() || "";
      const empresa = u.empresas?.nombre?.toLowerCase() || "";
      const dni = u.dni?.toString() || "";

      return (
        id.includes(term) ||
        nombre.includes(term) ||
        apellido.includes(term) ||
        correo.includes(term) ||
        rol.includes(term) ||
        estado.includes(term) ||
        establecimiento.includes(term) ||
        empresa.includes(term) ||
        dni.includes(term)
      );
    });
  }, [users, searchTerm, userLocalStorage.idusuario]);

  useEffect(() => {
    if (!openMenu) return;

    const handleClose = () => setOpenMenu(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };

    window.addEventListener("click", handleClose);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("click", handleClose);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  if (loadingUsers) {
    return (
      <Loader
        text="Cargando Usuarios..."
        url="https://media.giphy.com/media/g8iw6Klazhkqi4sgaN/giphy.gif"
      />
    );
  }

  return (
    <div className="overflow-y-auto min-h-screen bg-gray-100 p-4">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center bg-white shadow-sm p-4 rounded-md gap-3">
        <h1 className="text-xl font-bold text-blue-900">Panel Usuarios</h1>

        {isAdmin && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpenModal(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-3.5 py-2 rounded-md font-medium text-sm transition cursor-pointer"
            >
              + Nuevo Usuario
            </button>
          </div>
        )}
      </header>

      {/* Barra de Filtros / Búsqueda */}
      <section className="my-3 flex flex-col md:flex-row items-center bg-white shadow-sm p-3 rounded-md gap-3">
        <div className="relative w-full flex items-center">
          <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por ID, nombre, apellido, email, rol, establecimiento, empresa..."
            className="w-full pl-10 pr-3 py-2 border-0 border-b-2 border-gray-300 focus:border-blue-600 focus:ring-0 outline-none text-sm"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="text-xs text-gray-500 hover:text-gray-700 font-bold px-2 cursor-pointer"
            >
              Limpiar
            </button>
          )}
        </div>
      </section>

      {/* Tabla de Usuarios */}
      <div className="my-3 overflow-y-auto max-h-[75vh] shadow-sm rounded-md bg-white">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-200 text-center sticky top-0 z-10 text-sm font-semibold text-gray-700">
            <tr>
              <th className="p-3 text-center">ID</th>
              <th className="p-3 text-center">Nombre</th>
              <th className="p-3 text-center">Apellido</th>
              <th className="p-3 text-center">Email</th>
              <th className="p-3 text-center">Rol</th>
              <th className="p-3 text-center">Dni</th>
              <th className="p-3 text-center">Establecimiento</th>
              {showEmpresaColumn && <th className="p-3 text-center">Empresa</th>}
              <th className="p-3 text-center">Estado</th>
              <th className="p-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u) => (
                <tr
                  key={u.idusuario}
                  onClick={() => navigate(`/users/${u.idusuario}`)}
                  className="hover:bg-blue-50 text-center cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-gray-700">#{u.idusuario}</td>
                  <td className="py-3 px-4 font-medium text-gray-900">{u.nombre || "—"}</td>
                  <td className="py-3 px-4 text-gray-600">{u.apellido || "—"}</td>
                  <td className="py-3 px-4 text-gray-600">{u.correo || "—"}</td>
                  <td className="py-3 px-4 font-medium text-gray-800">{u.roles?.nombre || "Sin Rol"}</td>
                  <td className="py-3 px-4 text-gray-600">{u.dni || "—"}</td>
                  <td className="py-3 px-4 text-gray-600">{u.establecimientos?.nombre || "—"}</td>
                  {showEmpresaColumn && (
                    <td className="py-3 px-4 text-gray-600">
                      {u.empresas?.nombre || "—"}
                    </td>
                  )}
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2 py-1 rounded-md text-xs font-semibold ${u.idestadousuario === 1
                        ? "bg-green-100 text-green-700 border border-green-400"
                        : "bg-red-100 text-red-700 border border-red-400"
                        }`}
                    >
                      {u.estado_usuarios?.descripcion || "Desconocido"}
                    </span>
                  </td>
                  <td
                    className="py-3 px-4 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      title="Más acciones"
                      onClick={(e) => {
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setOpenMenu((prev) =>
                          prev?.user?.idusuario === u.idusuario
                            ? null
                            : {
                              user: u,
                              top: rect.bottom + 4,
                              left: rect.right - 176, // 176px = w-44 alineado a la derecha
                            }
                        );
                      }}
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition cursor-pointer"
                    >
                      <EllipsisVerticalIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={colCount} className="py-8 text-center text-gray-500 text-sm">
                  No se encontraron usuarios que coincidan con la búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: openMenu.top, left: openMenu.left }}
          className="fixed z-50 w-44 rounded-md bg-white py-1 shadow-lg ring-1 ring-black/10 text-left"
        >
          <button
            type="button"
            onClick={() => {
              setUserToResetPassword(openMenu.user);
              setOpenMenu(null);
            }}
            className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
          >
            <KeyIcon className="h-4 w-4 text-amber-500" />
            <span>Cambiar clave</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setUserToChangeRole(openMenu.user);
                setOpenMenu(null);
              }}
              className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition cursor-pointer"
            >
              <ShieldCheckIcon className="h-4 w-4 text-blue-500" />
              <span>Cambiar rol</span>
            </button>
          )}
        </div>
      )}

      {/* Modal Nuevo Usuario */}
      <ModalNewUser
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        onSave={() => {
          setOpenModal(false);
        }}
      />
      <ModalChangePassword
        user={userToResetPassword}
        onClose={() => setUserToResetPassword(null)}
      />
      <ModalChangeRole
        user={userToChangeRole}
        onClose={() => setUserToChangeRole(null)}
      />
    </div>
  );
}