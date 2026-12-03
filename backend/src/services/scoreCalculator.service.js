const prisma = require('../config/database');

const calculateAndFinalizeAttempt = async (attemptId, terminationReason = 'manual') => {
  return prisma.$transaction(async (tx) => {
    const attempt = await tx.attempt.findUnique({
      where: { id: BigInt(attemptId) },
      include: {
        package: {
          include: {
            questions: {
              select: {
                id: true,
                kunci_jawaban: true,
                bobot: true,
              },
            },
          },
        },
        attempt_answers: true,
      },
    });

    if (!attempt) {
      const error = new Error('Sesi ujian tidak ditemukan.');
      error.statusCode = 404;
      throw error;
    }

    // Idempotensi (NFR-10): cegah kalkulasi ganda jika sudah completed
    if (attempt.status === 'completed') {
      return { alreadyCompleted: true, attempt };
    }

    const answerMap = new Map();
    for (const ans of attempt.attempt_answers) {
      answerMap.set(ans.question_id.toString(), ans);
    }

    let jumlahBenar = 0;
    let jumlahSalah = 0;
    let jumlahKosong = 0;
    let totalSkor = 0;

    for (const question of attempt.package.questions) {
      const userAnswer = answerMap.get(question.id.toString());

      if (!userAnswer || !userAnswer.jawaban_user) {
        jumlahKosong += 1;
        continue;
      }

      const isCorrect = userAnswer.jawaban_user === question.kunci_jawaban;

      if (isCorrect) {
        jumlahBenar += 1;
        totalSkor += question.bobot;
      } else {
        jumlahSalah += 1;
      }

      await tx.attemptAnswer.update({
        where: { id: userAnswer.id },
        data: { is_correct: isCorrect },
      });
    }

    const finalizedAttempt = await tx.attempt.update({
      where: { id: attempt.id },
      data: {
        status: 'completed',
        waktu_selesai: new Date(),
        termination_reason: terminationReason,
        jumlah_benar: jumlahBenar,
        jumlah_salah: jumlahSalah,
        jumlah_kosong: jumlahKosong,
        skor: totalSkor,
      },
    });

    return { alreadyCompleted: false, attempt: finalizedAttempt };
  });
};

module.exports = {
  calculateAndFinalizeAttempt,
};