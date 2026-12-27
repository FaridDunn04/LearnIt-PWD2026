import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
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
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/useAuthStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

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

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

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
      await authService.requestRegisterOtp({
        nama: formData.nama.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setStep('otp');
      setResendCooldown(60);
      setInfoMessage(`Kode OTP 6 digit telah dikirim ke ${formData.email.trim()}.`);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal mengirim kode OTP. Periksa kembali data atau koneksi server.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!/^\d{6}$/.test(otp.trim())) {
      setErrorMessage('Masukkan 6 digit kode OTP yang valid.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.verifyRegisterOtp({
        email: formData.email.trim(),
        otp: otp.trim(),
      });

      const { token, user } = res.data;
      setAuth(user, token);
      redirectByRole(user.role);
    } catch (error) {
      const msg =
        error.response?.data?.message || 'Verifikasi OTP gagal. Silakan coba lagi.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsLoading(true);
    try {
      await authService.requestRegisterOtp({
        nama: formData.nama.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      setResendCooldown(60);
      setInfoMessage('Kode OTP baru telah dikirim ke email kamu.');
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Gagal mengirim ulang OTP.'
      );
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
      setErrorMessage(
        error.response?.data?.message || 'Daftar dengan Google gagal. Silakan coba lagi.'
      );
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
              {step === 'form' ? 'Buat Akun Peserta' : 'Verifikasi Email OTP'}
            </h1>
            <p className="text-sm text-ink-muted mt-1.5">
              {step === 'form'
                ? 'Mulai persiapan tryout SNBT terukur secara gratis.'
                : 'Masukkan 6 digit kode verifikasi yang dikirim ke emailmu.'}
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#DEEDFF] border border-[#456AFF]/40 flex items-start gap-2.5 text-xs sm:text-sm text-[#1B22A6] font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#456AFF] shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {step === 'form' ? (
            <>
              <form onSubmit={handleRequestOtp} className="space-y-4">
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
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 mt-2 text-sm font-bold text-white bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:opacity-95 rounded-full shadow-md shadow-[#1B22A6]/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {isLoading ? 'Mengirim OTP...' : 'Kirim Kode OTP'}
                  {!isLoading && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              {/* Pembatas & Tombol Google (Daftar tanpa OTP) */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium text-ink-muted">atau</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setErrorMessage('Pendaftaran dengan Google dibatalkan atau gagal.')}
                  shape="pill"
                  size="large"
                  width="320"
                  text="signup_with"
                />
              </div>
            </>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label htmlFor="otp" className="block text-xs font-bold text-ink mb-1.5">
                  Kode OTP (6 Digit)
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ''));
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="123456"
                    className="block w-full pl-10 pr-4 py-3 text-center text-lg font-bold tracking-[0.4em] bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-bold text-white bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:opacity-95 rounded-full shadow-md shadow-[#1B22A6]/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isLoading ? 'Memverifikasi...' : 'Verifikasi & Daftar'}
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setOtp('');
                    setErrorMessage('');
                    setInfoMessage('');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Ubah Email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isLoading}
                  className="font-bold text-[#456AFF] hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {resendCooldown > 0
                    ? `Kirim Ulang (${resendCooldown}s)`
                    : 'Kirim Ulang OTP'}
                </button>
              </div>
            </form>
          )}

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
