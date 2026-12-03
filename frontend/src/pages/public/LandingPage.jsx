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
  Check,
  BookOpen,
  FileText,
  Sparkles,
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
  explanation: 'Karena seluruh lulusan seleksi ikut orientasi dan sebagian peserta orientasi mendapat beasiswa, maka sebagian lulusan seleksi berpeluang mendapat beasiswa.',
};

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Daftar atau Masuk Akun',
    description: 'Buat akun LearnIt secara gratis dalam hitungan detik dan akses berbagai paket latihan.',
    icon: UserPlus,
    pastelBg: 'bg-pastel-green',
    ringColor: 'ring-emerald-200',
  },
  {
    step: '02',
    title: 'Pilih Paket & Kerjakan',
    description: 'Tentukan kategori tryout sesuai kebutuhanmu dan mulai simulasi CBT dengan timer otomatis.',
    icon: BookOpenCheck,
    pastelBg: 'bg-pastel-yellow',
    ringColor: 'ring-amber-200',
  },
  {
    step: '03',
    title: 'Lihat Hasil & Evaluasi',
    description: 'Dapatkan skor instan, statistik pengerjaan, serta pembahasan lengkap tiap butir soal.',
    icon: Award,
    pastelBg: 'bg-pastel-purple',
    ringColor: 'ring-purple-200',
  },
];

const POPULAR_PACKAGES = [
  {
    id: 1,
    title: 'Tryout SNBT #1',
    category: 'TPS',
    tag: 'Gratis',
    description: 'Uji kemampuan penalaran umum, kuantitatif, dan pemahaman bacaan.',
    subtests: ['Penalaran Umum', 'Pengetahuan Kuantitatif'],
    questions: 30,
    duration: '60 menit',
    headerBg: 'from-emerald-100/80 via-pastel-green to-teal-50',
    badgeBg: 'bg-white/90 text-emerald-900',
    borderAccent: 'hover:border-emerald-400',
    featured: false,
  },
  {
    id: 2,
    title: 'Tryout Literasi #1',
    category: 'Literasi',
    tag: 'Paling Diminati',
    description: 'Latih kecepatan membaca kritis, analisis teks panjang, dan penalaran matematika.',
    subtests: ['Literasi B. Indonesia', 'Literasi B. Inggris'],
    questions: 25,
    duration: '50 menit',
    headerBg: 'from-amber-100/90 via-pastel-yellow to-orange-50',
    badgeBg: 'bg-white/90 text-amber-900',
    borderAccent: 'border-amber-300 hover:border-amber-400',
    featured: true,
  },
  {
    id: 3,
    title: 'Tryout Campuran #1',
    category: 'Campuran',
    tag: 'Simulasi Penuh',
    description: 'Simulasi komprehensif gabungan TPS dan Literasi dengan standar waktu ujian asli.',
    subtests: ['TPS Lengkap', 'Literasi & Penalaran'],
    questions: 50,
    duration: '100 menit',
    headerBg: 'from-purple-100/80 via-pastel-purple to-indigo-50',
    badgeBg: 'bg-white/90 text-purple-950',
    borderAccent: 'hover:border-purple-400',
    featured: false,
  },
];

