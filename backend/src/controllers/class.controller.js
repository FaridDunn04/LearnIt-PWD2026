const crypto = require('crypto');
const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.util');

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

const getClassById = async (req, res, next) => {
  try {
    const classId = BigInt(req.params.id);
    const userId = BigInt(req.user.id);
    const { role } = req.user;

    const baseClass = await prisma.class.findUnique({
      where: { id: classId },
      select: { id: true, created_by: true },
    });

    if (!baseClass) {
      return errorResponse(res, 404, 'Kelas tidak ditemukan.');
    }

    if (role === 'dosen' && baseClass.created_by !== userId) {
      return errorResponse(res, 403, 'Akses ditolak. Anda bukan pengajar kelas ini.');
    }

    if (role === 'user') {
      const membership = await prisma.classMember.findUnique({
        where: {
          class_id_user_id: {
            class_id: classId,
            user_id: userId,
          },
        },
        select: { id: true },
      });

      if (!membership) {
        return errorResponse(res, 403, 'Akses ditolak. Anda belum bergabung di kelas ini.');
      }

      const studentClass = await prisma.class.findUnique({
        where: { id: classId },
        include: {
          creator: { select: { id: true, nama: true } },
          packages: {
            where: { is_published: true },
            orderBy: { created_at: 'desc' },
            include: {
              _count: { select: { questions: true } },
              attempts: {
                where: { user_id: userId },
                select: {
                  id: true,
                  status: true,
                  skor: true,
                  waktu_mulai: true,
                  waktu_selesai: true,
                },
                orderBy: { created_at: 'desc' },
              },
            },
          },
        },
      });

      return successResponse(res, 200, 'Berhasil mengambil detail kelas.', studentClass);
    }

    const detailClass = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        creator: { select: { id: true, nama: true, email: true } },
        members: {
          orderBy: { joined_at: 'desc' },
          include: {
            user: { select: { id: true, nama: true, email: true } },
          },
        },
        packages: {
          orderBy: { created_at: 'desc' },
          include: {
            _count: { select: { questions: true, attempts: true } },
            attempts: {
              select: {
                id: true,
                status: true,
                skor: true,
                violation_count: true,
                termination_reason: true,
                waktu_mulai: true,
                waktu_selesai: true,
                user: { select: { id: true, nama: true, email: true } },
              },
              orderBy: { created_at: 'desc' },
            },
          },
        },
      },
    });

    return successResponse(res, 200, 'Berhasil mengambil detail kelas.', detailClass);
  } catch (error) {
    next(error);
  }
};

const updateClass = async (req, res, next) => {
  try {
    const classId = BigInt(req.params.id);
    const { nama_kelas, deskripsi } = req.body;

    const existing = await prisma.class.findUnique({
      where: { id: classId },
      select: { id: true, created_by: true },
    });

    if (!existing) {
      return errorResponse(res, 404, 'Kelas tidak ditemukan.');
    }

    if (req.user.role === 'dosen' && existing.created_by !== BigInt(req.user.id)) {
      return errorResponse(res, 403, 'Akses ditolak. Anda bukan pemilik kelas ini.');
    }

    const updated = await prisma.class.update({
      where: { id: classId },
      data: {
        nama_kelas: nama_kelas.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
      },
    });

    return successResponse(res, 200, 'Kelas berhasil diperbarui.', updated);
  } catch (error) {
    next(error);
  }
};

const deleteClass = async (req, res, next) => {
  try {
    const classId = BigInt(req.params.id);

    const existing = await prisma.class.findUnique({
      where: { id: classId },
      select: { id: true, created_by: true },
    });

    if (!existing) {
      return errorResponse(res, 404, 'Kelas tidak ditemukan.');
    }

    if (req.user.role === 'dosen' && existing.created_by !== BigInt(req.user.id)) {
      return errorResponse(res, 403, 'Akses ditolak. Anda bukan pemilik kelas ini.');
    }

    await prisma.class.delete({
      where: { id: classId },
    });

    return successResponse(res, 200, 'Kelas berhasil dihapus.');
  } catch (error) {
    next(error);
  }
};

const joinClass = async (req, res, next) => {
  try {
    const kodeGabung = req.body.kode_gabung.trim().toUpperCase();
    const userId = BigInt(req.user.id);

    const targetClass = await prisma.class.findUnique({
      where: { kode_gabung: kodeGabung },
      select: { id: true, nama_kelas: true, deskripsi: true, kode_gabung: true },
    });

    if (!targetClass) {
      return errorResponse(res, 404, 'Kode gabung tidak ditemukan.');
    }

    const alreadyJoined = await prisma.classMember.findUnique({
      where: {
        class_id_user_id: {
          class_id: targetClass.id,
          user_id: userId,
        },
      },
      select: { id: true },
    });

    if (alreadyJoined) {
      return errorResponse(res, 409, 'Anda sudah bergabung di kelas ini.');
    }

    const membership = await prisma.classMember.create({
      data: {
        class_id: targetClass.id,
        user_id: userId,
      },
      include: {
        class: {
          select: { id: true, nama_kelas: true, deskripsi: true, kode_gabung: true },
        },
      },
    });

    return successResponse(res, 201, `Berhasil bergabung ke kelas ${targetClass.nama_kelas}.`, membership);
  } catch (error) {
    next(error);
  }
};

const leaveClass = async (req, res, next) => {
  try {
    const classId = BigInt(req.params.id);
    const userId = BigInt(req.user.id);

    const targetClass = await prisma.class.findUnique({
      where: { id: classId },
      select: { id: true, nama_kelas: true },
    });

    if (!targetClass) {
      return errorResponse(res, 404, 'Kelas tidak ditemukan.');
    }

    const membership = await prisma.classMember.findUnique({
      where: {
        class_id_user_id: {
          class_id: classId,
          user_id: userId,
        },
      },
      select: { id: true },
    });

    if (!membership) {
      return errorResponse(res, 404, 'Anda belum bergabung di kelas ini.');
    }

    await prisma.classMember.delete({
      where: { id: membership.id },
    });

    return successResponse(res, 200, `Berhasil keluar dari kelas ${targetClass.nama_kelas}.`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getClasses,
  createClass,
  getClassById,
  updateClass,
  deleteClass,
  joinClass,
  leaveClass,
};