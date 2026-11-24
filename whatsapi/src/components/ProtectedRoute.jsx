import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute() {
  const { estaLogueado } = useAuth();

  if (!estaLogueado) {
    return <Navigate to="/login" replace />;
  }
  //si no esta logeado no guarda la direccion que dio error por falta de autenticacion por replace

  return <Outlet />;
  //si esta logeado, muestra el componente que corresponde a la ruta solicitada
}

export default ProtectedRoute;

//Este componente comprueba si el usuario inicio sesion antes de permitirle acceder
//a una pagina privada
