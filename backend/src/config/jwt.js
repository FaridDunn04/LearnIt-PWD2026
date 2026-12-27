const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

// Menyimpan token yang sudah logout hingga masa berlakunya habis
const revokedTokens = new Map();

const cleanupRevokedTokens = () => {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [token, exp] of revokedTokens.entries()) {
    if (exp <= nowSec) {
      revokedTokens.delete(token);
    }
  }
};

const revokeToken = (token, expSeconds) => {
  cleanupRevokedTokens();
  const fallbackExp = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
  revokedTokens.set(token, expSeconds || fallbackExp);
};

const isTokenRevoked = (token) => {
  cleanupRevokedTokens();
  return revokedTokens.has(token);
};

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

module.exports = {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  generateToken,
  verifyToken,
  revokeToken,
  isTokenRevoked,
};
