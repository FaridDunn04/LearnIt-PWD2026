const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.util');

const getUserDashboard = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const now = new Date();

    const [completedStats, ongoingAttempt, latestPackages, activeClassExams] = await Promise.all([
      prisma.attempt.aggregate({
        where: { user_id: userId, status: 'completed' },
        _count: { id: true },
        _avg: { skor: true },
        _max: { skor: true },
      }),
      prisma.attempt.findFirst({
        where: { user_id: userId, status: 'ongoing' },
        orderBy: { waktu_mulai: 'desc' },
        include: {
          package: {
            select: {
              id: true,
              judul: true,
              kategori: true,
              durasi_menit: true,
            },
          },
        },
      }),
      prisma.package.findMany({
        where: {
          is_published: true,
          visibility: 'public',
        },
        orderBy: { created_at: 'desc' },
        take: 3,
        include: {
          _count: {
            select: { questions: true },
          },
        },
      }),
      prisma.package.findMany({
        where: {
          is_published: true,
          visibility: 'private',
          class: {
            members: {
              some: { user_id: userId },
            },
          },
          OR: [{ end_time: null }, { end_time: { gte: now } }],
        },
        orderBy: { start_time: 'asc' },
        take: 5,
        select: {
          id: true,
          judul: true,
          kategori: true,
          durasi_menit: true,
          max_attempts: true,
          start_time: true,
          end_time: true,
          class: {
            select: { id: true, nama_kelas: true, kode_gabung: true },
          },
          _count: {
            select: { questions: true },
          },
        },
      }),
    ]);

    return successResponse(res, 200, 'Berhasil mengambil data dashboard peserta.', {
      stats: {
        total_selesai: completedStats._count.id || 0,
        rata_rata_skor: Number(completedStats._avg.skor || 0).toFixed(2),
        skor_tertinggi: Number(completedStats._max.skor || 0).toFixed(2),
      },
      ongoing_attempt: ongoingAttempt,
      latest_packages: latestPackages,
      active_class_exams: activeClassExams,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalPackages, totalQuestions, totalAttempts, recentAttempts] =
      await Promise.all([
        prisma.user.count({ where: { role: 'user' } }),
        prisma.package.count(),
        prisma.question.count(),
        prisma.attempt.count(),
        prisma.attempt.findMany({
          orderBy: { created_at: 'desc' },
          take: 10,
          include: {
            user: { select: { id: true, nama: true, email: true } },
            package: { select: { id: true, judul: true, kategori: true } },
          },
        }),
      ]);

    return successResponse(res, 200, 'Berhasil mengambil data dashboard admin.', {
      stats: {
        total_peserta: totalUsers,
        total_paket: totalPackages,
        total_soal: totalQuestions,
        total_sesi: totalAttempts,
      },
      recent_attempts: recentAttempts,
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        created_at: true,
        _count: {
          select: { attempts: true },
        },
      },
    });

    return successResponse(res, 200, 'Berhasil mengambil daftar pengguna.', users);
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const userId = BigInt(req.params.id);
    const adminId = BigInt(req.user.id);
    const role = req.body.role.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, nama: true, email: true, role: true },
    });

    if (!user) {
      return errorResponse(res, 404, 'Pengguna tidak ditemukan.');
    }

    if (userId === adminId && role !== 'admin') {
      return errorResponse(res, 400, 'Tidak dapat mengubah role akun admin yang sedang digunakan.');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        updated_at: true,
      },
    });

    return successResponse(res, 200, 'Role pengguna berhasil diperbarui.', updatedUser);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserDashboard,
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
};