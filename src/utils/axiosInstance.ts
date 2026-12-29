import axios from 'axios';
import { compressImage } from './compressImage';
import { API_URL } from './config';

const axiosInstance = axios.create({
  baseURL: API_URL,
});

// Intercepteur pour injecter le token dans chaque requête
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Les photos envoyées depuis l'admin sont allégées avant l'envoi
axiosInstance.interceptors.request.use(async (config) => {
  if (config.data instanceof FormData && /\/admin\/media\/\w+\/image$/.test(config.url ?? '')) {
    const file = config.data.get('file');
    if (file instanceof File) config.data.set('file', await compressImage(file));
  }
  return config;
});

// Intercepteur pour gérer les erreurs 401 (token expiré)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // On vide le token s'il est expiré
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      // Redirection automatique vers login si on n'y est pas déjà
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
