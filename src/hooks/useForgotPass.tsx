import { useEffect, useState } from "react";
import { getUserByEmail } from "../services/usersService";

export const useUserByEmail = (email: string) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setUser(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getUserByEmail(normalizedEmail)
      .then((data) => {
        if (active) setUser(data);
      })
      .catch((err) => {
        console.error("Error al obtener usuario:", err);
        if (active) setError("No se pudo consultar el usuario.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [email]);

  return { user, loading, error };
};