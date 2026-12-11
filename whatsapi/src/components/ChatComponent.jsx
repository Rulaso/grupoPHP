import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { obtenerHistorial, enviarMensaje, eliminarMensaje, actualizarChat, obtenerChats } from '../services/chatService';
import { eliminarUsuario, listarUsuarios } from '../services/usuarioService';
import { validarMensaje, validarDescripcion, validarColor } from '../utils/validaciones';
import '../assets/styles/ChatComponent.css';

const COLOR_DEFECTO = '#fff9c4';
const LIMITE_MENSAJES = 5;

const esVerdadero = (valor) => valor === true || valor === 'true' || Number(valor) === 1;

const obtenerMensajeError = (err, mensajePorDefecto) => {
  const dataError = err.response?.data;
  return dataError?.mensaje || dataError?.message || dataError?.Message || mensajePorDefecto;
};

function ChatComponent({ contactoId, nombreContacto, contactoEsAdmin, chatInicial = null, onChatActualizado }) {
  const { token, estaLogueado, usuario } = useAuth();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const mensajesRef = useRef(null);
  const scrollPendiente = useRef(null);
  const cargandoRef = useRef(false);

  const esAdmin = esVerdadero(usuario?.is_admin);
  const contactoEsAdminInicial = chatInicial?.otro_es_admin != null
    ? esVerdadero(chatInicial.otro_es_admin)
    : contactoEsAdmin;

  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [hayMasMensajes, setHayMasMensajes] = useState(false);
  const [cargandoAnteriores, setCargandoAnteriores] = useState(false);

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [estaBloqueado, setEstaBloqueado] = useState(esVerdadero(chatInicial?.esta_bloqueado));
  const [descripcion, setDescripcion] = useState(chatInicial?.descripcion ?? '');
  const [color, setColor] = useState(chatInicial?.color ?? '');
  const [esCreadorChat, setEsCreadorChat] = useState(
    chatInicial != null && Number(chatInicial.creado_por) === Number(usuario?.id)
  );

  const [confirmandoBaja, setConfirmandoBaja] = useState(false);

  const [contactoEsAdminReal, setContactoEsAdminReal] = useState(contactoEsAdminInicial);
  const [nombreContactoReal, setNombreContactoReal] = useState(nombreContacto);

  const esUsuarioComunConAdmin = !esAdmin && contactoEsAdminReal === true;
  const esAdminConUsuarioComun = esAdmin && contactoEsAdminReal === false;

  const limpiarAvisos = useCallback(() => {
    setError('');
    setExito('');
  }, []);

  const aplicarDatosChat = useCallback((chat) => {
    setEstaBloqueado(esVerdadero(chat?.esta_bloqueado));
    setDescripcion(chat?.descripcion ?? '');
    setColor(chat?.color ?? '');
    setEsCreadorChat(chat != null && Number(chat.creado_por) === Number(usuario?.id));

    if (chat?.otro_es_admin != null) {
      setContactoEsAdminReal(esVerdadero(chat.otro_es_admin));
    }

    if (chat?.nombre_otro_usuario) {
      setNombreContactoReal(chat.nombre_otro_usuario);
    }
  }, [usuario?.id]);

  const recargarMensajes = useCallback(async () => {
    const data = await obtenerHistorial(
        contactoId,
        LIMITE_MENSAJES,
        token
    );

    const lista = data ?? [];

    setMensajes((prev) => {
        const mensajesPorId = new Map(
            prev.map((m) => [Number(m.id), m])
        );

        lista.forEach((m) => {
            mensajesPorId.set(Number(m.id), m);
        });

        return [...mensajesPorId.values()].sort(
            (a, b) => Number(a.id) - Number(b.id)
        );
    });

    if (lista.length < LIMITE_MENSAJES) {
        setHayMasMensajes(false);
    }
  }, [contactoId, token]);

  useEffect(() => {
    if (!estaLogueado || !contactoId) return;

    let activo = true;

    const cargarHistorial = async () => {
      try {
        const data = await obtenerHistorial(contactoId, LIMITE_MENSAJES, token);
        if (!activo) return;
        const lista = data ?? [];
        scrollPendiente.current = { tipo: 'final' };
        setMensajes(lista);
        setHayMasMensajes(lista.length === LIMITE_MENSAJES);
      } catch (err) {
        if (!activo) return;
        console.error('Error al obtener el historial: ', err);
        setMensajes([]);
        setHayMasMensajes(false);
      }
    };

    cargarHistorial();

    return () => {
      activo = false;
    };
  }, [contactoId, token, estaLogueado]);

  useEffect(() => {
    if (!estaLogueado || !contactoId) return;

    let activo = true;

    const cargarDatosChat = async () => {
      try {
        const chats = await obtenerChats();
        if (!activo) return;
        const chatActual = (chats ?? []).find(
          (c) => Number(c.id_otro_usuario) === Number(contactoId)
        );
        aplicarDatosChat(chatActual);
        if (!chatActual && contactoEsAdminInicial == null) {
          const respuesta = await listarUsuarios();
          if (!activo) return;
          const contacto = respuesta.usuarios.find(
            (u) => Number(u.id) === Number(contactoId)
          );
          if (!contacto) {
            setError('No se encontró el contacto.');
            return;
          }
          setNombreContactoReal(contacto.nombre);
          setContactoEsAdminReal(esVerdadero(contacto.is_admin));
        }
      } catch (err) {
        if (!activo || err.sesionExpirada) return;
        setError('No se pudieron obtener los datos del contacto.');
      }
    };

    cargarDatosChat();

    return () => {
      activo = false;
    };
  }, [contactoId, chatInicial, estaLogueado, token, aplicarDatosChat, contactoEsAdminInicial]);

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.style.setProperty('--chat-bg', color || COLOR_DEFECTO);
    }
  }, [color]);

  useLayoutEffect(() => {
  const contenedor = mensajesRef.current;
  const pendiente = scrollPendiente.current;

  if (!contenedor || !pendiente) return;

  if (pendiente.tipo === 'final') {
    contenedor.scrollTop = contenedor.scrollHeight;
  } else if (pendiente.tipo === 'anteriores') {
    contenedor.scrollTop =
      pendiente.posicion +
      contenedor.scrollHeight -
      pendiente.altura;
  }

  scrollPendiente.current = null;
  }, [mensajes]);

  const cargarMensajesAnteriores = async () => {
    if (cargandoRef.current || !hayMasMensajes) return;

    cargandoRef.current = true;
    setCargandoAnteriores(true);
    setError('');

    try {
      const data = await obtenerHistorial(
        contactoId,
        LIMITE_MENSAJES,
        token,
        mensajes.length
      );

      const anteriores = data ?? [];

      if (anteriores.length < LIMITE_MENSAJES) {
        setHayMasMensajes(false);
      }

      if (anteriores.length > 0) {
        const contenedor = mensajesRef.current;

        if (contenedor) {
          scrollPendiente.current = {
            tipo: 'anteriores',
            altura: contenedor.scrollHeight,
            posicion: contenedor.scrollTop
          };
        }

        setMensajes((prev) => {
          const idsExistentes = new Set(prev.map((m) => m.id));
          const sinDuplicados = anteriores.filter(
            (m) => !idsExistentes.has(m.id)
          );

          return [...sinDuplicados, ...prev];
        });
      }
    } catch (err) {
      setError(obtenerMensajeError(
        err,
        'No se pudieron cargar los mensajes anteriores'
      ));
    } finally {
      cargandoRef.current = false;
      setCargandoAnteriores(false);
    }
  };

  const manejarScroll = (evento) => {
    const contenedor = evento.currentTarget;

    if (
      contenedor.scrollHeight > contenedor.clientHeight &&
      contenedor.scrollTop <= 10
    ) {
      cargarMensajesAnteriores();
    }
  };

  const enviarTexto = async (texto, mensajeError) => {
    if (contactoEsAdminReal == null) return false;
    limpiarAvisos();

    try {
      await enviarMensaje(contactoId, texto, token);
      const chats = await obtenerChats();
      aplicarDatosChat(chats.find(
        (c) => Number(c.id_otro_usuario) === Number(contactoId)
      ));

      scrollPendiente.current = { tipo: 'final' };
      await recargarMensajes();
      await onChatActualizado?.();
      return true;
    } catch (err) {
      setError(obtenerMensajeError(err, mensajeError));
      return false;
    }
  };

  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const textoLimpio = nuevoMensaje.trim();
    const errores = validarMensaje(textoLimpio);
    if (errores.length > 0) {
      setError(errores[0]);
      return;
    }

    const enviado = await enviarTexto(textoLimpio, 'No se pudo enviar el mensaje');
    if (enviado) {
      setNuevoMensaje('');
    }
  };

  const manejarEliminar = async (mensajeId) => {
    limpiarAvisos();

    try {
      await eliminarMensaje(mensajeId, token);
      setMensajes((prev) => prev.filter((msg) => msg.id !== mensajeId));
      await onChatActualizado?.();
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo eliminar el mensaje'));
    }
  };

  const manejarBloquearChat = async () => {
    limpiarAvisos();

    try {
      await actualizarChat(contactoId, { esta_bloqueado: true }, token);
      setEstaBloqueado(true);
      setMenuAbierto(false);
      setExito('El chat fue bloqueado.');
      await onChatActualizado?.();
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo bloquear el chat'));
    }
  };

  const manejarGuardarConfigChat = async (evento) => {
    evento.preventDefault();
    limpiarAvisos();

    const descripcionLimpia = descripcion.trim();
    const errores = [...validarDescripcion(descripcionLimpia), ...validarColor(color)];
    if (errores.length > 0) {
      setError(errores[0]);
      return;
    }

    try {
      const payload = {
        descripcion: descripcionLimpia,
        color: color,
      };

      await actualizarChat(contactoId, payload, token);
      setDescripcion(descripcionLimpia);
      setMenuAbierto(false);
      setExito('Configuración del chat actualizada.');
      await onChatActualizado?.();
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo actualizar el chat'));
    }
  };

  const manejarEliminarUsuario = async () => {
    limpiarAvisos();

    try {
      await eliminarUsuario(contactoId, token);
      if (onChatActualizado) {
        await onChatActualizado();
      } else {
        navigate('/contactos');
      }
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo eliminar el usuario'));
      setConfirmandoBaja(false);
    }
  };

  return (
    <div className="chatPanel" ref={panelRef}>
      <header className="chatHeader">
        <div>
          <h2>{nombreContactoReal}</h2>
          {descripcion && <p className="chat-descripcion">{descripcion}</p>}
        </div>
        <button type="button" className="btn-menu-chat" onClick={() => setMenuAbierto((prev) => !prev)}>⋮</button>
      </header>

      {menuAbierto && (
        <div className="chat-menu">
          {!estaBloqueado ? (
            <button type="button" onClick={manejarBloquearChat}>Bloquear chat</button>
          ) : (
            <p>Chat bloqueado</p>
          )}

          {esCreadorChat && (
            <form className="chat-config-form" onSubmit={manejarGuardarConfigChat}>
              <label>
                Descripción (opcional, 20-40 caracteres):
                <input type="text" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
              </label>
              <label>
                Color de fondo:
                <input
                  type="color"
                  value={color || COLOR_DEFECTO}
                  onChange={(e) => setColor(e.target.value)}
                />
              </label>

              <button type="button" onClick={() => setColor('')}>
                Restablecer color
              </button>
              <button type="submit">Guardar cambios</button>
            </form>
          )}
        </div>
      )}

      {esAdminConUsuarioComun && (
        <div className="admin-acciones">
          {!confirmandoBaja ? (
            <button type="button" onClick={() => setConfirmandoBaja(true)}>Eliminar usuario</button>
          ) : (
            <div className="confirmacion-baja">
              <span>¿Confirmás eliminar a {nombreContactoReal}?</span>
              <button type="button" onClick={manejarEliminarUsuario}>Confirmar</button>
              <button type="button" onClick={() => setConfirmandoBaja(false)}>Cancelar</button>
            </div>
          )}

          <button type="button" onClick={() => navigate(`/editar-usuario/${contactoId}`)}>Modificar password</button>

        </div>
      )}

      <div className="chatMensajes">
        {hayMasMensajes && (
          <button type="button" className="btn-cargar-anteriores" onClick={cargarMensajesAnteriores} disabled={cargandoAnteriores}>
            {cargandoAnteriores ? 'Cargando...' : 'Cargar mensajes anteriores'}
          </button>
        )}

        {mensajes.length === 0 ? (
          <p>Todavía no hay mensajes</p>
        ) : (
          <ul
            className="chatLista"
            ref={mensajesRef}
            onScroll={manejarScroll}
          >
            {mensajes.map((msg) => {
              const esPropio = Number(msg.enviado_por) !== Number(contactoId);
              const puedeEliminar = esPropio || esAdmin;

              return (
                <li key={msg.id} className={esPropio ? 'mensaje-propio' : 'mensaje-contacto'}>
                  <p>{msg.texto}</p>
                  <span>{msg.fecha_creacion}</span>
                  {puedeEliminar && (
                    <button type="button" className="btn-eliminar-mensaje" onClick={() => manejarEliminar(msg.id)}>Eliminar</button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {estaBloqueado ? (
          <p className="chat-bloqueado-aviso">Este chat está bloqueado. No se pueden enviar mensajes.</p>
        ) : contactoEsAdminReal == null ? (
          <p>No se puede enviar hasta identificar al contacto.</p>
        ) : esUsuarioComunConAdmin ? (
          <div className="chat-opciones-admin">
            <p>Solo podés enviar una de estas solicitudes al administrador:</p>
            <button type="button" onClick={() => enviarTexto('modificar password', 'No se pudo enviar la solicitud')}>modificar password</button>
            <button type="button" onClick={() => enviarTexto('dar de baja', 'No se pudo enviar la solicitud')}>dar de baja</button>
          </div>
        ) : (
          <form className="chat-form" onSubmit={manejarEnvio}>
            <input type="text" value={nuevoMensaje} onChange={(evento) => setNuevoMensaje(evento.target.value)} placeholder="Escribí un mensaje..." />
            <button type="submit">Enviar</button>
          </form>
        )}

        {error && <p className="chat-error">{error}</p>}
        {exito && <p className="chat-exito">{exito}</p>}
      </div>
    </div>
  );
}

export default ChatComponent;