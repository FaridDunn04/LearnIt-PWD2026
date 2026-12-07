import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Clock,
  FileText,
  ArrowRight,
  Layers,
  AlertCircle,
  RefreshCw,
  X,
} from 'lucide-react';
import { packageService } from '../../services/package.service';
import UserLayout from '../../components/layouts/UserLayout';

const CATEGORIES = [
  { id: 'Semua', label: 'Semua Kategori' },
  { id: 'TPS', label: 'TPS (Tes Potensi Skolastik)' },
  { id: 'Literasi', label: 'Literasi & Penalaran' },
  { id: 'Campuran', label: 'Campuran (Simulasi Penuh)' },
];

const CARD_THEMES = [
  {
    headerBg: 'from-[#DEEDFF] via-[#EBF3FF] to-[#F5F9FF]',
    accentDot: 'bg-[#456AFF]',
    borderHover: 'hover:border-[#456AFF]',
  },
  {
    headerBg: 'from-[#FFBFEC]/65 via-[#FFFCDE] to-[#DEEDFF]/65',
    accentDot: 'bg-amber-400',
    borderHover: 'hover:border-amber-300',
  },
  {
    headerBg: 'from-[#FFFCDE] via-[#FFF6E0] to-[#FFE4F6]/60',
    accentDot: 'bg-[#1B22A6]',
    borderHover: 'hover:border-[#FFBFEC]',
  },
];

export default function PackageCatalogPage() {
  const [packages, setPackages] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  // Debounce pencarian agar tidak spam request ke API saat mengetik
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchPackages = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const params = {};
      if (selectedCategory && selectedCategory !== 'Semua') {
        params.kategori = selectedCategory;
      }
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      const res = await packageService.getPackages(params);
      setPackages(Array.isArray(res.data) ? res.data : []);
      setStatus('success');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          'Gagal memuat katalog paket tryout dari server.'
      );
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [selectedCategory, debouncedSearch]);

  const handleResetFilter = () => {
    setSelectedCategory('Semua');
    setSearchInput('');
    setDebouncedSearch('');
  };

  return (
    <UserLayout>
      {/* Header Katalog */}
      <section className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#FFFCDE] border border-amber-200 px-3.5 py-1 rounded-full mb-3">
              Katalog Simulasi CBT
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
              Pilih Paket Tryout SNBT
            </h1>
            <p className="text-sm sm:text-base text-ink-muted mt-2 max-w-2xl">
              Temukan paket latihan sesuai fokus belajarmu. Setiap paket dilengkapi pengatur waktu otomatis dan pembahasan lengkap.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full lg:w-80">
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 pl-4 flex items-center text-ink-muted">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari judul paket tryout..."
                className="block w-full pl-10 pr-10 py-3 text-sm bg-white border border-slate-200/90 rounded-full text-ink placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-ink cursor-pointer"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Kategori Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mt-7">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1B22A6] text-white shadow-md shadow-[#1B22A6]/20'
                    : 'bg-white text-ink-muted border border-slate-200/80 hover:border-[#9EB3FF] hover:text-[#1B22A6] hover:bg-[#DEEDFF]/40'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* State: Loading */}
      {status === 'loading' && (
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-72 rounded-[1.75rem] bg-white border border-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* State: Error */}
      {status === 'error' && (
        <div className="bg-white rounded-3xl border border-rose-200/80 shadow-sm p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-ink">
            Gagal Memuat Daftar Paket
          </h3>
          <p className="text-sm text-ink-muted mt-1.5 mb-6 max-w-md mx-auto">
            {errorMessage}
          </p>
          <button
            onClick={fetchPackages}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold hover:bg-[#456AFF] transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* State: Success */}
      {status === 'success' && (
        <>
          {packages.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[#FFFCDE] border border-amber-200/80 text-[#1B22A6] flex items-center justify-center mx-auto mb-4">
                <Layers className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold text-ink">
                Paket Tryout Tidak Ditemukan
              </h3>
              <p className="text-sm text-ink-muted mt-1 max-w-md mx-auto">
                {debouncedSearch || selectedCategory !== 'Semua'
                  ? 'Tidak ada paket yang cocok dengan kata kunci atau kategori yang dipilih.'
                  : 'Admin belum mempublikasikan paket tryout saat ini.'}
              </p>
              {(debouncedSearch || selectedCategory !== 'Semua') && (
                <button
                  onClick={handleResetFilter}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#DEEDFF] text-[#1B22A6] text-xs sm:text-sm font-extrabold hover:bg-[#1B22A6] hover:text-white transition cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg, idx) => {
                const theme = CARD_THEMES[idx % CARD_THEMES.length];
                const questionCount = pkg._count?.questions ?? 0;

                return (
                  <div
                    key={pkg.id}
                    className={`group bg-white rounded-[1.75rem] border-2 border-slate-200/75 ${theme.borderHover} shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-xl hover:shadow-[#1B22A6]/[0.08] hover:-translate-y-1 transition-all duration-300`}
                  >
                    <div>
                      {/* Card Header */}
                      <div
                        className={`px-6 pt-6 pb-6 bg-gradient-to-br ${theme.headerBg} border-b border-slate-200/40`}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1 rounded-full shadow-2xs bg-white text-[#1B22A6]">
                            <span
                              className={`w-2 h-2 rounded-full ${theme.accentDot}`}
                            />
                            {pkg.kategori}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500">
                            UTBK-SNBT
                          </span>
                        </div>
                        <h2 className="text-lg font-extrabold text-ink leading-snug group-hover:text-[#1B22A6] transition-colors">
                          {pkg.judul}
                        </h2>
                      </div>

                      {/* Card Body */}
                      <div className="p-6">
                        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed line-clamp-3 mb-5">
                          {pkg.deskripsi ||
                            'Simulasi tryout terstandar untuk mengukur kesiapan menghadapi seleksi masuk perguruan tinggi.'}
                        </p>

                        <div className="flex items-center justify-between text-xs font-extrabold text-ink pt-4 border-t border-slate-100">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7FAFF] text-slate-700">
                            <FileText className="w-3.5 h-3.5 text-[#456AFF]" />
                            {questionCount} Soal
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7FAFF] text-slate-700">
                            <Clock className="w-3.5 h-3.5 text-[#456AFF]" />
                            {pkg.durasi_menit} Menit
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card CTA */}
                    <div className="px-6 pb-6">
                      <Link
                        to={`/packages/${pkg.id}`}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs sm:text-sm font-extrabold rounded-full text-[#1B22A6] bg-[#DEEDFF] group-hover:bg-[#1B22A6] group-hover:text-white transition-colors"
                      >
                        Lihat Detail Paket
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </UserLayout>
  );
}