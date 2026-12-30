import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SidebarDosen from '../../components/common/SidebarDosen';
import api from '../../services/api';

export default function DosenQuestionsPage() {
  const { id: packageId } = useParams();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('loading');

  const loadQuestions = async () => {
    setStatus('loading');
    try {
      const response = await api.get(`/packages/${packageId}/questions`);
      const data = response.data?.data ?? response.data;
      setQuestions(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [packageId]);

  const handleDelete = async (questionId, nomor) => {
    const confirmed = window.confirm(
      `Hapus soal nomor ${nomor ?? ''}? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/questions/${questionId}`);
      await loadQuestions();
    } catch (err) {
      alert(err?.response?.data?.message || 'Gagal menghapus soal.');
    }
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      <SidebarDosen isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-surface px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-ink lg:hidden"
            >
              ☰
            </button>
            <button
              onClick={() => navigate(-1)}
              className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-slate-50"
            >
              ← Kembali
            </button>
            <h1 className="truncate text-lg font-bold text-ink lg:text-xl">
              Bank Soal Paket #{packageId}
            </h1>
          </div>
          <Link
            to={`/dosen/packages/${packageId}/questions/new`}
            className="shrink-0 whitespace-nowrap rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover sm:px-4 sm:text-sm"
          >
            + Tambah Soal
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {status === 'loading' && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200/80 bg-surface"
                />
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat daftar soal.
              </p>
              <button
                onClick={loadQuestions}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && questions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center">
              <p className="text-base font-semibold text-ink">
                Belum ada soal di paket ini
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Klik <strong>+ Tambah Soal</strong> untuk mulai menyusun soal ujian.
              </p>
              <Link
                to={`/dosen/packages/${packageId}/questions/new`}
                className="mt-4 inline-block rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                + Tambah Soal
              </Link>
            </div>
          )}

          {status === 'success' && questions.length > 0 && (
            <div className="space-y-4">
              {questions.map((q, index) => {
                const options = Array.isArray(q.options) ? q.options : [];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-pastel-blue px-2.5 py-0.5 text-xs font-bold text-primary">
                            Soal #{q.nomor_urut ?? index + 1}
                          </span>
                          <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Kunci: {q.kunci_jawaban || '-'}
                          </span>
                          <span className="text-xs text-ink-muted">
                            Bobot: {q.bobot ?? 1}
                          </span>
                        </div>
                        <p className="whitespace-pre-line text-sm font-medium text-ink">
                          {q.pertanyaan}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Link
                          to={`/dosen/packages/${packageId}/questions/${q.id}/edit`}
                          state={{ question: q }}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-ink hover:bg-slate-50"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(q.id, q.nomor_urut ?? index + 1)}
                          className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    {options.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-3">
                        {options.map((opt) => {
                          const label = opt.label ?? opt.kode_opsi ?? '';
                          const isKey = label === q.kunci_jawaban;
                          return (
                            <div
                              key={opt.id ?? label}
                              className={`rounded-xl border px-3 py-2 text-xs ${
                                isKey
                                  ? 'border-emerald-300 bg-emerald-50/70 font-semibold text-emerald-900'
                                  : 'border-slate-200/80 bg-canvas/50 text-ink-muted'
                              }`}
                            >
                              <span className="mr-1.5 font-bold">{label}.</span>
                              {opt.teks ?? opt.teks_opsi ?? opt.text ?? ''}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {q.pembahasan && (
                      <div className="mt-3 rounded-xl bg-pastel-blue/40 px-3.5 py-2.5 text-xs text-ink">
                        <strong className="text-primary">Pembahasan:</strong>{' '}
                        {q.pembahasan}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}