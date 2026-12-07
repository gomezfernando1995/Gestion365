import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  getUser,
  getUsers,
  getUsersByEstablishment,
  existsUserByEmail,
  existsUserByDni,
  updateUserRole,
} from "../services/usersService";
import { getResolvedIncidentsCountByUser } from "../services/incidentsService";
import { getAllRoles } from "../services/rolesService";
import { getEstablishmentAdminGlobal } from "../services/establishmentService";
import { getCurrentUserLocalStorage } from "../utils/auth";
import type { Usuario } from "../types/Usuario";

export interface UserWithIncidents extends Usuario {
  idusuario: number;
  total_incidentes: number;
}

export const getUsersByEnterpriseAndItsEstablishments = async (
  idEmpresa: number
): Promise<Usuario[]> => {
  const [allUsers, allEstablishments] = await Promise.all([
    getUsers(),
    getEstablishmentAdminGlobal(),
  ]);

  const companyEstablishmentIds = new Set(
    ((allEstablishments as any[]) || [])
      .filter((est) => est.id_empresa === idEmpresa)
      .map((est) => est.id_establecimiento)
  );

  return (allUsers || []).filter((u: any) => {
    const belongsToCompanyDirectly = u.id_empresa === idEmpresa;
    const belongsToCompanyEstablishment =
      u.id_establecimiento !== undefined &&
      u.id_establecimiento !== null &&
      companyEstablishmentIds.has(u.id_establecimiento);

    return belongsToCompanyDirectly || belongsToCompanyEstablishment;
  });
};

export function useUsers() {
  const [users, setUsers] = useState<UserWithIncidents[]>([]);
  const [user, setUser] = useState<Usuario | null>(null);
  const [allRoles, setAllRoles] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingUser, setLoadingUser] = useState(false);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [updatingRole, setUpdatingRole] = useState(false);

  const userLocalS = getCurrentUserLocalStorage();
  const id_empresa = userLocalS?.id_empresa ?? null;
  const id_establecimiento = userLocalS?.id_establecimiento ?? null;
  const { id } = useParams();

  const fetchSingleUser = useCallback(async () => {
    const numericId = Number(id);
    if (!id || Number.isNaN(numericId)) {
      setUser(null);
      setLoadingUser(false);
      return;
    }

    setLoadingUser(true);
    try {
      const data = await getUser(numericId);
      setUser(Array.isArray(data) ? data[0] || null : data);
    } catch (error) {
      console.error("Error al obtener detalle del usuario:", error);
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSingleUser();
  }, [fetchSingleUser]);

  useEffect(() => {
    let isCancelled = false;

    const fetchInitialData = async () => {
      setLoadingUsers(true);
      try {
        const [usersData, rolesData, resolvedCounts] = await Promise.all([
          (async () => {
            if (id_empresa) {
              return await getUsersByEnterpriseAndItsEstablishments(id_empresa);
            }
            if (id_establecimiento) {
              return await getUsersByEstablishment(id_establecimiento);
            }
            return await getUsers();
          })(),
          getAllRoles(),
          getResolvedIncidentsCountByUser().catch((err) => {
            console.error("Error al obtener incidentes resueltos:", err);
            return {} as Record<number, number>;
          }),
        ]);

        if (!isCancelled) {
          const enrichedUsers: UserWithIncidents[] = (usersData || []).map(
            (u: any) => {
              const uid = Number(u.idusuario ?? u.idUsuario);
              return {
                ...u,
                idusuario: uid,
                total_incidentes: resolvedCounts[uid] ?? 0,
              };
            }
          );

          setUsers(enrichedUsers);
          setAllRoles(rolesData || []);
        }
      } catch (err) {
        console.error("Error cargando datos iniciales:", err);
        if (!isCancelled) {
          setUsers([]);
          setAllRoles([]);
        }
      } finally {
        if (!isCancelled) {
          setLoadingUsers(false);
        }
      }
    };

    fetchInitialData();

    return () => {
      isCancelled = true;
    };
  }, [id_empresa, id_establecimiento]);

  const verifyEmailExists = useCallback(async (email: string): Promise<boolean> => {
    setCheckingDuplicate(true);
    try {
      return await existsUserByEmail(email);
    } finally {
      setCheckingDuplicate(false);
    }
  }, []);

  const verifyDniExists = useCallback(async (dni?: number): Promise<boolean> => {
    if (dni === undefined || dni === null) return false;
    setCheckingDuplicate(true);
    try {
      return await existsUserByDni(dni);
    } finally {
      setCheckingDuplicate(false);
    }
  }, []);

  const checkDuplicateEmailOrDni = useCallback(
    async (email: string, dni?: number): Promise<string | null> => {
      setCheckingDuplicate(true);
      try {
        const emailExists = await existsUserByEmail(email);
        if (emailExists) {
          return "Ya existe un usuario registrado con ese correo electrónico.";
        }

        if (dni !== undefined && dni !== null && !Number.isNaN(dni)) {
          const dniExists = await existsUserByDni(dni);
          if (dniExists) {
            return "Ya existe un usuario registrado con ese número de DNI.";
          }
        }

        return null;
      } finally {
        setCheckingDuplicate(false);
      }
    },
    []
  );

  const changeUserRole = useCallback(
    async (idusuario: number, idrol: number): Promise<void> => {
      setUpdatingRole(true);
      try {
        await updateUserRole(idusuario, idrol);
        setUsers((prev) =>
          prev.map((u) => (u.idusuario === idusuario ? { ...u, idrol } : u))
        );
        setUser((prev: any) =>
          prev && prev.idusuario === idusuario ? { ...prev, idrol } : prev
        );
      } finally {
        setUpdatingRole(false);
      }
    },
    []
  );

  return {
    users,
    user,
    loadingUsers,
    loadingUser,
    checkingDuplicate,
    updatingRole,
    userLocalS,
    allRoles,
    refetchUser: fetchSingleUser,
    verifyEmailExists,
    verifyDniExists,
    checkDuplicateEmailOrDni,
    changeUserRole,
  };
}