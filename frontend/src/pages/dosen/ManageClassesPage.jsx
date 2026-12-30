import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarDosen from '../../components/common/SidebarDosen';
import { classService } from '../../services/class.service';

const initialForm = {
  nama_kelas: '',
  deskripsi: '',
};

export default function ManageClassesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [classes, setClasses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [copiedId, setCopiedId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadClasses = async () => {
    setStatus('loading');
    try {
      const data = await classService.getClasses();
      setClasses(Array.isArray(data) ? data : []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (cls) => {
    setEditingId(cls.id);
    setForm({
      nama_kelas: cls.nama_kelas || '',
      deskripsi: cls.deskripsi || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleCopyCode = async (id, code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Fallback jika clipboard API diblokir browser
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama_kelas.trim()) {
      setFormError('Nama kelas wajib diisi.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const payload = {
        nama_kelas: form.nama_kelas.trim(),
        deskripsi: form.deskripsi.trim() || null,
      };
      if (editingId) {
        await classService.updateClass(editingId, payload);
      } else {
        await classService.createClass(payload);
      }
      setModalOpen(false);
      await loadClasses();
    } catch (err) {
      setFormError(
        err?.response?.data?.message || 'Gagal menyimpan data kelas.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cls) => {
    const confirmed = window.confirm(
      `Hapus kelas "${cls.nama_kelas}"? Semua paket dan relasi di kelas ini akan ikut terhapus.`
    );
    if (!confirmed) return;

    try {
      await classService.deleteClass(cls.id);
      await loadClasses();
    } catch (err) {
      alert(err?.response?.data?.message || 'Gagal menghapus kelas.');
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
            <h1 className="truncate text-lg font-bold text-ink lg:text-xl">
              Manajemen Kelas
            </h1>
          </div>
          <button
            onClick={openCreateModal}
            className="shrink-0 whitespace-nowrap rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover sm:px-4 sm:text-sm"
          >
            + Buat Kelas Baru
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-ink">Kelas yang Anda Ampu</h2>
            <p className="text-sm text-ink-muted">
              Bagikan kode gabung kepada mahasiswa agar mereka dapat mengakses paket ujian susulan di kelas tersebut.
            </p>
          </div>

          {status === 'loading' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-slate-200/80 bg-surface"
                />
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat daftar kelas.
              </p>
              <button
                onClick={loadClasses}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && classes.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center">
              <p className="text-base font-semibold text-ink">
                Belum ada kelas dibuat
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Klik tombol <strong>+ Buat Kelas Baru</strong> untuk mulai membuat kelas ujian.
              </p>
              <button
                onClick={openCreateModal}
                className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                + Buat Kelas Baru
              </button>
            </div>
          )}

          {status === 'success' && classes.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {classes.map((cls) => {
                const memberCount =
                  cls._count?.members ?? cls._count?.class_members ?? 0;
                const packageCount = cls._count?.packages ?? 0;

                return (
                  <div
                    key={cls.id}
                    className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-base font-bold text-ink">
                          {cls.nama_kelas}
                        </h3>
                      </div>

                      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                        {cls.deskripsi || 'Tidak ada deskripsi kelas.'}
                      </p>

                      <div className="mt-4 flex items-center justify-between rounded-xl bg-canvas px-3 py-2.5">
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                            Kode Gabung
                          </p>
                          <p className="font-mono text-sm font-bold text-primary">
                            {cls.kode_gabung}
                          </p>
                        </div>
                        <button
                          onClick={() => handleCopyCode(cls.id, cls.kode_gabung)}
                          className="shrink-0 rounded-lg border border-slate-200 bg-surface px-2.5 py-1 text-xs font-medium text-ink transition hover:bg-slate-50"
                        >
                          {copiedId === cls.id ? 'Tersalin!' : 'Salin'}
                        </button>
                      </div>

                      <div className="mt-3 flex items-center gap-4 text-xs text-ink-muted">
                        <span>👥 {memberCount} Mahasiswa</span>
                        <span>📦 {packageCount} Paket</span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                      <Link
                        to={`/dosen/classes/${cls.id}`}
                        className="flex-1 rounded-xl bg-primary px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-primary-hover"
                      >
                        Kelola Kelas
                      </Link>
                      <button
                        onClick={() => openEditModal(cls)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-ink transition hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cls)}
                        className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Modal Tambah / Edit Kelas */}
      {modalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">
                {editingId ? 'Edit Kelas' : 'Buat Kelas Baru'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-ink-muted hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Nama Kelas <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.nama_kelas}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nama_kelas: e.target.value }))
                  }
                  placeholder="Contoh: UAS Susulan PWD Kelas A"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, deskripsi: e.target.value }))
                  }
                  placeholder="Keterangan jadwal atau catatan untuk mahasiswa..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {!editingId && (
                <p className="rounded-xl bg-pastel-blue/60 px-3 py-2 text-xs text-primary">
                  Kode gabung unik akan dibuat otomatis oleh sistem setelah kelas disimpan.
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
                >
                  {submitting
                    ? 'Menyimpan...'
                    : editingId
                    ? 'Simpan Perubahan'
                    : 'Buat Kelas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}