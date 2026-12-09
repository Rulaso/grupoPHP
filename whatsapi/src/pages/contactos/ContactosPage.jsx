import { useState, useEffect} from 'react';
import { useAuth } from '../../context/AuthContext';
import { obtenerChats } from '../../services/chatService';
import ChatComponent from '../../components/ChatComponent'
import '../../assets/styles/ContactosPage.css';

function ContactosPage(){
  const [chats, setChat] = useState([]);
  const [chatActivo, setChatActivo] = useState(null);
  const {token, estaLogueado} = useAuth();

  useEffect(() => {
      if(!estaLogueado) return;
      const buscarChats = async () => {
        try{
          const data = await obtenerChats(token);
          setChat(data ?? []);
        } catch (error){
          console.error('Error al obtener los chats: ', error);
        }
      }
      buscarChats();
  }, [token]);

  const manejarClickChat = (item) => {
    if (item.esta_bloqueado == 0){
      setChatActivo(item);
    }
  }
  
  return (
    <main className="contactos-page">
      <section className="contactos-sidebar">
        <ul className="contactos-lista">
          {chats.map((item) => (
          <li 
            className={Number(item.esta_bloqueado) ? 'listaChatsBloqueados' : 'listaChats'} 
            key={item.id} 
            title={item.descripcion ? item.descripcion : 'Sin descripcion'}
            onClick={() => manejarClickChat(item)}
          >
            {item.nombre_otro_usuario} {item.ultimo_mensaje ? item.ultimo_mensaje : 'Sin mensajes'} 
          </li>
          ))}
        </ul>
      </section>
      <section className="contactos-chat-panel">
          {chatActivo ? (<ChatComponent contactoId={chatActivo.id_otro_usuario} nombreContacto={chatActivo.nombre_otro_usuario}/>) : 'Seleccione un chat'}
      </section>
    </main>
  )
}
export default ContactosPage;