export default function LandingPage() {
  const [selectedOption, setSelectedOption] = useState('B');

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-ink">
      <Navbar />

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden -mt-20 pt-28 pb-16 lg:pt-32 lg:pb-20 bg-[#FDFBF7]">
        <div className="pointer-events-none absolute -top-20 -left-20 w-[26rem] h-[26rem] bg-pastel-green rounded-full blur-3xl opacity-50" />
        <div className="pointer-events-none absolute top-24 -right-20 w-[26rem] h-[26rem] bg-pastel-yellow rounded-full blur-3xl opacity-50" />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Kolom Kiri: Copywriting & CTA */}
            <div className="lg:col-span-6 text-left">
              <h1 className="text-4xl sm:text-5xl xl:text-[3.4rem] font-extrabold text-ink tracking-tight leading-[1.14] mb-6">
                Latihan Ujian Lebih Tenang,{' '}
                <span className="relative inline-block text-primary">
                  Hasil Lebih Terukur.
                  <svg
                    className="absolute -bottom-2 left-0 w-full h-3 text-amber-300/90 -z-10"
                    viewBox="0 0 200 12"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 9C55 3 145 3 198 9"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-base sm:text-lg text-ink-muted max-w-xl mb-8 leading-relaxed">
                Simulasi Computer-Based Test (CBT) yang dirancang menyerupai atmosfer ujian seleksi asli. Lengkap dengan timer per subtes, deteksi fokus, dan pembahasan tiap butir soal.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-8">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-primary hover:bg-primary-hover rounded-full shadow-md shadow-primary/20 hover:-translate-y-0.5 transition-all"
                >
                  Mulai Tryout Gratis
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#paket"
                  className="inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-bold text-ink bg-white border border-stone-200 hover:border-primary/40 hover:bg-pastel-green/25 rounded-full transition-all"
                >
                  Lihat Daftar Paket
                </a>
              </div>
            </div>

            {/* Kolom Kanan: Interactive Mini CBT Mockup */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                <div className="hidden sm:block absolute -inset-2 bg-gradient-to-tr from-pastel-green/70 via-white to-pastel-yellow/70 rounded-[2rem] -rotate-1 border border-stone-200/60" />

                {/* Kartu Utama Simulasi CBT */}
                <div className="relative bg-white rounded-3xl border border-stone-200/90 shadow-[0_20px_50px_-15px_rgba(20,54,43,0.12)] overflow-hidden">
                  {/* Top Bar Layar Ujian */}
                  <div className="px-5 py-3.5 bg-[#FAF8F3] border-b border-stone-200/70 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                      <span className="ml-2 text-xs font-bold text-ink-muted">
                        {SAMPLE_QUESTION.subtest}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-green text-primary font-mono text-xs font-extrabold">
                      <Clock className="w-3.5 h-3.5" />
                      58 : 24
                    </div>
                  </div>

                  {/* Isi Soal Interaktif */}
                  <div className="p-6">
                    <p className="text-sm font-medium text-ink leading-relaxed mb-4">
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
                            className={`w-full text-left px-4 py-2.5 rounded-2xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${
                              isSelected
                                ? isCorrect
                                  ? 'bg-emerald-50/90 border-emerald-400 text-ink font-semibold shadow-2xs'
                                  : 'bg-rose-50/80 border-rose-300 text-ink font-semibold'
                                : 'bg-white border-stone-200/80 text-ink-muted hover:border-primary/40 hover:bg-stone-50/70'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? isCorrect
                                      ? 'bg-primary text-white'
                                      : 'bg-rose-500 text-white'
                                    : 'bg-stone-100 text-ink-muted'
                                }`}
                              >
                                {opt.id}
                              </span>
                              <span>{opt.text}</span>
                            </div>
                            {isSelected && isCorrect && (
                              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full shrink-0">
                                Tepat
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Mini Pembahasan Instan */}
                    <div className="mt-4 p-3.5 rounded-2xl bg-[#FDFBF7] border border-stone-200/70 text-xs text-ink-muted leading-relaxed">
                      <span className="font-bold text-primary">Pembahasan Singkat: </span>
                      {SAMPLE_QUESTION.explanation}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transisi gradasi ke section bawah */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-12 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* 1. Fitur Unggulan */}
      <section id="fitur" className="pt-14 pb-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
              Kenapa Berlatih di LearnIt?
            </h2>
            <p className="text-ink-muted mt-2.5 text-base leading-relaxed">
              Setiap fitur dirancang untuk membiasakan ritme pengerjaan soalmu sebelum menghadapi hari ujian sesungguhnya.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-7 items-stretch">
            {/* Kartu Utama */}
            <div className="lg:col-span-7 bg-[#FDFBF7] rounded-3xl border-2 border-slate-200/80 hover:border-emerald-400 p-8 sm:p-9 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition">
              <div>
                <div className="w-13 h-13 bg-pastel-green rounded-2xl flex items-center justify-center mb-5">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-ink mb-2.5">Timer & Auto-Submit Real-Time</h3>
                <p className="text-ink-muted text-sm sm:text-base leading-relaxed max-w-lg">
                  Manajemen waktu akurat dengan hitung mundur otomatis per subtes dan penyimpanan jawaban langsung ke sistem saat waktu habis—tanpa khawatir kehilangan progres.
                </p>
              </div>

              {/* Mini UI Preview */}
              <div className="mt-8 p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-ink-muted">Sisa Waktu Subtes Penalaran Umum</span>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-pastel-green text-primary font-mono text-xs sm:text-sm font-extrabold">
                  00 : 44 : 18
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-7">
              <div className="flex-1 bg-white rounded-3xl border-2 border-slate-200/80 hover:border-pink-400 p-7 shadow-xs hover:shadow-lg hover:-translate-y-1 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-pastel-pink rounded-2xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-ink" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-ink mb-1.5">Sistem Anti-Cheat</h3>
                    <p className="text-ink-muted text-sm leading-relaxed">
                      Deteksi perpindahan tab otomatis untuk melatih kejujuran dan konsentrasi penuh selama sesi simulasi berlangsung.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 bg-white rounded-3xl border-2 border-slate-200/80 hover:border-purple-400 p-7 shadow-xs hover:shadow-lg hover:-translate-y-1 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-pastel-purple rounded-2xl flex items-center justify-center shrink-0">
                    <BarChart3 className="w-6 h-6 text-ink" />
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
      <section id="cara-kerja" className="py-20 bg-[#FDFBF7] border-y border-stone-200/60">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
              Mulai Persiapan dalam 3 Langkah
            </h2>
            <p className="text-ink-muted mt-2.5 leading-relaxed">
              Alur pengerjaan yang ringkas agar kamu bisa langsung fokus berlatih soal.
            </p>
          </div>

          <div className="relative grid md:grid-cols-3 gap-10">
            <div className="hidden md:block absolute top-10 left-[18%] right-[18%] border-t-2 border-dashed border-stone-300" />

            {HOW_IT_WORKS.map((item) => {
              const IconComponent = item.icon;
              return (
                <div key={item.step} className="relative flex flex-col items-center text-center group">
                  <div className="relative mb-5">
                    <div
                      className={`w-20 h-20 ${item.pastelBg} rounded-3xl flex items-center justify-center shadow-sm ring-4 ${item.ringColor} group-hover:scale-105 transition-transform duration-300`}
                    >
                      <IconComponent className="w-8 h-8 text-primary" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-white text-xs font-extrabold flex items-center justify-center shadow-xs">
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
              <h2 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                Paket Tryout Populer
              </h2>
              <p className="text-ink-muted mt-2">
                Pilih kategori latihan yang paling sesuai dengan target belajarmu hari ini.
              </p>
            </div>
            <Link to="/packages" className="text-primary font-bold text-sm hover:underline shrink-0">
              Lihat semua paket &rarr;
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-7 items-stretch">
            {POPULAR_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`bg-white rounded-3xl border-2 overflow-hidden ${
                  pkg.featured ? 'border-amber-300 shadow-md' : 'border-slate-200/80 shadow-xs'
                } ${pkg.borderAccent} flex flex-col justify-between hover:shadow-lg hover:-translate-y-1 transition`}
              >
                <div>
                  {/* Visual Banner Header di dalam Kartu */}
                  <div className={`px-6 pt-5 pb-6 bg-gradient-to-br ${pkg.headerBg} border-b border-stone-200/40`}>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${pkg.badgeBg}`}>
                        {pkg.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-ink/80 bg-white/75 px-3 py-1 rounded-full">
                        {pkg.featured && <Sparkles className="w-3 h-3 text-amber-500" />}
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
                          className="text-xs font-medium px-2.5 py-1 rounded-lg bg-stone-100 text-ink-muted"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-5 text-xs sm:text-sm font-semibold text-ink pt-4 border-t border-slate-100">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-primary" />
                        {pkg.questions} Soal
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-primary" />
                        {pkg.duration}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi */}
                <div className="px-6 pb-6">
                  <Link
                    to="/login"
                    className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-full transition ${
                      pkg.featured
                        ? 'text-white bg-primary hover:bg-primary-hover shadow-sm'
                        : 'text-primary bg-pastel-green/60 hover:bg-primary hover:text-white'
                    }`}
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
      <footer className="bg-[#FDFBF7] border-t border-stone-200/80 text-ink-muted">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-8 border-b border-stone-200/70">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5 mb-2">
                <div className="bg-primary text-white p-1.5 rounded-full">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-lg font-extrabold text-ink tracking-tight">
                  Learn<span className="text-primary">It</span>
                </span>
              </Link>
              <p className="text-sm text-ink-muted max-w-sm">
                Platform simulasi ujian berbasis komputer (CBT) yang tenang, terukur, dan bebas distraksi.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-sm font-semibold text-ink">
              <a href="#fitur" className="hover:text-primary transition-colors">
                Fitur Unggulan
              </a>
              <a href="#cara-kerja" className="hover:text-primary transition-colors">
                Cara Kerja
              </a>
              <a href="#paket" className="hover:text-primary transition-colors">
                Paket Tryout
              </a>
              <Link to="/login" className="hover:text-primary transition-colors">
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