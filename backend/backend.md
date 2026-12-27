# CHECKPOINT BACKEND — LearnIt

> Dokumen ini adalah **checkpoint progres Tim Backend** berdasarkan spesifikasi [master_system_specification_technical_blueprint_learnit.md](../master_system_specification_technical_blueprint_learnit.md) (v4.0).
> * `[x]` **(OK)** = Sudah dibuat dan siap digunakan.
> * `[ ]` **(Belum / Perlu Update)** = Belum dibuat atau perlu penyesuaian ke v4.0.

---

## 1. Database, Migrasi & Seeder (`backend/prisma/`)

- [x] **OK** — Konfigurasi PostgreSQL di `schema.prisma` & `.env`
- [x] **OK** — 9 Model Database di `schema.prisma` (`User`, `EmailVerification`, `Class`, `ClassMember`, `Package`, `Question`, `Option`, `Attempt`, `AttemptAnswer`)
- [x] **OK** — Migrasi database ke PostgreSQL (`prisma/migrations/`)
- [x] **OK** — Data Seeder (`prisma/seed.js`) untuk admin, peserta, dan contoh paket SNBT
- [ ] **Belum** — Tambah data seeder v4.0 di `seed.js` (akun `dosen`, kelas `PWD-8X9K`, paket ujian privat) *(jika diperlukan untuk uji coba kelas)*

---

## 2. Config, Utils, Middlewares & Services (`backend/src/`)

- [x] **OK** — `config/database.js` (singleton `PrismaClient` + handling `BigInt` JSON)
- [x] **OK** — `config/jwt.js` (`generateToken`, `verifyToken`)
- [x] **OK** — `config/cors.js` (whitelist origin `CLIENT_URL`)
- [x] **OK** — `utils/response.util.js` (`successResponse`, `errorResponse`)
- [x] **OK** — `utils/hash.util.js` (`hashPassword`, `comparePassword`)
- [x] **OK** — `utils/email.util.js` (helper `nodemailer` untuk kirim OTP 6 digit)
- [x] **OK** — `middlewares/auth.middleware.js` (verifikasi Bearer JWT)
- [x] **OK** — `middlewares/role.middleware.js` (`authorizeRole` untuk RBAC)
- [x] **OK** — `middlewares/validate.middleware.js` (`validateBody`, `validateIdParam`, `sanitizeRequest` anti-XSS)
- [x] **OK** — `middlewares/error.middleware.js` (global error handler)
- [x] **OK** — `services/timerValidator.service.js` (validasi batas waktu + toleransi 30 detik)
- [x] **OK** — `services/scoreCalculator.service.js` (kalkulasi skor atomik)

---

## 3. Endpoint API — Autentikasi & User

| Status | Method & Endpoint | Keterangan | File Terkait |
| :--- | :--- | :--- | :--- |
| [x] **OK** | `POST /api/auth/register/request-otp` | Kirim OTP 6 digit ke email via `nodemailer` | `auth.controller.js`, `auth.routes.js` |
| [x] **OK** | `POST /api/auth/register/verify-otp` | Verifikasi OTP, buat akun `users`, terbitkan JWT | `auth.controller.js`, `auth.routes.js` |
| [x] **OK** | `POST /api/auth/google` | Login / auto-register via Google ID Token tanpa OTP | `auth.controller.js`, `auth.routes.js` |
| [x] **OK** | `POST /api/auth/login` | Login email & password (menolak akun Google tanpa password) | `auth.controller.js`, `auth.routes.js` |
| [x] **OK** | `GET /api/auth/me` | Profil user yang sedang login | `auth.controller.js`, `auth.routes.js` |
| [ ] **Belum** | `POST /api/auth/logout` | Logout & revokasi / blacklist token sesi aktif | `auth.controller.js`, `auth.routes.js` |
| [ ] **Belum** | `PATCH /api/auth/profile` | Ubah nama profil user yang sedang login | `auth.controller.js`, `auth.routes.js` |
| [ ] **Belum** | `PATCH /api/auth/password` | Ganti password / atur password pertama kali (akun Google) | `auth.controller.js`, `auth.routes.js` |
| [ ] **Belum** | `POST /api/auth/forgot-password` | Kirim OTP reset password ke email via `nodemailer` | `auth.controller.js`, `auth.routes.js` |
| [ ] **Belum** | `POST /api/auth/reset-password` | Verifikasi OTP & simpan password baru | `auth.controller.js`, `auth.routes.js` |
| [x] **OK** | `GET /api/dashboard` | Statistik & paket terbaru untuk dashboard peserta *(perlu tambah ringkasan ujian kelas aktif)* | `user.controller.js`, `routes/index.js` |
| [x] **OK** | `GET /api/admin/dashboard` | Statistik global & aktivitas terbaru untuk admin | `user.controller.js`, `routes/index.js` |
| [x] **OK** | `GET /api/admin/users` | Daftar semua pengguna untuk admin | `user.controller.js`, `routes/index.js` |
| [X] **OK** | `GET /api/users` | Alias daftar semua pengguna (sesuai kontrak Bab 6.1 v4.0) | `user.routes.js` (belum dibuat) |
| [X] **OK** | `PATCH /api/users/:id/role` | Ubah role pengguna (`user` ↔ `dosen` / `admin`) | `user.controller.js`, `user.routes.js` |

---

