import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 15000,
});

// Attach token
API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  me: () => API.get('/auth/me'),
};

export const employeeAPI = {
  getAll: (params) => API.get('/employees', { params }),
  getTeams: () => API.get('/employees/teams'),
  create: (data) => API.post('/employees', data),
  update: (id, data) => API.put(`/employees/${id}`, data),
  delete: (id) => API.delete(`/employees/${id}`),
};

export const rosterAPI = {
  get: (year, month) => API.get('/roster', { params: { year, month } }),
  updateShift: (data) => API.post('/roster/shift', data),
  bulkUpdate: (data) => API.post('/roster/bulk', data),
  summary: (year, month) => API.get('/roster/summary', { params: { year, month } }),
};

export const contactAPI = {
  getAll: (params) => API.get('/contacts', { params }),
  create: (data) => API.post('/contacts', data),
  update: (id, data) => API.put(`/contacts/${id}`, data),
  delete: (id) => API.delete(`/contacts/${id}`),
};

export const dashboardAPI = {
  get: () => API.get('/dashboard'),
};

export default API;
