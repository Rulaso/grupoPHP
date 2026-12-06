

import { useState } from 'react';
import { toast } from 'react-toastify';

import {
    validarUsername,
    validarNombre,
    validarPassword
} from '../../utils/validaciones';

import { registrarUsuario } from '../../services/usuarioService';
import { useNavigate } from 'react-router-dom';
import '../../assets/styles/Registro.css';

function RegistroPage() {

    const [username, setUsername] = useState('');
    const [nombre, setNombre] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    async function handleSubmit(e) {
    e.preventDefault();

    const erroresUsername = validarUsername(username);
    const erroresNombre = validarNombre(nombre);
    const erroresPassword = validarPassword(password);

    if (erroresUsername.length > 0) {
        toast.error('Username: ' + erroresUsername.join('. '));
    }

    if (erroresNombre.length > 0) {
        toast.error('Nombre: ' + erroresNombre.join('. '));
    }

    if (erroresPassword.length > 0) {
        toast.error('Contraseña: ' + erroresPassword.join('. '));
    }

    if (
        erroresUsername.length > 0 ||
        erroresNombre.length > 0 ||
        erroresPassword.length > 0
    ) {
        return;
}

    const datos = {
        username,
        nombre,
        password
    };

    try {
        const respuesta = await registrarUsuario(datos);

        toast.success(respuesta.message || 'Usuario registrado correctamente');

        navigate('/login');

    } catch (error) {
        const respuesta = error.response?.data;

        if (respuesta?.username) {
            toast.error(respuesta.username);
        } else if (respuesta?.nombre) {
            toast.error(respuesta.nombre);
        } else if (respuesta?.password) {
            toast.error(respuesta.password);
        } else {
            toast.error('No se pudo registrar el usuario');
        }
    }
}

    return (
        <div className="registro-contenedor">
            <h2>Registro de usuario</h2>

            <form
                className="registro-formulario"
                onSubmit={handleSubmit}
            >

                <div className="registro-campo">
                    <label htmlFor="username">
                        Nombre de usuario
                    </label>

                    <input
                        type="text"
                        id="username"
                        placeholder="@usuario123"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                </div>

                <div className="registro-campo">
                    <label htmlFor="nombre">
                        Nombre
                    </label>

                    <input
                        type="text"
                        id="nombre"
                        placeholder="Ingresá tu nombre"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                    />
                </div>

                <div className="registro-campo">
                    <label htmlFor="password">
                        Contraseña
                    </label>

                    <input
                        type="password"
                        id="password"
                        placeholder="Ingresá tu contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button type="submit">
                    Registrarse
                </button>

            </form>
        </div>
    );
}

export default RegistroPage;



// Los tres puntos (...) se denominan spread operator, permiten combinar los elementos de varios arrays en uno solo.