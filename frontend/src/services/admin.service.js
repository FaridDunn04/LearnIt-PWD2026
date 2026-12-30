import api from './api';

export const adminService = {
  // Dashboard
  getDashboard: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data.data;
  },

  // Packages
  getPackages: async (params = {}) => {
    const res = await api.get('/packages', { params });
    return res.data.data;
  },
  getPackageById: async (id) => {
    const res = await api.get(`/packages/${id}`);
    return res.data.data;
  },
  createPackage: async (payload) => {
    const res = await api.post('/packages', payload);
    return res.data.data;
  },
  updatePackage: async (id, payload) => {
    const res = await api.put(`/packages/${id}`, payload);
    return res.data.data;
  },
  deletePackage: async (id) => {
    const res = await api.delete(`/packages/${id}`);
    return res.data;
  },

  // Questions
  getQuestionsByPackage: async (packageId) => {
    const res = await api.get(`/packages/${packageId}/questions`);
    return res.data.data;
  },
  createQuestion: async (packageId, payload) => {
    const res = await api.post(`/packages/${packageId}/questions`, payload);
    return res.data.data;
  },
  updateQuestion: async (questionId, payload) => {
    const res = await api.put(`/questions/${questionId}`, payload);
    return res.data.data;
  },
  deleteQuestion: async (questionId) => {
    const res = await api.delete(`/questions/${questionId}`);
    return res.data;
  },

  // Users
  getUsers: async () => {
    const res = await api.get('/users');
    return res.data.data;
  },
  updateUserRole: async (userId, role) => {
    const res = await api.patch(`/users/${userId}/role`, { role });
    return res.data.data;
  },
};