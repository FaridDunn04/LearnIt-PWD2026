import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Shield,
  Lock,
  Eye,
  EyeOff,
  Save,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/useAuthStore';
import UserLayout from '../../components/layouts/UserLayout';

const ROLE_LABELS = {
  admin: 'Administrator',
  dosen: 'Dosen / Pengajar',
  user: 'Peserta / Mahasiswa',
};

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const [profile, setProfile] = useState({
    nama: user?.nama || '',
    email: user?.email || '',
    role: user?.role || 'user',
    has_password: true,
    is_google_linked: false,
  });

  // Form Edit Nama
  const [namaBaru, setNamaBaru] = useState(user?.nama || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  // Mode Password: 'idle' | 'change' | 'forgot_otp'
  const [passwordMode, setPasswordMode] = useState('idle');
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const syncProfile = async () => {
      try {
        const res = await authService.getMe();
        const data = res.data || {};
        setProfile((prev) => ({ ...prev, ...data }));
        setNamaBaru(data.nama || '');
        if (user) {
          updateUser({
            ...user,
            nama: data.nama,
            email: data.email,
            role: data.role,
          });
        }
      } catch {
        // Tetap gunakan data dari store jika sinkronisasi gagal
      }
    };
    syncProfile();
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: '', text: '' });

    if (namaBaru.trim().length < 2) {
      setProfileMessage({
        type: 'error',
        text: 'Nama baru minimal 2 karakter.',
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await authService.updateProfile({ nama: namaBaru.trim() });
      const updated = res.data;
      setProfile((prev) => ({ ...prev, nama: updated.nama }));
      setNamaBaru(updated.nama);
      updateUser({ ...user, nama: updated.nama });
      setProfileMessage({
        type: 'success',
        text: 'Nama berhasil diperbarui.',
      });
    } catch (err) {
      setProfileMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal memperbarui nama.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (profile.has_password && !passwordForm.old_password) {
      setPasswordMessage({
        type: 'error',
        text: 'Password lama wajib diisi.',
      });
      return;
    }

    if (passwordForm.new_password.length < 8) {
      setPasswordMessage({
        type: 'error',
        text: 'Password baru minimal 8 karakter.',
      });
      return;
    }

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordMessage({
        type: 'error',
        text: 'Konfirmasi password baru tidak cocok.',
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      const payload = { new_password: passwordForm.new_password };
      if (profile.has_password) {
        payload.old_password = passwordForm.old_password;
      }

      await authService.changePassword(payload);

      setProfile((prev) => ({ ...prev, has_password: true }));
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
      setPasswordMode('idle');
      setPasswordMessage({
        type: 'success',
        text: 'Password berhasil diperbarui.',
      });
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal memperbarui password.',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleSendResetOtp = async () => {
    if (!profile.email || isSavingPassword) return;
    setPasswordMessage({ type: '', text: '' });
    setIsSavingPassword(true);
    try {
      await authService.forgotPassword(profile.email);
      setPasswordMode('forgot_otp');
      setResendCooldown(60);
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
      setOtpCode('');
      setPasswordMessage({
        type: 'success',
        text: `Kode OTP 6 digit telah dikirim ke ${profile.email}. Cek kotak masuk atau folder Spam.`,
      });
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: err.response?.data?.message || 'Gagal mengirim kode OTP reset password.',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleVerifyAndResetPassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setPasswordMessage({
        type: 'error',
        text: 'Masukkan 6 digit kode OTP yang valid.',
      });
      return;
    }

    if (passwordForm.new_password.length < 8) {
      setPasswordMessage({
        type: 'error',
        text: 'Password baru minimal 8 karakter.',
      });
      return;
    }

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordMessage({
        type: 'error',
        text: 'Konfirmasi password baru tidak cocok.',
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      await authService.resetPassword({
        email: profile.email,
        otp: otpCode.trim(),
        new_password: passwordForm.new_password,
      });

      setProfile((prev) => ({ ...prev, has_password: true }));
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
      setOtpCode('');
      setPasswordMode('idle');
      setPasswordMessage({
        type: 'success',
        text: 'Password berhasil direset melalui verifikasi OTP.',
      });
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: err.response?.data?.message || 'Verifikasi OTP gagal. Periksa kode OTP kamu.',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <UserLayout>
      <section className="mb-8 max-w-3xl mx-auto">
        <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#DEEDFF] px-3.5 py-1 rounded-full mb-3">
          Pengaturan Akun
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          PENGATURAN
        </h1>
      </section>

      <div className="max-w-3xl mx-auto space-y-6 mb-12">
        {/* Kartu 1: Edit Nama */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-[#DEEDFF] via-[#EBF3FF] to-[#F5F9FF] border-b border-slate-200/50 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1B22A6] text-white text-lg font-extrabold flex items-center justify-center shadow-sm shrink-0">
              {getInitials(profile.nama)}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-[#0F172A] truncate">
                {profile.nama || 'Pengguna LearnIt'}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-white text-[#1B22A6]">
                  <Shield className="w-3 h-3" />
                  {ROLE_LABELS[profile.role] || profile.role}
                </span>
                {profile.is_google_linked && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFFCDE] text-[#1B22A6] border border-amber-200/80">
                    Terhubung Google
                  </span>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
            {profileMessage.text && (
              <div
                className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs sm:text-sm font-medium ${
                  profileMessage.type === 'success'
                    ? 'bg-[#DEEDFF] border-[#456AFF]/40 text-[#1B22A6]'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {profileMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#456AFF] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <span>{profileMessage.text}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Nama Sekarang
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    disabled
                    value={profile.nama}
                    className="block w-full pl-10 pr-4 py-3 text-sm bg-slate-100 border border-slate-200 rounded-2xl text-slate-600 font-semibold cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="nama_baru"
                  className="block text-xs font-bold text-ink mb-1.5"
                >
                  Masukkan Nama Baru
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="nama_baru"
                    type="text"
                    required
                    value={namaBaru}
                    onChange={(e) => {
                      setNamaBaru(e.target.value);
                      if (profileMessage.text) setProfileMessage({ type: '', text: '' });
                    }}
                    placeholder="Masukkan nama baru"
                    className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                Alamat Email{' '}
                <span className="text-slate-400 font-normal">(Tidak dapat diubah)</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  className="block w-full pl-10 pr-4 py-3 text-sm bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center justify-center gap-2 py-3 px-6 text-sm font-bold text-white bg-gradient-to-r from-[#1B22A6] to-[#456AFF] hover:opacity-95 rounded-full shadow-md shadow-[#1B22A6]/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {isSavingProfile ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>

        {/* Kartu 2: Ubah Password & Forgot Password OTP */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-[#FFFCDE] via-[#FFF6E0] to-[#FFE4F6]/60 border-b border-slate-200/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white text-[#1B22A6] flex items-center justify-center shadow-2xs shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  Keamanan &amp; Password
                </h2>
                <p className="text-xs text-slate-600">
                  {profile.has_password
                    ? 'Ubah password akun dengan verifikasi password lama atau OTP email.'
                    : 'Akun Google kamu belum memiliki password manual.'}
                </p>
              </div>
            </div>

            {passwordMode === 'idle' && (
              <button
                type="button"
                onClick={() => {
                  setPasswordMode('change');
                  setPasswordMessage({ type: '', text: '' });
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1B22A6] text-white text-xs sm:text-sm font-extrabold hover:bg-[#456AFF] transition shadow-sm cursor-pointer self-start sm:self-auto"
              >
                <KeyRound className="w-4 h-4" />
                {profile.has_password ? 'Ubah Password' : 'Buat Password'}
              </button>
            )}
          </div>

          <div className="p-6">
            {passwordMessage.text && (
              <div
                className={`mb-4 p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs sm:text-sm font-medium ${
                  passwordMessage.type === 'success'
                    ? 'bg-[#DEEDFF] border-[#456AFF]/40 text-[#1B22A6]'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {passwordMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#456AFF] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <span>{passwordMessage.text}</span>
              </div>
            )}

            {passwordMode === 'idle' && !passwordMessage.text && (
              <p className="text-sm text-slate-500">
                Tekan tombol <strong>{profile.has_password ? 'Ubah Password' : 'Buat Password'}</strong> di atas untuk memperbarui kata sandi akun kamu.
              </p>
            )}

            {/* Mode 1: Ubah Password dengan Password Lama */}
            {passwordMode === 'change' && (
              <form onSubmit={handleSavePassword} className="space-y-4">
                {profile.has_password && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="old_password"
                        className="block text-xs font-bold text-ink"
                      >
                        Password Lama
                      </label>
                      <button
                        type="button"
                        onClick={handleSendResetOtp}
                        disabled={isSavingPassword}
                        className="text-xs font-bold text-[#456AFF] hover:underline cursor-pointer disabled:opacity-50"
                      >
                        Forgot Password? (Kirim OTP)
                      </button>
                    </div>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="old_password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        value={passwordForm.old_password}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            old_password: e.target.value,
                          }))
                        }
                        placeholder="Masukkan password lama"
                        className="block w-full pl-10 pr-11 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(!showPasswords)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-muted hover:text-primary"
                        aria-label="Tampilkan password"
                      >
                        {showPasswords ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="new_password"
                      className="block text-xs font-bold text-ink mb-1.5"
                    >
                      Password Baru <span className="text-slate-400 font-normal">(Min. 8 karakter)</span>
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="new_password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={passwordForm.new_password}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            new_password: e.target.value,
                          }))
                        }
                        placeholder="Password baru"
                        className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm_password"
                      className="block text-xs font-bold text-ink mb-1.5"
                    >
                      Konfirmasi Password Baru
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="confirm_password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        value={passwordForm.confirm_password}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            confirm_password: e.target.value,
                          }))
                        }
                        placeholder="Ulangi password baru"
                        className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordMode('idle');
                      setPasswordMessage({ type: '', text: '' });
                    }}
                    className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPassword}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-6 text-xs sm:text-sm font-bold text-white bg-[#1B22A6] hover:bg-[#456AFF] rounded-full disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {isSavingPassword ? 'Menyimpan...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}

            {/* Mode 2: Verifikasi OTP (Forgot Password) lalu Ganti Password Baru */}
            {passwordMode === 'forgot_otp' && (
              <form onSubmit={handleVerifyAndResetPassword} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="otp_code"
                      className="block text-xs font-bold text-ink"
                    >
                      Kode OTP Verifikasi (6 Digit)
                    </label>
                    <button
                      type="button"
                      onClick={handleSendResetOtp}
                      disabled={resendCooldown > 0 || isSavingPassword}
                      className="text-xs font-bold text-[#456AFF] hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                    >
                      {resendCooldown > 0
                        ? `Kirim Ulang (${resendCooldown}s)`
                        : 'Kirim Ulang OTP'}
                    </button>
                  </div>
                  <input
                    id="otp_code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="block w-full px-4 py-3 text-center text-lg font-bold tracking-[0.4em] bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reset_new_password"
                      className="block text-xs font-bold text-ink mb-1.5"
                    >
                      Password Baru <span className="text-slate-400 font-normal">(Min. 8 karakter)</span>
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="reset_new_password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={passwordForm.new_password}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            new_password: e.target.value,
                          }))
                        }
                        placeholder="Password baru"
                        className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reset_confirm_password"
                      className="block text-xs font-bold text-ink mb-1.5"
                    >
                      Konfirmasi Password Baru
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-ink-muted">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="reset_confirm_password"
                        type={showPasswords ? 'text' : 'password'}
                        required
                        value={passwordForm.confirm_password}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            confirm_password: e.target.value,
                          }))
                        }
                        placeholder="Ulangi password baru"
                        className="block w-full pl-10 pr-4 py-3 text-sm bg-[#F7FAFF] border border-slate-200 rounded-2xl text-ink placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#456AFF] focus:ring-2 focus:ring-[#9EB3FF]/40 transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordMode('change');
                      setPasswordMessage({ type: '', text: '' });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Kembali ke Password Lama
                  </button>

                  <button
                    type="submit"
                    disabled={isSavingPassword}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-6 text-xs sm:text-sm font-bold text-white bg-[#1B22A6] hover:bg-[#456AFF] rounded-full disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    {isSavingPassword ? 'Memverifikasi...' : 'Verifikasi & Ganti Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
