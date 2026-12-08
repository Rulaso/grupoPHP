import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
//createContext Crea un contexto para compartir información
//useContext Permite acceder a la información de un contexto.
//useState Permite almacenar información que puede cambiar y actualizar la interfaz.
//useContext y useState se conocen como Hooks de React
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
//useState actualiza un estado e indica que debe actualizar la interfaz
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(() => {
  const datos = sessionStorage.getItem('usuario');
    //sessionStorage conserva los datos al recargar la pagina, solo almacena strings
    //useState pierde los datos al recargar la pagina
  return datos ? JSON.parse(datos) : null;
    //Los datos estan representados por un objeto JS, por lo que con stringify lo paso a string
    //JSON.parse convierte ese texto en objeto de nuevo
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
      value={{ //Con value se indica info y funciones a compartir con otros componentes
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