import { supabase } from "../services/supabase";

export interface RegistrarMensajeParams {
  destinatarioEmail: string;
  asunto: string;
  mensaje: string;
  idUsuarioDestino?: number | null;
  idUsuarioRemitente?: number | null;
  abrirMailto?: boolean;
}

export async function newEmail({
  destinatarioEmail,
  asunto,
  mensaje,
  idUsuarioDestino = null,
  idUsuarioRemitente = null,

}: RegistrarMensajeParams): Promise<{ ok: boolean; errorMessage?: string }> {
  const emailLimpio = destinatarioEmail.trim();
  const asuntoLimpio = asunto.trim();
  const cuerpoLimpio = mensaje.trim();

  if (!emailLimpio) {
    return { ok: false, errorMessage: "El perfil seleccionado no tiene correo registrado." };
  }

  if (!asuntoLimpio || !cuerpoLimpio) {
    return { ok: false, errorMessage: "Completa el asunto y el mensaje." };
  }

  const { error } = await supabase.from("mensajes_contacto").insert([
    {
      destinatario_email: emailLimpio,
      asunto: asuntoLimpio,
      mensaje: cuerpoLimpio,
      id_usuario_destino: idUsuarioDestino ?? null,
      id_usuario_remitente: idUsuarioRemitente ?? null,
      estado_envio: "mailto_abierto",
    },
  ]);

  if (error) {
    return { ok: false, errorMessage: `No se pudo registrar el mensaje: ${error.message}` };
  }


  return { ok: true };
}