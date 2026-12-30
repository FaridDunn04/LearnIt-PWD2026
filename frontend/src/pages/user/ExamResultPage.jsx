import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Trophy,
  AlertTriangle,
  Lock,
  ChevronDown,
  ChevronUp,
  BookOpenCheck,
} from 'lucide-react';
import { attemptService } from '../../services/attempt.service';
import UserLayout from '../../components/layouts/UserLayout';

export default function ExamResultPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  // Simpan status buka/tutup per soal agar bisa dibuka bersamaan
  const [openItems, setOpenItems] = useState({ 0: true });

  const hasPushedStateRef = useRef(false);

  useEffect(() => {
    const fetchResult = async () => {
      setStatus('loading');
      try {
        const res = await attemptService.getResult(attemptId);
        setData(res.data);
        setStatus('success');
      } catch (err) {
        setErrorMsg(
          err.response?.data?.message || 'Gagal memuat hasil dan pembahasan ujian.'
        );
        setStatus('error');
      }
    };
    fetchResult();
  }, [attemptId]);

  // Jika tombol Back browser ditekan di halaman Hasil, arahkan ke Dashboard
  useEffect(() => {
    if (!hasPushedStateRef.current) {
      window.history.pushState({ fromResult: true }, '', window.location.href);
      hasPushedStateRef.current = true;
    }

    const onPopState = () => {
      navigate('/dashboard', { replace: true });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navigate]);

  const toggleItem = (idx) => {
    setOpenItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  if (status === 'loading') {
    return (
      <UserLayout>
        <div className="max-w-4xl mx-auto space-y-5">
          <div className="h-44 rounded-[2rem] bg-white animate-pulse border border-slate-200/70" />
          <div className="h-64 rounded-[2rem] bg-white animate-pulse border border-slate-200/70" />
        </div>
      </UserLayout>
    );
  }

  if (status === 'error' || !data) {
    return (
      <UserLayout>
        <div className="max-w-xl mx-auto bg-white rounded-[2rem] border border-rose-200 p-10 text-center shadow-sm">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-lg font-extrabold text-ink mb-2">
            Hasil Tidak Dapat Dimuat
          </h2>
          <p className="text-sm text-ink-muted mb-6">{errorMsg}</p>
          <Link
            to="/history"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Riwayat
          </Link>
        </div>
      </UserLayout>
    );
  }

  const { attempt, package: pkg, discussions = [] } = data;
  const isViolated = attempt.termination_reason === 'violation_limit';

  const allOpen =
    discussions.length > 0 &&
    discussions.every((_, idx) => Boolean(openItems[idx]));

  const toggleAll = () => {
    if (allOpen) {
      setOpenItems({});
    } else {
      const next = {};
      discussions.forEach((_, idx) => {
        next[idx] = true;
      });
      setOpenItems(next);
    }
  };

  return (
    <UserLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          to="/history"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-bold text-ink-muted hover:text-[#1B22A6] hover:bg-[#DEEDFF]/50 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Riwayat &amp; Nilai
        </Link>

        {/* Banner jika dihentikan karena pelanggaran 3x */}
        {isViolated && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700 text-sm font-semibold">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>
              Ujian ini dihentikan otomatis oleh sistem karena mencapai batas pelanggaran fokus ({attempt.violation_count}/3).
            </span>
          </div>
        )}

        {/* Kartu Ringkasan Skor */}
        <div className="bg-white rounded-[2rem] border-2 border-white shadow-[0_20px_50px_-15px_rgba(27,34,166,0.1)] overflow-hidden">
          <div className="px-7 py-6 bg-gradient-to-br from-[#DEEDFF] via-[#FFFCDE]/80 to-[#FFBFEC]/50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-white text-[#1B22A6] mb-2">
                {pkg?.kategori || 'Tryout'}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
                {pkg?.judul}
              </h1>
            </div>

            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#FFFCDE] border-2 border-amber-200/80 shadow-xs">
              <Trophy className="w-7 h-7 text-amber-500" />
              <div>
                <p className="text-[11px] font-bold text-ink-muted">Skor Akhir</p>
                <p className="text-2xl font-extrabold text-[#1B22A6] leading-none">
                  {Number(attempt.skor || 0).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 grid grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-ink-muted">Benar</p>
                <p className="text-lg font-extrabold text-emerald-700">
                  {attempt.jumlah_benar}
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/70 flex items-center gap-3">
              <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-ink-muted">Salah</p>
                <p className="text-lg font-extrabold text-rose-700">
                  {attempt.jumlah_salah}
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <MinusCircle className="w-6 h-6 text-slate-500 shrink-0" />
              <div>
                <p className="text-xs font-bold text-ink-muted">Kosong</p>
                <p className="text-lg font-extrabold text-slate-700">
                  {attempt.jumlah_kosong}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bagian Pembahasan Soal */}
        {!pkg?.show_discussion ? (
          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-base font-extrabold text-ink mb-1">
              Pembahasan Disembunyikan
            </h2>
            <p className="text-sm text-ink-muted">
              Pembahasan &amp; kunci jawaban disembunyikan oleh pengajar hingga periode ujian selesai.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2">
                <BookOpenCheck className="w-5 h-5 text-[#1B22A6]" />
                <h2 className="text-lg font-extrabold text-ink">
                  Pembahasan Soal ({discussions.length} Butir)
                </h2>
              </div>

              <button
                type="button"
                onClick={toggleAll}
                className="text-xs font-extrabold px-4 py-1.5 rounded-full bg-white border border-slate-200 text-[#1B22A6] hover:bg-[#DEEDFF]/60 transition cursor-pointer"
              >
                {allOpen ? 'Tutup Semua' : 'Buka Semua'}
              </button>
            </div>

            {discussions.map((q, idx) => {
              const isOpen = Boolean(openItems[idx]);
              const isCorrect = q.is_correct;
              const isEmpty = !q.jawaban_user;

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F7FAFF] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                          isEmpty
                            ? 'bg-slate-100 text-slate-600'
                            : isCorrect
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <p className="text-sm font-bold text-ink truncate">
                        {q.pertanyaan}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                          isEmpty
                            ? 'bg-slate-100 text-slate-600'
                            : isCorrect
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isEmpty ? 'Kosong' : isCorrect ? 'Benar' : 'Salah'}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-ink-muted" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-ink-muted" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
                      <p className="text-sm sm:text-base font-semibold text-ink whitespace-pre-line">
                        {q.pertanyaan}
                      </p>

                      <div className="space-y-2">
                        {(q.options || []).map((opt) => {
                          const isKey = opt.label === q.kunci_jawaban;
                          const isUser = opt.label === q.jawaban_user;
                          let style = 'border-slate-200 bg-white text-ink-muted';
                          if (isKey) {
                            style =
                              'border-emerald-400 bg-emerald-50/70 text-emerald-900 font-bold';
                          } else if (isUser && !isKey) {
                            style =
                              'border-rose-300 bg-rose-50/70 text-rose-900 font-bold';
                          }

                          return (
                            <div
                              key={opt.id || opt.label}
                              className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border ${style} text-sm`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center font-extrabold text-xs">
                                  {opt.label}
                                </span>
                                <span>{opt.teks}</span>
                              </div>
                              {isKey && (
                                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                                  Kunci
                                </span>
                              )}
                              {isUser && !isKey && (
                                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
                                  Jawabanmu
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-4 rounded-2xl bg-[#FFFCDE] border border-amber-200/90 text-sm text-ink leading-relaxed">
                        <span className="font-extrabold text-[#1B22A6]">
                          Pembahasan:
                        </span>{' '}
                        {q.pembahasan || 'Belum ada pembahasan untuk soal ini.'}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  );
}