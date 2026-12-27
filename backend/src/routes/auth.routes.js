const express = require('express');
const {
  requestRegisterOtp,
  verifyRegisterOtp,
  googleAuth,
  login,
  logout,
  me,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
} = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');
const { validateBody } = require('../middlewares/validate.middleware');

const router = express.Router();

const validateRequestOtp = (body) => {
  const errors = [];
  if (!body.nama || typeof body.nama !== 'string' || body.nama.trim().length < 2) {
    errors.push('Nama minimal 2 karakter.');
  } else if (body.nama.trim().length > 100) {
    errors.push('Nama maksimal 100 karakter.');
  }
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
    errors.push('Format email tidak valid.');
  }
  if (!body.password || typeof body.password !== 'string' || body.password.length < 8) {
    errors.push('Password minimal 8 karakter.');
  }
  return errors;
};

const validateVerifyOtp = (body) => {
  const errors = [];
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
    errors.push('Format email tidak valid.');
  }
  if (!body.otp || !/^\d{6}$/.test(String(body.otp).trim())) {
    errors.push('Kode OTP harus berupa 6 digit angka.');
  }
  return errors;
};

const validateGoogleAuth = (body) => {
  const errors = [];
  if (!body.credential || typeof body.credential !== 'string') {
    errors.push('Token Google (credential) wajib diisi.');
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

const validateUpdateProfile = (body) => {
  const errors = [];
  if (!body.nama || typeof body.nama !== 'string' || body.nama.trim().length < 2) {
    errors.push('Nama minimal 2 karakter.');
  } else if (body.nama.trim().length > 100) {
    errors.push('Nama maksimal 100 karakter.');
  }
  return errors;
};

const validateChangePassword = (body) => {
  const errors = [];
  if (!body.new_password || typeof body.new_password !== 'string' || body.new_password.length < 8) {
    errors.push('Password baru minimal 8 karakter.');
  }
  return errors;
};

const validateForgotPassword = (body) => {
  const errors = [];
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
    errors.push('Format email tidak valid.');
  }
  return errors;
};

const validateResetPassword = (body) => {
  const errors = [];
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
    errors.push('Format email tidak valid.');
  }
  if (!body.otp || !/^\d{6}$/.test(String(body.otp).trim())) {
    errors.push('Kode OTP harus berupa 6 digit angka.');
  }
  if (!body.new_password || typeof body.new_password !== 'string' || body.new_password.length < 8) {
    errors.push('Password baru minimal 8 karakter.');
  }
  return errors;
};

router.post('/register/request-otp', validateBody(validateRequestOtp), requestRegisterOtp);
router.post('/register/verify-otp', validateBody(validateVerifyOtp), verifyRegisterOtp);
router.post('/google', validateBody(validateGoogleAuth), googleAuth);
router.post('/login', validateBody(validateLogin), login);
router.post('/forgot-password', validateBody(validateForgotPassword), forgotPassword);
router.post('/reset-password', validateBody(validateResetPassword), resetPassword);

router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);
router.patch('/profile', authenticate, validateBody(validateUpdateProfile), updateProfile);
router.patch('/password', authenticate, validateBody(validateChangePassword), changePassword);

module.exports = router;
