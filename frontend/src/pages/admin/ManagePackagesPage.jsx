import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { adminService } from '../../services/admin.service';

export default function ManagePackagesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [packages, setPackages] = useState([]);
  const [status, setStatus] = useState('loading');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    judul: '',
    kategori: 'TPS',
    deskripsi: '',
    durasi_menit: 60,
    is_published: false,
  });

  const loadPackages = async () => {
    setStatus('loading');
    try {
      const data = await adminService.getPackages();
      setPackages(data || []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const filteredPackages = packages.filter((pkg) => {
    const matchSearch = pkg.judul.toLowerCase().includes(search.toLowerCase());
    const matchKat =
      filterKategori === 'Semua' || pkg.kategori === filterKategori;
    return matchSearch && matchKat;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      judul: '',
      kategori: 'TPS',
      deskripsi: '',
      durasi_menit: 60,
      is_published: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setEditingId(pkg.id);
    setForm({
      judul: pkg.judul,
      kategori: pkg.kategori,
      deskripsi: pkg.deskripsi || '',
      durasi_menit: pkg.durasi_menit,
      is_published: pkg.is_published,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.judul.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        judul: form.judul.trim(),
        kategori: form.kategori,
        deskripsi: form.deskripsi.trim() || null,
        durasi_menit: Number(form.durasi_menit),
        is_published: Boolean(form.is_published),
      };

      if (editingId) {
        await adminService.updatePackage(editingId, payload);
      } else {
        await adminService.createPackage(payload);
      }
      setIsModalOpen(false);
      await loadPackages();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan paket tryout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus paket ini?')) return;
    try {
      await adminService.deletePackage(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus paket.');
    }
  };

  const togglePublish = async (pkg) => {
    try {
      const payload = {
        judul: pkg.judul,
        kategori: pkg.kategori,
        deskripsi: pkg.deskripsi || null,
        durasi_menit: Number(pkg.durasi_menit),
        is_published: !pkg.is_published,
      };
      await adminService.updatePackage(pkg.id, payload);
      setPackages((prev) =>
        prev.map((p) =>
          p.id === pkg.id ? { ...p, is_published: !pkg.is_published } : p
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah status publikasi.');
    }
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      <SidebarAdmin isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Tambahkan min-w-0 agar konten tidak meluber ke kanan */}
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
              Manajemen Paket Tryout
            </h1>
          </div>
          <button
            onClick={openAddModal}
            className="shrink-0 whitespace-nowrap rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover sm:px-4 sm:text-sm"
          >
            + Tambah Paket
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              placeholder="Cari judul paket..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-surface px-4 py-2 text-sm text-ink outline-none focus:border-primary sm:max-w-xs"
            />
            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="w-full shrink-0 rounded-xl border border-slate-200 bg-surface px-4 py-2 text-sm text-ink outline-none focus:border-primary sm:w-auto"
            >
              <option value="Semua">Semua Kategori</option>
              <option value="TPS">TPS</option>
              <option value="Literasi">Literasi</option>
              <option value="Campuran">Campuran</option>
            </select>
          </div>

          {status === 'loading' && (
            <div className="h-48 animate-pulse rounded-2xl border border-slate-200/80 bg-surface" />
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat daftar paket tryout.
              </p>
              <button
                onClick={loadPackages}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
              {filteredPackages.length === 0 ? (
                <div className="p-10 text-center text-sm text-ink-muted">
                  Tidak ada paket yang sesuai dengan pencarian.
                </div>
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-canvas text-xs uppercase text-ink-muted">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Judul Paket</th>
                        <th className="whitespace-nowrap px-4 py-3 font-semibold">Kategori</th>
                        <th className="whitespace-nowrap px-4 py-3 font-semibold">Durasi</th>
                        <th className="whitespace-nowrap px-4 py-3 font-semibold">Soal</th>
                        <th className="whitespace-nowrap px-4 py-3 font-semibold">Status</th>
                        <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPackages.map((pkg) => (
                        <tr key={pkg.id} className="hover:bg-canvas/70">
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-ink">{pkg.judul}</p>
                            {pkg.deskripsi && (
                              <p className="max-w-[220px] truncate text-xs text-ink-muted lg:max-w-[280px]">
                                {pkg.deskripsi}
                              </p>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                            {pkg.kategori}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                            {pkg.durasi_menit} mnt
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-ink-muted">
                            {pkg._count?.questions ?? 0} soal
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              onClick={() => togglePublish(pkg)}
                              className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                                pkg.is_published
                                  ? 'bg-pastel-blue text-primary hover:bg-pastel-sky/40'
                                  : 'bg-slate-100 text-ink-muted hover:bg-slate-200'
                              }`}
                            >
                              {pkg.is_published ? 'Dipublikasi' : 'Draft'}
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex gap-1.5">
                              <Link
                                to={`/admin/packages/${pkg.id}/questions`}
                                className="rounded-lg bg-pastel-blue px-2.5 py-1 text-xs font-medium text-primary hover:bg-pastel-sky/40"
                              >
                                Soal
                              </Link>
                              <button
                                onClick={() => openEditModal(pkg)}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-ink hover:bg-canvas"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(pkg.id)}
                                className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl">
            <h2 className="text-lg font-bold text-ink">
              {editingId ? 'Edit Paket' : 'Tambah Paket Baru'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-muted">
                  Judul Paket
                </label>
                <input
                  type="text"
                  required
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
                  placeholder="Contoh: Tryout SNBT #2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-muted">
                    Kategori
                  </label>
                  <select
                    value={form.kategori}
                    onChange={(e) =>
                      setForm({ ...form, kategori: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-primary"
                  >
                    <option value="TPS">TPS</option>
                    <option value="Literasi">Literasi</option>
                    <option value="Campuran">Campuran</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-muted">
                    Durasi (menit)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.durasi_menit}
                    onChange={(e) =>
                      setForm({ ...form, durasi_menit: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-ink outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-muted">
                  Deskripsi (opsional)
                </label>
                <textarea
                  rows="3"
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
                  placeholder="Deskripsi singkat paket tryout..."
                />
              </div>

              <label className="flex items-center gap-2 pt-1 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({ ...form, is_published: e.target.checked })
                  }
                  className="rounded border-slate-300 text-primary focus:ring-primary"
                />
                Publikasikan paket sekarang
              </label>

              <div className="flex justify-end gap-2 pt-4">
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
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Paket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}