const crypto = require('crypto');
const prisma = require('../config/database');
const { successResponse } = require('../utils/response.util');

const generateRandomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(7);
  const pick = (i) => chars[bytes[i] % chars.length];
  return `${pick(0)}${pick(1)}${pick(2)}-${pick(3)}${pick(4)}${pick(5)}${pick(6)}`;
};

const generateUniqueJoinCode = async () => {
  for (let i = 0; i < 5; i++) {
    const code = generateRandomCode();
    const exists = await prisma.class.findUnique({
      where: { kode_gabung: code },
      select: { id: true },
    });
    if (!exists) return code;
  }
  throw new Error('Gagal membuat kode gabung unik. Silakan coba lagi.');
};

const getClasses = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const { role } = req.user;

    let where = {};
    if (role === 'dosen') {
      where = { created_by: userId };
    } else if (role === 'user') {
      where = {
        members: {
          some: { user_id: userId },
        },
      };
    }

    const classes = await prisma.class.findMany({
      where,
      orderBy: { created_at: 'desc' },
      include: {
        creator: {
          select: { id: true, nama: true },
        },
        _count: {
          select: { members: true, packages: true },
        },
      },
    });

    return successResponse(res, 200, 'Berhasil mengambil daftar kelas.', classes);
  } catch (error) {
    next(error);
  }
};

const createClass = async (req, res, next) => {
  try {
    const { nama_kelas, deskripsi } = req.body;
    const kodeGabung = await generateUniqueJoinCode();

    const newClass = await prisma.class.create({
      data: {
        nama_kelas: nama_kelas.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
        kode_gabung: kodeGabung,
        created_by: BigInt(req.user.id),
      },
    });

    return successResponse(res, 201, 'Kelas berhasil dibuat.', newClass);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getClasses,
  createClass,
};