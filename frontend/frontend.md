# CHECKPOINT FRONTEND — LearnIt

> Dokumen ini adalah **checkpoint progres Tim Frontend** berdasarkan spesifikasi [master_system_specification_technical_blueprint_learnit.md](../master_system_specification_technical_blueprint_learnit.md) (v4.0).
> * `[x]` **(OK)** = Sudah dibuat dan tersedia di `frontend/src/`.
> * `[ ]` **(Belum / Perlu Update)** = Belum dibuat atau perlu penyesuaian fitur.

---

## 1. Pondasi, Services, Store & Guards (`frontend/src/`)

- [x] **OK** — `services/api.js` (Axios instance + Bearer token interceptor)
- [x] **OK** — `services/auth.service.js` (*masih endpoint lama `/auth/register`, perlu update ke `/register/request-otp`, `/register/verify-otp`, `/google`*)
- [x] **OK** — `services/package.service.js`, `attempt.service.js`, `dashboard.service.js`
- [x] **OK** — `store/useAuthStore.js` (state login & user)
- [x] **OK** — `components/guards/GuestRoute.jsx` & `ProtectedRoute.jsx`
- [x] **OK** — `components/common/Navbar.jsx` & `components/layouts/UserLayout.jsx`
- [ ] **Belum** — Install `@react-oauth/google` & pasang `GoogleOAuthProvider` di `main.jsx` / `App.jsx`
- [ ] **Belum** — `services/class.service.js` & `services/question.service.js`
- [ ] **Belum** — `store/useExamStore.js` (state lembar jawaban CBT + cadangan `localStorage`)
- [ ] **Belum** — `hooks/useFocusDetector.js` (deteksi `visibilitychange` & `window.blur` dengan cooldown ≥ 1500 ms)
- [ ] **Belum** — `components/guards/AdminRoute.jsx` & `DosenRoute.jsx`
- [ ] **Belum** — `components/common/SidebarAdmin.jsx`, `SidebarDosen.jsx`, `Footer.jsx`, `LoadingSpinner.jsx`, `ConfirmModal.jsx`, `AlertBanner.jsx`
- [ ] **Belum** — `utils/formatTime.js` & `utils/formatDate.js`

---

## 2. Area Publik & Autentikasi

- [x] **OK** — `LandingPage.jsx` (`/`) — Tampilan halaman utama publik
- [x] **OK** — `LoginPage.jsx` (`/login`) — Form login email & password
- [x] **OK** — `RegisterPage.jsx` (`/register`) — Form registrasi dasar
- [ ] **Belum** — Integrasi tombol **"Lanjutkan dengan Google"** (`@react-oauth/google`) di `LoginPage.jsx` & `RegisterPage.jsx`
- [ ] **Belum** — Alur form **Verifikasi OTP 6 Digit** (+ tombol *Kirim Ulang OTP* cooldown 60 detik) di `RegisterPage.jsx`
- [ ] **Belum** — `NotFoundPage.jsx` (halaman 404)

---

## 3. Halaman Peserta / Mahasiswa (`role: user`)

- [x] **OK** — `UserDashboardPage.jsx` (`/dashboard`) — Dashboard utama peserta
- [x] **OK** — `PackageCatalogPage.jsx` (`/packages`) — Katalog & filter paket tryout
- [x] **OK** — `PackageDetailPage.jsx` (`/packages/:id`) — Detail paket tryout
- [ ] **Belum** — `MyClassesPage.jsx` (`/classes`) — Input `kode_gabung` untuk masuk kelas & daftar paket ujian privat
- [ ] **Belum** — `ExamPreparationPage.jsx` (`/tryout/:packageId/prepare`) — Tata tertib anti-pindah tab 3x & tombol mulai ujian
- [ ] **Belum** — `ExamRoomPage.jsx` (`/tryout/:attemptId`) — Ruang ujian CBT layar penuh, termasuk komponen:
  - [ ] `CountdownTimer.jsx` (hitung mundur + warna merah < 5 menit)
  - [ ] `QuestionCard.jsx` (soal + pilihan A–E + navigasi)
  - [ ] `QuestionNavigationGrid.jsx` (grid nomor soal hijau/kuning/abu-abu)
  - [ ] `DoubtfulButton.jsx` (tombol Ragu-ragu)
  - [ ] `ViolationModal.jsx` (peringatan pelanggaran 1/3 & 2/3, auto-submit di 3/3)
- [ ] **Belum** — `ExamResultPage.jsx` (`/attempts/:attemptId/result`) — Skor akhir, statistik, & `DiscussionAccordion.jsx` (menghormati `show_discussion`)
- [ ] **Belum** — `ScoreHistoryPage.jsx` (`/history`) — Tabel riwayat nilai & tombol lihat pembahasan

---

## 4. Halaman Dosen / Pengajar (`role: dosen`)

- [ ] **Belum** — `DosenDashboardPage.jsx` (`/dosen/dashboard`) — Ringkasan kelas yang diampu, total soal, & aktivitas ujian terbaru
- [ ] **Belum** — `ManageClassesPage.jsx` (`/dosen/classes`) — Buat kelas baru, tampilkan & salin `kode_gabung` unik
- [ ] **Belum** — `ClassDetailPage.jsx` (`/dosen/classes/:id`) — Daftar mahasiswa anggota kelas, paket ujian privat, & rekap nilai + pelanggaran peserta
- [ ] **Belum** — `DosenQuestionsPage.jsx` (`/dosen/packages/:id/questions`) — Daftar bank soal untuk paket milik dosen
- [ ] **Belum** — `DosenQuestionFormPage.jsx` — Form tambah/edit soal A–E, kunci jawaban, bobot, & pembahasan

---

## 5. Dashboard Superadmin / Administrator (`role: admin`)

- [ ] **Belum** — `AdminDashboardPage.jsx` (`/admin/dashboard`) — 4+ kartu statistik global & tabel aktivitas pengerjaan terbaru
- [ ] **Belum** — `ManagePackagesPage.jsx` (`/admin/packages`) — CRUD paket tryout publik (`Published` / `Draft`), hapus & edit paket
- [ ] **Belum** — `ManageQuestionsPage.jsx` (`/admin/packages/:id/questions`) — Manajemen bank soal dalam paket
- [ ] **Belum** — `QuestionFormPage.jsx` — Form tambah/edit soal A–E, kunci jawaban, bobot, & pembahasan
- [ ] **Belum** — `ManageUsersPage.jsx` (`/admin/users`) — Daftar pengguna terdaftar & aksi ubah role (`user` ↔ `dosen`)
