import api from './api';

export const dashboardService = {
  getUserDashboard: async () => {
    const response = await api.get('/dashboard');
    return response.data;
  },
};