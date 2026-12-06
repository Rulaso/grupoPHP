import axios from 'axios';

const API_URL = 'http://localhost:80';

export async function obtenerChats(token) {
  const config = { headers: token ? { Authorization: `Bearer ${token}` } : {}, };
  const respuesta = await axios.get(`${API_URL}/chats`, config);
  return respuesta.data;
}