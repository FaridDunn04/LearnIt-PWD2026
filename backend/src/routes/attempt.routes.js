const express = require('express');
const {
  getAttemptSession,
  getAttemptTime,
  saveAnswer,
  reportViolation,
  submitAttempt,
  getHistory,
  getResult,
} = require('../controllers/attempt.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const { validateBody, validateIdParam } = require('../middlewares/validate.middleware');

const router = express.Router();

const VALID_OPTIONS = ['A', 'B', 'C', 'D', 'E'];

const validateAnswer = (body) => {
  const errors = [];
  if (!body.question_id) {
    errors.push('question_id wajib diisi.');
  }
  if (
    body.jawaban_user !== null &&
    body.jawaban_user !== undefined &&
    !VALID_OPTIONS.includes(String(body.jawaban_user).toUpperCase())
  ) {
    errors.push('jawaban_user harus A, B, C, D, E, atau null.');
  }
  return errors;
};

router.use(authenticate, authorizeRole('user'));

router.get('/history', getHistory);
router.get('/:id', validateIdParam, getAttemptSession);
router.get('/:id/time', validateIdParam, getAttemptTime);
router.put('/:id/answer', validateIdParam, validateBody(validateAnswer), saveAnswer);
router.post('/:id/violation', validateIdParam, reportViolation);
router.post('/:id/submit', validateIdParam, submitAttempt);
router.get('/:id/result', validateIdParam, getResult);

module.exports = router;
