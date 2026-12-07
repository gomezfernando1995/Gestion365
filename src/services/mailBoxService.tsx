import { supabase } from "./supabase";
import type { MensajeContacto, NuevoMensajePayload, Usuario } from '../types/Mailbox';


export const mailBoxService = {
  async obtenerMensajesPorUsuario(idUsuario: number): Promise<MensajeContacto[]> {
    const { data, error } = await supabase
      .from('mensajes_contacto')
      .select(`
        *,
        remitente:usuarios!mensajes_contacto_id_usuario_remitente_fkey(idusuario, nombre, apellido, correo),
        destino:usuarios!mensajes_contacto_id_usuario_destino_fkey(idusuario, nombre, apellido, correo)
      `)
      .or(`id_usuario_destino.eq.${idUsuario},id_usuario_remitente.eq.${idUsuario}`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async buscarUsuarioPorcorreo(correo: string): Promise<Pick<Usuario, 'idusuario' | 'correo'> | null> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('idusuario, correo')
      .eq('correo', correo.trim())
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async crearMensaje(payload: NuevoMensajePayload): Promise<MensajeContacto | null> {
    const { data, error } = await supabase
      .from('mensajes_contacto')
      .insert([payload])
      .select(`
        *,
        remitente:usuarios!mensajes_contacto_id_usuario_remitente_fkey(idusuario, nombre, apellido, correo),
        destino:usuarios!mensajes_contacto_id_usuario_destino_fkey(idusuario, nombre, apellido, correo)
      `)
      .single();

    if (error) throw error;
    return data;
  },

  async actualizarEstadoAbierto(idMensaje: number, abierto: boolean): Promise<void> {
    const { error } = await supabase
      .from('mensajes_contacto')
      .update({ abierto })
      .eq('id_mensaje', idMensaje);

    if (error) throw error;
  }
};