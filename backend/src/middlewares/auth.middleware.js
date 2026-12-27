const { verifyToken, isTokenRevoked } = require('../config/jwt');
const { errorResponse } = require('../utils/response.util');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(res, 401, 'Akses ditolak. Token tidak ditemukan.');
  }

  const token = authHeader.split(' ')[1];

  if (isTokenRevoked(token)) {
    return errorResponse(res, 401, 'Sesi sudah berakhir. Silakan login kembali.');
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    req.token = token;
    next();
  } catch (error) {
    return errorResponse(res, 401, 'Token tidak valid atau sudah kedaluwarsa.');
  }
};

module.exports = authenticate;
