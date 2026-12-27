import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  CheckCircle2,
  TrendingUp,
  Clock,
  FileText,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  PlayCircle,
  Layers,
  GraduationCap,
  Target,
  Award,
  ShieldCheck,
  BarChart3,
  UserPlus,
  BookOpenCheck,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { dashboardService } from '../../services/dashboard.service';
import UserLayout from '../../components/layouts/UserLayout';

const CARD_THEMES = [
  {
    headerBg: 'from-[#DEEDFF] via-[#EBF3FF] to-[#F5F9FF]',
    badgeBg: 'bg-white text-[#1B22A6]',
    accentDot: 'bg-[#456AFF]',
  },
  {
    headerBg: 'from-[#FFBFEC]/65 via-[#FFFCDE] to-[#DEEDFF]/65',
    badgeBg: 'bg-white text-[#1B22A6]',
    accentDot: 'bg-amber-400',
  },
  {
    headerBg: 'from-[#FFFCDE] via-[#FFF6E0] to-[#FFE4F6]/60',
    badgeBg: 'bg-white text-[#1B22A6]',
    accentDot: 'bg-[#1B22A6]',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Pilih Paket Tryout',
    description: 'Tentukan kategori simulasi sesuai target belajarmu dari katalog yang tersedia.',
    icon: UserPlus,
    pastelBg: 'bg-pastel-blue',
    ringColor: 'ring-[#9EB3FF]/50',
  },
  {
    step: '02',
    title: 'Kerjakan Simulasi CBT',
    description: 'Jawab soal dengan timer otomatis per sesi dan proteksi fokus layaknya ujian asli.',
    icon: BookOpenCheck,
    pastelBg: 'bg-pastel-yellow',
    ringColor: 'ring-amber-300/70',
  },
  {
    step: '03',
    title: 'Evaluasi Skor & Pembahasan',
    description: 'Lihat perolehan skor instan lengkap dengan kunci jawaban dan pembahasan tiap soal.',
    icon: Award,
    pastelBg: 'bg-pastel-pink',
    ringColor: 'ring-[#FFBFEC]/70',
  },
];

