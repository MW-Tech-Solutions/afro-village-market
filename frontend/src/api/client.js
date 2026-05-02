import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost/afrovillage_market/backend/public',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const isAdminRequest = config.url?.startsWith('/admin');
  const token = isAdminRequest
    ? localStorage.getItem('afro_admin_token')
    : localStorage.getItem('afro_token') || localStorage.getItem('afro_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
