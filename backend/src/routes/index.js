const express = require('express');
const authRoutes = require('./auth.routes');
const packageRoutes = require('./package.routes');
const questionRoutes = require('./question.routes');
const attemptRoutes = require('./attempt.routes');
const userRoutes = require('./user.routes');
const classRoutes = require('./class.routes');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const {
  getUserDashboard,
  getAdminDashboard,
  getAllUsers,
} = require('../controllers/user.controller');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/packages', packageRoutes);
router.use('/questions', questionRoutes);
router.use('/attempts' , attemptRoutes);
router.use('/users', userRoutes);
router.use('/classes', classRoutes);

router.get('/dashboard', authenticate, authorizeRole('user'), getUserDashboard);
router.get('/admin/dashboard', authenticate, authorizeRole('admin'), getAdminDashboard);
router.get('/admin/users', authenticate, authorizeRole('admin'), getAllUsers);

module.exports = router;
