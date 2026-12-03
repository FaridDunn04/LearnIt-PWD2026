const prisma = require('../config/database');
const { generateToken } = require('../config/jwt');
const { hashPassword, comparePassword } = require('../utils/hash.util');
const { successResponse, errorResponse } = require('../utils/response.util');

const register = async (req, res, next) => {
  try {
    const { nama, email, password } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (existingUser) {
      return errorResponse(res, 409, 'Email sudah terdaftar.');
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        nama: nama.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role: 'user',
      },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        created_at: true,
      },
    });

    return successResponse(res, 201, 'Registrasi berhasil.', user);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return errorResponse(res, 401, 'Email atau password salah.');
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Email atau password salah.');
    }

    const token = generateToken({
      id: user.id.toString(),
      email: user.email,
      role: user.role,
    });

    return successResponse(res, 200, 'Login berhasil.', {
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(req.user.id) },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        created_at: true,
      },
    });

    if (!user) {
      return errorResponse(res, 404, 'Pengguna tidak ditemukan.');
    }

    return successResponse(res, 200, 'Berhasil mengambil profil pengguna.', user);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, me };