const express = require('express');
const { getClasses, createClass } = require('../controllers/class.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const { validateBody } = require('../middlewares/validate.middleware');

const router = express.Router();

const validateClass = (body) => {
  const errors = [];
  if (!body.nama_kelas || typeof body.nama_kelas !== 'string' || !body.nama_kelas.trim()) {
    errors.push('Nama kelas wajib diisi.');
  }
  return errors;
};

router.get('/', authenticate, authorizeRole('admin', 'dosen', 'user'), getClasses);
router.post('/', authenticate, authorizeRole('admin', 'dosen'), validateBody(validateClass), createClass);

module.exports = router;