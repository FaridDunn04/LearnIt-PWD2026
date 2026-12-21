import api from './api';

// Ubah menjadi false agar langsung terhubung ke server backend & database MySQL
const USE_MOCK_AUTH = false;

export const authService = {
  register: async (payload) => {
    const response = await api.post('/auth/register', payload);
    return response.data;
  },

  login: async (payload) => {
    const response = await api.post('/auth/login', payload);
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};