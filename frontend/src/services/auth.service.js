import api from './api';

export const authService = {
  requestRegisterOtp: async (payload) => {
    const response = await api.post('/auth/register/request-otp', payload);
    return response.data;
  },

  verifyRegisterOtp: async (payload) => {
    const response = await api.post('/auth/register/verify-otp', payload);
    return response.data;
  },

  googleAuth: async (credential) => {
    const response = await api.post('/auth/google', { credential });
    return response.data;
  },

  login: async (payload) => {
    const response = await api.post('/auth/login', payload);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (payload) => {
    const response = await api.patch('/auth/profile', payload);
    return response.data;
  },

  changePassword: async (payload) => {
    const response = await api.patch('/auth/password', payload);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (payload) => {
    const response = await api.post('/auth/reset-password', payload);
    return response.data;
  },
};
