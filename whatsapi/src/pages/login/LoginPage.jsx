/*por ahora la parte que hay que arreglar es la funcion manejarSumbit, especialmente dentro del try, esa es la parte que da problemas 
porque el endpoint no envia ni el token ni el username, cuando se resuelva eso se deberia testear que cuando recibe los mensajes vaya 
por los caminos correctos y devuelva lo que tiene que devolver, aparte no estoy seguro de que sea un buen uso el console.log, la parte
de HTML esta bien y el resto de funciones son correctas

Por ahora lo que esta 100% funcional es verificación de al enviar, ambos campos se encuentren con datos y la respuesta si es que falta 
completar alguno
*/


import { useState } from 'react';
import axios from 'axios';

function LoginPage(){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const alCambiarUsername = (evento) => {
    setUsername(evento.target.value);
  };

  const alCambiarPassword = (evento) => {
    setPassword(evento.target.value);
  };

  const manejarSumbit = async (evento) => {
    evento.preventDefault();

    if ((username.trim() === '') || (password.trim() === '')) {
      setError('Deben completarse ambos campos para enviar');
      return;
    }

    setError('');
    console.log('Se envia el username y contraseña: ', username, ' ', password);

    try{
        const respuesta = await axios.post('http://localhost:80/login', {username, password});
        localStorage.setItem('token', respuesta.data.token);
        localStorage.setItem('username', respuesta.data.username ?? username);
    } catch (error){
        const mensajeBackend = error.response?.data?.message;
        setError(mensajeBackend || 'El username o la contraseña son incorrectos');

    }

  };


  return (
    <main>
      <section>
        <form onSubmit={manejarSumbit}>
          <label htmlFor="username">Nombre de usuario</label>
          <input 
            id="username"
            type="text"
            placeholder='@username'
            value={username} 
            onChange={alCambiarUsername}
          />

          <label htmlFor="password">Contraseña</label>
          <input 
            id="password"
            type="password" 
            placeholder='contraseña_1234' 
            value={password} 
            onChange={alCambiarPassword}
          />
          {error && <p className="texto-error">{error}</p>}
          <button type="submit">Enviar</button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage;

/*function LoginPage() {
  return <h2>Iniciar sesión</h2>;
}*/