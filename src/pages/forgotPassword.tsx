import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabase';

export default function ForgotPassword() {
  const [loginEmail, setLoginEmail] = useState('');
  const [dni, setDni] = useState('');
  const [idusuario, setId] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const dniNumber = Number(dni.trim());
    if (!Number.isSafeInteger(dniNumber) || dniNumber <= 0) {
      setErrorMsg('Ingresa un número de DNI válido.');
      return;
    }

    const idNumber = Number(idusuario.trim());
    if (!Number.isSafeInteger(idNumber) || idNumber <= 0) {
      setErrorMsg('Ingresa un número de ID válido.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.rpc('verify_and_notify_entity_admin', {
        p_correo: loginEmail.trim().toLowerCase(),
        p_idusuario: idNumber,
        p_dni: dniNumber,
        p_correo_contacto: contactEmail.trim().toLowerCase() || null,
      });

      if (error) throw error;

      setSubmitted(true);
    } catch (err) {
      console.error('Error al enviar solicitud:', err);
      setErrorMsg('No se pudo enviar la solicitud. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8 mt-15">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <h2 className="mt-10 text-center text-2xl font-bold tracking-tight text-white">
          Restablecer contraseña
        </h2>
        <p className="mt-2 text-center text-sm text-gray-300">
          Ingresa tu correo asignado, tu ID de legajo, tu DNI y un correo de
          contacto para notificar al administrador.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-sm">
        {submitted ? (
          <div className="rounded-md bg-white/5 p-5 text-center outline-1 -outline-offset-1 outline-white/10 space-y-4">
            <p className="text-sm text-gray-100 leading-relaxed">
              Si los datos coinciden con una cuenta activa, el administrador de
              tu entidad recibirá el aviso para gestionar el restablecimiento y
              podrá comunicarse al correo indicado.
            </p>
            <Link
              to="/login"
              className="flex w-full justify-center rounded-md bg-blue-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <p className="rounded-md bg-red-500/15 px-3 py-2 text-center text-sm font-medium text-red-200 outline-1 -outline-offset-1 outline-red-500/30">
                {errorMsg}
              </p>
            )}

            <div>
              <label
                htmlFor="login_email"
                className="block text-sm font-medium text-gray-100"
              >
                Tu correo electrónico
              </label>
              <div className="mt-2">
                <input
                  id="login_email"
                  name="login_email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="usuario@empresa.local"
                  className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="id"
                className="block text-sm font-medium text-gray-100"
              >
                ID Legajo
              </label>
              <div className="mt-2">
                <input
                  id="idusuario"
                  name="idusuario"
                  type="text"
                  inputMode="numeric"
                  required
                  value={idusuario}
                  onChange={(e) => setId(e.target.value)}
                  placeholder="Número de ID"
                  className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="dni"
                className="block text-sm font-medium text-gray-100"
              >
                DNI
              </label>
              <div className="mt-2">
                <input
                  id="dni"
                  name="dni"
                  type="text"
                  inputMode="numeric"
                  required
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  placeholder="Número de documento"
                  className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="secondary_email"
                className="block text-sm font-medium text-gray-100"
              >
                Correo de contacto
              </label>
              <div className="mt-2">
                <input
                  id="contactEmail"
                  name="contactEmail"
                  type="email"
                  required
                  autoComplete="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="contacto@ejemplo.com"
                  className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full justify-center rounded-md bg-blue-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Verificando...' : 'Solicitar restablecimiento'}
              </button>
            </div>

            <p className="text-center text-sm">
              <Link
                to="/login"
                className="font-semibold text-blue-400 hover:text-blue-300"
              >
                Volver al inicio de sesión
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}