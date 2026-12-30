import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarDosen from '../../components/common/SidebarDosen';
import { classService } from '../../services/class.service';
import { useAuthStore } from '../../store/useAuthStore';

export default function DosenDashboardPage() {
  const { user } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [classes, setClasses] = useState([]);
  const [status, setStatus] = useState('loading');

  const loadDashboard = async () => {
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
    loadDashboard();
  }, []);

  const totalKelas = classes.length;
  const totalMahasiswa = classes.reduce(
    (sum, cls) => sum + (cls._count?.members ?? cls._count?.class_members ?? 0),
    0
  );
  const totalPaket = classes.reduce(
    (sum, cls) => sum + (cls._count?.packages ?? 0),
    0
  );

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
              Dashboard Dosen
            </h1>
          </div>
          <Link
            to="/dosen/classes"
            className="shrink-0 whitespace-nowrap rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover sm:px-4 sm:text-sm"
          >
            + Kelola Kelas
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-ink">
              Halo, {user?.nama || 'Dosen'}!
            </h2>
            <p className="text-sm text-ink-muted">
              Pantau kelas yang Anda ampu, paket ujian susulan, dan aktivitas peserta.
            </p>
          </div>

          {status === 'loading' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-surface"
                />
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat data dashboard dosen.
              </p>
              <button
                onClick={loadDashboard}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && (
            <>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Total Kelas
                    </p>
                    <p className="mt-1 text-3xl font-bold text-ink">{totalKelas}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pastel-blue text-xl">
                    🏫
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Total Mahasiswa
                    </p>
                    <p className="mt-1 text-3xl font-bold text-ink">
                      {totalMahasiswa}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pastel-blue text-xl">
                    👥
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Total Paket Ujian
                    </p>
                    <p className="mt-1 text-3xl font-bold text-ink">{totalPaket}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pastel-blue text-xl">
                    📦
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h3 className="font-bold text-ink">Daftar Kelas Terbaru</h3>
                  <Link
                    to="/dosen/classes"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Lihat semua →
                  </Link>
                </div>

                {classes.length === 0 ? (
                  <div className="p-10 text-center text-sm text-ink-muted">
                    Belum ada kelas yang dibuat. Klik <strong>+ Kelola Kelas</strong>{' '}
                    untuk membuat kelas ujian pertama Anda.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {classes.slice(0, 5).map((cls) => (
                      <div
                        key={cls.id}
                        className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">
                            {cls.nama_kelas}
                          </p>
                          <p className="text-xs text-ink-muted">
                            Kode Gabung:{' '}
                            <span className="font-mono font-semibold text-primary">
                              {cls.kode_gabung}
                            </span>
                          </p>
                        </div>
                        <Link
                          to={`/dosen/classes/${cls.id}`}
                          className="shrink-0 rounded-lg bg-pastel-blue px-3 py-1.5 text-center text-xs font-medium text-primary hover:bg-pastel-sky/40"
                        >
                          Kelola Kelas
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}