import { supabase } from "./supabase";
import type { Usuario } from "../types/Usuario";

//OBTENCION DE USUARIOS
export async function getUsers(): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from("usuarios")
    .select(`
    *,
    roles!fk_rol(id_rol, nombre, descripcion),
    estado_usuarios!fk_estado_usuario(*),
    empresas!usuarios_id_empresa_fkey(*),
    establecimientos!usuarios_id_establecimiento_fkey(*)
  `);
  if (error) throw new Error(error.message);
  return data || [];
}

// OBTENER USUARIO ESPECIFICO
export async function getUser(id: number): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from("usuarios")
    .select(`
    *,
    roles!fk_rol(id_rol,nombre, descripcion),
    estado_usuarios!fk_estado_usuario(*),
    empresas!usuarios_id_empresa_fkey(*),
    establecimientos!usuarios_id_establecimiento_fkey(*),
    localidades!fk_localidad(*),
    paises!fk_pais(*)
  `)
    .eq("idusuario", id);
  if (error) throw new Error(error.message);
  return data || [];
}

export async function getUserByEmail(email: string): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from("usuarios")
    .select(`*`)
    .eq("correo", email);
  if (error) throw new Error(error.message);
  return data || [];
}

//OBTENER USUARIOS POR ESTABLECIMIENTO
export async function getUsersByEstablishment(id: number): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from("usuarios")
    .select(`
    *,
    roles!fk_rol(id_rol,nombre, descripcion),
    estado_usuarios!fk_estado_usuario(*),
    empresas!usuarios_id_empresa_fkey(*),
    establecimientos!usuarios_id_establecimiento_fkey(*),
    localidades!fk_localidad(*),
    paises!fk_pais(*)
  `)
    .eq("id_establecimiento", id);
  if (error) throw new Error(error.message);
  return data || [];
}

//CREACION DE USUARIO
export async function createUser(user: Usuario) {
  const { data, error } = await supabase.from("usuarios").insert(user);
  if (error) throw new Error(error.message);
  return data;
}

//ACTUALIZACION DE USUARIOS
export async function updateUser(id: number | string, user: Partial<Usuario>) {
  const { data, error } = await supabase
    .from("usuarios")
    .update(user)
    .eq("idusuario", id);
  if (error) throw new Error(error.message);
  return data;
}

//ACTUALIZACION DE ROL DE USUARIO
export async function updateUserRole(idusuario: number, idrol: number) {
  return updateUser(idusuario, { idrol });
}

// CONTADOR DE UUSUARIOS
export async function getUsersCount(): Promise<number> {
  const { count, error } = await supabase
    .from("usuarios")
    .select("*", { count: "exact", head: true });

  if (error) throw new Error(error.message);
  return count || 0;
}

export async function existsUserByEmail(email: string): Promise<boolean> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return false;

  const { data, error } = await supabase
    .from("usuarios")
    .select("idusuario")
    .ilike("correo", cleanEmail)
    .limit(1);

  if (error) throw error;
  return Boolean(data && data.length > 0);
}

export async function existsUserByDni(dni: number): Promise<boolean> {
  if (!Number.isFinite(dni) || dni <= 0) return false;

  const { data, error } = await supabase
    .from("usuarios")
    .select("idusuario")
    .eq("dni", dni)
    .limit(1);

  if (error) throw error;
  return Boolean(data && data.length > 0);
}