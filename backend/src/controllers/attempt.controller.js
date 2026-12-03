const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response.util');
const { getRemainingSeconds, isWithinTimeLimit } = require('../services/timerValidator.service');
const { calculateAndFinalizeAttempt } = require('../services/scoreCalculator.service');

const startAttempt = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const packageId = BigInt(req.params.id);

    const pkg = await prisma.package.findUnique({
      where: { id: packageId },
    });

    if (!pkg || !pkg.is_published) {
      return errorResponse(res, 404, 'Paket tryout tidak ditemukan atau belum dipublikasikan.');
    }

    let attempt = await prisma.attempt.findFirst({
      where: {
        user_id: userId,
        package_id: packageId,
        status: 'ongoing',
      },
      include: {
        attempt_answers: {
          select: {
            question_id: true,
            jawaban_user: true,
            is_doubtful: true,
          },
        },
      },
    });

    // Jika sesi ongoing sebelumnya sudah habis waktunya, selesaikan otomatis lalu buat baru
    if (attempt && !isWithinTimeLimit(attempt.waktu_mulai, pkg.durasi_menit, true)) {
      await calculateAndFinalizeAttempt(attempt.id, 'timeout');
      attempt = null;
    }

    if (!attempt) {
      attempt = await prisma.attempt.create({
        data: {
          user_id: userId,
          package_id: packageId,
          waktu_mulai: new Date(),
          status: 'ongoing',
          violation_count: 0,
        },
        include: {
          attempt_answers: {
            select: {
              question_id: true,
              jawaban_user: true,
              is_doubtful: true,
            },
          },
        },
      });
    }

    // Zero Trust (NFR-04): DILARANG mengirim kunci_jawaban dan pembahasan
    const questions = await prisma.question.findMany({
      where: { package_id: packageId },
      orderBy: { nomor_urut: 'asc' },
      select: {
        id: true,
        nomor_urut: true,
        pertanyaan: true,
        bobot: true,
        options: {
          orderBy: { label: 'asc' },
          select: {
            id: true,
            label: true,
            teks: true,
          },
        },
      },
    });

    const remainingSeconds = getRemainingSeconds(attempt.waktu_mulai, pkg.durasi_menit);

    return successResponse(res, 200, 'Sesi ujian berhasil dimulai.', {
      attempt: {
        id: attempt.id,
        package_id: attempt.package_id,
        waktu_mulai: attempt.waktu_mulai,
        status: attempt.status,
        violation_count: attempt.violation_count,
        remaining_seconds: remainingSeconds,
      },
      package: {
        id: pkg.id,
        judul: pkg.judul,
        kategori: pkg.kategori,
        durasi_menit: pkg.durasi_menit,
      },
      questions,
      saved_answers: attempt.attempt_answers,
    });
  } catch (error) {
    next(error);
  }
};

const saveAnswer = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const attemptId = BigInt(req.params.id);
    const { question_id, jawaban_user, is_doubtful } = req.body;

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: { package: true },
    });

    if (!attempt || attempt.user_id !== userId) {
      return errorResponse(res, 404, 'Sesi ujian tidak ditemukan.');
    }

    if (attempt.status !== 'ongoing') {
      return errorResponse(res, 400, 'Sesi ujian sudah selesai.');
    }

    if (!isWithinTimeLimit(attempt.waktu_mulai, attempt.package.durasi_menit, true)) {
      return errorResponse(res, 400, 'Waktu ujian sudah habis.');
    }

    const question = await prisma.question.findFirst({
      where: {
        id: BigInt(question_id),
        package_id: attempt.package_id,
      },
      select: { id: true },
    });

    if (!question) {
      return errorResponse(res, 404, 'Soal tidak ditemukan dalam paket ini.');
    }

    const saved = await prisma.attemptAnswer.upsert({
      where: {
        attempt_id_question_id: {
          attempt_id: attempt.id,
          question_id: question.id,
        },
      },
      update: {
        jawaban_user: jawaban_user ? jawaban_user.toUpperCase() : null,
        is_doubtful: Boolean(is_doubtful),
      },
      create: {
        attempt_id: attempt.id,
        question_id: question.id,
        jawaban_user: jawaban_user ? jawaban_user.toUpperCase() : null,
        is_doubtful: Boolean(is_doubtful),
      },
    });

    return successResponse(res, 200, 'Jawaban berhasil disimpan.', saved);
  } catch (error) {
    next(error);
  }
};

