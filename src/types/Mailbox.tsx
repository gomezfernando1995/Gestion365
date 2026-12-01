export interface Usuario {
  idusuario: number;
  nombre?: string;
  apellido?: string;
  correo: string;
}

export interface MensajeContacto {
  id_mensaje: number;
  destinatario_email: string;
  asunto: string;
  mensaje: string;
  id_usuario_destino: number | null;
  id_usuario_remitente: number | null;
  estado_envio: 'mailto_abierto' | 'enviado' | string;
  abierto: boolean;
  created_at: string;
  remitente?: Usuario;
  destino?: Usuario;
  
}

export interface NuevoMensajePayload {
  destinatario_email: string;
  asunto: string;
  mensaje: string;
  id_usuario_remitente: number;
  id_usuario_destino: number | null;
  estado_envio: 'mailto_abierto' | 'enviado';
  abierto: boolean;
}

export type FolderType = 'inbox' | 'sent';