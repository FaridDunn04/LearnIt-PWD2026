import api from './api';

export const classService = {
  // GET /api/classes (admin: semua, dosen: miliknya, user: yang diikuti)
  getClasses: async () => {
    const response = await api.get('/classes');
    return response.data?.data ?? response.data;
  },

  joinClass: async (kode_gabung) => {
    const response = await api.post('/classes/join', {
      kode_gabung: kode_gabung.trim().toUpperCase(),
    });
    return response.data;
  },
  // GET /api/classes/:id (detail kelas, anggota, paket & rekap nilai)
  getClassById: async (id) => {
    const response = await api.get(`/classes/${id}`);
    return response.data?.data ?? response.data;
  },

  // POST /api/classes (buat kelas baru & auto-generate kode_gabung)
  createClass: async (payload) => {
    const response = await api.post('/classes', payload);
    return response.data?.data ?? response.data;
  },

  // PUT /api/classes/:id (edit kelas)
  updateClass: async (id, payload) => {
    const response = await api.put(`/classes/${id}`, payload);
    return response.data?.data ?? response.data;
  },

  // DELETE /api/classes/:id (hapus kelas)
  deleteClass: async (id) => {
    const response = await api.delete(`/classes/${id}`);
    return response.data?.data ?? response.data;
  },

  // POST /api/classes/join (dipakai oleh user/mahasiswa)
  joinClass: async (kode_gabung) => {
    const response = await api.post('/classes/join', {
      kode_gabung: kode_gabung.trim().toUpperCase(),
    });
    return response.data?.data ?? response.data;
  },
};