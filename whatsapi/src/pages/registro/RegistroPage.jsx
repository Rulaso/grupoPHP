
import { useState } from 'react';

function RegistroPage() {

    const [username, setUsername] = useState('');
    const [nombre, setNombre] = useState('');
    const [password, setPassword] = useState('');

    return (
        <div className="registro-contenedor">
            <h2>Registro de usuario</h2>

            <form className="registro-formulario">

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
