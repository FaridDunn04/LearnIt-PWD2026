const express = require('express');
const {
  getClasses,
  createClass,
  getClassById,
  updateClass,
  deleteClass,
  joinClass,
  leaveClass,
} = require('../controllers/class.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const { validateBody, validateIdParam } = require('../middlewares/validate.middleware');

const router = express.Router();

const validateClass = (body) => {
  const errors = [];
  if (!body.nama_kelas || typeof body.nama_kelas !== 'string' || !body.nama_kelas.trim()) {
    errors.push('Nama kelas wajib diisi.');
  }
  return errors;
};

const validateJoinClass = (body) => {
  const errors = [];
  if (!body.kode_gabung || typeof body.kode_gabung !== 'string' || !body.kode_gabung.trim()) {
    errors.push('Kode gabung wajib diisi.');
  }
  return errors;
};

router.get('/', authenticate, authorizeRole('admin', 'dosen', 'user'), getClasses);
router.post('/', authenticate, authorizeRole('admin', 'dosen'), validateBody(validateClass), createClass);
router.post('/join', authenticate, authorizeRole('user'), validateBody(validateJoinClass), joinClass);
router.get('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen', 'user'), getClassById);
router.put('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), validateBody(validateClass), updateClass);
router.delete('/:id/leave', validateIdParam, authenticate, authorizeRole('user'), leaveClass);
router.delete('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), deleteClass);

module.exports = router;