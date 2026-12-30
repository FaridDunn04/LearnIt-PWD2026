const express = require('express');
const { updateQuestion, deleteQuestion } = require('../controllers/question.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const { validateBody, validateIdParam } = require('../middlewares/validate.middleware');

const router = express.Router();

const VALID_LABELS = ['A', 'B', 'C', 'D', 'E'];

const validateUpdateQuestion = (body) => {
    const errors = [];
    if (!body.nomor_urut || Number(body.nomor_urut) <= 0) {
        errors.push('Nomor urut harus lebih dari 0.');
    }
    if (!body.pertanyaan || typeof body.pertanyaan !== 'string' || !body.pertanyaan.trim()) {
        errors.push('Pertanyaan wajib diisi.');
    }
    if (!body.kunci_jawaban || !VALID_LABELS.includes(String(body.kunci_jawaban).toUpperCase())) {
        errors.push('Kunci jawaban harus A, B, C, D, atau E.');
    }
    if (body.options !== undefined) {
        if (!Array.isArray(body.options) || body.options.length !== 5) {
            errors.push('Jika diperbarui, opsi jawaban wajib berjumlah 5 (A sampai E).');
        } else {
            const hasInvalidOption = body.options.some(
                (opt) =>
                    !opt.label ||
                    !VALID_LABELS.includes(String(opt.label).toUpperCase()) ||
                    !opt.teks ||
                    !String(opt.teks).trim()
            );
            if (hasInvalidOption) {
                errors.push('Setiap opsi wajib memiliki label (A-E) dan teks.');
            }
        }
    }
    return errors;
};

router.put('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), /* ...middleware validasi..., */ updateQuestion);
router.delete('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), deleteQuestion);

module.exports = router;
