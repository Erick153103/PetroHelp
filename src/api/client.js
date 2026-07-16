import axios from "axios";

// Cambia esto si tu backend corre en otra URL/puerto.
export const API_BASE_URL = "http://127.0.0.1:8000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
});

// Agrega el token guardado a cada peticion automaticamente.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("petrohelp_token");
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Si el token ya no es valido (401), cierra la sesion local.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("petrohelp_token");
      localStorage.removeItem("petrohelp_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default client;
