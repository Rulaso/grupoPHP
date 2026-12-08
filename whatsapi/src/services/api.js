import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
    (respuesta) => {
        return respuesta;
    },
    (error) => {

        const tokenEnviado = error.config?.headers?.Authorization;
        const tokenActual = sessionStorage.getItem('token');

        if (
          error.response?.status === 401 &&
          error.response?.data?.token &&
          tokenEnviado
        ) {
          error.sesionExpirada = true;

          if (
            tokenActual &&
            tokenEnviado === `Bearer ${tokenActual}`
          ) {
            window.dispatchEvent(new Event('sesionExpirada'));
          }
        }

        return Promise.reject(error);
    }
);

export default api;

//api.interceptors.request.use añade automáticamente el token de autenticación a todas las peticiones cuando exista
