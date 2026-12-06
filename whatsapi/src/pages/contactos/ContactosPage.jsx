import { useState, useEffect} from 'react';
import { useAuth } from '../../context/AuthContext';
import { obtenerChats } from '../../services/chatService';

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
  
  return (
    <main>
      <section>
        <ul>
          {chats.map((item) => (
          <li key={item.id} title={item.descripcion ? item.descripcion : 'Sin descripcion'}>
            {item.nombre_otro_usuario} {item.ultimo_mensaje ? item.ultimo_mensaje : 'Sin mensajes'} 
          </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
export default ContactosPage;