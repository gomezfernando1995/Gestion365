import { useState, useEffect, useMemo, useCallback, type FormEvent, type MouseEvent } from 'react';
import { mailBoxService } from '../services/mailBoxService';
import type { FolderType, MensajeContacto, Usuario } from '../types/Mailbox';
import { getCurrentUserLocalStorage } from '../utils/auth';

export const useMailbox = () => {
  const [currentUser] = useState<Usuario | null>(() => getCurrentUserLocalStorage());
  const userId = currentUser?.idusuario ?? null;

  const [mensajes, setMensajes] = useState<MensajeContacto[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(userId));
  const [activeFolder, setActiveFolder] = useState<FolderType>('inbox');
  const [onlyUnread, setOnlyUnread] = useState<boolean>(false);
  const [selectedMensaje, setSelectedMensaje] = useState<MensajeContacto | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isComposeOpen, setIsComposeOpen] = useState<boolean>(false);
  const [newMsg, setNewMsg] = useState({
    destinatario_correo: '',
    asunto: '',
    mensaje: ''
  });
  const [sending, setSending] = useState<boolean>(false);

  // Cargar mensajes usando el servicio
  const fetchMensajes = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const data = await mailBoxService.obtenerMensajesPorUsuario(userId);
      setMensajes(data);
    } catch (error) {
      console.error('Error cargando mensajes:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchMensajes();
    } else {
      setLoading(false);
    }
  }, [userId, fetchMensajes]);

  // Listas y contadores
  const { inboxMessages, sentMessages, unreadCount } = useMemo(() => {
    if (!userId) {
      return { inboxMessages: [], sentMessages: [], unreadCount: 0 };
    }

    const inbox = mensajes.filter((m) => m.id_usuario_destino === userId);
    const sent = mensajes.filter((m) => m.id_usuario_remitente === userId);
    const unread = inbox.filter((m) => !m.abierto).length;

    return { inboxMessages: inbox, sentMessages: sent, unreadCount: unread };
  }, [mensajes, userId]);

  // Mensajes filtrados
  const filteredMensajes = useMemo(() => {
    const baseList = activeFolder === 'inbox' ? inboxMessages : sentMessages;
    const query = searchQuery.toLowerCase().trim();

    return baseList.filter((msg) => {
      if (activeFolder === 'inbox' && onlyUnread && msg.abierto) {
        return false;
      }

      if (!query) return true;

      return (
        msg.asunto.toLowerCase().includes(query) ||
        msg.mensaje.toLowerCase().includes(query) ||
        msg.destinatario_email.toLowerCase().includes(query) ||
        (msg.remitente?.correo || '').toLowerCase().includes(query) ||
        (msg.destino?.correo || '').toLowerCase().includes(query)
      );
    });
  }, [activeFolder, inboxMessages, sentMessages, onlyUnread, searchQuery]);

  // Seleccionar mensaje y marcar abierto = true si es recibido
  const handleSelectMensaje = async (msg: MensajeContacto) => {
    const isReceived = Boolean(userId && msg.id_usuario_destino === userId);
    const nextMsg: MensajeContacto = isReceived && !msg.abierto ? { ...msg, abierto: true } : msg;
    console.log("El mail remitente es :",msg.remitente?.correo)
    setSelectedMensaje(nextMsg);

    if (isReceived && !msg.abierto) {
      try {
        await mailBoxService.actualizarEstadoAbierto(msg.id_mensaje, true);
        setMensajes((prev) =>
          prev.map((m) => (m.id_mensaje === msg.id_mensaje ? { ...m, abierto: true } : m))
        );
      } catch (error) {
        console.error('Error marcando mensaje como abierto:', error);
      }
    }
  };

const clearSelectedMensaje = () => {
  setSelectedMensaje(null);
};

  // Alternar estado abierto/sin abrir desde la lista
  const handleToggleAbierto = async (e: MouseEvent, msg: MensajeContacto) => {
    e.stopPropagation();
    if (!userId || msg.id_usuario_destino !== userId) return;

    const nuevoEstado = !msg.abierto;
    try {
      await mailBoxService.actualizarEstadoAbierto(msg.id_mensaje, nuevoEstado);
      setMensajes((prev) =>
        prev.map((m) => (m.id_mensaje === msg.id_mensaje ? { ...m, abierto: nuevoEstado } : m))
      );
      if (selectedMensaje?.id_mensaje === msg.id_mensaje) {
        setSelectedMensaje({ ...selectedMensaje, abierto: nuevoEstado });
      }
    } catch (error) {
      console.error('Error actualizando estado abierto:', error);
    }
  };

  // Refresco silencioso para polling y foco (no activa el spinner principal)
const refreshMensajesSilencioso = useCallback(async () => {
  if (!userId) return;

  try {
    const data = await mailBoxService.obtenerMensajesPorUsuario(userId);
    setMensajes(data);
  } catch (error) {
    console.error('Error en sincronización periódica de mensajes:', error);
  }
}, [userId]);

useEffect(() => {
  if (!userId) return;

  const POLLING_MS = 25000; // Cada 5 segundos

  const intervalId = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      refreshMensajesSilencioso();
    }
  }, POLLING_MS);

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      refreshMensajesSilencioso();
    }
  };

  const handleWindowFocus = () => {
    refreshMensajesSilencioso();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleWindowFocus);

  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleWindowFocus);
  };
}, [userId, refreshMensajesSilencioso]);

  // Enviar mensaje
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSending(true);
    try {
      const correoLimpio = newMsg.destinatario_correo.trim();
      const asuntoLimpio = newMsg.asunto.trim();
      const cuerpoLimpio = newMsg.mensaje.trim();

      const usuarioDestino = await mailBoxService.buscarUsuarioPorcorreo(correoLimpio);
      const destinoId = usuarioDestino ? usuarioDestino.idusuario : null;

      const creado = await mailBoxService.crearMensaje({
        destinatario_email: correoLimpio,
        asunto: asuntoLimpio,
        mensaje: cuerpoLimpio,
        id_usuario_remitente: userId,
        id_usuario_destino: destinoId,
        estado_envio: destinoId ? 'enviado' : 'mailto_abierto',
        abierto: false
      });

      if (!destinoId) {
        window.open(
          `mailto:${correoLimpio}?subject=${encodeURIComponent(asuntoLimpio)}&body=${encodeURIComponent(
            cuerpoLimpio
          )}`,
          '_blank'
        );
      }

      if (creado) {
        setMensajes((prev) => [creado, ...prev]);
      } else {
        await fetchMensajes();
      }

      setNewMsg({ destinatario_correo: '', asunto: '', mensaje: '' });
      setIsComposeOpen(false);
      setActiveFolder('sent');
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      alert('No se pudo registrar el mensaje.');
    } finally {
      setSending(false);
    }
  };

  const changeFolder = (folder: FolderType) => {
    setActiveFolder(folder);
    setSelectedMensaje(null);
    if (folder === 'sent') {
      setOnlyUnread(false);
    }
  };

  return {
    currentUser,
    mensajes,
    inboxMessages,
    sentMessages,
    filteredMensajes,
    unreadCount,
    loading,
    sending,
    activeFolder,
    onlyUnread,
    selectedMensaje,
    searchQuery,
    isComposeOpen,
    newMsg,
    setOnlyUnread,
    setSearchQuery,
    setIsComposeOpen,
    setNewMsg,
    changeFolder,
    fetchMensajes,
    handleSelectMensaje,
    clearSelectedMensaje,
    
    handleToggleAbierto,
    handleSendMessage
  };
};