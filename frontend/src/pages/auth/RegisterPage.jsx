import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { authService } from '../../services/auth.service';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.nama.trim() || !formData.email.trim() || !formData.password) {
      setErrorMessage('Semua kolom wajib diisi.');
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage('Password minimal terdiri dari 8 karakter.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);
    try {
      await authService.register({
        nama: formData.nama.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setIsSuccess(true);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1500);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Pendaftaran gagal. Periksa kembali data atau koneksi server.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Dekorasi Pastel Background */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-[#FFBFEC] rounded-full blur-3xl opacity-50" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 bg-[#9EB3FF] rounded-full blur-3xl opacity-45" />

      <div className="relative sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2.5 group mb-6">
          <div className="bg-primary group-hover:bg-primary-hover text-white p-2.5 rounded-full shadow-md shadow-primary/20 transition-all">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-2xl font-extrabold text-ink tracking-tight">
            Learn<span className="text-primary-hover">It</span>
          </span>
        </Link>

        {/* Card Form */}
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border-2 border-white shadow-[0_20px_50px_-15px_rgba(27,34,166,0.15)]">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-extrabold text-ink tracking-tight">
              Buat Akun Peserta
            </h1>
            <p className="text-sm text-ink-muted mt-1.5">
              Mulai persiapan tryout SNBT terukur secara gratis.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isSuccess && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#DEEDFF] border border-[#456AFF]/40 flex items-start gap-2.5 text-xs sm:text-sm text-[#1B22A6] font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#456AFF] shrink-0 mt-0.5" />
              <span>Akun berhasil dibuat! Mengalihkan ke halaman login...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Nama Lengkap */}
            <div>
              <label htmlFor="nama" className="block text-xs font-bold text-ink mb-1.5">
                Nama Lengkap
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="nama"
                  name="nama"
                  type="text"
                  required
                  value={formData.nama}
                  onChange={handleChange}
                  placeholder="Contoh: Zahra Salsabila"
                  className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                />
              </div>
            </div>

            {/* Input Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-ink mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                />
              </div>
            </div>

            {/* Input Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-ink mb-1.5">
                Password <span className="text-ink-muted font-normal">(Minimal 8 karakter)</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimal 8 karakter"
                  className="block w-full pl-10 pr-11 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-muted hover:text-primary"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Konfirmasi Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-bold text-ink mb-1.5">
                Konfirmasi Password
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Ulangi password"
                  className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                />
              </div>
            </div>

            {/* Tombol Submit */}
            <button
              type="submit"
              disabled={isLoading || isSuccess}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 mt-2 text-sm font-bold text-white bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:opacity-95 rounded-full shadow-md shadow-[#1B22A6]/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {isLoading ? 'Mendaftarkan...' : 'Daftar Akun'}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs sm:text-sm text-ink-muted">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-bold text-[#456AFF] hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}