import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  UserCheck,
  AlertCircle,
  RefreshCw,
  KeyRound,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import { classService } from '../../services/class.service';
import UserLayout from '../../components/layouts/UserLayout';

const CARD_THEMES = [
  {
    headerBg: 'from-[#DEEDFF] via-[#EBF3FF] to-[#F5F9FF]',
    accentDot: 'bg-[#456AFF]',
  },
  {
    headerBg: 'from-[#FFBFEC]/65 via-[#FFFCDE] to-[#DEEDFF]/65',
    accentDot: 'bg-amber-400',
  },
  {
    headerBg: 'from-[#FFFCDE] via-[#FFF6E0] to-[#FFE4F6]/60',
    accentDot: 'bg-[#1B22A6]',
  },
];

export default function MyClassesPage() {
  const [classes, setClasses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const [joinCode, setJoinCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [joinFeedback, setJoinFeedback] = useState({ type: '', message: '' });

  const fetchClasses = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await classService.getClasses();
      const list = Array.isArray(res) ? res : res?.data ?? [];
      setClasses(list);
      setStatus('success');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          'Gagal memuat daftar kelas yang diikuti dari server.'
      );
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleJoinClass = async (e) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) {
      setJoinFeedback({
        type: 'error',
        message: 'Masukkan kode gabung kelas terlebih dahulu.',
      });
      return;
    }

    setIsJoining(true);
    setJoinFeedback({ type: '', message: '' });
    try {
      const res = await classService.joinClass(cleaned);
      setJoinFeedback({
        type: 'success',
        message: res.message || 'Berhasil bergabung ke kelas!',
      });
      setJoinCode('');
      await fetchClasses();
    } catch (err) {
      setJoinFeedback({
        type: 'error',
        message:
          err.response?.data?.message ||
          'Kode gabung tidak valid atau kamu sudah terdaftar di kelas tersebut.',
      });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <UserLayout>
      {/* Header Halaman + Form Gabung Kelas */}
      <section className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#DEEDFF] px-3.5 py-1 rounded-full mb-3">
            Ruang Kelas Akademik
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Kelas Saya
          </h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1.5 max-w-2xl">
            Daftar kelas ujian atau mata kuliah yang sedang kamu ikuti beserta informasi pengajar dan paket ujian di dalamnya.
          </p>
        </div>

        {/* Form Gabung Kelas */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-4 sm:p-5 w-full lg:max-w-md">
          <form onSubmit={handleJoinClass} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Kode kelas (cth: PWD-8X9K)"
                disabled={isJoining}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F7FAFF] border border-slate-200 text-sm font-bold text-[#0F172A] placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#456AFF]/40 focus:border-[#456AFF] transition"
              />
            </div>
            <button
              type="submit"
              disabled={isJoining || !joinCode.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1B22A6] to-[#456AFF] text-white text-sm font-extrabold shadow-md shadow-[#1B22A6]/20 hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              {isJoining ? 'Proses...' : 'Gabung Kelas'}
            </button>
          </form>

          {joinFeedback.message && (
            <div
              className={`mt-3 px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                joinFeedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-600 border border-rose-200'
              }`}
            >
              {joinFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{joinFeedback.message}</span>
            </div>
          )}
        </div>
      </section>

      {/* State: Loading */}
      {status === 'loading' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 rounded-3xl bg-white border border-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* State: Error */}
      {status === 'error' && (
        <div className="bg-white rounded-3xl border border-rose-200/80 shadow-sm p-10 text-center mb-12">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A]">
            Gagal Memuat Daftar Kelas
          </h3>
          <p className="text-sm text-slate-500 mt-1.5 mb-6 max-w-md mx-auto">
            {errorMessage}
          </p>
          <button
            onClick={fetchClasses}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold hover:bg-[#456AFF] transition cursor-pointer shadow-md shadow-[#1B22A6]/20"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* State: Empty */}
      {status === 'success' && classes.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs mb-12">
          <div className="w-14 h-14 rounded-2xl bg-[#FFFCDE] border border-amber-200/80 text-[#1B22A6] flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A]">
            Belum Ada Kelas yang Diikuti
          </h3>
          <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
            Kamu belum tergabung ke kelas mana pun. Masukkan kode gabung kelas dari dosen pengampu di kolom atas untuk mengakses ujian kelas privat.
          </p>
        </div>
      )}

      {/* State: Success (List Kelas) */}
      {status === 'success' && classes.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {classes.map((cls, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            return (
              <div
                key={cls.id}
                className="group bg-white rounded-[1.75rem] border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-xl hover:shadow-[#1B22A6]/[0.08] hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div
                    className={`px-6 pt-6 pb-5 bg-gradient-to-br ${theme.headerBg} border-b border-slate-200/40`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-white text-[#1B22A6] shadow-2xs">
                        <span
                          className={`w-2 h-2 rounded-full ${theme.accentDot}`}
                        />
                        <KeyRound className="w-3 h-3" />
                        {cls.kode_gabung}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        Kelas Aktif
                      </span>
                    </div>

                    <h2 className="text-lg font-extrabold text-[#0F172A] leading-snug group-hover:text-[#1B22A6] transition-colors">
                      {cls.nama_kelas}
                    </h2>
                  </div>

                  <div className="p-6">
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 mb-5">
                      {cls.deskripsi ||
                        'Kelas ujian akademik tertutup untuk peserta terdaftar.'}
                    </p>

                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-4">
                      <UserCheck className="w-4 h-4 text-[#456AFF] shrink-0" />
                      <span>
                        Pengajar:{' '}
                        <strong className="text-[#0F172A]">
                          {cls.creator?.nama || 'Dosen'}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-extrabold text-[#0F172A] pt-4 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7FAFF] text-slate-700">
                        <BookOpen className="w-3.5 h-3.5 text-[#456AFF]" />
                        {cls._count?.packages ?? 0} Paket Ujian
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7FAFF] text-slate-700">
                        <Users className="w-3.5 h-3.5 text-[#456AFF]" />
                        {cls._count?.members ?? 0} Anggota
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </UserLayout>
  );
}