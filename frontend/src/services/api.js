import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export const newsAPI = {
  verifyNews: async (data) => {
    const response = await api.post('/news/verify', data);
    return response.data;
  },

  getDailyNews: async (params = {}) => {
    const response = await api.get('/news/daily', { params });
    return response.data;
  },

  getNewsById: async (id) => {
    const response = await api.get(`/news/${id}`);
    return response.data;
  },

  searchNews: async (params) => {
    const response = await api.get('/news/search', { params });
    return response.data;
  },

  reportNews: async (data) => {
    const response = await api.post('/news/report', data);
    return response.data;
  },

  fetchDailyNews: async () => {
    const response = await api.post('/news/fetch-daily');
    return response.data;
  },
};

export const adminAPI = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getSources: async () => {
    const response = await api.get('/admin/sources');
    return response.data;
  },

  updateSourceCredibility: async (sourceId, credibility) => {
    const response = await api.put(`/admin/sources/${sourceId}/credibility`, { credibility });
    return response.data;
  },
};

export default api;
