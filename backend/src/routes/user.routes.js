const express = require('express');
const { getAllUsers, updateUserRole } = require('../controllers/user.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const { validateBody, validateIdParam } = require('../middlewares/validate.middleware');

const router = express.Router();

const VALID_ROLES = ['admin', 'dosen', 'user'];

const validateUpdateRole = (body) => {
  const errors = [];
  if (!body.role || typeof body.role !== 'string') {
    errors.push('Role wajib diisi.');
    return errors;
  }
  if (!VALID_ROLES.includes(body.role.trim().toLowerCase())) {
    errors.push('Role harus bernilai admin, dosen, atau user.');
  }
  return errors;
};

router.get('/', authenticate, authorizeRole('admin'), getAllUsers);
router.patch('/:id/role', validateIdParam, authenticate, authorizeRole('admin'), validateBody(validateUpdateRole), updateUserRole);

module.exports = router;