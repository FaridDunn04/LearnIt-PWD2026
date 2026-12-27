import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  UserCheck,
  AlertCircle,
  RefreshCw,
  KeyRound,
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
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const fetchClasses = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await classService.getClasses();
      setClasses(Array.isArray(res.data) ? res.data : []);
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

  return (
    <UserLayout>
      {/* Header Halaman */}
      <section className="mb-8">
        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#DEEDFF] px-3.5 py-1 rounded-full mb-3">
          Ruang Kelas Akademik
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          Kelas Saya
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1.5 max-w-2xl">
          Daftar kelas ujian atau mata kuliah yang sedang kamu ikuti beserta informasi pengajar dan paket ujian di dalamnya.
        </p>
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
            Kamu belum tergabung ke kelas mana pun. Minta kode gabung kelas kepada dosen pengampu untuk mengakses ujian kelas privat.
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
