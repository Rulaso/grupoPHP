/*por ahora la parte que hay que arreglar es la funcion manejarSumbit, especialmente dentro del try, esa es la parte que da problemas 
porque el endpoint no envia ni el token ni el username, cuando se resuelva eso se deberia testear que cuando recibe los mensajes vaya 
por los caminos correctos y devuelva lo que tiene que devolver, aparte no estoy seguro de que sea un buen uso el console.log, la parte
de HTML esta bien y el resto de funciones son correctas

Por ahora lo que esta 100% funcional es verificación de al enviar, ambos campos se encuentren con datos y la respuesta si es que falta 
completar alguno
*/


import { useState } from 'react';
import { iniciarSesion } from '../../services/usuarioService';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../assets/styles/Login.css';

function LoginPage(){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const alCambiarUsername = (evento) => {
    setUsername(evento.target.value);
  };

  const alCambiarPassword = (evento) => {
    setPassword(evento.target.value);
  };

  const manejarSumbit = async (evento) => {
    evento.preventDefault();

    if (username.trim() === '' || password.trim() === '') {
      toast.error('Deben completarse ambos campos para enviar');
      return;
    }

    try{
      const respuesta = await iniciarSesion({username, password});
      login(respuesta.usuario, respuesta.token);

      toast.success(respuesta.Message || 'Sesión iniciada correctamente');
      navigate('/');
    } catch (error){
      const respuesta = error.response?.data;

      if (respuesta?.username) {
        toast.error(respuesta.username);
      } else if (respuesta?.password) {
        toast.error(respuesta.password);
      } else {
        toast.error('No se pudo iniciar sesión');
      }
    }

  };


  
return (
    <div className="login-contenedor">
        <h2>Iniciar sesión</h2>

        <form className="login-formulario" onSubmit={manejarSumbit}>

            <div className="login-campo">
                <label htmlFor="username">Nombre de usuario</label>
                <input
                    id="username"
                    type="text"
                    placeholder='@username'
                    value={username}
                    onChange={alCambiarUsername}
                />
            </div>

            <div className="login-campo">
                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    placeholder='contraseña_1234'
                    value={password}
                    onChange={alCambiarPassword}
                />
            </div>

            <button type="submit">Enviar</button>

        </form>
    </div>
)

}

export default LoginPage;

/*function LoginPage() {
  return <h2>Iniciar sesión</h2>;
}*/