## 4. Endpoint API — Manajemen Kelas (v4.0)

| Status | Method & Endpoint | Keterangan | File Terkait |
| :--- | :--- | :--- | :--- |
| [x] **OK** | `GET /api/classes` | Daftar kelas (`admin`: semua, `dosen`: miliknya, `user`: diikuti) | `class.controller.js`, `class.routes.js` |
| [x] **OK** | `POST /api/classes` | Buat kelas baru + generate `kode_gabung` unik | `class.controller.js`, `class.routes.js` |
| [ ] **Belum** | `GET /api/classes/:id` | Detail kelas, paket ujian, anggota & rekap nilai | `class.controller.js`, `class.routes.js` |
| [ ] **Belum** | `PUT /api/classes/:id` | Edit info kelas (`admin` / `dosen` pemilik) | `class.controller.js`, `class.routes.js` |
| [ ] **Belum** | `DELETE /api/classes/:id` | Hapus kelas (`admin` / `dosen` pemilik) | `class.controller.js`, `class.routes.js` |
| [ ] **Belum** | `POST /api/classes/join` | Peserta gabung kelas pakai `{ kode_gabung }` | `class.controller.js`, `class.routes.js` |
| [ ] **Belum** | `DELETE /api/classes/:id/leave` | Peserta keluar dari kelas yang diikuti | `class.controller.js`, `class.routes.js` |

---

## 5. Endpoint API — Manajemen Paket & Bank Soal

| Status | Method & Endpoint | Keterangan | File Terkait |
| :--- | :--- | :--- | :--- |
| [x] **OK** | `GET /api/packages` | Katalog paket (`?kategori=&search=`) — *perlu filter `visibility = 'public'` untuk v4.0* | `package.controller.js`, `package.routes.js` |
| [x] **OK** | `GET /api/packages/:id` | Detail 1 paket + jumlah soal *(perlu tambah `attempts_used`, `max_attempts`, & status jadwal untuk ujian kelas)* | `package.controller.js`, `package.routes.js` |
| [x] **OK** | `POST /api/packages` | Buat paket (`admin`) — *perlu update izin `dosen` + field `visibility`, `class_id`, jadwal, `max_attempts`, `show_discussion`* | `package.controller.js`, `package.routes.js` |
| [x] **OK** | `PUT /api/packages/:id` | Update paket (`admin`) — *perlu update izin `dosen` pemilik & field v4.0* | `package.controller.js`, `package.routes.js` |
| [x] **OK** | `DELETE /api/packages/:id` | Hapus paket (`admin`) — *perlu update izin `dosen` pemilik* | `package.controller.js`, `package.routes.js` |
| [x] **OK** | `GET /api/packages/:id/questions` | Ambil soal + opsi + kunci (`admin`) — *perlu update izin `dosen` pemilik* | `question.controller.js`, `package.routes.js` |
| [x] **OK** | `POST /api/packages/:id/questions` | Tambah soal + 5 opsi (`admin`) — *perlu update izin `dosen` pemilik* | `question.controller.js`, `package.routes.js` |
| [x] **OK** | `PUT /api/questions/:id` | Update soal (`admin`) — *perlu update izin `dosen` pemilik* | `question.controller.js`, `question.routes.js` |
| [x] **OK** | `DELETE /api/questions/:id` | Hapus soal (`admin`) — *perlu update izin `dosen` pemilik* | `question.controller.js`, `question.routes.js` |

---

## 6. Endpoint API — Sesi Tryout & Anti-Cheating

| Status | Method & Endpoint | Keterangan | File Terkait |
| :--- | :--- | :--- | :--- |
| [x] **OK** | `POST /api/packages/:id/start` | Mulai/lanjutkan ujian tanpa kunci jawaban — *perlu tambah validasi akses kelas `private`, jadwal (`start_time`/`end_time`), dan `max_attempts`* | `attempt.controller.js`, `package.routes.js` |
| [ ] **Belum** | `GET /api/attempts/:id` | Ambil ulang sesi ujian aktif (soal tanpa kunci, jawaban tersimpan, `remaining_seconds`, `violation_count`) saat refresh halaman | `attempt.controller.js`, `attempt.routes.js` |
| [ ] **Belum** | `GET /api/attempts/:id/time` | Sinkronisasi sisa waktu server (*heartbeat*) agar countdown timer akurat | `attempt.controller.js`, `attempt.routes.js` |
| [x] **OK** | `PUT /api/attempts/:id/answer` | Auto-save jawaban & `is_doubtful` (idempoten `upsert`) | `attempt.controller.js`, `attempt.routes.js` |
| [x] **OK** | `POST /api/attempts/:id/violation` | Catat pelanggaran fokus & *force auto-submit* di pelanggaran ke-3 | `attempt.controller.js`, `attempt.routes.js` |
| [x] **OK** | `POST /api/attempts/:id/submit` | Submit ujian + validasi waktu server + hitung skor | `attempt.controller.js`, `attempt.routes.js` |
| [x] **OK** | `GET /api/attempts/history` | Riwayat ujian peserta yang sudah selesai | `attempt.controller.js`, `attempt.routes.js` |
| [x] **OK** | `GET /api/attempts/:id/result` | Hasil & pembahasan — *perlu sembunyikan `kunci_jawaban` & `pembahasan` jika `show_discussion === false`* | `attempt.controller.js`, `attempt.routes.js` |
