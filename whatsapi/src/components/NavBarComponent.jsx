import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext'; 
import '../assets/styles/NavBar.css';
import { cerrarSesion } from '../services/usuarioService';

function NavBarComponent() {

  const { usuario, estaLogueado, logout } = useAuth();
  const navigate = useNavigate(); 

  async function handleLogout() {

    let sesionExpirada = false;

    try {
        const respuesta = await cerrarSesion();

        toast.success(
            respuesta.Message || 'Sesión cerrada correctamente'
        );

    } catch (error) {

        if (error.sesionExpirada) {
            sesionExpirada = true;

        } else {
            toast.warning(
                'No se pudo cerrar la sesión en el servidor. Se cerró la sesión local.'
            );
        }

    } finally {

        if (!sesionExpirada) {
            logout();
            navigate('/');
        }
    }
  }

  return (
    <nav className="navbar">
      {estaLogueado ? (
        <>
          <span className="navbar-saludo">
            Hola, {usuario?.nombre} 
          </span>

          <Link to="/contactos">Mis chats</Link>

          <Link to="/editar-usuario">
            Editar usuario
          </Link>

          <button onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : ( 
        <>
          <Link to="/registro">Registro</Link>
          <Link to="/login">Login</Link>
        </>
      )}
    </nav>
  );
}

export default NavBarComponent;