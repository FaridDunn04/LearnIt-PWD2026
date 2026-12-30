import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Flag,
  Send,
  BookOpen,
} from 'lucide-react';
import { attemptService } from '../../services/attempt.service';
import { packageService } from '../../services/package.service';

export default function ExamRoomPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [session, setSession] = useState(location.state?.initialSession || null);
  const [isLoadingSession, setIsLoadingSession] = useState(!location.state?.initialSession);
  const [sessionError, setSessionError] = useState('');

  const attemptId = session?.attempt?.id || session?.attempt_id || session?.id;
  const pkg = session?.package || null;
  const questions = session?.questions || pkg?.questions || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [violationCount, setViolationCount] = useState(0);
  const [showViolationModal, setShowViolationModal] = useState(false);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState('');

  const isSubmittedRef = useRef(false);
  const initializedAttemptRef = useRef(null);

  // Sinkronisasi state awal saat session tersedia
  useEffect(() => {
    if (!session) return;
    const currentAttemptId = session?.attempt?.id || session?.attempt_id || session?.id;
    if (initializedAttemptRef.current === currentAttemptId) return;
    initializedAttemptRef.current = currentAttemptId;

    const saved = session?.saved_answers || [];
    const initialAnswers = {};
    const initialFlagged = {};
    if (Array.isArray(saved)) {
      saved.forEach((a) => {
        if (a.jawaban_user) initialAnswers[a.question_id] = a.jawaban_user;
        if (a.is_doubtful) initialFlagged[a.question_id] = true;
      });
    }
    setAnswers(initialAnswers);
    setFlagged(initialFlagged);

    if (typeof session?.attempt?.remaining_seconds === 'number') {
      setTimeLeft(session.attempt.remaining_seconds);
    } else {
      setTimeLeft((session?.package?.durasi_menit || 60) * 60);
    }

    const vCount = session?.attempt?.violation_count ?? session?.violation_count ?? 0;
    setViolationCount(vCount);
    if (vCount > 0 && vCount < 3) {
      setShowViolationModal(true);
    }
  }, [session]);

  // Jika halaman di-refresh atau location.state hilang, ambil ulang sesi aktif dari server
  useEffect(() => {
    if (session) return;

    const loadActiveSession = async () => {
      setIsLoadingSession(true);
      setSessionError('');
      try {
        const res = await packageService.startAttempt(id);
        setSession(res.data);
      } catch (err) {
        setSessionError(
          err.response?.data?.message ||
            'Silakan mulai ujian kembali melalui halaman Detail Paket.'
        );
      } finally {
        setIsLoadingSession(false);
      }
    };

    loadActiveSession();
  }, [id, session]);

  const handleSubmitExam = useCallback(
    async (isAuto = false) => {
      if (isSubmittedRef.current || !attemptId) return;
      isSubmittedRef.current = true;
      setIsSubmitting(true);
      try {
        await attemptService.submitAttempt(attemptId);
        navigate(`/attempts/${attemptId}/result`, {
          replace: true,
          state: {
            message: isAuto
              ? 'Ujian dihentikan/dikumpulkan otomatis.'
              : 'Ujian berhasil dikumpulkan!',
          },
        });
      } catch (err) {
        console.error('Gagal mengumpulkan ujian:', err);
        isSubmittedRef.current = false;
        setIsSubmitting(false);
        alert(err.response?.data?.message || 'Gagal mengumpulkan ujian. Silakan coba lagi.');
      }
    },
    [attemptId, navigate]
  );

  // Timer hitung mundur
  useEffect(() => {
    if (questions.length === 0 || isLoadingSession) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [questions.length, isLoadingSession, handleSubmitExam]);

  // Proteksi Anti-Cheat (pindah tab / keluar jendela / tahan tombol Back browser)
  useEffect(() => {
    if (questions.length === 0 || !attemptId) return;

    let lastViolationTime = 0;

    // Pertahankan window.history.state agar location.state tidak hilang
    window.history.pushState(window.history.state, '', window.location.href);

    const handleViolation = async () => {
      if (isSubmittedRef.current) return;

      const now = Date.now();
      if (now - lastViolationTime < 1500) return;
      lastViolationTime = now;

      try {
        const res = await attemptService.reportViolation(attemptId);
        const newCount =
          res.data?.violation_count ?? res.violation_count ?? violationCount + 1;
        setViolationCount(newCount);

        if (res.data?.is_terminated || newCount >= 3) {
          handleSubmitExam(true);
        } else {
          setShowViolationModal(true);
        }
      } catch (err) {
        console.error('Gagal mencatat pelanggaran:', err);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) handleViolation();
    };

    const onWindowBlur = () => {
      handleViolation();
    };

    const onPopState = () => {
      window.history.pushState(window.history.state, '', window.location.href);
      handleViolation();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('popstate', onPopState);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('popstate', onPopState);
    };
  }, [attemptId, questions.length, violationCount, handleSubmitExam]);

  // Simpan jawaban otomatis ke backend
  const handleSelectOption = async (questionId, label) => {
    setAnswers((prev) => ({ ...prev, [questionId]: label }));
    setSaveError('');
    if (!attemptId) return;
    setSavingId(questionId);
    try {
      await attemptService.saveAnswer(attemptId, {
        question_id: questionId,
        jawaban_user: label,
        is_doubtful: Boolean(flagged[questionId]),
      });
    } catch (err) {
      console.error('Gagal menyimpan jawaban:', err.response?.data || err);
      setSaveError(err.response?.data?.message || 'Gagal menyimpan jawaban.');
    } finally {
      setSavingId(null);
    }
  };

  // Simpan status ragu-ragu ke backend
  const toggleFlag = async (questionId) => {
    const nextValue = !flagged[questionId];
    setFlagged((prev) => ({ ...prev, [questionId]: nextValue }));
    if (!attemptId) return;
    try {
      await attemptService.saveAnswer(attemptId, {
        question_id: questionId,
        jawaban_user: answers[questionId] || null,
        is_doubtful: nextValue,
      });
    } catch (err) {
      console.error('Gagal memperbarui status ragu-ragu:', err);
    }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  if (isLoadingSession) {
    return (
      <div className="h-screen bg-gradient-to-br from-[#FFFCDE] via-[#F7FAFF] to-[#FFBFEC]/45 flex items-center justify-center p-6">
        <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_-15px_rgba(27,34,166,0.12)] border-2 border-white px-8 py-6 text-center">
          <p className="text-sm font-extrabold text-[#1B22A6]">
            Memuat sesi ujian...
          </p>
        </div>
      </div>
    );
  }

  if (!session || questions.length === 0) {
    return (
      <div className="h-screen bg-gradient-to-br from-[#FFFCDE] via-[#F7FAFF] to-[#FFBFEC]/45 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-[2rem] shadow-[0_20px_50px_-15px_rgba(27,34,166,0.15)] border-2 border-white p-10 max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-[#FFFCDE] border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-ink mb-2">
            Sesi Ujian Tidak Ditemukan
          </h2>
          <p className="text-sm text-ink-muted mb-7 leading-relaxed">
            {sessionError ||
              'Silakan mulai ujian kembali melalui halaman Detail Paket agar sesi dan waktumu tercatat dengan benar.'}
          </p>
          <button
            onClick={() => navigate(`/packages/${id}`)}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#1B22A6] to-[#456AFF] text-white font-extrabold text-sm shadow-lg shadow-[#1B22A6]/25 hover:opacity-95 transition cursor-pointer"
          >
            Kembali ke Detail Paket
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const isLastQuestion = currentIndex === questions.length - 1;
  const isTimeCritical = timeLeft < 300;

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-[#FFFCDE]/70 via-[#F7FAFF] to-[#FFBFEC]/40 flex flex-col">
      {/* Header Kompak */}
      <div className="shrink-0 px-4 md:px-6 pt-3">
        <header className="max-w-7xl mx-auto bg-white/90 backdrop-blur-md border-2 border-white rounded-full shadow-[0_10px_30px_-12px_rgba(27,34,166,0.14)] px-4 md:px-6 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1B22A6] to-[#456AFF] text-white flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-ink truncate">
                {pkg?.judul || 'Ruang Ujian LearnIt'}
              </h1>
              <p className="text-[11px] font-semibold text-ink-muted">
                Terjawab <strong className="text-[#1B22A6]">{answeredCount}/{questions.length}</strong>
                <span className="mx-1.5 text-slate-300">•</span>
                {pkg?.kategori || 'Simulasi SNBT'}
                <span className="mx-1.5 text-slate-300">•</span>
                Pelanggaran:{' '}
                <strong className={violationCount > 0 ? 'text-rose-600' : 'text-ink'}>
                  {violationCount}/3
                </strong>
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-mono font-extrabold text-sm border ${
              isTimeCritical
                ? 'bg-rose-50 text-rose-600 border-rose-200 animate-pulse'
                : 'bg-gradient-to-r from-[#DEEDFF] to-[#FFFCDE] text-[#1B22A6] border-[#9EB3FF]/40'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
        </header>
      </div>

      {/* Konten Utama - Fit 1 Layar Tanpa Scroll Halaman */}
      <main className="flex-1 min-h-0 max-w-7xl w-full mx-auto px-4 md:px-6 py-4 grid grid-cols-1 lg:grid-cols-4 gap-5 items-stretch">
        {/* Area Kartu Soal */}
        <section className="lg:col-span-3 min-h-0 flex flex-col justify-between gap-3 relative">
          <div className="relative flex-1 min-h-0 flex flex-col">
            <div className="absolute -inset-1.5 bg-gradient-to-br from-[#FFFCDE] via-[#DEEDFF] to-[#FFBFEC] rounded-[2rem] -rotate-[0.7deg] opacity-85 pointer-events-none" />

            <div className="relative z-10 flex-1 min-h-0 bg-white rounded-[1.75rem] border-2 border-white shadow-[0_20px_50px_-15px_rgba(27,34,166,0.12)] overflow-hidden flex flex-col">
              <div className="shrink-0 px-5 py-3 bg-gradient-to-r from-[#DEEDFF] via-[#F7FAFF] to-[#FFBFEC]/45 border-b border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF9BD2]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#9EB3FF]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#456AFF]" />
                  </div>
                  <span className="text-xs font-extrabold text-[#1B22A6]">
                    {pkg?.kategori || 'Tryout'} • Soal {currentIndex + 1}/{questions.length}
                  </span>
                </div>

                <span className="text-[11px] font-bold">
                  {savingId === currentQuestion.id ? (
                    <span className="text-[#1B22A6]">Menyimpan...</span>
                  ) : saveError ? (
                    <span className="text-rose-600">{saveError}</span>
                  ) : answers[currentQuestion.id] ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Tersimpan
                    </span>
                  ) : (
                    <span className="text-ink-muted">Belum dijawab</span>
                  )}
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 flex flex-col justify-center">
                <div className="text-ink text-sm md:text-base font-bold leading-snug mb-4 whitespace-pre-line">
                  {currentQuestion.pertanyaan}
                </div>

                <div className="space-y-2.5">
                  {(currentQuestion.options || []).map((opt) => {
                    const isSelected = answers[currentQuestion.id] === opt.label;
                    return (
                      <button
                        key={opt.id || opt.label}
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion.id, opt.label)}
                        className={`w-full text-left flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#456AFF] bg-[#DEEDFF]/65 text-ink shadow-xs'
                            : 'border-slate-200/80 bg-white hover:border-[#9EB3FF] hover:bg-[#F7FAFF] text-ink-muted'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 transition ${
                              isSelected
                                ? 'bg-[#1B22A6] text-white'
                                : 'bg-slate-100 text-ink-muted'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span
                            className={`text-sm leading-snug ${
                              isSelected ? 'font-bold text-ink' : 'font-medium'
                            }`}
                          >
                            {opt.teks}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFCDE] border border-amber-200 text-[#1B22A6] text-[11px] font-extrabold">
                            <CheckCircle2 className="w-3 h-3 text-[#456AFF]" />
                            Dipilih
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center justify-between gap-3 bg-white/95 rounded-full border-2 border-white shadow-[0_10px_28px_-12px_rgba(27,34,166,0.12)] px-4 py-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 text-ink font-bold text-xs md:text-sm hover:bg-[#DEEDFF]/60 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-2 font-bold text-xs md:text-sm transition cursor-pointer ${
                flagged[currentQuestion.id]
                  ? 'bg-[#FFFCDE] border-amber-300 text-amber-800'
                  : 'border-slate-200 bg-white text-ink-muted hover:bg-[#FFFCDE]/50'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flagged[currentQuestion.id] ? 'Ditandai Ragu' : 'Ragu-ragu'}
            </button>

            {isLastQuestion ? (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs md:text-sm shadow-md shadow-emerald-500/20 hover:opacity-95 transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Kumpulkan Ujian
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#1B22A6] to-[#456AFF] text-white font-extrabold text-xs md:text-sm shadow-md shadow-[#1B22A6]/20 hover:opacity-95 transition cursor-pointer"
              >
                Selanjutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Panel Navigasi Nomor Soal */}
        <aside className="lg:col-span-1 min-h-0 flex flex-col">
          <div className="bg-white rounded-[1.75rem] border-2 border-white shadow-[0_20px_50px_-15px_rgba(27,34,166,0.1)] p-5 flex-1 flex flex-col justify-between min-h-0">
            <div className="min-h-0 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-extrabold text-ink text-sm">Navigasi Soal</h2>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#DEEDFF] text-[#1B22A6]">
                  {progressPercent}%
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-4">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1B22A6] to-[#456AFF] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-5 gap-2 overflow-y-auto p-1.5 -m-1.5 mb-4">
                {questions.map((q, idx) => {
                  const isActive = idx === currentIndex;
                  const isAnswered = Boolean(answers[q.id]);
                  const isFlagged = Boolean(flagged[q.id]);

                  let style =
                    'bg-[#F7FAFF] text-ink-muted border-slate-200 hover:border-[#9EB3FF]';
                  if (isFlagged) {
                    style = 'bg-[#FFFCDE] text-amber-800 border-amber-300';
                  } else if (isAnswered) {
                    style =
                      'bg-gradient-to-br from-[#1B22A6] to-[#456AFF] text-white border-transparent shadow-sm';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-xl border-2 font-extrabold text-xs transition cursor-pointer ${style} ${
                        isActive ? 'ring-2 ring-[#456AFF] ring-offset-1 border-[#1B22A6]' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="space-y-1.5 text-[11px] font-semibold text-ink-muted mb-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-gradient-to-br from-[#1B22A6] to-[#456AFF] inline-block" />
                  Sudah dijawab ({answeredCount})
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#FFFCDE] border border-amber-300 inline-block" />
                  Ragu-ragu ({Object.values(flagged).filter(Boolean).length})
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#F7FAFF] border border-slate-200 inline-block" />
                  Belum dijawab ({questions.length - answeredCount})
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs md:text-sm shadow-md shadow-emerald-500/20 hover:opacity-95 transition cursor-pointer"
              >
                Selesai &amp; Kumpulkan
              </button>
            </div>
          </div>
        </aside>
      </main>

      {/* Modal Peringatan Anti-Cheat */}
      {showViolationModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-sm w-full p-7 text-center shadow-2xl border-2 border-white">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-ink mb-2">
              Peringatan Pelanggaran!
            </h3>
            <p className="text-sm text-ink-muted mb-6 leading-relaxed">
              Anda terdeteksi meninggalkan halaman ujian. Ini adalah pelanggaran ke-
              <span className="font-extrabold text-rose-600"> {violationCount} dari 3</span>.
              Jika mencapai 3 kali, ujian akan otomatis dihentikan.
            </p>
            <button
              type="button"
              onClick={() => setShowViolationModal(false)}
              className="w-full py-3 rounded-full bg-rose-600 text-white font-extrabold text-sm hover:bg-rose-700 transition cursor-pointer"
            >
              Saya Mengerti, Lanjutkan
            </button>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Kumpulkan Ujian */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-sm w-full p-7 text-center shadow-2xl border-2 border-white">
            <div className="w-14 h-14 rounded-2xl bg-[#DEEDFF] text-[#1B22A6] flex items-center justify-center mx-auto mb-4">
              <Send className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-ink mb-2">
              Kumpulkan Ujian?
            </h3>
            <p className="text-sm text-ink-muted mb-6 leading-relaxed">
              Kamu sudah menjawab <span className="font-extrabold text-[#1B22A6]">{answeredCount}</span>{' '}
              dari <span className="font-extrabold text-ink">{questions.length}</span> soal.
              Pastikan semua jawaban sudah yakin sebelum mengumpulkan.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 rounded-full bg-slate-100 text-ink font-bold text-sm hover:bg-slate-200/70 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmitExam(false)}
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-sm shadow-lg shadow-emerald-500/20 hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
              >
                {isSubmitting ? 'Memproses...' : 'Ya, Kumpulkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}