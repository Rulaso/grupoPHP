import api from './api';

export async function obtenerUsuarios({ busqueda, orden, pagina, limite = 5, token }) {
    const respuesta = await api.get('/usuarios', {
        params: {
            search: busqueda,
            order: orden,
            limit: limite,
            offset: (pagina - 1) * limite,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return respuesta.data;
}

export async function iniciarSesion(datos) {
    const respuesta = await api.post('/login', datos);
    return respuesta.data;
}

export async function cerrarSesion() {
    const respuesta = await api.post('/logout');
    return respuesta.data;
}

export async function registrarUsuario(datos) {
    const respuesta = await api.post('/usuarios', datos);
    return respuesta.data;
}

export async function obtenerUsuario(id) {
    const respuesta = await api.get(`/usuarios/${id}`);
    return respuesta.data;
}

export async function editarUsuario(id, datos) {
    const respuesta = await api.put(`/usuarios/${id}`, datos);
    return respuesta.data;
}

export async function listarUsuarios(parametros = {}) {
    const respuesta = await api.get('/usuarios', {
        params: parametros
    });

    return respuesta.data;
}

export async function eliminarUsuario(id) {
    const respuesta = await api.delete(`/usuarios/${id}`);
    return respuesta.data;
}