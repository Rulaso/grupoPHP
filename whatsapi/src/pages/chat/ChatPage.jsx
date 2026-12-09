import { useParams, useLocation } from 'react-router-dom';
import ChatComponent from '../../components/ChatComponent';

function ChatPage() {
  const { id } = useParams();
  const location = useLocation();
  const contacto = location.state?.contacto;

  return (
    <main className="chat-page">
      <ChatComponent
        key={id}
        contactoId={id}
        nombreContacto={contacto?.nombre ?? 'Chat'}
        contactoEsAdmin={
          contacto?.is_admin != null
          ? Number(contacto.is_admin) === 1
          : undefined
        }
      />
    </main>
  );
}

export default ChatPage;