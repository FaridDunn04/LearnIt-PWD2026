import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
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
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="bg-primary group-hover:bg-primary-hover text-white p-2 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:rotate-[-4deg] shadow-xs">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-xl font-extrabold text-ink tracking-tight group-hover:text-primary transition-colors duration-200">
              Learn<span className="text-primary-hover">It</span>
            </span>
          </Link>

          {/* Menu Tengah */}
          <div className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
            <a
              href="#fitur"
              className="px-4 py-1.5 rounded-full hover:text-primary hover:bg-pastel-blue/70 active:scale-95 transition-all duration-200"
            >
              Fitur Unggulan
            </a>
            <a
              href="#cara-kerja"
              className="px-4 py-1.5 rounded-full hover:text-primary hover:bg-pastel-blue/70 active:scale-95 transition-all duration-200"
            >
              Cara Kerja
            </a>
            <a
              href="#paket"
              className="px-4 py-1.5 rounded-full hover:text-primary hover:bg-pastel-blue/70 active:scale-95 transition-all duration-200"
            >
              Paket Tryout
            </a>
          </div>

          {/* Tombol Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-ink-muted hover:text-primary hover:bg-pastel-blue/70 rounded-full active:scale-95 transition-all duration-200"
            >
              Masuk
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-full shadow-xs hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}