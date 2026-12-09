import axios from 'axios';
import { validarMensaje } from '../utils/validaciones';

const API_URL = 'http://localhost:80';

export async function obtenerChats(token) {
  const config = { headers: token ? { Authorization: `Bearer ${token}` } : {}, };
  const respuesta = await axios.get(`${API_URL}/chats`, config);
  return respuesta.data;
}

export async function obtenerHistorial(contactoId, cantidad, token, offset = 0) {
  const config = {
    params: offset > 0 ? { offset } : {},
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };

  const respuesta = await axios.get(`${API_URL}/chats/${contactoId}/historia/${cantidad}`, config );
  return respuesta.data;
}

export async function enviarMensaje(contactoId, texto, token) {
  const config = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };

  const body = {
    mensaje: texto,
  };

  const respuesta = await axios.post( `${API_URL}/chats/${contactoId}`, body, config );
  return respuesta.data;
}

export async function eliminarMensaje(mensajeId, token) {
  const config = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };

  const respuesta = await axios.delete(
    `${API_URL}/mensajes/${mensajeId}`,
    config
  );

  return respuesta.data;
}

export async function actualizarChat(contactoId, datos, token) {
  const config = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
  const respuesta = await axios.put(`${API_URL}/chats/${contactoId}`, datos, config );
  return respuesta.data;
}