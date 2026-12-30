import { useEffect, useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { useAuthStore } from '../../store/useAuthStore';
import { adminService } from '../../services/admin.service';

export default function ManageUsersPage() {
  const currentUser = useAuthStore((state) => state.user);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  const loadUsers = async () => {
    setStatus('loading');
    try {
      const data = await adminService.getUsers();
      setUsers(data || []);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.nama.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const handleRoleChange = async (userId, newRole) => {
    if (
      currentUser &&
      String(currentUser.id) === String(userId) &&
      newRole !== 'admin'
    ) {
      alert('Tidak dapat mengubah role akun admin yang sedang digunakan.');
      return;
    }

    try {
      await adminService.updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengubah role pengguna.');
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
            <h1 className="text-lg font-bold text-ink lg:text-xl">
              Manajemen Pengguna
            </h1>
          </div>
          <span className="rounded-full bg-pastel-blue px-3 py-1 text-xs font-semibold text-primary">
            {users.length} Terdaftar
          </span>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-primary sm:max-w-xs"
            />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="rounded-xl border border-slate-200 bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-primary"
            >
              <option value="all">Semua Role</option>
              <option value="user">User (Peserta)</option>
              <option value="dosen">Dosen</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {status === 'loading' && (
            <div className="h-48 animate-pulse rounded-2xl border border-slate-200/80 bg-surface" />
          )}

          {status === 'error' && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-700">
                Gagal memuat daftar pengguna.
              </p>
              <button
                onClick={loadUsers}
                className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {status === 'success' && (
            <div className="rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
              {filteredUsers.length === 0 ? (
                <div className="p-10 text-center text-sm text-ink-muted">
                  Tidak ada pengguna yang ditemukan.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-canvas text-xs uppercase text-ink-muted">
                      <tr>
                        <th className="px-6 py-3.5 font-semibold">Nama</th>
                        <th className="px-6 py-3.5 font-semibold">Email</th>
                        <th className="px-6 py-3.5 font-semibold">Sesi Ujian</th>
                        <th className="px-6 py-3.5 font-semibold">Bergabung</th>
                        <th className="px-6 py-3.5 font-semibold">Role</th>
                        <th className="px-6 py-3.5 text-right font-semibold">
                          Ubah Role
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => {
                        const isSelf =
                          currentUser && String(currentUser.id) === String(u.id);
                        return (
                          <tr key={u.id} className="hover:bg-canvas/70">
                            <td className="px-6 py-4 font-semibold text-ink">
                              {u.nama}
                              {isSelf && (
                                <span className="ml-2 rounded bg-pastel-blue px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                  Anda
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-ink-muted">{u.email}</td>
                            <td className="whitespace-nowrap px-6 py-4 text-ink-muted">
                              {u._count?.attempts ?? 0} sesi
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-ink-muted">
                              {u.created_at
                                ? new Date(u.created_at).toLocaleDateString('id-ID')
                                : '-'}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                                  u.role === 'admin'
                                    ? 'bg-pastel-pink/50 text-ink'
                                    : u.role === 'dosen'
                                    ? 'bg-pastel-yellow text-ink'
                                    : 'bg-pastel-blue text-primary'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <select
                                value={u.role}
                                disabled={isSelf}
                                onChange={(e) =>
                                  handleRoleChange(u.id, e.target.value)
                                }
                                className="rounded-lg border border-slate-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <option value="user">user</option>
                                <option value="dosen">dosen</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}