export default function UserDashboardPage() {
  const user = useAuthStore((state) => state.user);

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [stats, setStats] = useState({
    total_selesai: 0,
    rata_rata_skor: '0.00',
    skor_tertinggi: '0.00',
  });
  const [ongoingAttempt, setOngoingAttempt] = useState(null);
  const [latestPackages, setLatestPackages] = useState([]);

  const loadDashboard = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const dashboardRes = await dashboardService.getUserDashboard();
      const dashData = dashboardRes.data || {};

      setStats(
        dashData.stats || {
          total_selesai: 0,
          rata_rata_skor: '0.00',
          skor_tertinggi: '0.00',
        }
      );
      setOngoingAttempt(dashData.ongoing_attempt || null);
      setLatestPackages(dashData.latest_packages || []);

      setStatus('success');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          'Gagal terhubung ke server backend. Pastikan server API aktif di port 5000.'
      );
      setStatus('error');
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <UserLayout>
      {/* Hero Banner Personal */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1B22A6] via-[#2838C4] to-[#456AFF] p-7 sm:p-10 text-white shadow-xl shadow-[#1B22A6]/15 mb-9">
        <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[#FFBFEC]/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-64 h-64 rounded-full bg-[#FFFCDE]/20 blur-3xl" />

        <div className="relative grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Selamat datang kembali,{' '}
              <span className="text-[#FFBFEC]">
                {user?.nama || 'Pejuang PTN'}!
              </span>
            </h1>

            <p className="text-sm sm:text-base text-white/85 mt-3 max-w-2xl leading-relaxed">
              Setiap paket soal dirancang menyerupai standar UTBK sesungguhnya. Pilih simulasi hari ini, kerjakan dengan fokus, dan evaluasi pembahasannya.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#1B22A6] font-extrabold text-sm hover:bg-[#DEEDFF] transition shadow-lg shadow-black/10"
              >
                Mulai Tryout Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/classes"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/15 border border-white/30 text-white font-extrabold text-sm hover:bg-white/25 transition backdrop-blur-md"
              >
                <GraduationCap className="w-4 h-4" />
                Gabung Kelas
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-white/12 backdrop-blur-xl border border-white/25 rounded-3xl p-5 shadow-inner">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white/80">
                  Performa Terbaikmu
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FFFCDE] text-[#1B22A6]">
                  <Award className="w-3 h-3 text-amber-500" />
                  SNBT Ready
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight text-white">
                  {stats.skor_tertinggi}
                </span>
                <span className="text-xs font-semibold text-white/75">
                  poin tertinggi
                </span>
              </div>
              <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-white/80">Paket diselesaikan</span>
                <span className="font-extrabold text-[#DEEDFF]">
                  {stats.total_selesai} Tryout
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* State: Loading */}
      {status === 'loading' && (
        <div className="space-y-6 mb-12">
          <div className="grid sm:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 rounded-3xl bg-white border border-slate-200/70 animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 rounded-3xl bg-white border border-slate-200/70 animate-pulse" />
        </div>
      )}

      {/* State: Error */}
      {status === 'error' && (
        <div className="bg-white rounded-3xl border border-rose-200/80 shadow-sm p-10 text-center mb-12">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A]">
            Koneksi ke Server Backend Terputus
          </h3>
          <p className="text-sm text-slate-500 mt-1.5 mb-6 max-w-md mx-auto">
            {errorMessage}
          </p>
          <button
            onClick={loadDashboard}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold hover:bg-[#456AFF] transition cursor-pointer shadow-md shadow-[#1B22A6]/20"
          >
            <RefreshCw className="w-4 h-4" />
            Muat Ulang Data
          </button>
        </div>
      )}

      {/* State: Success */}
      {status === 'success' && (
        <div className="space-y-12 mb-14">
          {/* Banner Ujian Sedang Berlangsung */}
          {ongoingAttempt && (
            <div className="bg-gradient-to-r from-[#FFF0FA] via-[#FFFCDE]/70 to-[#F2F6FF] border border-[#FFBFEC] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#FFBFEC]/50 text-[#1B22A6] flex items-center justify-center shrink-0">
                  <PlayCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1B22A6]">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    Sesi Ujian Aktif
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] mt-0.5">
                    {ongoingAttempt.package?.judul || 'Paket Tryout Berlangsung'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Timer ujian tetap berjalan di server. Segera lanjutkan pengerjaanmu.
                  </p>
                </div>
              </div>
              <Link
                to={`/packages/${ongoingAttempt.package_id}`}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-xs sm:text-sm font-extrabold hover:bg-[#456AFF] transition shadow-md shadow-[#1B22A6]/20"
              >
                Lanjutkan Ujian
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* 3 Kartu Statistik (Biru Pastel, Kuning Pastel, Pink Pastel) */}
          <section className="grid sm:grid-cols-3 gap-6">
            <div className="group bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm hover:shadow-lg hover:shadow-[#1B22A6]/[0.06] transition-all flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Tryout Selesai
                </p>
                <p className="text-3xl font-extrabold text-[#0F172A] mt-1.5">
                  {stats.total_selesai}{' '}
                  <span className="text-sm font-bold text-slate-400">Paket</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Total simulasi diselesaikan
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#DEEDFF] text-[#1B22A6] flex items-center justify-center group-hover:scale-105 transition-transform">
                <CheckCircle2 className="w-7 h-7" />
              </div>
            </div>

            <div className="group bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm hover:shadow-lg hover:shadow-amber-400/15 transition-all flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Rata-Rata Skor
                </p>
                <p className="text-3xl font-extrabold text-[#0F172A] mt-1.5">
                  {stats.rata_rata_skor}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Akumulasi seluruh percobaan
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#FFFCDE] border border-amber-200/80 text-[#1B22A6] flex items-center justify-center group-hover:scale-105 transition-transform">
                <TrendingUp className="w-7 h-7" />
              </div>
            </div>

            <div className="group bg-white rounded-3xl p-6 border border-slate-200/70 shadow-sm hover:shadow-lg hover:shadow-pink-500/10 transition-all flex items-center justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Skor Tertinggi
                </p>
                <p className="text-3xl font-extrabold text-[#1B22A6] mt-1.5">
                  {stats.skor_tertinggi}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Rekor pencapaian terbaik
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#FFE4F6] text-[#1B22A6] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Trophy className="w-7 h-7" />
              </div>
            </div>
          </section>

          {/* Paket Tryout Tersedia */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#456AFF] uppercase tracking-wider mb-1">
                  <Target className="w-3.5 h-3.5" />
                  Simulasi Pilihan
                </span>
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  Paket Tryout Tersedia
                </h2>
              </div>
              <Link
                to="/packages"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-extrabold text-[#1B22A6] hover:bg-[#DEEDFF] transition self-start sm:self-auto"
              >
                Jelajahi Semua Katalog
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {latestPackages.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
                <div className="w-14 h-14 rounded-2xl bg-[#FFFCDE] border border-amber-200/80 text-[#1B22A6] flex items-center justify-center mx-auto mb-4">
                  <Layers className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  Belum Ada Paket Tryout Dipublikasikan
                </h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Saat ini belum ada paket soal yang dibuka oleh admin. Silakan periksa kembali secara berkala.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {latestPackages.map((pkg, idx) => {
                  const theme = CARD_THEMES[idx % CARD_THEMES.length];
                  return (
                    <div
                      key={pkg.id}
                      className="group bg-white rounded-[1.75rem] border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-xl hover:shadow-[#1B22A6]/[0.08] hover:-translate-y-1 transition-all duration-300"
                    >
                      <div>
                        <div
                          className={`px-6 pt-6 pb-6 bg-gradient-to-br ${theme.headerBg} border-b border-slate-200/40`}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1 rounded-full shadow-2xs ${theme.badgeBg}`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${theme.accentDot}`}
                              />
                              {pkg.kategori}
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">
                              UTBK-SNBT
                            </span>
                          </div>
                          <h3 className="text-lg font-extrabold text-[#0F172A] leading-snug group-hover:text-[#1B22A6] transition-colors">
                            {pkg.judul}
                          </h3>
                        </div>

                        <div className="p-6">
                          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 mb-5">
                            {pkg.deskripsi ||
                              'Simulasi tryout terstandar untuk mengukur kesiapan menghadapi seleksi masuk perguruan tinggi.'}
                          </p>

                          <div className="flex items-center justify-between text-xs font-extrabold text-[#0F172A] pt-4 border-t border-slate-100">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7FAFF] text-slate-700">
                              <FileText className="w-3.5 h-3.5 text-[#456AFF]" />
                              {pkg._count?.questions ?? 0} Soal
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7FAFF] text-slate-700">
                              <Clock className="w-3.5 h-3.5 text-[#456AFF]" />
                              {pkg.durasi_menit} Menit
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 pb-6">
                        <Link
                          to={`/packages/${pkg.id}`}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-extrabold rounded-full text-[#1B22A6] bg-[#DEEDFF] group-hover:bg-[#1B22A6] group-hover:text-white transition-colors"
                        >
                          Lihat Detail & Kerjakan
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Bagian Fitur Unggulan (Menyatu dengan Landing Page) */}
      <section className="pt-8 pb-12 border-t border-slate-200/70">
        <div className="max-w-2xl mb-10">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#456AFF] bg-[#DEEDFF] px-3 py-1 rounded-full mb-3">
            Standar Simulasi
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            Fitur Ruang Ujian LearnIt
          </h2>
          <p className="text-ink-muted mt-2 text-sm sm:text-base leading-relaxed">
            Seluruh sesi tryout dilengkapi sistem pengawasan dan penilaian otomatis agar hasilmu akurat.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-white to-[#DEEDFF]/55 rounded-3xl border-2 border-slate-200/80 hover:border-[#456AFF] p-7 shadow-xs hover:shadow-xl hover:shadow-[#1B22A6]/10 hover:-translate-y-1 transition">
            <div className="w-12 h-12 bg-[#1B22A6] rounded-2xl flex items-center justify-center mb-4 shadow-sm shadow-[#1B22A6]/20">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-ink mb-1.5">Timer & Auto-Submit</h3>
            <p className="text-ink-muted text-sm leading-relaxed">
              Hitung mundur real-time di server dengan penyimpanan jawaban otomatis saat waktu berakhir.
            </p>
          </div>

          <div className="bg-gradient-to-br from-white to-[#FFBFEC]/25 rounded-3xl border-2 border-slate-200/80 hover:border-[#FFBFEC] p-7 shadow-xs hover:shadow-xl hover:shadow-pink-500/10 hover:-translate-y-1 transition">
            <div className="w-12 h-12 bg-[#FFBFEC] rounded-2xl flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-[#1B22A6]" />
            </div>
            <h3 className="text-lg font-bold text-ink mb-1.5">Sistem Anti-Cheat</h3>
            <p className="text-ink-muted text-sm leading-relaxed">
              Deteksi perpindahan tab (maksimal 3x peringatan) untuk menjaga fokus dan kejujuran ujian.
            </p>
          </div>

          <div className="bg-gradient-to-br from-white to-[#FFFCDE]/85 rounded-3xl border-2 border-slate-200/80 hover:border-amber-300 p-7 shadow-xs hover:shadow-xl hover:shadow-amber-400/15 hover:-translate-y-1 transition">
            <div className="w-12 h-12 bg-[#FFFCDE] border border-amber-200 rounded-2xl flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-[#1B22A6]" />
            </div>
            <h3 className="text-lg font-bold text-ink mb-1.5">Analisis & Pembahasan</h3>
            <p className="text-ink-muted text-sm leading-relaxed">
              Evaluasi skor instan setelah submit lengkap dengan kunci jawaban dan pembahasan soal.
            </p>
          </div>
        </div>
      </section>

      {/* Bagian Cara Kerja 3 Langkah (Menyatu dengan Landing Page) */}
      <section className="pt-10 pb-4">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#FFBFEC]/70 px-3 py-1 rounded-full mb-3">
            Alur Pengerjaan
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            Mulai Simulasi dalam 3 Langkah
          </h2>
        </div>

        <div className="relative grid md:grid-cols-3 gap-8">
          <div className="hidden md:block absolute top-10 left-[18%] right-[18%] border-t-2 border-dashed border-[#456AFF]/50" />

          {HOW_IT_WORKS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div key={item.step} className="relative flex flex-col items-center text-center group">
                <div className="relative mb-5">
                  <div
                    className={`w-20 h-20 ${item.pastelBg} rounded-3xl flex items-center justify-center shadow-md ring-4 ${item.ringColor} group-hover:scale-105 transition-transform duration-300`}
                  >
                    <IconComponent className="w-8 h-8 text-[#1B22A6]" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#1B22A6] text-white text-xs font-extrabold flex items-center justify-center shadow-xs">
                    {item.step}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-ink mb-1.5">{item.title}</h3>
                <p className="text-ink-muted text-sm leading-relaxed max-w-xs">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </UserLayout>
  );
}