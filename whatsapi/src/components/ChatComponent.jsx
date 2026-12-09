import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { obtenerHistorial, enviarMensaje, eliminarMensaje, actualizarChat, obtenerChats } from '../services/chatService';
import { eliminarUsuario, modificarPasswordUsuario, obtenerUsuarios } from '../services/usuarioService';
import { validarMensaje, validarDescripcion, validarColor, validarPassword } from '../utils/validaciones';
import '../assets/styles/ChatComponent.css';

const COLOR_DEFECTO = '#fff9c4';
const LIMITE_MENSAJES = 5;

const esVerdadero = (valor) => valor === true || valor === 'true' || Number(valor) === 1;

const obtenerMensajeError = (err, mensajePorDefecto) => {
  const dataError = err.response?.data;
  return dataError?.mensaje || dataError?.message || dataError?.Message || mensajePorDefecto;
};

function ChatComponent({ contactoId, nombreContacto, contactoEsAdmin = false, esCreador = false, chatInicial = null }) {
  const { token, estaLogueado, usuario } = useAuth();
  const navigate = useNavigate();
  const panelRef = useRef(null);

  const valorAdminContexto = usuario?.is_admin ?? usuario?.isAdmin ?? usuario?.es_admin;
  const tieneAdminEnContexto = valorAdminContexto !== undefined;
  const esAdminDesdeContexto = esVerdadero(valorAdminContexto);
  const tieneRolContactoInicial = chatInicial?.otro_es_admin !== undefined;
  const contactoEsAdminInicial = tieneRolContactoInicial
    ? esVerdadero(chatInicial.otro_es_admin)
    : esVerdadero(contactoEsAdmin);

  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [hayMasMensajes, setHayMasMensajes] = useState(false);
  const [cargandoAnteriores, setCargandoAnteriores] = useState(false);

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [estaBloqueado, setEstaBloqueado] = useState(esVerdadero(chatInicial?.esta_bloqueado));
  const [descripcion, setDescripcion] = useState(chatInicial?.descripcion ?? '');
  const [color, setColor] = useState(chatInicial?.color || COLOR_DEFECTO);
  const [esCreadorChat, setEsCreadorChat] = useState(Boolean(esCreador));

  const [confirmandoBaja, setConfirmandoBaja] = useState(false);
  const [mostrarFormPassword, setMostrarFormPassword] = useState(false);
  const [nuevaPassword, setNuevaPassword] = useState('');

  const [esAdmin, setEsAdmin] = useState(esAdminDesdeContexto);
  const [contactoEsAdminReal, setContactoEsAdminReal] = useState(contactoEsAdminInicial);

  const esUsuarioComunConAdmin = !esAdmin && contactoEsAdminReal;
  const esAdminConUsuarioComun = esAdmin && !contactoEsAdminReal;

  const limpiarAvisos = useCallback(() => {
    setError('');
    setExito('');
  }, []);

  const aplicarDatosChat = useCallback((chat, creador = false) => {
    setEstaBloqueado(esVerdadero(chat?.esta_bloqueado));
    setDescripcion(chat?.descripcion ?? '');
    setColor(chat?.color || COLOR_DEFECTO);
    setEsCreadorChat(Boolean(creador));
  }, []);

  const recargarMensajes = useCallback(async (cantidad = LIMITE_MENSAJES) => {
    const data = await obtenerHistorial(contactoId, cantidad, token);
    const lista = data ?? [];
    setMensajes(lista);
    setHayMasMensajes(lista.length === cantidad);
  }, [contactoId, token]);

  useEffect(() => {
    limpiarAvisos();
    setNuevoMensaje('');
    setMenuAbierto(false);
    setConfirmandoBaja(false);
    setMostrarFormPassword(false);
    setNuevaPassword('');

    if (!estaLogueado || !contactoId) {
      setMensajes([]);
      setHayMasMensajes(false);
      return;
    }

    let activo = true;

    const cargarHistorial = async () => {
      try {
        const data = await obtenerHistorial(contactoId, LIMITE_MENSAJES, token);
        if (!activo) return;
        const lista = data ?? [];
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
  }, [contactoId, token, estaLogueado, limpiarAvisos]);

  useEffect(() => {
    if (chatInicial) {
      aplicarDatosChat(chatInicial, esCreador);
      return;
    }

    if (!estaLogueado || !contactoId) {
      aplicarDatosChat(null, false);
      return;
    }

    let activo = true;

    const cargarDatosChat = async () => {
      try {
        const chats = await obtenerChats(token);
        if (!activo) return;
        const chatActual = (chats ?? []).find((c) => Number(c.id_otro_usuario) === Number(contactoId));
        aplicarDatosChat(chatActual, Boolean(chatActual) && Number(chatActual.creado_por) !== Number(contactoId));
      } catch (err) {
        if (!activo) return;
        console.error('Error al obtener los datos del chat: ', err);
      }
    };

    cargarDatosChat();

    return () => {
      activo = false;
    };
  }, [contactoId, chatInicial, esCreador, estaLogueado, token, aplicarDatosChat]);

  useEffect(() => {
    setEsAdmin(esAdminDesdeContexto);
    setContactoEsAdminReal(contactoEsAdminInicial);

    if (!estaLogueado || !contactoId) return;
    if (tieneAdminEnContexto && tieneRolContactoInicial) return;

    let activo = true;

    const cargarRoles = async () => {
      try {
        const data = await obtenerUsuarios({ busqueda: '', orden: 'asc', pagina: 1, limite: 100, token });
        if (!activo) return;
        const listaUsuarios = data?.usuarios ?? (Array.isArray(data) ? data : []);

        if (listaUsuarios.length > 0 && listaUsuarios[0].cantidad_chats !== undefined) {
          setEsAdmin(true);
        } else if (!tieneAdminEnContexto) {
          setEsAdmin(false);
        }

        const contactoEncontrado = listaUsuarios.find((u) => Number(u.id) === Number(contactoId));
        if (contactoEncontrado) {
          setContactoEsAdminReal(esVerdadero(contactoEncontrado.is_admin));
        }
      } catch (err) {
        if (!activo) return;
        console.error('Error al verificar los roles del chat: ', err);
      }
    };

    cargarRoles();

    return () => {
      activo = false;
    };
  }, [contactoId, esAdminDesdeContexto, tieneAdminEnContexto, tieneRolContactoInicial, contactoEsAdminInicial, estaLogueado, token]);

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.style.setProperty('--chat-bg', color || COLOR_DEFECTO);
    }
  }, [color]);

  const cargarMensajesAnteriores = async () => {
    if (cargandoAnteriores || !hayMasMensajes) return;

    setCargandoAnteriores(true);
    setError('');

    try {
      const data = await obtenerHistorial(contactoId, LIMITE_MENSAJES, token, mensajes.length);
      const anteriores = data ?? [];

      if (anteriores.length < LIMITE_MENSAJES) {
        setHayMasMensajes(false);
      }

      if (anteriores.length > 0) {
        setMensajes((prev) => {
          const idsExistentes = new Set(prev.map((m) => m.id));
          const sinDuplicados = anteriores.filter((m) => !idsExistentes.has(m.id));
          return [...sinDuplicados, ...prev];
        });
      }
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudieron cargar los mensajes anteriores'));
    } finally {
      setCargandoAnteriores(false);
    }
  };

  const enviarTexto = async (texto, mensajeError) => {
    limpiarAvisos();

    try {
      const esPrimerMensaje = mensajes.length === 0;
      await enviarMensaje(contactoId, texto, token);
      if (esPrimerMensaje) setEsCreadorChat(true);

      const cantidadARecargar = Math.max(LIMITE_MENSAJES, mensajes.length + 1);
      await recargarMensajes(cantidadARecargar);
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
      const payload = {};
      if (descripcionLimpia !== '') payload.descripcion = descripcionLimpia;
      if (color !== '') payload.color = color;

      await actualizarChat(contactoId, payload, token);
      setDescripcion(descripcionLimpia);
      setMenuAbierto(false);
      setExito('Configuración del chat actualizada.');
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo actualizar el chat'));
    }
  };

  const manejarEliminarUsuario = async () => {
    limpiarAvisos();

    try {
      await eliminarUsuario(contactoId, token);
      navigate('/');
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo eliminar el usuario'));
      setConfirmandoBaja(false);
    }
  };

  const manejarModificarPassword = async (evento) => {
    evento.preventDefault();
    limpiarAvisos();

    const erroresPass = validarPassword(nuevaPassword);
    if (erroresPass.length > 0) {
      setError(erroresPass[0]);
      return;
    }

    try {
      await modificarPasswordUsuario(contactoId, nuevaPassword, token);
      setNuevaPassword('');
      setMostrarFormPassword(false);
      setExito('Contraseña modificada correctamente.');
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo modificar la contraseña'));
    }
  };

  return (
    <div className="chatPanel" ref={panelRef}>
      <header className="chatHeader">
        <div>
          <h2>{nombreContacto}</h2>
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
                Descripción (20-40 caracteres):
                <input type="text" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
              </label>
              <label>
                Color de fondo:
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </label>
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
              <span>¿Confirmás eliminar a {nombreContacto}?</span>
              <button type="button" onClick={manejarEliminarUsuario}>Confirmar</button>
              <button type="button" onClick={() => setConfirmandoBaja(false)}>Cancelar</button>
            </div>
          )}

          <button type="button" onClick={() => setMostrarFormPassword((prev) => !prev)}>Modificar password</button>

          {mostrarFormPassword && (
            <form onSubmit={manejarModificarPassword}>
              <input type="password" value={nuevaPassword} onChange={(e) => setNuevaPassword(e.target.value)} placeholder="Nueva contraseña..." />
              <button type="submit">Guardar password</button>
            </form>
          )}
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
          <ul className="chatLista">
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