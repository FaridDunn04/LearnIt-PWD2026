import api from './api';

export const classService = {
  getClasses: async () => {
    const response = await api.get('/classes');
    return response.data;
  },
};
