import api from './api';

export const attemptService = {
  getHistory: async () => {
    const response = await api.get('/attempts/history');
    return response.data;
  },

  saveAnswer: async (attemptId, payload) => {
    const response = await api.put(`/attempts/${attemptId}/answer`, payload);
    return response.data;
  },

  reportViolation: async (attemptId) => {
    const response = await api.post(`/attempts/${attemptId}/violation`);
    return response.data;
  },

  submitAttempt: async (attemptId) => {
    const response = await api.post(`/attempts/${attemptId}/submit`);
    return response.data;
  },

  getResult: async (attemptId) => {
    const response = await api.get(`/attempts/${attemptId}/result`);
    return response.data;
  },
};