const reportViolation = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const attemptId = BigInt(req.params.id);

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt || attempt.user_id !== userId) {
      return errorResponse(res, 404, 'Sesi ujian tidak ditemukan.');
    }

    if (attempt.status !== 'ongoing') {
      return successResponse(res, 200, 'Sesi ujian sudah selesai.', {
        violation_count: attempt.violation_count,
        is_terminated: true,
      });
    }

    const updated = await prisma.attempt.update({
      where: { id: attemptId },
      data: {
        violation_count: { increment: 1 },
      },
    });

    if (updated.violation_count >= 3) {
      const { attempt: finalized } = await calculateAndFinalizeAttempt(attemptId, 'violation_limit');
      return successResponse(res, 200, 'Batas pelanggaran tercapai. Ujian dihentikan otomatis.', {
        violation_count: updated.violation_count,
        is_terminated: true,
        attempt: finalized,
      });
    }

    return successResponse(res, 200, 'Pelanggaran tercatat.', {
      violation_count: updated.violation_count,
      is_terminated: false,
    });
  } catch (error) {
    next(error);
  }
};

const submitAttempt = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const attemptId = BigInt(req.params.id);
    const requestedReason = req.body?.reason === 'timeout' ? 'timeout' : 'manual';

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: { package: true },
    });

    if (!attempt || attempt.user_id !== userId) {
      return errorResponse(res, 404, 'Sesi ujian tidak ditemukan.');
    }

    if (attempt.status === 'completed') {
      return successResponse(res, 200, 'Ujian sudah dikumpulkan sebelumnya.', attempt);
    }

    const withinTime = isWithinTimeLimit(attempt.waktu_mulai, attempt.package.durasi_menit, true);
    const finalReason = withinTime ? requestedReason : 'timeout';

    const { attempt: finalized } = await calculateAndFinalizeAttempt(attemptId, finalReason);

    return successResponse(res, 200, 'Ujian berhasil dikumpulkan.', finalized);
  } catch (error) {
    next(error);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);

    const history = await prisma.attempt.findMany({
      where: {
        user_id: userId,
        status: 'completed',
      },
      orderBy: { waktu_selesai: 'desc' },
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
    });

    return successResponse(res, 200, 'Berhasil mengambil riwayat tryout.', history);
  } catch (error) {
    next(error);
  }
};

const getResult = async (req, res, next) => {
  try {
    const userId = BigInt(req.user.id);
    const attemptId = BigInt(req.params.id);

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        package: {
          select: {
            id: true,
            judul: true,
            kategori: true,
            durasi_menit: true,
          },
        },
        attempt_answers: true,
      },
    });

    if (!attempt || attempt.user_id !== userId) {
      return errorResponse(res, 404, 'Hasil ujian tidak ditemukan.');
    }

    // Zero Trust: pembahasan & kunci jawaban hanya boleh dibuka setelah completed
    if (attempt.status !== 'completed') {
      return errorResponse(res, 403, 'Hasil dan pembahasan belum tersedia karena ujian masih berlangsung.');
    }

    const questions = await prisma.question.findMany({
      where: { package_id: attempt.package_id },
      orderBy: { nomor_urut: 'asc' },
      include: {
        options: {
          orderBy: { label: 'asc' },
        },
      },
    });

    const answerMap = new Map();
    for (const ans of attempt.attempt_answers) {
      answerMap.set(ans.question_id.toString(), ans);
    }

    const discussions = questions.map((q) => {
      const userAns = answerMap.get(q.id.toString());
      return {
        id: q.id,
        nomor_urut: q.nomor_urut,
        pertanyaan: q.pertanyaan,
        options: q.options,
        kunci_jawaban: q.kunci_jawaban,
        pembahasan: q.pembahasan,
        bobot: q.bobot,
        jawaban_user: userAns ? userAns.jawaban_user : null,
        is_correct: userAns ? Boolean(userAns.is_correct) : false,
      };
    });

    return successResponse(res, 200, 'Berhasil mengambil hasil dan pembahasan ujian.', {
      attempt: {
        id: attempt.id,
        waktu_mulai: attempt.waktu_mulai,
        waktu_selesai: attempt.waktu_selesai,
        status: attempt.status,
        violation_count: attempt.violation_count,
        termination_reason: attempt.termination_reason,
        jumlah_benar: attempt.jumlah_benar,
        jumlah_salah: attempt.jumlah_salah,
        jumlah_kosong: attempt.jumlah_kosong,
        skor: attempt.skor,
      },
      package: attempt.package,
      discussions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startAttempt,
  saveAnswer,
  reportViolation,
  submitAttempt,
  getHistory,
  getResult,
};