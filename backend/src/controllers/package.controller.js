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

    if (!user || user.role !== 'admin') {
      where.is_published = true;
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

    if (!pkg || ((!user || user.role !== 'admin') && !pkg.is_published)) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
    }

    return successResponse(res, 200, 'Berhasil mengambil detail paket tryout.', pkg);
  } catch (error) {
    next(error);
  }
};

const createPackage = async (req, res, next) => {
  try {
    const { judul, kategori, deskripsi, durasi_menit, is_published } = req.body;

    const pkg = await prisma.package.create({
      data: {
        judul: judul.trim(),
        kategori: kategori.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
        durasi_menit: Number(durasi_menit),
        is_published: Boolean(is_published),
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
    const { judul, kategori, deskripsi, durasi_menit, is_published } = req.body;

    const pkg = await prisma.package.update({
      where: { id: packageId },
      data: {
        judul: judul.trim(),
        kategori: kategori.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
        durasi_menit: Number(durasi_menit),
        is_published: Boolean(is_published),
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
