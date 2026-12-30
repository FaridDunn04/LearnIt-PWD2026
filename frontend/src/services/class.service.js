import api from './api';

export const classService = {
  getClasses: async () => {
    const response = await api.get('/classes');
    return response.data;
  },

  joinClass: async (kode_gabung) => {
    const response = await api.post('/classes/join', {
      kode_gabung: kode_gabung.trim().toUpperCase(),
    });
    return response.data;
  },
};