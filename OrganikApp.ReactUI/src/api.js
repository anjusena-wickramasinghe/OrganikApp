import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5018/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status;
    console.error('API Error:', status, err.response?.data || err.message);
    if (status === 401) {
      localStorage.clear();
      window.location.href = '/admin-login';
    }
    return Promise.reject(err);
  }
);

export default api;
