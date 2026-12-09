import api from './api';

export async function obtenerChats() {
    const respuesta = await api.get('/chats');
    return respuesta.data;
}

export async function obtenerHistorial(contactoId, cantidad, token, offset = 0) {
    const config = {
        params: offset > 0 ? { offset } : {},
    };

    const respuesta = await api.get(
        `/chats/${contactoId}/historia/${cantidad}`,
        config
    );

    return respuesta.data;
}

export async function enviarMensaje(contactoId, texto) {
    const body = {
        mensaje: texto,
    };

    const respuesta = await api.post(`/chats/${contactoId}`, body);
    return respuesta.data;
}

export async function eliminarMensaje(mensajeId) {
    const respuesta = await api.delete(`/mensajes/${mensajeId}`);
    return respuesta.data;
}

export async function actualizarChat(contactoId, datos) {
    const respuesta = await api.put(`/chats/${contactoId}`, datos);
    return respuesta.data;
}