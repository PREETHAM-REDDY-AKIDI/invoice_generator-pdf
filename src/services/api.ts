import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* ─── Request interceptor: attach JWT token ─── */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ─── Response interceptor: handle 401 ─── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/* ─── Auth APIs ─── */
export const authAPI = {
  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
};

/* ─── Invoice APIs ─── */
export const invoiceAPI = {
  getAll: (params) => api.get('/invoice', { params }),
  getById: (id) => api.get(`/invoice/${id}`),
  create: (data) => api.post('/invoice', data),
  update: (id, data) => api.put(`/invoice/${id}`, data),
  delete: (id) => api.delete(`/invoice/${id}`),
  downloadPdf: (id) => api.get(`/invoice/${id}/pdf`, { responseType: 'blob' }),
};

export default api;
