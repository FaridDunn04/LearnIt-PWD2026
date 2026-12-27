const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const prisma = require('../config/database');
const { generateToken } = require('../config/jwt');
const { hashPassword, comparePassword } = require('../utils/hash.util');
const { sendOtpEmail } = require('../utils/email.util');
const { successResponse, errorResponse } = require('../utils/response.util');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

const requestRegisterOtp = async (req, res, next) => {
  try {
    const { nama, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return errorResponse(res, 409, 'Email sudah terdaftar.');
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const [passwordHash, otpHash] = await Promise.all([
      hashPassword(password),
      hashPassword(otp),
    ]);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.emailVerification.upsert({
      where: { email: normalizedEmail },
      update: {
        nama: nama.trim(),
        password_hash: passwordHash,
        otp_hash: otpHash,
        expires_at: expiresAt,
        failed_attempts: 0,
      },
      create: {
        nama: nama.trim(),
        email: normalizedEmail,
        password_hash: passwordHash,
        otp_hash: otpHash,
        expires_at: expiresAt,
        failed_attempts: 0,
      },
    });

    await sendOtpEmail(normalizedEmail, nama.trim(), otp);

    return successResponse(res, 200, 'Kode OTP telah dikirim ke email Anda.', {
      email: normalizedEmail,
      expires_in_minutes: OTP_EXPIRY_MINUTES,
    });
  } catch (error) {
    next(error);
  }
};

const verifyRegisterOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const record = await prisma.emailVerification.findUnique({
      where: { email: normalizedEmail },
    });

    if (!record) {
      return errorResponse(res, 400, 'Data verifikasi tidak ditemukan. Silakan daftar ulang.');
    }

    if (record.expires_at < new Date()) {
      return errorResponse(res, 400, 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang OTP.');
    }

    if (record.failed_attempts >= MAX_OTP_ATTEMPTS) {
      return errorResponse(res, 429, 'Terlalu banyak percobaan OTP salah. Silakan kirim ulang OTP baru.');
    }

    const isOtpValid = await comparePassword(String(otp).trim(), record.otp_hash);

    if (!isOtpValid) {
      await prisma.emailVerification.update({
        where: { id: record.id },
        data: { failed_attempts: { increment: 1 } },
      });
      return errorResponse(res, 400, 'Kode OTP salah.');
    }

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          nama: record.nama,
          email: record.email,
          password: record.password_hash,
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

      await tx.emailVerification.delete({
        where: { id: record.id },
      });

      return createdUser;
    });

    const token = generateToken({
      id: user.id.toString(),
      email: user.email,
      role: user.role,
    });

    return successResponse(res, 201, 'Verifikasi berhasil. Akun telah terdaftar.', {
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;

    if (!process.env.GOOGLE_CLIENT_ID) {
      return errorResponse(res, 500, 'GOOGLE_CLIENT_ID belum dikonfigurasi di server.');
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return errorResponse(res, 401, 'Token Google tidak valid.');
    }

    if (!payload || !payload.email || !payload.email_verified) {
      return errorResponse(res, 401, 'Akun Google tidak memiliki email terverifikasi.');
    }

    const normalizedEmail = payload.email.toLowerCase();
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          nama: (payload.name || normalizedEmail.split('@')[0]).slice(0, 100),
          email: normalizedEmail,
          password: null,
          google_id: payload.sub,
          role: 'user',
        },
      });
    } else if (!user.google_id) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { google_id: payload.sub },
      });
    }

    const token = generateToken({
      id: user.id.toString(),
      email: user.email,
      role: user.role,
    });

    return successResponse(res, 200, 'Login dengan Google berhasil.', {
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

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return errorResponse(res, 401, 'Email atau password salah.');
    }

    if (!user.password) {
      return errorResponse(
        res,
        400,
        'Akun ini terdaftar menggunakan Google. Silakan masuk dengan tombol Google.'
      );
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

module.exports = {
  requestRegisterOtp,
  verifyRegisterOtp,
  googleAuth,
  login,
  me,
};
