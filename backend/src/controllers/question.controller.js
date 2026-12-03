const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.util');

const getQuestionsByPackage = async (req, res, next) => {
  try {
    const packageId = BigInt(req.params.id);

    const pkg = await prisma.package.findUnique({
      where: { id: packageId },
      select: { id: true, judul: true },
    });

    if (!pkg) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
    }

    const questions = await prisma.question.findMany({
      where: { package_id: packageId },
      orderBy: { nomor_urut: 'asc' },
      include: {
        options: {
          orderBy: { label: 'asc' },
        },
      },
    });

    return successResponse(res, 200, 'Berhasil mengambil daftar soal.', questions);
  } catch (error) {
    next(error);
  }
};

const createQuestion = async (req, res, next) => {
  try {
    const packageId = BigInt(req.params.id);
    const { nomor_urut, pertanyaan, kunci_jawaban, pembahasan, bobot, options } = req.body;

    const pkg = await prisma.package.findUnique({
      where: { id: packageId },
      select: { id: true },
    });

    if (!pkg) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan.');
    }

    const question = await prisma.question.create({
      data: {
        package_id: packageId,
        nomor_urut: Number(nomor_urut),
        pertanyaan: pertanyaan.trim(),
        kunci_jawaban: kunci_jawaban.toUpperCase(),
        pembahasan: pembahasan ? pembahasan.trim() : null,
        bobot: bobot !== undefined ? Number(bobot) : 1,
        options: {
          create: options.map((opt) => ({
            label: opt.label.toUpperCase(),
            teks: opt.teks.trim(),
          })),
        },
      },
      include: {
        options: {
          orderBy: { label: 'asc' },
        },
      },
    });

    return successResponse(res, 201, 'Soal berhasil ditambahkan.', question);
  } catch (error) {
    next(error);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const questionId = BigInt(req.params.id);
    const { nomor_urut, pertanyaan, kunci_jawaban, pembahasan, bobot, options } = req.body;

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(options) && options.length > 0) {
        await tx.option.deleteMany({
          where: { question_id: questionId },
        });
      }

      return tx.question.update({
        where: { id: questionId },
        data: {
          nomor_urut: Number(nomor_urut),
          pertanyaan: pertanyaan.trim(),
          kunci_jawaban: kunci_jawaban.toUpperCase(),
          pembahasan: pembahasan ? pembahasan.trim() : null,
          bobot: bobot !== undefined ? Number(bobot) : 1,
          ...(Array.isArray(options) && options.length > 0
            ? {
                options: {
                  create: options.map((opt) => ({
                    label: opt.label.toUpperCase(),
                    teks: opt.teks.trim(),
                  })),
                },
              }
            : {}),
        },
        include: {
          options: {
            orderBy: { label: 'asc' },
          },
        },
      });
    });

    return successResponse(res, 200, 'Soal berhasil diperbarui.', updated);
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const questionId = BigInt(req.params.id);

    await prisma.question.delete({
      where: { id: questionId },
    });

    return successResponse(res, 200, 'Soal berhasil dihapus.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuestionsByPackage,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
