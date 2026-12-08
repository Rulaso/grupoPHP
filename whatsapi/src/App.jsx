
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';

import LayoutComponent from './components/LayoutComponent';
import ProtectedRoute from './components/ProtectedRoute';

import StatPage from './pages/stat/StatPage';
import RegistroPage from './pages/registro/RegistroPage';
import LoginPage from './pages/login/LoginPage';
import EditarUsuarioPage from './pages/editarUsuario/EditarUsuarioPage';
import ContactosPage from './pages/contactos/ContactosPage';
import ChatPage from './pages/chat/ChatPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>
          <Route path="/" element={<LayoutComponent />}>

            {/* Rutas públicas */}

            <Route index element={<StatPage />} />

            <Route
              path="registro"
              element={<RegistroPage />}
            />

            <Route
              path="login"
              element={<LoginPage />}
            />

            {/* Rutas privadas */}

            <Route element={<ProtectedRoute />}>

              <Route
                path="editar-usuario"
                element={<EditarUsuarioPage />}
              />

              <Route
                path="editar-usuario/:id"
                element={<EditarUsuarioPage />}
              />

              <Route
                path="contactos"
                element={<ContactosPage />}
              />

              <Route
                path="chat/:id"
                element={<ChatPage />}
              />

            </Route>

            {/* Ruta inexistente */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Route>
        </Routes>

        <ToastContainer
          position="bottom-right"
          autoClose={7000}
          pauseOnHover
          closeOnClick={false}
          newestOnTop={false}
        />

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;


/*
Todos los componentes dentro de AuthProvider acceden a la autenticacion.
ToastContainer muestra las notificaciones que generamos mediante toast.
BrowserRouter	Habilita la navegación mediante URL.
Elemento	Función
BrowserRouter	Habilita la navegación mediante URL.
Routes	Agrupa las rutas de la aplicación.
Route	Define qué componente mostrar en una ruta.
path	Indica la dirección de la ruta.
element	Indica qué elemento renderizar.
index	Define el contenido predeterminado de una ruta padre.
Outlet	Indica dónde mostrar el contenido de las rutas hijas. 
Los dos puntos de chat/:id indican que id es un parámetro dinámico.
path="*" * funciona como una ruta comodín. Si el usuario introduce una dirección que no existe, será redirigido a la página principal.
*/