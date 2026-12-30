const prisma = require('../config/database');
const { verifyToken } = require('../config/jwt');
const { successResponse, errorResponse } = require('../utils/response.util');

const getOptionalUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    return verifyToken(authHeader.split(' ')[1]);
  } catch {
    return null;
  }
};

const getPackages = async (req, res, next) => {
  try {
    const user = getOptionalUser(req);
    const { kategori, search } = req.query;

    const where = {};

    if (!user || user.role === 'user') {
      where.is_published = true;
      where.visibility = 'public';
    } else if (user.role === 'dosen') {
      where.created_by = BigInt(user.id);
    }

    if (kategori && kategori !== 'Semua') {
      where.kategori = kategori;
    }

    if (search && search.trim()) {
      where.judul = {
        contains: search.trim(),
        mode: 'insensitive',
      };
    }

    const packages = await prisma.package.findMany({
      where,
      orderBy: { created_at: 'desc' },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });

    return successResponse(res, 200, 'Berhasil mengambil daftar paket tryout.', packages);
  } catch (error) {
    next(error);
  }
};

const getPackageById = async (req, res, next) => {
  try {
    const user = getOptionalUser(req);
    const packageId = BigInt(req.params.id);

    const pkg = await prisma.package.findUnique({
      where: { id: packageId },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });

    if (!pkg) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
    }

    // Cek akses berdasarkan role & visibilitas
    if (!user || user.role === 'user') {
      if (!pkg.is_published) {
        return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
      }
      if (pkg.visibility === 'private') {
        if (!user || !pkg.class_id) {
          return errorResponse(res, 403, 'Akses ditolak. Paket ini bersifat privat.');
        }
        const member = await prisma.classMember.findUnique({
          where: {
            class_id_user_id: {
              class_id: pkg.class_id,
              user_id: BigInt(user.id),
            },
          },
        });
        if (!member) {
          return errorResponse(res, 403, 'Anda bukan anggota kelas dari paket ujian ini.');
        }
      }
    } else if (user.role === 'dosen' && pkg.created_by !== BigInt(user.id)) {
      return errorResponse(res, 403, 'Akses ditolak. Anda bukan pemilik paket ini.');
    }

    return successResponse(res, 200, 'Berhasil mengambil detail paket tryout.', pkg);
  } catch (error) {
    next(error);
  }
};

const createPackage = async (req, res, next) => {
  try {
    const {
      judul,
      kategori,
      deskripsi,
      durasi_menit,
      is_published,
      visibility,
      class_id,
      max_attempts,
      start_time,
      end_time,
      show_discussion,
    } = req.body;

    const isDosen = req.user.role === 'dosen';
    const finalVisibility = isDosen ? 'private' : visibility || 'public';
    let finalClassId = class_id ? BigInt(class_id) : null;

    if (isDosen) {
      if (!finalClassId) {
        return errorResponse(res, 400, 'class_id wajib diisi untuk paket dosen.');
      }
      const ownedClass = await prisma.class.findUnique({
        where: { id: finalClassId },
      });
      if (!ownedClass || ownedClass.created_by !== BigInt(req.user.id)) {
        return errorResponse(res, 403, 'Akses ditolak. Kelas bukan milik Anda.');
      }
    }

    const pkg = await prisma.package.create({
      data: {
        judul: judul.trim(),
        kategori: kategori.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
        durasi_menit: Number(durasi_menit),
        is_published: Boolean(is_published),
        visibility: finalVisibility,
        class_id: finalVisibility === 'private' ? finalClassId : null,
        max_attempts: max_attempts !== null && max_attempts !== undefined && max_attempts !== '' ? Number(max_attempts) : null,
        start_time: start_time ? new Date(start_time) : null,
        end_time: end_time ? new Date(end_time) : null,
        show_discussion: show_discussion !== undefined ? Boolean(show_discussion) : true,
        created_by: BigInt(req.user.id),
      },
    });

    return successResponse(res, 201, 'Paket tryout berhasil dibuat.', pkg);
  } catch (error) {
    next(error);
  }
};

const updatePackage = async (req, res, next) => {
  try {
    const packageId = BigInt(req.params.id);
    const existingPkg = await prisma.package.findUnique({
      where: { id: packageId },
    });

    if (!existingPkg) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
    }

    if (req.user.role === 'dosen' && existingPkg.created_by !== BigInt(req.user.id)) {
      return errorResponse(res, 403, 'Akses ditolak. Anda bukan pemilik paket ini.');
    }

    const {
      judul,
      kategori,
      deskripsi,
      durasi_menit,
      is_published,
      visibility,
      class_id,
      max_attempts,
      start_time,
      end_time,
      show_discussion,
    } = req.body;

    const isDosen = req.user.role === 'dosen';
    const finalVisibility = isDosen ? 'private' : visibility ?? existingPkg.visibility;

    const pkg = await prisma.package.update({
      where: { id: packageId },
      data: {
        judul: judul.trim(),
        kategori: kategori.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
        durasi_menit: Number(durasi_menit),
        is_published: is_published !== undefined ? Boolean(is_published) : existingPkg.is_published,
        visibility: finalVisibility,
        class_id: class_id !== undefined ? (class_id ? BigInt(class_id) : null) : existingPkg.class_id,
        max_attempts: max_attempts !== undefined ? (max_attempts === null || max_attempts === '' ? null : Number(max_attempts)) : existingPkg.max_attempts,
        start_time: start_time !== undefined ? (start_time ? new Date(start_time) : null) : existingPkg.start_time,
        end_time: end_time !== undefined ? (end_time ? new Date(end_time) : null) : existingPkg.end_time,
        show_discussion: show_discussion !== undefined ? Boolean(show_discussion) : existingPkg.show_discussion,
      },
    });

    return successResponse(res, 200, 'Paket tryout berhasil diperbarui.', pkg);
  } catch (error) {
    next(error);
  }
};

const deletePackage = async (req, res, next) => {
  try {
    const packageId = BigInt(req.params.id);
    const existingPkg = await prisma.package.findUnique({
      where: { id: packageId },
    });

    if (!existingPkg) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
    }

    if (req.user.role === 'dosen' && existingPkg.created_by !== BigInt(req.user.id)) {
      return errorResponse(res, 403, 'Akses ditolak. Anda bukan pemilik paket ini.');
    }

    await prisma.package.delete({
      where: { id: packageId },
    });

    return successResponse(res, 200, 'Paket tryout berhasil dihapus.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
};