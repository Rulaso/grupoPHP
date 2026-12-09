import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { obtenerChats } from '../../services/chatService';
import ChatComponent from '../../components/ChatComponent';
import '../../assets/styles/ContactosPage.css';

function ContactosPage() {
  const [chats, setChat] = useState([]);
  const [chatActivoId, setChatActivoId] = useState(null);
  const { token, estaLogueado } = useAuth();

  const chatActivo = chats.find(
    (item) =>
      Number(item.id_otro_usuario) === Number(chatActivoId) &&
      Number(item.esta_bloqueado) === 0
  );

  const buscarChats = useCallback(async () => {
    try {
      const data = await obtenerChats();
      setChat(data ?? []);
    } catch (error) {
      if (!error.sesionExpirada) {
        console.error('Error al obtener los chats: ', error);
      }
    }
  }, []);

  useEffect(() => {
    if (!estaLogueado) return;

    let activo = true;

    const cargarChats = async () => {
      try {
        const data = await obtenerChats();

        if (activo) {
          setChat(data ?? []);
        }
      } catch (error) {
        if (activo && !error.sesionExpirada) {
        console.error('Error al obtener los chats: ', error);
        }
      }
    };

    cargarChats();

    return () => {
      activo = false;
    };
  }, [token, estaLogueado]);

  const manejarClickChat = (item) => {
    if (Number(item.esta_bloqueado) === 0) {
      setChatActivoId(item.id_otro_usuario);
    }
  };

  return (
    <main className="contactos-page">
      <section className="contactos-sidebar">
        <ul className="contactos-lista">
          {chats.map((item) => (
            <li
              className={
                Number(item.esta_bloqueado)
                  ? 'listaChatsBloqueados'
                  : 'listaChats'
              }
              key={item.id}
              title={item.descripcion || 'Sin descripcion'}
              onClick={() => manejarClickChat(item)}
            >
              {item.nombre_otro_usuario}{' '}
              {item.ultimo_mensaje || 'Sin mensajes'}
            </li>
          ))}
        </ul>
      </section>

      <section className="contactos-chat-panel">
        {chatActivo ? (
          <ChatComponent
            key={chatActivo.id_otro_usuario}
            contactoId={chatActivo.id_otro_usuario}
            nombreContacto={chatActivo.nombre_otro_usuario}
            contactoEsAdmin={Number(chatActivo.otro_es_admin) === 1}
            chatInicial={chatActivo}
            onChatActualizado={buscarChats}
          />
        ) : (
          'Seleccione un chat'
        )}
      </section>
    </main>
  );
}

export default ContactosPage;