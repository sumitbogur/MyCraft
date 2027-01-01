import axios from 'axios';

// Shared Axios instance; Vite proxies /api to http://localhost:5000 in dev
const api = axios.create({
  baseURL: '/api',
});

// Lightweight pending-request counter so NetworkLoadingIndicator can show LumaSpin
let pendingRequests = 0;

export function getPendingRequests() {
  return pendingRequests;
}

function emitPending() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('mycraft:network-pending', { detail: pendingRequests })
    );
  }
}

function startRequest(config) {
  if (config?.skipLoader) return;
  pendingRequests += 1;
  emitPending();
}

function endRequest(config) {
  if (config?.skipLoader) return;
  pendingRequests = Math.max(0, pendingRequests - 1);
  emitPending();
}

// Automatically attach JWT token if user is logged in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mycraft_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    startRequest(config);
    return config;
  },
  (error) => {
    endRequest(error?.config);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    endRequest(response?.config);
    return response;
  },
  (error) => {
    endRequest(error?.config);
    return Promise.reject(error);
  }
);

export default api;
