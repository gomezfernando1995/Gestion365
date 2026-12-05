import React, { useState } from 'react';
import {
    Inbox,
    Send,
    Mail,
    MailOpen,
    Search,
    RefreshCw,
    CheckCircle2,
    ExternalLink,
    Clock,
    User,
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeft
} from 'lucide-react';
import { ArrowUturnLeftIcon } from "@heroicons/react/24/solid";
import { useMailbox } from '../hooks/useMailBox';
import { ModalSendMessage } from '../components/ModalNewEmail';

export const Mailbox: React.FC = () => {
    const {
        currentUser,
        inboxMessages,
        sentMessages,
        filteredMensajes,
        unreadCount,
        loading,
        activeFolder,
        onlyUnread,
        selectedMensaje,
        searchQuery,
        setOnlyUnread,
        setSearchQuery,
        changeFolder,
        fetchMensajes,
        handleSelectMensaje,
        handleToggleAbierto,
        clearSelectedMensaje
    } = useMailbox();

    const [isReplyOpen, setIsReplyOpen] = useState(false);

    const formatDate = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleDateString('es-AR', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderEstadoEnvioBadge = (estado: string) => {
        switch (estado) {
            case 'enviado':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Enviado
                    </span>
                );
            case 'mailto_abierto':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        <ExternalLink className="w-3 h-3" /> Enviado
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                        <Clock className="w-3 h-3" /> {estado}
                    </span>
                );
        }
    };

    if (!currentUser) {
        return (
            <div className="flex flex-col items-center justify-center min-h-80 w-full max-w-6xl mx-auto bg-white text-slate-700 rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
                <Mail className="w-12 h-12 text-slate-400 mb-3" />
                <p className="text-lg font-semibold text-slate-900">Sesión no encontrada</p>
                <p className="text-sm text-slate-500 mt-1">
                    No se detectó un usuario válido en localStorage.
                </p>
            </div>
        );
    }

    const remitenteEmail = selectedMensaje?.remitente?.correo ?? '';
    const remitenteNombre =
        selectedMensaje?.remitente?.nombre ||
        remitenteEmail ||
        `Usuario #${selectedMensaje?.id_usuario_remitente ?? 'Anónimo'}`;

    return (
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 mt-15 lg:mt-5 space-y-4">
            {/* HEADER DESCRIPTIVO DE LA PÁGINA */}
            <header className="bg-white text-slate-800 rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                        
                        <h1 className="sm:text-xl   text-xl font-bold text-blue-900 truncate">
                            Bandeja de Mensajes
                        </h1>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                        Consulta avisos internos, solicitudes de soporte o restablecimiento y responde mensajes recibidos desde tu cuenta.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 self-start sm:self-center text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full shrink-0">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                        {unreadCount} {unreadCount === 1 ? 'mensaje sin abrir' : 'mensajes sin abrir'}
                    </span>
                )}
            </header>

            {/* CONTENEDOR PRINCIPAL DE LA BANDEJA */}
            <div className="overflow-y-auto flex flex-col lg:flex-row min-h-160 lg:h-180 w-full bg-white text-slate-800 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {/* SIDEBAR / BARRA SUPERIOR EN MÓVIL */}
                <aside className="w-full lg:w-64 shrink-0 bg-slate-50/90 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between p-3 sm:p-4">
                    <div>
                        <nav className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                            <button
                                type="button"
                                onClick={() => changeFolder('inbox')}
                                className={`w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${activeFolder === 'inbox'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                                    }`}
                            >
                                <span className="flex items-center gap-2 sm:gap-3 truncate">
                                    <span className="relative inline-flex shrink-0">
                                        <Inbox className="w-4 h-4" />
                                        {unreadCount > 0 && (
                                            <span
                                                aria-label="Correos nuevos"
                                                className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white"
                                            />
                                        )}
                                    </span>
                                    <span className="truncate">Recibidos</span>
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                    {unreadCount > 0 && (
                                        <span className="text-[10px] sm:text-[11px] font-bold bg-blue-600 text-white px-1.5 sm:px-2 py-0.5 rounded-full">
                                            {unreadCount}
                                        </span>
                                    )}
                                    <span className="text-[11px] sm:text-xs bg-white text-slate-600 border border-slate-200 px-1.5 sm:px-2 py-0.5 rounded-full">
                                        {inboxMessages.length}
                                    </span>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => changeFolder('sent')}
                                className={`w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${activeFolder === 'sent'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                                    }`}
                            >
                                <span className="flex items-center gap-2 sm:gap-3 truncate">
                                    <Send className="w-4 h-4 shrink-0" />
                                    <span className="truncate">Enviados</span>
                                </span>
                                <span className="text-[11px] sm:text-xs bg-white text-slate-600 border border-slate-200 px-1.5 sm:px-2 py-0.5 rounded-full shrink-0">
                                    {sentMessages.length}
                                </span>
                            </button>
                        </nav>
                    </div>
                </aside>

                {/* LISTA DE MENSAJES */}
                <section
                    className={`${selectedMensaje ? 'hidden md:flex' : 'flex'
                        } w-full md:w-88 lg:w-96 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 flex-col bg-white`}
                >
                    <div className="p-3.5 border-b border-slate-200 space-y-2.5 bg-white">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {activeFolder === 'inbox' ? (
                                    <>
                                        <ArrowDownLeft className="w-3.5 h-3.5 text-blue-600" /> Recibidos
                                    </>
                                ) : (
                                    <>
                                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" /> Enviados
                                    </>
                                )}
                            </span>

                            {activeFolder === 'inbox' && (
                                <button
                                    type="button"
                                    onClick={() => setOnlyUnread((prev) => !prev)}
                                    className={`text-xs px-2.5 py-1 rounded-lg border transition cursor-pointer ${onlyUnread
                                        ? 'bg-blue-50 text-blue-700 border-blue-200 font-medium'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                >
                                    Sin abrir ({unreadCount})
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Buscar asunto o correo..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white text-sm text-slate-800 placeholder-slate-400 pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={fetchMensajes}
                                title="Actualizar bandeja"
                                className="p-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 transition cursor-pointer shrink-0"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-105 md:max-h-none">
                        {loading ? (
                            <div className="p-8 text-center text-slate-500 text-sm">Cargando mensajes...</div>
                        ) : filteredMensajes.length === 0 ? (
                            <div className="p-8 text-center text-slate-500 text-sm">
                                {onlyUnread
                                    ? 'No tienes mensajes sin abrir.'
                                    : activeFolder === 'inbox'
                                        ? 'No tienes mensajes recibidos.'
                                        : 'No tienes mensajes enviados.'}
                            </div>
                        ) : (
                            filteredMensajes.map((msg) => {
                                const isSelected = selectedMensaje?.id_mensaje === msg.id_mensaje;
                                const isReceived = msg.id_usuario_destino === currentUser.idusuario;
                                const isNew = isReceived && !msg.abierto;

                                return (
                                    <div
                                        key={msg.id_mensaje}
                                        onClick={() => handleSelectMensaje(msg)}
                                        className={`p-3.5 sm:p-4 cursor-pointer transition ${isSelected
                                            ? 'bg-blue-50/80 border-l-4 border-l-blue-600'
                                            : isNew
                                                ? 'bg-slate-50/80 hover:bg-slate-100/70'
                                                : 'bg-white hover:bg-slate-50'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span
                                                className={`text-xs truncate ${isNew ? 'font-bold text-slate-900' : 'text-slate-500'
                                                    }`}
                                            >
                                                {activeFolder === 'sent'
                                                    ? `Para: ${msg.destinatario_email}`
                                                    : `De: ${msg.remitente?.correo ||
                                                    `Usuario #${msg.id_usuario_remitente ?? 'Externo'}`
                                                    }`}
                                            </span>
                                            <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                                                {formatDate(msg.created_at)}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 mb-1">
                                            {isNew && (
                                                <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-600 text-white shrink-0">
                                                    Nuevo
                                                </span>
                                            )}
                                            <p
                                                className={`text-sm truncate ${isNew ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                                                    }`}
                                            >
                                                {msg.asunto}
                                            </p>
                                        </div>

                                        <p className="text-xs text-slate-500 line-clamp-1 mb-2.5">{msg.mensaje}</p>

                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                            {activeFolder === 'sent' ? (
                                                renderEstadoEnvioBadge(msg.estado_envio)
                                            ) : (
                                                <span
                                                    className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${msg.abierto
                                                        ? 'bg-slate-100 text-slate-600 border-slate-200'
                                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                                        }`}
                                                >
                                                    {msg.abierto ? (
                                                        <>
                                                            <MailOpen className="w-3 h-3" /> Abierto
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Mail className="w-3 h-3" /> Sin abrir
                                                        </>
                                                    )}
                                                </span>
                                            )}

                                            {isReceived && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleToggleAbierto(e, msg)}
                                                    className="text-[11px] text-slate-500 hover:text-blue-600 underline cursor-pointer"
                                                >
                                                    {msg.abierto ? 'Marcar sin abrir' : 'Marcar abierto'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* PANEL DERECHO DE LECTURA */}
                <main
                    className={`${selectedMensaje ? 'flex' : 'hidden md:flex'
                        } flex-1 flex-col bg-white min-w-0`}
                >
                    {selectedMensaje ? (
                        <>
                            <header className="p-4 sm:p-6 border-b border-slate-200 bg-white">
                                <div className="mb-3 md:hidden">
                                    <button
                                        type="button"
                                        onClick={() => clearSelectedMensaje()}
                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg bg-slate-100 cursor-pointer"
                                    >
                                        <ArrowLeft className="w-3.5 h-3.5" /> Volver a la lista
                                    </button>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                                    <div className="min-w-0">
                                        <span
                                            className={`inline-flex items-center gap-1 text-xs font-semibold mb-1.5 ${selectedMensaje.id_usuario_remitente === currentUser.idusuario
                                                ? 'text-emerald-700'
                                                : 'text-blue-700'
                                                }`}
                                        >
                                            {selectedMensaje.id_usuario_remitente === currentUser.idusuario ? (
                                                <>
                                                    <ArrowUpRight className="w-3.5 h-3.5" /> Mensaje Enviado
                                                </>
                                            ) : (
                                                <>
                                                    <ArrowDownLeft className="w-3.5 h-3.5" /> Mensaje Recibido
                                                </>
                                            )}
                                        </span>

                                        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug wrap-break-word">
                                            {selectedMensaje.asunto}
                                        </h2>
                                    </div>

                                    <div className="shrink-0">
                                        {selectedMensaje.id_usuario_remitente === currentUser.idusuario ? (
                                            renderEstadoEnvioBadge(selectedMensaje.estado_envio)
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                <MailOpen className="w-3.5 h-3.5" /> Abierto
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-600">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                                            <User className="w-4 h-4 sm:w-5 sm:h-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-slate-800 font-medium truncate">
                                                De: {selectedMensaje.remitente?.correo ||
                                                    `Usuario #${selectedMensaje.id_usuario_remitente ?? 'Anónimo'}`}
                                            </p>
                                            <p className="text-xs text-slate-500 truncate">
                                                Para: {selectedMensaje.destinatario_email}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="text-xs text-slate-400 shrink-0">
                                        {formatDate(selectedMensaje.created_at)}
                                    </span>
                                </div>
                            </header>

                            <div className="p-4 sm:p-6 flex-1 overflow-y-auto text-slate-700 text-sm leading-relaxed whitespace-pre-wrap bg-white">
                                {selectedMensaje.mensaje}
                            </div>

                            {selectedMensaje.id_usuario_remitente != currentUser.idusuario && (
                                <div className="flex items-center justify-center ml-4 gap-2.5 lg:block mb-3 lg:mb-6">
                                    <button
                                        type="button"
                                        onClick={() => setIsReplyOpen(true)}
                                        className="flex-1 lg:w-3xs flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-xs py-2.5 px-4 rounded-xl transition shadow-xs cursor-pointer"
                                    >
                                        <ArrowUturnLeftIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span>Responder</span>
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6 text-center bg-slate-50/40">
                            <Mail className="w-14 h-14 text-slate-300 mb-3 stroke-[1.5]" />
                            <p className="text-sm font-medium text-slate-600">
                                Selecciona un mensaje para leerlo
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                Usuario activo en sesión: ID {currentUser.idusuario}
                            </p>
                        </div>
                    )}
                </main>

                {selectedMensaje && (
                    <ModalSendMessage
                        isOpen={isReplyOpen}
                        onClose={() => setIsReplyOpen(false)}
                        name={remitenteNombre}
                        email={remitenteEmail}
                        idUsuarioDestino={selectedMensaje.id_usuario_remitente ?? undefined}
                        initialSubject={`Re: ${selectedMensaje.asunto}`}
                        senderId={currentUser.idusuario}
                        onSuccess={fetchMensajes}
                    />
                )}
            </div>
        </div>
    );
};