import { useParams, useLocation } from 'react-router-dom';
import ChatComponent from '../../components/ChatComponent';

function ChatPage() {
  const { id } = useParams();
  const location = useLocation();
  const contacto = location.state?.contacto;

  return (
    <main className="chat-page">
      <ChatComponent
        contactoId={id}
        nombreContacto={contacto?.nombre ?? 'Chat'}
        contactoEsAdmin={Number(contacto?.is_admin) === 1}
      />
    </main>
  );
}

export default ChatPage;