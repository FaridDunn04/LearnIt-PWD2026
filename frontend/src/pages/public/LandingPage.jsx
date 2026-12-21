import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  BarChart3,
  ArrowRight,
  UserPlus,
  BookOpenCheck,
  Award,
  BookOpen,
  FileText,
  Sparkles,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';

const SAMPLE_QUESTION = {
  subtest: 'Penalaran Umum • Soal 12/30',
  question:
    'Semua mahasiswa yang lulus seleksi wajib mengikuti orientasi kampus. Sebagian peserta orientasi kampus mendapatkan beasiswa penuh. Simpulan yang paling tepat adalah...',
  options: [
    { id: 'A', text: 'Semua mahasiswa yang lulus seleksi mendapatkan beasiswa penuh.' },
    { id: 'B', text: 'Sebagian mahasiswa yang lulus seleksi mendapatkan beasiswa penuh.' },
    { id: 'C', text: 'Semua peserta orientasi kampus adalah penerima beasiswa.' },
    { id: 'D', text: 'Tidak ada mahasiswa lulus seleksi yang mendapat beasiswa.' },
  ],
  correctId: 'B',
  explanation:
    'Karena seluruh lulusan seleksi ikut orientasi dan sebagian peserta orientasi mendapat beasiswa, maka sebagian lulusan seleksi berpeluang mendapat beasiswa.',
};

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Daftar atau Masuk Akun',
    description: 'Buat akun LearnIt secara gratis dalam hitungan detik dan akses berbagai paket latihan.',
    icon: UserPlus,
    pastelBg: 'bg-pastel-blue',
    ringColor: 'ring-[#9EB3FF]/50',
  },
  {
    step: '02',
    title: 'Pilih Paket & Kerjakan',
    description: 'Tentukan kategori tryout sesuai kebutuhanmu dan mulai simulasi CBT dengan timer otomatis.',
    icon: BookOpenCheck,
    pastelBg: 'bg-pastel-yellow',
    ringColor: 'ring-amber-300/70',
  },
  {
    step: '03',
    title: 'Lihat Hasil & Evaluasi',
    description: 'Dapatkan skor instan, statistik pengerjaan, serta pembahasan lengkap tiap butir soal.',
    icon: Award,
    pastelBg: 'bg-pastel-pink',
    ringColor: 'ring-[#FFBFEC]/70',
  },
];

const POPULAR_PACKAGES = [
  {
    id: 1,
    title: 'Tryout SNBT',
    category: 'TPS',
    tag: 'Gratis',
    description: 'Uji kemampuan penalaran umum, kuantitatif, dan pemahaman bacaan.',
    subtests: ['Penalaran Umum', 'Pengetahuan Kuantitatif'],
    questions: 30,
    duration: '60 menit',
    headerBg: 'from-[#DEEDFF] via-[#9EB3FF]/55 to-[#F7FAFF]',
    badgeBg: 'bg-white text-[#1B22A6]',
    borderAccent: 'hover:border-[#456AFF]',
    featured: false,
  },
{
    id: 2,
    title: 'Tryout Literasi',
    category: 'Literasi',
    tag: 'Paling Diminati',
    description: 'Latih kecepatan membaca kritis, analisis teks panjang, dan penalaran matematika.',
    subtests: ['Literasi B. Indonesia', 'Literasi B. Inggris'],
    questions: 25,
    duration: '50 menit',
    headerBg: 'from-[#FFBFEC]/85 via-[#FFFCDE] to-[#DEEDFF]/80',
    badgeBg: 'bg-white text-[#1B22A6]',
    borderAccent: 'hover:border-[#456AFF]',
    featured: true,
  },
  {
    id: 3,
    title: 'Tryout Campuran',
    category: 'Campuran',
    tag: 'Simulasi Penuh',
    description: 'Simulasi komprehensif gabungan TPS dan Literasi dengan standar waktu ujian asli.',
    subtests: ['TPS Lengkap', 'Literasi & Penalaran'],
    questions: 50,
    duration: '100 menit',
    headerBg: 'from-[#9EB3FF]/55 via-[#FFBFEC]/55 to-[#DEEDFF]',
    badgeBg: 'bg-white text-[#1B22A6]',
    borderAccent: 'hover:border-[#456AFF]',
    featured: false,
  },
];

