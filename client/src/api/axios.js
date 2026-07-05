import axios from "axios";

// baseURL is left as "/api" because vite.config.js proxies that path to the
// Express backend during development. In production, set VITE_API_URL and
// point it at your deployed backend, then prefix accordingly if needed.
const api = axios.create({
  baseURL: "/api",
});

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global handling: if the token is invalid/expired, clear storage so the
// user is sent back to the login screen on next protected action.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

export default api;
