import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(() => {
  const datos = sessionStorage.getItem('usuario');
  return datos ? JSON.parse(datos) : null;
  });

  const [token, setToken] = useState(() => {
    return sessionStorage.getItem('token');
  });

  function login(datosUsuario, nuevoToken) {
    sessionStorage.setItem(
      'usuario',
      JSON.stringify(datosUsuario)
    );

    sessionStorage.setItem('token', nuevoToken);

    setUsuario(datosUsuario);
    setToken(nuevoToken);
  }

  function actualizarUsuario(datosActualizados) {
    const usuarioActualizado = {
        ...usuario,
        ...datosActualizados
    };

    sessionStorage.setItem(
        'usuario',
        JSON.stringify(usuarioActualizado)
    );

    setUsuario(usuarioActualizado);
  }

  function logout() {
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('token');

    setUsuario(null);
    setToken(null);
  }
  useEffect(() => {

    function manejarSesionExpirada() {

        if (!sessionStorage.getItem('token')) {
            return;
        }

        sessionStorage.removeItem('usuario');
        sessionStorage.removeItem('token');

        setUsuario(null);
        setToken(null);

        toast.warning('La sesión venció o no es válida. Volvé a iniciar sesión');

        navigate('/login', { replace: true });
    }

    window.addEventListener('sesionExpirada', manejarSesionExpirada);

    return () => {
        window.removeEventListener('sesionExpirada', manejarSesionExpirada);
    };

  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{ 
        usuario,
        token,
        estaLogueado: Boolean(token),
        login,
        logout,
        actualizarUsuario
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}