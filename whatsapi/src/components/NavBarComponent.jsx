import { Link, useNavigate } from 'react-router-dom';
//Link	Cuando el usuario pulsa sobre un enlace.
//useNavigate Cuando queremos navegar después de ejecutar una acción.
import { toast } from 'react-toastify';
//React Toastify lo usamos en lugar de alert()
import { useAuth } from '../context/AuthContext'; 
import '../assets/styles/NavBar.css';

function NavBarComponent() {

  const { usuario, estaLogueado, logout } = useAuth();
  const navigate = useNavigate(); //Funcion para cambiar de pagina

  function handleLogout() {
    logout(); //Elimina el usuario y el token de la sesion local
    toast.success('Sesión cerrada correctamente'); //Muestra notificacion
    navigate('/'); //Regresa a la pagina principal
  }

  return (
    <nav className="navbar">
      {estaLogueado ? ( //Contenido para users autenticados
      //<> vacio para agrupar elementos sin añadir etiqueta HTML y sin usar div(
      // ?.  --------> Permite acceder a una propiedad sin provocar error por null o undefined.  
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
      ) : ( //Contenido para users no autenticados
        <>
          <Link to="/registro">Registro</Link>
          <Link to="/login">Login</Link>
        </>
      )}
    </nav>
    //Se usa button onClick={handleLogout} sin el () para que se ejecute cuando se pulse el boton
    //Si se usara onClick={handleLogout()} se ejecutaria durante el renderizado
  );
}

export default NavBarComponent;