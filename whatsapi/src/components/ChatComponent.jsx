import { useState, useEffect } from 'react';
import { useAuth} from '../context/AuthContext';
import { obtenerHistorial } from '../services/chatService';

function ChatComponent ({ contactoId, nombreContacto}) {
    const [mensajes, setMensajes] = useState([]);
    const { token, estaLogueado } = useAuth();

    useEffect(() => {
        if (!estaLogueado || !contactoId) return;

        const cargarHistorial = async () => {
            try {
                const data = await obtenerHistorial(contactoId, 5, token);
                setMensajes(data ?? []);
            } catch (error) {
                console.error('Error al obtener el historial: ', error);
                setMensajes([]);
            }
        };

        cargarHistorial([]);
    }, [contactoId, token, estaLogueado]);

    return (
        <div className="chatPanel">
            <header className="chatHeader">
                <h2>{nombreContacto}</h2>
            </header>

            <div className="chatMensajes">
                {mensajes.length === 0 ? (<p>Todavia no hay mensajees</p>) : (
                    <ul>
                        {mensajes.map((msg) => (
                            <li key={msg.id}>
                                <p>{msg.texto}</p>
                                <span>{msg.created_at}</span>
                            </li>
                        ))}
                    </ul>)}
            </div>

        </div>
    )
}

export default ChatComponent;