import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Trophy,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ShieldAlert,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Calendar,
  BookOpenCheck,
} from 'lucide-react';
import { attemptService } from '../../services/attempt.service';
import UserLayout from '../../components/layouts/UserLayout';

const REASON_LABELS = {
  manual: 'Selesai Manual',
  timeout: 'Waktu Habis',
  violation_limit: 'Pelanggaran Batas (3x)',
};

export default function ScoreHistoryPage() {
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const fetchHistory = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await attemptService.getHistory();
      setHistory(Array.isArray(res.data) ? res.data : []);
      setStatus('success');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          'Gagal memuat riwayat pengerjaan ujian dari server.'
      );
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <UserLayout>
      {/* Header Halaman */}
      <section className="mb-8">
        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#FFFCDE] border border-amber-200 px-3.5 py-1 rounded-full mb-3">
          Evaluasi Belajar
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          Riwayat &amp; Nilai
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1.5 max-w-2xl">
          Pantau seluruh hasil percobaan tryout SNBT dan ujian kelas yang sudah kamu selesaikan.
        </p>
      </section>

      {/* State: Loading */}
      {status === 'loading' && (
        <div className="space-y-4 mb-12">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-3xl bg-white border border-slate-200/70 animate-pulse"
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
            Gagal Memuat Riwayat Nilai
          </h3>
          <p className="text-sm text-slate-500 mt-1.5 mb-6 max-w-md mx-auto">
            {errorMessage}
          </p>
          <button
            onClick={fetchHistory}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold hover:bg-[#456AFF] transition cursor-pointer shadow-md shadow-[#1B22A6]/20"
          >
            <RefreshCw className="w-4 h-4" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* State: Empty */}
      {status === 'success' && history.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs mb-12">
          <div className="w-14 h-14 rounded-2xl bg-[#DEEDFF] text-[#1B22A6] flex items-center justify-center mx-auto mb-4">
            <History className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-[#0F172A]">
            Belum Ada Riwayat Percobaan
          </h3>
          <p className="text-sm text-slate-500 mt-1.5 mb-6 max-w-md mx-auto">
            Kamu belum menyelesaikan satu pun paket tryout. Mulai kerjakan simulasi pertamamu sekarang!
          </p>
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B22A6] text-white text-sm font-extrabold hover:bg-[#456AFF] transition shadow-md shadow-[#1B22A6]/20"
          >
            Lihat Katalog Tryout
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* State: Success */}
      {status === 'success' && history.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7FAFF] border-b border-slate-200/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-4 px-6">Paket Tryout</th>
                  <th className="py-4 px-4">Tanggal Selesai</th>
                  <th className="py-4 px-4">Statistik Jawaban</th>
                  <th className="py-4 px-4">Pelanggaran</th>
                  <th className="py-4 px-4">Status Selesai</th>
                  <th className="py-4 px-4 text-right">Skor Akhir</th>
                  <th className="py-4 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {history.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F7FAFF]/60 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <p className="font-extrabold text-[#0F172A]">
                        {item.package?.judul || 'Paket Tryout'}
                      </p>
                      <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#DEEDFF] text-[#1B22A6]">
                        {item.package?.kategori || '-'}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(item.waktu_selesai)}
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3 text-xs font-bold">
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {item.jumlah_benar}
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-500">
                          <XCircle className="w-3.5 h-3.5" />
                          {item.jumlah_salah}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <MinusCircle className="w-3.5 h-3.5" />
                          {item.jumlah_kosong}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          item.violation_count > 0
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {item.violation_count}/3
                      </span>
                    </td>

                    <td className="py-4 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap">
                      {REASON_LABELS[item.termination_reason] || 'Selesai'}
                    </td>

                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFCDE] border border-amber-200 text-[#1B22A6] font-extrabold text-sm">
                        <Trophy className="w-3.5 h-3.5 text-amber-500" />
                        {Number(item.skor || 0).toFixed(2)}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <Link
                        to={`/attempts/${item.id}/result`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DEEDFF] text-[#1B22A6] text-xs font-extrabold hover:bg-[#1B22A6] hover:text-white transition"
                      >
                        <BookOpenCheck className="w-3.5 h-3.5" />
                        Pembahasan
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </UserLayout>
  );
}