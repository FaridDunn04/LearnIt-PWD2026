import api from './api';

export const packageService = {
  getPackages: async (params = {}) => {
    const response = await api.get('/packages', { params });
    return response.data;
  },

  getPackageById: async (id) => {
    const response = await api.get(`/packages/${id}`);
    return response.data;
  },

  startAttempt: async (packageId) => {
    const response = await api.post(`/packages/${packageId}/start`);
    return response.data;
  },
};