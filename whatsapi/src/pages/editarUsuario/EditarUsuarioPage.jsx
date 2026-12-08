import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    obtenerUsuario,
    editarUsuario
} from '../../services/usuarioService';
import { toast } from 'react-toastify';
import {
    validarNombre,
    validarPassword,
    validarRepetirPassword
} from '../../utils/validaciones';
import '../../assets/styles/EditarUsuario.css';

function EditarUsuarioPage() {

  const { usuario, actualizarUsuario } = useAuth();
  const { id } = useParams();

  const idUsuario = Number(id ?? usuario.id);

  const esAdmin = Number(usuario.is_admin) === 1;

  const esUsuarioPropio = idUsuario === Number(usuario.id);

  const idValido =
    Number.isSafeInteger(idUsuario) &&
    idUsuario > 0 &&
    (id === undefined || /^\d+$/.test(id));

  const tienePermiso = esUsuarioPropio || esAdmin;

  const [nombre, setNombre] = useState('');

  const [esPublico, setEsPublico] = useState(false);
  const [password, setPassword] = useState('');
  const [repetirPassword, setRepetirPassword] = useState('');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(false);
  const [idCargado, setIdCargado] = useState(null);

  useEffect(() => {
    if (!idValido || !tienePermiso) {
        return;
    }

    let activo = true;

    async function cargarDatos() {
        setCargando(true);
        setErrorCarga(false);
        setPassword('');
        setRepetirPassword('');

        try {
            const datos = await obtenerUsuario(idUsuario);

            if (activo) {

                if (!datos || typeof datos.nombre !== 'string' ||
                    ![0, 1, '0', '1'].includes(datos.es_publico)) {

                    setErrorCarga(true);
                    toast.error('El usuario no existe o sus datos no están disponibles');
                    return;
                }
                
                setNombre(datos.nombre);
                setEsPublico(Number(datos.es_publico) === 1);
                setIdCargado(idUsuario);
            }

        } catch (error) {
            if (activo) {
                setErrorCarga(true);

                if (!error.sesionExpirada) {
                    const datosError = error.response?.data;

                    if (!error.response) {
                        toast.error(
                        'No se pudo establecer conexión con el servidor'
                        );
                    } else if (datosError?.user_id) {
                        toast.error(datosError.user_id);
                    } else {
                        toast.error(
                        'No se pudieron cargar los datos del usuario'
                        );
                    }
                }
            }
        } finally {

            if (activo) {
                setCargando(false);
            }
        }
    }

    cargarDatos();

    return () => {
        activo = false;
    };

  }, [idUsuario, idValido, tienePermiso]);

  async function manejarSubmit(event) {
    event.preventDefault();

    if (!idValido || !tienePermiso ||
        cargando || errorCarga ||
        idCargado !== idUsuario) {
        return;
    }

    const erroresNombre = validarNombre(nombre);
    let erroresPassword = [];
    let erroresRepetirPassword = [];

    if (password !== '' || repetirPassword !== '') {
        erroresPassword = validarPassword(password);
        erroresRepetirPassword = validarRepetirPassword(
            password,
            repetirPassword
        );
    }

    if (erroresNombre.length > 0) {
        toast.error('Nombre: ' + erroresNombre.join('. '));
    }

    if (erroresPassword.length > 0) {
        toast.error('Contraseña: ' + erroresPassword.join('. '));
    }

    if (erroresRepetirPassword.length > 0) {
        toast.error(
            'Repetir contraseña: ' +
            erroresRepetirPassword.join('. ')
        );
    }

    if (
        erroresNombre.length > 0 ||
        erroresPassword.length > 0 ||
        erroresRepetirPassword.length > 0
    ) {
        return;
    }
    const datos = {
    nombre: nombre.trim(),
    es_publico: esPublico ? 1 : 0
    };

    if (password !== '') {
        datos.password = password;
    }

    setGuardando(true);

    try {
        const respuesta = await editarUsuario(idUsuario, datos);

        if (esUsuarioPropio) {
            actualizarUsuario({
            nombre: datos.nombre,
            es_publico: datos.es_publico
            });
        }

        toast.success(
        respuesta.message || 'Datos actualizados correctamente'
        );

        setPassword('');
        setRepetirPassword('');

    } catch (error) {
        if (error.sesionExpirada) {
            return;
        }

        const datosError = error.response?.data;

        if (!error.response) {
            toast.error('No se pudo establecer conexión con el servidor');
        } else if (datosError?.nombre) {
            toast.error(datosError.nombre);
        } else if (datosError?.password) {
            toast.error(datosError.password);
        } else if (datosError?.es_publico) {
            toast.error(datosError.es_publico);
        } else if (datosError?.user_id) {
            toast.error(datosError.user_id);
        } else {
            toast.error('No se pudieron actualizar los datos');
        }
    } finally {
        setGuardando(false);
    }
  }

  if (!idValido) {
    return <p>El identificador del usuario no es válido.</p>;
  }

  if (!tienePermiso) {
    return <p>No tenés permisos para editar este usuario.</p>;
  }

  if (errorCarga && !cargando) {
    return <p>No se pudieron cargar los datos del usuario.</p>;
  }

  if (cargando || idCargado !== idUsuario) {
    return <p>Cargando datos del usuario...</p>;
  }

  return (
    <div className="editar-usuario-contenedor">

        <h2>
            {esUsuarioPropio
            ? 'Editar mi usuario'
            : 'Editar otro usuario'}
        </h2>

        <form
            className="editar-usuario-formulario"
            onSubmit={manejarSubmit}
        >

            <div className="editar-usuario-campo">
                <label htmlFor="nombre">Nombre</label>
                <input
                    type="text"
                    id="nombre"
                    placeholder="Ingresá tu nombre"
                    value={nombre}
                    onChange={(event) => setNombre(event.target.value)}
                />
            </div>

            <div className="editar-usuario-checkbox">
                <input
                    type="checkbox"
                    id="esPublico"
                    checked={esPublico}
                    onChange={(event) => setEsPublico(event.target.checked)}
                />
                <label htmlFor="esPublico">
                    Usuario público
                </label>
            </div>

            <div className="editar-usuario-campo">
                <label htmlFor="password">
                    Nueva contraseña
                </label>
                <input
                    type="password"
                    id="password"
                    placeholder="Ingresá una nueva contraseña"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />
            </div>

            <div className="editar-usuario-campo">
                <label htmlFor="repetirPassword">
                    Repetir contraseña
                </label>
                <input
                    type="password"
                    id="repetirPassword"
                    placeholder="Repetí la nueva contraseña"
                    value={repetirPassword}
                    onChange={(event) => setRepetirPassword(event.target.value)}
                />
            </div>

            <button type="submit" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>

        </form>

    </div>
  );
}

export default EditarUsuarioPage;