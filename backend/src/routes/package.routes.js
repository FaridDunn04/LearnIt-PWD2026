const express = require('express');
const {
    getPackages,
    getPackageById,
    createPackage,
    updatePackage,
    deletePackage,
} = require('../controllers/package.controller');
const {
    getQuestionsByPackage,
    createQuestion,
} = require('../controllers/question.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/role.middleware');
const { validateBody, validateIdParam } = require('../middlewares/validate.middleware');
const { startAttempt } = require('../controllers/attempt.controller');

const router = express.Router();

const VALID_KATEGORI = ['TPS', 'Literasi', 'Campuran', 'Akademik'];
const VALID_LABELS = ['A', 'B', 'C', 'D', 'E'];

const validatePackage = (body) => {
    const errors = [];
    if (!body.judul || typeof body.judul !== 'string' || !body.judul.trim()) {
        errors.push('Judul paket wajib diisi.');
    }
    if (!body.kategori || !VALID_KATEGORI.includes(body.kategori)) {
        errors.push('Kategori harus TPS, Literasi, Campuran, atau Akademik.');
    }
    if (!body.durasi_menit || Number(body.durasi_menit) <= 0) {
        errors.push('Durasi menit harus lebih dari 0.');
    }
    return errors;
};

const validateCreateQuestion = (body) => {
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
    if (!Array.isArray(body.options) || body.options.length !== 5) {
        errors.push('Opsi jawaban wajib berjumlah 5 (A sampai E).');
    } else {
        const hasInvalidOption = body.options.some(
            (opt) => {
                const teks = opt.teks ?? opt.teks_opsi;
                return (
                    !opt.label ||
                    !VALID_LABELS.includes(String(opt.label).toUpperCase()) ||
                    !teks ||
                    !String(teks).trim()
                );
            }
        );
        if (hasInvalidOption) {
            errors.push('Setiap opsi wajib memiliki label (A-E) dan teks.');
        }
    }
    return errors;
};

// Katalog & detail paket
router.get('/', getPackages);
router.get('/:id', validateIdParam, getPackageById);

// Manajemen paket (Admin & Dosen)
router.post('/', authenticate, authorizeRole('admin', 'dosen'), validateBody(validatePackage), createPackage);
router.put('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), validateBody(validatePackage), updatePackage);
router.delete('/:id', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), deletePackage);

// Bank soal dalam paket (Admin & Dosen)
router.get('/:id/questions', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), getQuestionsByPackage);
router.post('/:id/questions', validateIdParam, authenticate, authorizeRole('admin', 'dosen'), validateBody(validateCreateQuestion), createQuestion);

router.post('/:id/start', validateIdParam, authenticate, authorizeRole('user'), startAttempt);

module.exports = router;