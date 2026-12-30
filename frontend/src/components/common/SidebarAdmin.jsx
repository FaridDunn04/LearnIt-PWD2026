import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

const menuItems = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
  { label: 'Paket Tryout', path: '/admin/packages', icon: '📦' },
  { label: 'Manajemen Pengguna', path: '/admin/users', icon: '👥' },
];

export default function SidebarAdmin({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-ink/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-ink text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-2.5 shrink-0 select-none">
            <div className="bg-primary text-white p-2 rounded-full shadow-xs">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="flex items-center">
              <span className="text-xl font-extrabold text-white tracking-tight">
                Learn<span className="text-pastel-sky">It</span>
              </span>
              <span className="ml-2 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-pastel-blue">
                Admin
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-white/80 hover:bg-white/10 lg:hidden"
            aria-label="Tutup sidebar"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-pastel-sky/70">
            Menu Utama
          </p>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl bg-white/10 p-3">
            <p className="truncate text-sm font-semibold text-white">
              {user?.nama || 'Administrator'}
            </p>
            <p className="truncate text-xs text-pastel-blue/80">
              {user?.email || 'admin@learnit.id'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}