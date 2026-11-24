import { Link } from 'react-router-dom'; 
//Sirve para navegar por rutaas de la app en React sin que se recargue toda la pag

import '../assets/styles/Header.css';

function HeaderComponent() {
  return (
    <header className="header">
      <Link to="/" className="header-logo">
        <span className="logo">💬</span>
        <h1>WhatsAPI</h1>
      </Link>
    </header>
  );
}

export default HeaderComponent;