import axios from 'axios';

// Shared Axios instance; Vite proxies /api to http://localhost:5000 in dev
const api = axios.create({
  baseURL: '/api',
});

// Automatically attach JWT token if user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mycraft_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
