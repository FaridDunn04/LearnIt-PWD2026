import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  Layers,
  History,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function UserLayout({ children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/packages', label: 'Katalog Tryout', icon: Layers },
    { to: '/history', label: 'Riwayat & Nilai', icon: History },
  ];

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col relative">
{/* Ambient Pastel Glow Background */}
<div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-[#DEEDFF]/70 blur-3xl" />
        <div className="absolute top-24 -right-32 w-[380px] h-[380px] rounded-full bg-[#FFBFEC]/30 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 w-[360px] h-[360px] rounded-full bg-[#FFFCDE]/90 blur-3xl" />
      </div>

      {/* Navbar Interaktif (100% Sama dengan Navbar Landing Page) */}
      <header className="sticky top-0 z-50 w-full pt-4 px-4 sm:px-8 pointer-events-none">
        <nav
          style={{
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`pointer-events-auto mx-auto rounded-full transition-all duration-500 ${
            isScrolled
              ? 'max-w-4xl bg-white/95 backdrop-blur-xl px-5 py-2.5 shadow-[0_12px_32px_-8px_rgba(27,34,166,0.14)] ring-1 ring-primary/15 hover:shadow-[0_16px_36px_-8px_rgba(27,34,166,0.2)] hover:ring-primary/30'
              : 'max-w-7xl bg-transparent px-4 py-2.5 shadow-none ring-1 ring-transparent'
          }`}
        >
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-2.5 group shrink-0">
              <div className="bg-primary group-hover:bg-primary-hover text-white p-2 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:rotate-[-4deg] shadow-xs">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-xl font-extrabold text-ink tracking-tight group-hover:text-primary transition-colors duration-200">
                Learn<span className="text-primary-hover">It</span>
              </span>
            </Link>

            {/* Menu Tengah */}
            <div className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-4 py-1.5 rounded-full active:scale-95 transition-all duration-200 ${
                      isActive
                        ? 'text-primary bg-pastel-blue/90 font-bold'
                        : 'hover:text-primary hover:bg-pastel-blue/70'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            {/* Profil & Tombol Keluar (Desktop) */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-slate-200/70">
                <div className="w-6 h-6 rounded-full bg-pastel-blue text-primary text-xs font-extrabold flex items-center justify-center">
                  {getInitials(user?.nama)}
                </div>
                <span className="text-xs sm:text-sm font-semibold text-ink max-w-[120px] truncate">
                  {user?.nama || 'Peserta'}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-full shadow-xs hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>

            {/* Tombol Hamburger Mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full text-primary hover:bg-pastel-blue/70 transition-all duration-200"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto md:hidden mt-2 max-w-4xl mx-auto bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/80 shadow-xl p-4 space-y-1.5">
            <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-canvas mb-2">
              <div className="w-8 h-8 rounded-full bg-primary text-white text-xs font-extrabold flex items-center justify-center">
                {getInitials(user?.nama)}
              </div>
              <div>
                <p className="text-xs font-extrabold text-ink">
                  {user?.nama || 'Peserta LearnIt'}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {user?.email || 'Peserta Aktif'}
                </p>
              </div>
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold transition ${
                      isActive
                        ? 'bg-pastel-blue text-primary font-bold'
                        : 'text-ink-muted hover:bg-pastel-blue/50 hover:text-primary'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold text-white bg-primary hover:bg-primary-hover mt-2"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-10 py-8 sm:py-10">
        {children}
      </main>

      {/* Footer (100% Sama dengan Footer Landing Page) */}
      <footer className="bg-canvas border-t border-slate-200/80 text-ink-muted mt-16">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-8 border-b border-slate-200/70">
            <div>
              <Link to="/dashboard" className="inline-flex items-center gap-2.5 mb-2">
                <div className="bg-primary text-white p-1.5 rounded-full">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-lg font-extrabold text-ink tracking-tight">
                  Learn<span className="text-primary-hover">It</span>
                </span>
              </Link>
              <p className="text-sm text-ink-muted max-w-sm">
                Platform simulasi ujian berbasis komputer (CBT) yang tenang, terukur, dan bebas distraksi.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-sm font-semibold text-ink">
              <Link to="/dashboard" className="hover:text-primary-hover transition-colors">
                Dashboard
              </Link>
              <Link to="/packages" className="hover:text-primary-hover transition-colors">
                Katalog Tryout
              </Link>
              <Link to="/history" className="hover:text-primary-hover transition-colors">
                Riwayat & Nilai
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-ink-muted">
            <p>&copy; {new Date().getFullYear()} LearnIt CBT Platform.</p>
            <p>Proyek Pengembangan Web Dinamis — Kelompok PWDkuyy</p>
          </div>
        </div>
      </footer>
    </div>
  );
}