export default function LandingPage() {
  const [selectedOption, setSelectedOption] = useState('B');

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden -mt-20 pt-28 pb-20 lg:pt-32 lg:pb-24 bg-canvas">
        {/* Background Dot Grid Halus agar tidak polos */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(#9EB3FF 1.25px, transparent 1.25px)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Glow Pastel Lebih Hidup */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-[30rem] h-[30rem] bg-[#9EB3FF] rounded-full blur-3xl opacity-45" />
        <div className="pointer-events-none absolute top-16 -right-24 w-[30rem] h-[30rem] bg-[#FFBFEC] rounded-full blur-3xl opacity-55" />
        <div className="pointer-events-none absolute bottom-4 left-1/3 w-[24rem] h-[24rem] bg-[#FFFCDE] rounded-full blur-3xl opacity-80" />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Kolom Kiri: Copywriting & CTA */}
            <div className="lg:col-span-6 text-left">

              <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold text-ink tracking-tight leading-[1.13] mb-6">
                Latihan Ujian Lebih Tenang,{' '}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-[#1B22A6] via-[#456AFF] to-[#1B22A6] bg-clip-text text-transparent">
                    Hasil Lebih Terukur.
                  </span>
                  <span className="absolute left-0 bottom-1 w-full h-3.5 bg-[#FFBFEC]/80 -z-10 rounded-full" />
                </span>
              </h1>

              <p className="text-base sm:text-lg text-ink-muted max-w-xl mb-8 leading-relaxed">
                Simulasi Computer-Based Test (CBT) yang dirancang menyerupai atmosfer ujian seleksi asli. Lengkap dengan timer per subtes, deteksi fokus, dan pembahasan tiap butir soal.
              </p>

              {/* Tombol Aksi */}
              <div className="flex flex-wrap items-center gap-3.5 mb-10">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:from-[#151B85] hover:to-[#3558EB] rounded-full shadow-lg shadow-[#1B22A6]/25 hover:-translate-y-0.5 transition-all"
                >
                  Mulai Tryout Gratis
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#paket"
                  className="inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-bold text-[#1B22A6] bg-white border-2 border-[#9EB3FF]/70 hover:border-[#456AFF] hover:bg-[#DEEDFF]/50 rounded-full shadow-2xs transition-all"
                >
                  Lihat Daftar Paket
                </a>
              </div>

              {/* Bar Sorotan Fitur Singkat */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#9EB3FF]/40 max-w-lg">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#1B22A6]">100%</p>
                  <p className="text-xs font-semibold text-ink-muted">Sistem CBT Real-time</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#456AFF]">3x Limit</p>
                  <p className="text-xs font-semibold text-ink-muted">Proteksi Anti-Tab Switch</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#1B22A6]">Instan</p>
                  <p className="text-xs font-semibold text-ink-muted">Skor & Pembahasan</p>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Interactive Mini CBT Mockup + Floating Badges */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                {/* Layer Dekoratif Miring di Belakang Kartu */}
                <div className="hidden sm:block absolute -inset-3 bg-gradient-to-tr from-[#9EB3FF]/70 via-[#FFFCDE] to-[#FFBFEC]/80 rounded-[2.2rem] -rotate-2 border border-white shadow-sm" />

                {/* Floating Badge Kanan Atas */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-4 z-20 bg-[#FFFCDE] border-2 border-white px-4 py-2.5 rounded-2xl shadow-lg shadow-[#1B22A6]/10">
                  <div className="w-8 h-8 rounded-xl bg-[#456AFF] text-white flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-ink-muted leading-none">Auto-Save</p>
                    <p className="text-xs font-extrabold text-[#1B22A6] mt-0.5">Jawaban Tersimpan</p>
                  </div>
                </div>

                {/* Floating Badge Kiri Bawah */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-5 z-20 bg-[#FFBFEC] border-2 border-white px-4 py-2.5 rounded-2xl shadow-lg shadow-[#1B22A6]/10">
                  <div className="w-8 h-8 rounded-xl bg-[#1B22A6] text-white flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#1B22A6]/80 leading-none">Focus Guard</p>
                    <p className="text-xs font-extrabold text-[#1B22A6] mt-0.5">Anti-Cheat Aktif</p>
                  </div>
                </div>

                {/* Kartu Utama Simulasi CBT */}
                <div className="relative z-10 bg-white rounded-3xl border-2 border-white shadow-[0_24px_60px_-15px_rgba(27,34,166,0.2)] overflow-hidden">
                  {/* Top Bar Layar Ujian */}
                  <div className="px-5 py-3.5 bg-gradient-to-r from-[#DEEDFF] via-[#F2F6FF] to-[#FFBFEC]/40 border-b border-slate-200/70 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FFBFEC] ring-1 ring-pink-400/50" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#9EB3FF] ring-1 ring-blue-400/50" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#456AFF]" />
                      <span className="ml-2 text-xs font-extrabold text-[#1B22A6]">
                        {SAMPLE_QUESTION.subtest}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B22A6] text-white font-mono text-xs font-extrabold shadow-xs">
                      <Clock className="w-3.5 h-3.5 text-[#FFBFEC]" />
                      58 : 24
                    </div>
                  </div>

                  {/* Isi Soal Interaktif */}
                  <div className="p-6">
                    <p className="text-sm font-semibold text-ink leading-relaxed mb-4">
                      {SAMPLE_QUESTION.question}
                    </p>

                    <div className="space-y-2.5">
                      {SAMPLE_QUESTION.options.map((opt) => {
                        const isSelected = selectedOption === opt.id;
                        const isCorrect = opt.id === SAMPLE_QUESTION.correctId;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedOption(opt.id)}
                            className={`w-full text-left px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${
                              isSelected
                                ? isCorrect
                                  ? 'bg-[#DEEDFF]/80 border-[#456AFF] text-ink font-bold shadow-xs'
                                  : 'bg-[#FFBFEC]/45 border-pink-400 text-ink font-bold'
                                : 'bg-white border-slate-200/80 text-ink-muted hover:border-[#9EB3FF] hover:bg-canvas'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? isCorrect
                                      ? 'bg-[#1B22A6] text-white'
                                      : 'bg-pink-500 text-white'
                                    : 'bg-slate-100 text-ink-muted'
                                }`}
                              >
                                {opt.id}
                              </span>
                              <span>{opt.text}</span>
                            </div>
                            {isSelected && isCorrect && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1B22A6] bg-[#FFFCDE] px-2.5 py-1 rounded-full border border-[#9EB3FF] shrink-0">
                                <CheckCircle2 className="w-3 h-3 text-[#456AFF]" />
                                Tepat
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Mini Pembahasan Instan */}
                    <div className="mt-4 p-3.5 rounded-2xl bg-[#FFFCDE] border border-amber-200/80 text-xs text-ink leading-relaxed">
                      <span className="font-extrabold text-[#1B22A6]">Pembahasan Singkat: </span>
                      {SAMPLE_QUESTION.explanation}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transisi gradasi ke section bawah */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-14 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* 1. Fitur Unggulan */}
      <section id="fitur" className="pt-14 pb-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="max-w-2xl mb-12">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#456AFF] bg-[#DEEDFF] px-3 py-1 rounded-full mb-3">
              Fitur Unggulan
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
              Kenapa Berlatih di LearnIt?
            </h2>
            <p className="text-ink-muted mt-2.5 text-base leading-relaxed">
              Setiap fitur dirancang untuk membiasakan ritme pengerjaan soalmu sebelum menghadapi hari ujian sesungguhnya.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-7 items-stretch">
            {/* Kartu Utama */}
            <div className="lg:col-span-7 bg-gradient-to-br from-[#F7FAFF] via-white to-[#DEEDFF]/60 rounded-3xl border-2 border-[#9EB3FF]/60 hover:border-[#456AFF] p-8 sm:p-9 flex flex-col justify-between shadow-xs hover:shadow-xl hover:shadow-[#1B22A6]/10 hover:-translate-y-1 transition">
              <div>
                <div className="w-13 h-13 bg-[#1B22A6] rounded-2xl flex items-center justify-center mb-5 shadow-md shadow-[#1B22A6]/20">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-ink mb-2.5">Timer & Auto-Submit Real-Time</h3>
                <p className="text-ink-muted text-sm sm:text-base leading-relaxed max-w-lg">
                  Manajemen waktu akurat dengan hitung mundur otomatis per subtes dan penyimpanan jawaban langsung ke sistem saat waktu habis—tanpa khawatir kehilangan progres.
                </p>
              </div>

              {/* Mini UI Preview */}
              <div className="mt-8 p-4 rounded-2xl bg-white border border-[#9EB3FF]/50 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#456AFF] animate-pulse" />
                  <span className="text-xs font-bold text-ink">Sisa Waktu Subtes Penalaran Umum</span>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-[#1B22A6] text-white font-mono text-xs sm:text-sm font-extrabold">
                  00 : 44 : 18
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-7">
              <div className="flex-1 bg-gradient-to-br from-white to-[#FFBFEC]/25 rounded-3xl border-2 border-slate-200/80 hover:border-[#FFBFEC] p-7 shadow-xs hover:shadow-xl hover:shadow-pink-500/10 hover:-translate-y-1 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#FFBFEC] rounded-2xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-[#1B22A6]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-ink mb-1.5">Sistem Anti-Cheat</h3>
                    <p className="text-ink-muted text-sm leading-relaxed">
                      Deteksi perpindahan tab otomatis untuk melatih kejujuran dan konsentrasi penuh selama sesi simulasi berlangsung.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 bg-gradient-to-br from-white to-[#FFFCDE]/80 rounded-3xl border-2 border-slate-200/80 hover:border-amber-300 p-7 shadow-xs hover:shadow-xl hover:shadow-amber-400/15 hover:-translate-y-1 transition">                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#FFFCDE] border border-amber-200 rounded-2xl flex items-center justify-center shrink-0">
                    <BarChart3 className="w-6 h-6 text-[#1B22A6]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-ink mb-1.5">Analisis & Pembahasan</h3>
                    <p className="text-ink-muted text-sm leading-relaxed">
                      Evaluasi skor instan setelah selesai ujian lengkap dengan kunci jawaban dan pembahasan tiap butir soal.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section id="cara-kerja" className="py-20 bg-canvas border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#FFBFEC]/70 px-3 py-1 rounded-full mb-3">
              Alur Simpel
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
              Mulai Persiapan dalam 3 Langkah
            </h2>
            <p className="text-ink-muted mt-2.5 leading-relaxed">
              Alur pengerjaan yang ringkas agar kamu bisa langsung fokus berlatih soal.
            </p>
          </div>

          <div className="relative grid md:grid-cols-3 gap-10">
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

                  <h3 className="text-lg font-bold text-ink mb-2">{item.title}</h3>
                  <p className="text-ink-muted text-sm leading-relaxed max-w-xs">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Preview Paket Tryout */}
      <section id="paket" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#FFFCDE] border border-amber-200 px-3 py-1 rounded-full mb-3">
                Katalog Pilihan
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                Paket Tryout Populer
              </h2>
              <p className="text-ink-muted mt-2">
                Pilih kategori latihan yang paling sesuai dengan target belajarmu hari ini.
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-extrabold text-[#1B22A6] hover:bg-[#DEEDFF] transition self-start sm:self-auto shrink-0"
            >
              Lihat Semua Paket
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

<div className="grid md:grid-cols-3 gap-7 items-stretch">
            {POPULAR_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`bg-white rounded-3xl border-2 border-slate-200/80 shadow-xs overflow-hidden ${pkg.borderAccent} flex flex-col justify-between hover:shadow-xl hover:shadow-[#1B22A6]/10 hover:-translate-y-1 transition`}
              >
                <div>
                  {/* Visual Banner Header di dalam Kartu */}
                  <div className={`px-6 pt-5 pb-6 bg-gradient-to-br ${pkg.headerBg} border-b border-slate-200/40`}>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-xs font-extrabold px-3 py-1 rounded-full shadow-2xs bg-white text-[#1B22A6]">
                        {pkg.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B22A6] bg-white/90 px-3 py-1 rounded-full">
                        {pkg.featured && <Sparkles className="w-3 h-3 text-[#456AFF]" />}
                        {pkg.tag}
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-ink">{pkg.title}</h3>
                  </div>

                  {/* Body Kartu */}
                  <div className="p-6">
                    <p className="text-sm text-ink-muted mb-5 leading-relaxed">{pkg.description}</p>

                    {/* Tag Subtes */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {pkg.subtests.map((sub) => (
                        <span
                          key={sub}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F7FAFF] border border-[#9EB3FF]/40 text-[#1B22A6]"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-5 text-xs sm:text-sm font-bold text-ink pt-4 border-t border-slate-100">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#456AFF]" />
                        {pkg.questions} Soal
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#456AFF]" />
                        {pkg.duration}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi */}
                <div className="px-6 pb-6">
                  <Link
                    to="/login"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-full transition text-[#1B22A6] bg-[#DEEDFF] hover:bg-[#1B22A6] hover:text-white"
                  >
                    Mulai Tryout
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-canvas border-t border-slate-200/80 text-ink-muted">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-8 border-b border-slate-200/70">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5 mb-2">
                <div className="bg-primary text-white p-1.5 rounded-full">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-lg font-extrabold text-ink tracking-tight">
                  Learn<span className="text-primary-hover">It</span>
                </span>
              </Link>
              <p className="text-sm text-ink-muted max-w-sm">
                Platform simulasi ujian berbasis komputer (CBT) yang tenang, terukur, dan bebas distraksi.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-sm font-semibold text-ink">
              <a href="#fitur" className="hover:text-primary-hover transition-colors">
                Fitur Unggulan
              </a>
              <a href="#cara-kerja" className="hover:text-primary-hover transition-colors">
                Cara Kerja
              </a>
              <a href="#paket" className="hover:text-primary-hover transition-colors">
                Paket Tryout
              </a>
              <Link to="/login" className="hover:text-primary-hover transition-colors">
                Masuk
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-ink-muted">
            <p>&copy; {new Date().getFullYear()} LearnIt CBT Platform.</p>
            <p>Proyek Pengembangan Web Dinamis — Kelompok PWDkuyy</p>
          </div>
        </div>
      </footer>
    </div>
  );
}