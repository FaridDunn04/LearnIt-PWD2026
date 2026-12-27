import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { BookOpen, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/useAuthStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const redirectByRole = (role) => {
    if (role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (role === 'dosen') {
      navigate('/dosen/dashboard', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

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

    if (!formData.email.trim() || !formData.password) {
      setErrorMessage('Email dan password wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.login({
        email: formData.email.trim(),
        password: formData.password,
      });

      const { token, user } = res.data;
      setAuth(user, token);
      redirectByRole(user.role);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal terhubung ke server. Pastikan backend sudah berjalan.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const res = await authService.googleAuth(credentialResponse.credential);
      const { token, user } = res.data;
      setAuth(user, token);
      redirectByRole(user.role);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Login dengan Google gagal. Silakan coba lagi.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Dekorasi Pastel Background */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 bg-[#9EB3FF] rounded-full blur-3xl opacity-45" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 bg-[#FFBFEC] rounded-full blur-3xl opacity-50" />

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
              Selamat Datang Kembali
            </h1>
            <p className="text-sm text-ink-muted mt-1.5">
              Masuk ke akunmu untuk melanjutkan simulasi tryout SNBT.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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
                Password
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Masukkan password"
                  className="block w-full pl-10 pr-11 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-muted hover:text-primary"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Tombol Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-bold text-white bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:opacity-95 rounded-full shadow-md shadow-[#1B22A6]/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {isLoading ? 'Memproses...' : 'Masuk Sekarang'}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Pembatas & Tombol Google */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-ink-muted">atau</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setErrorMessage('Login dengan Google dibatalkan atau gagal.')}
              shape="pill"
              size="large"
              width="320"
              text="signin_with"
            />
          </div>

          <p className="mt-6 text-center text-xs sm:text-sm text-ink-muted">
            Belum punya akun LearnIt?{' '}
            <Link to="/register" className="font-bold text-[#456AFF] hover:underline">
              Daftar Gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
