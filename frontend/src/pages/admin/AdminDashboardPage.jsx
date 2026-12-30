import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { adminService } from '../../services/admin.service';

export default function AdminDashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [status, setStatus] = useState('loading');
  const [stats, setStats] = useState(null);
  const [recentAttempts, setRecentAttempts] = useState([]);

  const loadDashboard = async () => {
    setStatus('loading');
    try {
      const data = await adminService.getDashboard();
      setStats(data.stats);
      setRecentAttempts(data.recent_attempts || []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const statCards = stats
    ? [
        { label: 'Total Peserta', value: stats.total_peserta, icon: '👥', accent: 'bg-pastel-blue text-primary' },
        { label: 'Total Paket', value: stats.total_paket, icon: '📦', accent: 'bg-pastel-sky/30 text-ink' },
        { label: 'Total Soal', value: stats.total_soal, icon: '📝', accent: 'bg-pastel-pink/40 text-ink' },
        { label: 'Total Sesi Ujian', value: stats.total_sesi, icon: '⏱️', accent: 'bg-pastel-yellow text-ink' },
      ]
    : [];

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <SidebarAdmin isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200/80 bg-surface px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-ink lg:hidden"
              aria-label="Buka menu"
            >
              ☰
            </button>
            <h1 className="text-lg font-bold text-ink lg:text-xl">
              Dashboard Administrator
            </h1>
          </div>
          <Link
            to="/admin/packages"
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover sm:text-sm"
          >
            + Kelola Paket
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-ink">Ringkasan Global LearnIt</h2>
            <p className="text-sm text-ink-muted">
              Pantau statistik peserta, paket tryout, bank soal, dan aktivitas sesi ujian terbaru.
            </p>
          </div>

          {status === 'loading' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[...Array(4)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-surface p-5"
                />
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat data dashboard admin.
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
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm"
                  >
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                        {card.label}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-ink">
                        {Number(card.value || 0).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${card.accent}`}
                    >
                      {card.icon}
                    </div>
                  </div>
                ))}
              </section>

              <section className="mt-8 rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4">
                  <h3 className="text-base font-bold text-ink">
                    Aktivitas Sesi Ujian Terbaru
                  </h3>
                  <Link
                    to="/admin/packages"
                    className="text-sm font-medium text-primary hover:text-primary-hover hover:underline"
                  >
                    Kelola paket →
                  </Link>
                </div>

                {recentAttempts.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-muted">
                    Belum ada aktivitas sesi ujian.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-canvas text-xs uppercase text-ink-muted">
                        <tr>
                          <th className="px-6 py-3 font-semibold">Peserta</th>
                          <th className="px-6 py-3 font-semibold">Paket Ujian</th>
                          <th className="px-6 py-3 font-semibold">Kategori</th>
                          <th className="px-6 py-3 font-semibold">Skor</th>
                          <th className="px-6 py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {recentAttempts.map((item) => (
                          <tr key={item.id} className="hover:bg-canvas/70">
                            <td className="px-6 py-3.5">
                              <p className="font-medium text-ink">{item.user?.nama}</p>
                              <p className="text-xs text-ink-muted">{item.user?.email}</p>
                            </td>
                            <td className="px-6 py-3.5 font-medium text-ink">
                              {item.package?.judul}
                            </td>
                            <td className="px-6 py-3.5 text-ink-muted">
                              {item.package?.kategori}
                            </td>
                            <td className="px-6 py-3.5 font-semibold text-ink">
                              {item.skor !== null ? Number(item.skor).toFixed(2) : '-'}
                            </td>
                            <td className="px-6 py-3.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                  item.status === 'completed'
                                    ? 'bg-pastel-blue text-primary'
                                    : 'bg-pastel-yellow text-ink'
                                }`}
                              >
                                {item.status === 'completed' ? 'Selesai' : 'Berlangsung'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}