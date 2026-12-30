import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SidebarDosen from '../../components/common/SidebarDosen';
import { classService } from '../../services/class.service';
import api from '../../services/api';

const initialPackageForm = {
  judul: '',
  kategori: 'Akademik',
  deskripsi: '',
  durasi_menit: 60,
  max_attempts: 1,
  start_time: '',
  end_time: '',
  show_discussion: false,
  is_published: false,
};

function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ClassDetailPage() {
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [classData, setClassData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [activeTab, setActiveTab] = useState('packages');
  const [copied, setCopied] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState(null);
  const [pkgForm, setPkgForm] = useState(initialPackageForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadDetail = async () => {
    setStatus('loading');
    try {
      const data = await classService.getClassById(id);
      setClassData(data);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleCopyCode = async () => {
    if (!classData?.kode_gabung) return;
    try {
      await navigator.clipboard.writeText(classData.kode_gabung);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback jika clipboard API diblokir
    }
  };

  const openCreatePackage = () => {
    setEditingPkgId(null);
    setPkgForm(initialPackageForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEditPackage = (pkg) => {
    setEditingPkgId(pkg.id);
    setPkgForm({
      judul: pkg.judul || '',
      kategori: pkg.kategori || 'Akademik',
      deskripsi: pkg.deskripsi || '',
      durasi_menit: pkg.durasi_menit ?? 60,
      max_attempts: pkg.max_attempts ?? '',
      start_time: toDateTimeLocal(pkg.start_time),
      end_time: toDateTimeLocal(pkg.end_time),
      show_discussion: Boolean(pkg.show_discussion),
      is_published: Boolean(pkg.is_published),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    if (!pkgForm.judul.trim()) {
      setFormError('Judul paket ujian wajib diisi.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const payload = {
        judul: pkgForm.judul.trim(),
        kategori: pkgForm.kategori,
        deskripsi: pkgForm.deskripsi.trim() || null,
        durasi_menit: Number(pkgForm.durasi_menit) || 60,
        visibility: 'private',
        class_id: Number(id),
        max_attempts:
          pkgForm.max_attempts === '' ? null : Number(pkgForm.max_attempts),
        start_time: pkgForm.start_time
          ? new Date(pkgForm.start_time).toISOString()
          : null,
        end_time: pkgForm.end_time
          ? new Date(pkgForm.end_time).toISOString()
          : null,
        show_discussion: Boolean(pkgForm.show_discussion),
        is_published: Boolean(pkgForm.is_published),
      };

      if (editingPkgId) {
        await api.put(`/packages/${editingPkgId}`, payload);
      } else {
        await api.post('/packages', payload);
      }
      setModalOpen(false);
      await loadDetail();
    } catch (err) {
      setFormError(
        err?.response?.data?.message || 'Gagal menyimpan paket ujian.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePackage = async (pkg) => {
    const confirmed = window.confirm(
      `Hapus paket ujian "${pkg.judul}" beserta seluruh soal di dalamnya?`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/packages/${pkg.id}`);
      await loadDetail();
    } catch (err) {
      alert(err?.response?.data?.message || 'Gagal menghapus paket ujian.');
    }
  };

  const packages = classData?.packages ?? [];
  const members = classData?.members ?? classData?.class_members ?? [];
  const results = classData?.attempts ?? classData?.results ?? [];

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
            <Link
              to="/dosen/classes"
              className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-slate-50"
            >
              ← Kembali
            </Link>
            <h1 className="truncate text-lg font-bold text-ink lg:text-xl">
              {classData?.nama_kelas || 'Detail Kelas'}
            </h1>
          </div>
          <button
            onClick={openCreatePackage}
            disabled={status !== 'success'}
            className="shrink-0 whitespace-nowrap rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50 sm:px-4 sm:text-sm"
          >
            + Buat Paket Ujian
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {status === 'loading' && (
            <div className="space-y-4">
              <div className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-surface" />
              <div className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-surface" />
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat detail kelas.
              </p>
              <button
                onClick={loadDetail}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && classData && (
            <>
              {/* Info Kelas & Kode Gabung */}
              <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm md:flex-row md:items-center">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-ink">
                    {classData.nama_kelas}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {classData.deskripsi || 'Tidak ada deskripsi kelas.'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3 rounded-xl bg-canvas px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                      Kode Gabung
                    </p>
                    <p className="font-mono text-base font-bold text-primary">
                      {classData.kode_gabung}
                    </p>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="rounded-lg border border-slate-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-slate-50"
                  >
                    {copied ? 'Tersalin!' : 'Salin'}
                  </button>
                </div>
              </div>

              {/* Tab Menu */}
              <div className="mb-4 flex gap-2 overflow-x-auto border-b border-slate-200/80 pb-2">
                {[
                  { id: 'packages', label: `Paket Ujian (${packages.length})` },
                  { id: 'members', label: `Anggota Kelas (${members.length})` },
                  { id: 'results', label: `Rekap Nilai (${results.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition ${
                      activeTab === tab.id
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-ink-muted hover:bg-surface hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Paket Ujian */}
              {activeTab === 'packages' && (
                <div className="rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
                  {packages.length === 0 ? (
                    <div className="p-10 text-center text-sm text-ink-muted">
                      Belum ada paket ujian di kelas ini. Klik{' '}
                      <strong>+ Buat Paket Ujian</strong> untuk menambahkan.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {packages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-ink">{pkg.judul}</h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  pkg.is_published
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {pkg.is_published ? 'Dipublikasikan' : 'Draft'}
                              </span>
                              <span className="rounded-full bg-pastel-blue px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                                {pkg.durasi_menit} Menit
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-ink-muted">
                              Maks. Percobaan:{' '}
                              <strong>
                                {pkg.max_attempts ? `${pkg.max_attempts}x` : 'Tak terbatas'}
                              </strong>{' '}
                              • Pembahasan:{' '}
                              <strong>
                                {pkg.show_discussion ? 'Tampilkan' : 'Sembunyikan'}
                              </strong>
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <Link
                              to={`/dosen/packages/${pkg.id}/questions`}
                              className="rounded-xl bg-pastel-blue px-3 py-2 text-xs font-semibold text-primary hover:bg-pastel-sky/40"
                            >
                              Kelola Soal
                            </Link>
                            <button
                              onClick={() => openEditPackage(pkg)}
                              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-ink hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeletePackage(pkg)}
                              className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Anggota Kelas */}
              {activeTab === 'members' && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
                  {members.length === 0 ? (
                    <div className="p-10 text-center text-sm text-ink-muted">
                      Belum ada mahasiswa yang bergabung ke kelas ini.
                    </div>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-100 bg-canvas/60 text-xs uppercase tracking-wide text-ink-muted">
                        <tr>
                          <th className="px-5 py-3">Nama Mahasiswa</th>
                          <th className="px-5 py-3">Email</th>
                          <th className="px-5 py-3">Bergabung</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {members.map((m) => {
                          const u = m.user ?? m;
                          return (
                            <tr key={m.id ?? u.id}>
                              <td className="px-5 py-3 font-medium text-ink">
                                {u.nama || '-'}
                              </td>
                              <td className="px-5 py-3 text-ink-muted">
                                {u.email || '-'}
                              </td>
                              <td className="px-5 py-3 text-ink-muted">
                                {m.joined_at
                                  ? new Date(m.joined_at).toLocaleDateString('id-ID')
                                  : '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* Tab 3: Rekap Nilai & Pelanggaran */}
              {activeTab === 'results' && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
                  {results.length === 0 ? (
                    <div className="p-10 text-center text-sm text-ink-muted">
                      Belum ada riwayat pengerjaan ujian dari mahasiswa.
                    </div>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-100 bg-canvas/60 text-xs uppercase tracking-wide text-ink-muted">
                        <tr>
                          <th className="px-5 py-3">Mahasiswa</th>
                          <th className="px-5 py-3">Paket Ujian</th>
                          <th className="px-5 py-3">Skor</th>
                          <th className="px-5 py-3">Pelanggaran</th>
                          <th className="px-5 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {results.map((att) => (
                          <tr key={att.id}>
                            <td className="px-5 py-3 font-medium text-ink">
                              {att.user?.nama || '-'}
                            </td>
                            <td className="px-5 py-3 text-ink-muted">
                              {att.package?.judul || '-'}
                            </td>
                            <td className="px-5 py-3 font-bold text-primary">
                              {att.skor ?? 0}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  (att.violation_count ?? 0) >= 3
                                    ? 'bg-rose-50 text-rose-700'
                                    : (att.violation_count ?? 0) > 0
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {att.violation_count ?? 0}/3
                              </span>
                            </td>
                            <td className="px-5 py-3 text-xs capitalize text-ink-muted">
                              {att.status || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modal Buat / Edit Paket Ujian Privat */}
      {modalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">
                {editingPkgId ? 'Edit Paket Ujian' : 'Buat Paket Ujian Baru'}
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

            <form onSubmit={handleSavePackage} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">
                  Judul Paket <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={pkgForm.judul}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, judul: e.target.value }))
                  }
                  placeholder="Contoh: UAS Susulan PWD"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Durasi (Menit)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pkgForm.durasi_menit}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, durasi_menit: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Maks. Percobaan
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pkgForm.max_attempts}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, max_attempts: e.target.value }))
                    }
                    placeholder="Kosongkan = bebas"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Waktu Mulai (Opsional)
                  </label>
                  <input
                    type="datetime-local"
                    value={pkgForm.start_time}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, start_time: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-ink">
                    Waktu Selesai (Opsional)
                  </label>
                  <input
                    type="datetime-local"
                    value={pkgForm.end_time}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, end_time: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-ink">
                  Deskripsi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={pkgForm.deskripsi}
                  onChange={(e) =>
                    setPkgForm((p) => ({ ...p, deskripsi: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-2 rounded-xl bg-canvas p-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgForm.show_discussion}
                    onChange={(e) =>
                      setPkgForm((p) => ({
                        ...p,
                        show_discussion: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-primary"
                  />
                  <span>Tampilkan kunci jawaban & pembahasan pasca-ujian</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pkgForm.is_published}
                    onChange={(e) =>
                      setPkgForm((p) => ({ ...p, is_published: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-primary"
                  />
                  <span>Publikasikan paket agar terlihat oleh mahasiswa</span>
                </label>
              </div>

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
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Paket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}