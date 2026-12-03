const express = require('express');
const { register, login, me } = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');
const { validateBody } = require('../middlewares/validate.middleware');

const router = express.Router();

const validateRegister = (body) => {
    const errors = [];
    if (!body.nama || typeof body.nama !== 'string' || body.nama.trim().length < 2) {
        errors.push('Nama minimal 2 karakter.');
    }
    if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
        errors.push('Format email tidak valid.');
    }
    if (!body.password || typeof body.password !== 'string' || body.password.length < 8) {
        errors.push('Password minimal 8 karakter.');
    }
    return errors;
};

const validateLogin = (body) => {
    const errors = [];
    if (!body.email || typeof body.email !== 'string') {
        errors.push('Email wajib diisi.');
    }
    if (!body.password || typeof body.password !== 'string') {
        errors.push('Password wajib diisi.');
    }
    return errors;
};

router.post('/register', validateBody(validateRegister), register);
router.post('/login', validateBody(validateLogin), login);
router.get('/me', authenticate, me);

module.exports = router;