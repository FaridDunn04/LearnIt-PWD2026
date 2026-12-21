import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  FileText,
  ShieldAlert,
  CheckCircle2,
  Play,
  AlertCircle,
  RefreshCw,
  BookOpenCheck,
  Sparkles,
} from 'lucide-react';
import { packageService } from '../../services/package.service';
import UserLayout from '../../components/layouts/UserLayout';

export default function PackageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pkg, setPkg] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState('');

  const fetchPackageDetail = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await packageService.getPackageById(id);
      setPkg(res.data);
      setStatus('success');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Paket tryout tidak ditemukan.'
      );
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchPackageDetail();
  }, [id]);

  const handleStartExam = async () => {
    setIsStarting(true);
    setStartError('');
    try {
      const res = await packageService.startAttempt(id);
      // Kirim state sesi ujian awal ke halaman ruang ujian agar langsung siap tanpa delay
      navigate(`/exam/${id}`, {
        state: { initialSession: res.data },
      });
    } catch (err) {
      setStartError(
        err.response?.data?.message ||
          'Gagal memulai sesi ujian. Pastikan paket memiliki soal.'
      );
      setIsStarting(false);
    }
  };

  const questionCount = pkg?._count?.questions ?? 0;

  return (
    <UserLayout>
      {/* Tombol Kembali */}
      <div className="mb-6">
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-bold text-ink-muted hover:text-[#1B22A6] hover:bg-[#DEEDFF]/50 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog
        </Link>
      </div>

      {/* State: Loading */}
      {status === 'loading' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="h-56 rounded-[2rem] bg-white border border-slate-200/70 animate-pulse" />
          <div className="h-64 rounded-[2rem] bg-white border border-slate-200/70 animate-pulse" />
        </div>
      )}

      {/* State: Error */}
      {status === 'error' && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-rose-200/80 shadow-sm p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-ink">
            Paket Tidak Dapat Dimuat
          </h3>
          <p className="text-sm text-ink-muted mt-1.5 mb-6">{errorMessage}</p>
          <button
            onClick={fetchPackageDetail}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold hover:bg-[#456AFF] transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* State: Success */}
      {status === 'success' && pkg && (
        <div className="max-w-4xl mx-auto space-y-7">
          {/* Kartu Utama Informasi Paket */}
          <div className="bg-white rounded-[2rem] border-2 border-white shadow-[0_20px_50px_-15px_rgba(27,34,166,0.12)] overflow-hidden">
            {/* Header Pastel */}
            <div className="px-7 py-8 sm:px-10 sm:py-9 bg-gradient-to-br from-[#DEEDFF] via-[#FFFCDE]/80 to-[#FFBFEC]/55 border-b border-slate-200/50">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1 rounded-full bg-white text-[#1B22A6] shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#456AFF]" />
                  Kategori {pkg.kategori}
                </span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/75 text-ink-muted">
                  Simulasi CBT Standar SNBT
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight leading-snug">
                {pkg.judul}
              </h1>

              <p className="text-sm sm:text-base text-ink-muted mt-3 leading-relaxed max-w-2xl">
                {pkg.deskripsi ||
                  'Simulasi ujian berbasis komputer untuk melatih ketepatan analisis, manajemen waktu, dan kesiapan menghadapi seleksi masuk perguruan tinggi.'}
              </p>
            </div>

            {/* Ringkasan Parameter Ujian */}
            <div className="p-7 sm:px-10 sm:py-8">
              <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="p-4 rounded-2xl bg-[#F7FAFF] border border-[#9EB3FF]/40 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#DEEDFF] text-[#1B22A6] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink-muted">Jumlah Soal</p>
                    <p className="text-lg font-extrabold text-ink">
                      {questionCount} Butir
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFFCDE]/60 border border-amber-200/70 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#FFFCDE] border border-amber-200 text-[#1B22A6] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink-muted">Durasi Waktu</p>
                    <p className="text-lg font-extrabold text-ink">
                      {pkg.durasi_menit} Menit
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFE4F6]/50 border border-[#FFBFEC]/60 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#FFE4F6] text-[#1B22A6] flex items-center justify-center shrink-0">
                    <BookOpenCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink-muted">Sistem Penilaian</p>
                    <p className="text-lg font-extrabold text-ink">Otomatis</p>
                  </div>
                </div>
              </div>

              {/* Tata Tertib & Anti-Cheat Notice */}
              <div className="rounded-2xl bg-[#FFFCDE]/85 border border-amber-200/90 p-5 sm:p-6 mb-7">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-ink mb-2">
                      Peraturan & Sistem Pengawasan Ujian
                    </h2>
                    <ul className="space-y-2 text-xs sm:text-sm text-ink-muted">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1B22A6] shrink-0 mt-0.5" />
                        <span>
                          Waktu hitung mundur berjalan otomatis di server begitu tombol mulai ditekan.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1B22A6] shrink-0 mt-0.5" />
                        <span>
                          Setiap pilihan jawaban langsung tersimpan otomatis sehingga aman jika halaman dimuat ulang.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1B22A6] shrink-0 mt-0.5" />
                        <span>
                          <strong>Proteksi Anti-Cheat:</strong> Dilarang berpindah tab atau membuka jendela lain selama ujian. Pelanggaran tercatat otomatis hingga maksimal <strong>3 kali</strong> sebelum ujian dihentikan sistem.
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {startError && (
                <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs sm:text-sm text-rose-700 font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{startError}</span>
                </div>
              )}

              {/* Tombol Mulai Ujian */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <p className="text-xs text-ink-muted">
                  Pastikan koneksi internetmu stabil sebelum memulai simulasi.
                </p>

                <button
                  type="button"
                  onClick={handleStartExam}
                  disabled={isStarting || questionCount === 0}
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:opacity-95 text-white font-extrabold text-sm shadow-lg shadow-[#1B22A6]/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {questionCount === 0
                    ? 'Soal Belum Tersedia'
                    : isStarting
                    ? 'Menyiapkan Ruang Ujian...'
                    : 'Mulai Kerjakan Ujian'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
}