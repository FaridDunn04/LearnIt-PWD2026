const { errorResponse } = require('../utils/response.util');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Error unique constraint Prisma (misal email sudah terdaftar)
  if (err.code === 'P2002') {
    return errorResponse(res, 409, 'Data sudah terdaftar (duplikat).');
  }

  // Error data tidak ditemukan Prisma
  if (err.code === 'P2025') {
    return errorResponse(res, 404, 'Data tidak ditemukan.');
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan pada server.';

  return errorResponse(res, statusCode, message);
};

module.exports = errorHandler;