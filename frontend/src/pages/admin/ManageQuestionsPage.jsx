import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { adminService } from '../../services/admin.service';

const createEmptyOptions = () => [
  { label: 'A', teks: '' },
  { label: 'B', teks: '' },
  { label: 'C', teks: '' },
  { label: 'D', teks: '' },
  { label: 'E', teks: '' },
];

export default function ManageQuestionsPage() {
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [packageTitle, setPackageTitle] = useState(`Paket #${id}`);
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('loading');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    nomor_urut: 1,
    pertanyaan: '',
    kunci_jawaban: 'A',
    pembahasan: '',
    bobot: 1,
    options: createEmptyOptions(),
  });

  const loadData = async () => {
    setStatus('loading');
    try {
      const [pkg, qs] = await Promise.all([
        adminService.getPackageById(id),
        adminService.getQuestionsByPackage(id),
      ]);
      if (pkg?.judul) setPackageTitle(pkg.judul);
      setQuestions(qs || []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const openAddModal = () => {
    const nextNumber =
      questions.length > 0
        ? Math.max(...questions.map((q) => q.nomor_urut)) + 1
        : 1;
    setEditingId(null);
    setForm({
      nomor_urut: nextNumber,
      pertanyaan: '',
      kunci_jawaban: 'A',
      pembahasan: '',
      bobot: 1,
      options: createEmptyOptions(),
    });
    setIsModalOpen(true);
  };

  const openEditModal = (question) => {
    setEditingId(question.id);
    setForm({
      nomor_urut: question.nomor_urut,
      pertanyaan: question.pertanyaan,
      kunci_jawaban: question.kunci_jawaban,
      pembahasan: question.pembahasan || '',
      bobot: question.bobot ?? 1,
      options: question.options.map((opt) => ({
        label: opt.label,
        teks: opt.teks,
      })),
    });
    setIsModalOpen(true);
  };

  const handleOptionChange = (label, value) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.label === label ? { ...opt, teks: value } : opt
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pertanyaan.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        nomor_urut: Number(form.nomor_urut),
        pertanyaan: form.pertanyaan.trim(),
        kunci_jawaban: form.kunci_jawaban.toUpperCase(),
        pembahasan: form.pembahasan.trim() || null,
        bobot: Number(form.bobot),
        options: form.options.map((opt) => ({
          label: opt.label.toUpperCase(),
          teks: opt.teks.trim(),
        })),
      };

      if (editingId) {
        await adminService.updateQuestion(editingId, payload);
      } else {
        await adminService.createQuestion(id, payload);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan soal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm('Yakin ingin menghapus soal ini?')) return;
    try {
      await adminService.deleteQuestion(questionId);
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus soal.');
    }
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <SidebarAdmin isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200/80 bg-surface px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-ink lg:hidden"
            >
              ☰
            </button>
            <div>
              <h1 className="text-base font-bold text-ink lg:text-xl">
                Kelola Bank Soal
              </h1>
              <p className="hidden text-xs text-ink-muted sm:block">
                {packageTitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/packages"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-ink-muted hover:bg-canvas sm:text-sm"
            >
              ← Kembali
            </Link>
            <button
              onClick={openAddModal}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover sm:text-sm"
            >
              + Tambah Soal
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          {status === 'loading' && (
            <div className="h-48 animate-pulse rounded-2xl border border-slate-200/80 bg-surface" />
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat daftar soal.
              </p>
              <button
                onClick={loadData}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && questions.length === 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-surface p-12 text-center shadow-sm">
              <p className="text-sm text-ink-muted">
                Belum ada soal di paket ini. Klik tombol{' '}
                <span className="font-semibold text-ink">+ Tambah Soal</span> untuk mulai menambahkan.
              </p>
            </div>
          )}

          {status === 'success' && questions.length > 0 && (
            <div className="space-y-4">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200/80 bg-surface p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-pastel-blue text-xs font-bold text-primary">
                        {q.nomor_urut}
                      </span>
                      <span className="rounded-full bg-pastel-yellow px-2.5 py-0.5 text-xs font-semibold text-ink">
                        Kunci: {q.kunci_jawaban}
                      </span>
                      <span className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                        Bobot: {q.bobot}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(q)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(q.id)}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-medium leading-relaxed text-ink">
                    {q.pertanyaan}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const isKey = opt.label === q.kunci_jawaban;
                      return (
                        <div
                          key={opt.label}
                          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
                            isKey
                              ? 'border-primary/40 bg-pastel-blue/50 text-ink'
                              : 'border-slate-200/80 bg-canvas/50 text-ink-muted'
                          }`}
                        >
                          <span
                            className={`font-bold ${
                              isKey ? 'text-primary' : 'text-ink'
                            }`}
                          >
                            {opt.label}.
                          </span>
                          <span>{opt.teks}</span>
                        </div>
                      );
                    })}
                  </div>

                  {q.pembahasan && (
                    <div className="mt-4 rounded-xl bg-canvas p-3.5 text-xs leading-relaxed text-ink-muted">
                      <span className="font-semibold text-ink">Pembahasan: </span>
                      {q.pembahasan}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface p-6 shadow-xl">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? 'Edit Soal' : 'Tambah Soal Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-muted">
                    Nomor Urut
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.nomor_urut}
                    onChange={(e) =>
                      setForm({ ...form, nomor_urut: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-muted">
                    Kunci Jawaban
                  </label>
                  <select
                    value={form.kunci_jawaban}
                    onChange={(e) =>
                      setForm({ ...form, kunci_jawaban: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-primary"
                  >
                    {['A', 'B', 'C', 'D', 'E'].map((label) => (
                      <option key={label} value={label}>
                        Opsi {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-muted">
                    Bobot Nilai
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.bobot}
                    onChange={(e) =>
                      setForm({ ...form, bobot: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-muted">
                  Pertanyaan
                </label>
                <textarea
                  rows="3"
                  required
                  value={form.pertanyaan}
                  onChange={(e) =>
                    setForm({ ...form, pertanyaan: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
                  placeholder="Tuliskan teks pertanyaan..."
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-ink-muted">
                  Opsi Jawaban (A–E)
                </label>
                {form.options.map((opt) => (
                  <div key={opt.label} className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-canvas text-xs font-bold text-ink">
                      {opt.label}
                    </span>
                    <input
                      type="text"
                      required
                      value={opt.teks}
                      onChange={(e) =>
                        handleOptionChange(opt.label, e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
                      placeholder={`Isi jawaban opsi ${opt.label}`}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-muted">
                  Pembahasan (opsional)
                </label>
                <textarea
                  rows="2"
                  value={form.pembahasan}
                  onChange={(e) =>
                    setForm({ ...form, pembahasan: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
                  placeholder="Tuliskan pembahasan atau cara penyelesaian..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-ink-muted hover:bg-canvas"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Soal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}