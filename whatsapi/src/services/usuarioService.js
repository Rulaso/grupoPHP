import axios from 'axios';

const API_URL = 'http://localhost:80';

export async function obtenerUsuarios({ busqueda, orden, pagina, limite = 5, token }) {
  const config = {
    params: {
      search: busqueda,
      order: orden,
      limit: limite,
      offset: (pagina - 1) * limite,
    },
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };

  const respuesta = await axios.get(`${API_URL}/usuarios`, config);
  return respuesta.data;
}