# MASTER SYSTEM SPECIFICATION & TECHNICAL BLUEPRINT
**Proyek:** LearnIt — Platform Tryout SNBT & Simulasi Ujian Akademik (CBT)
**Versi Dokumen:** 4.0 (Dual-Mode Baseline: SNBT Publik + Kelas Ujian Susulan, Anti-Cheat Behavioral Security & AI Agent Guardrails)
**Arsitektur:** Decoupled Monorepo (RESTful API Backend + Single Page Application Frontend)
**Repositori:** `https://github.com/FaridDunn04/LearnIt-PWD2026.git`

> **PANDUAN PATEN UNTUK AI AGENT & TIM DEVELOPER (STRICT GUARDRAILS)**
> Dokumen ini adalah **Single Source of Truth** untuk pengembangan aplikasi **LearnIt**. Sebelum membuat file baru, mengubah kode, atau memodifikasi skema database, **AI Agent dan Developer WAJIB mematuhi aturan mutlak di bawah ini**:
> 1. **Penulisan Brand:** Gunakan penulisan **`LearnIt`** (`L` kapital, `I` kapital) secara konsisten di seluruh UI, dokumentasi, dan pesan sistem.
> 2. **Arsitektur & Stack Terkunci:** Dilarang mengganti stack yang sudah ditetapkan:
>    * `backend/`: Node.js, Express.js (RESTful API), Prisma ORM v6, `jsonwebtoken`, `bcryptjs`, `nodemailer`, `google-auth-library`.
>    * `frontend/`: React (Vite), Tailwind CSS, Axios, React Router DOM, Zustand, `@react-oauth/google`.
> 3. **Zero Trust & Keamanan Ujian:** Endpoint saat ujian berlangsung (`status = 'ongoing'`) **HARAM** mengirimkan `kunci_jawaban` dan `pembahasan` ke browser. Jika paket memiliki `show_discussion = false`, pembahasan tetap disembunyikan meskipun ujian sudah `completed`. Perhitungan skor, validasi jadwal, batas percobaan, dan pencatatan jumlah pelanggaran (`violation_count`) mutlak disimpan dan diverifikasi di *backend*.
> 4. **Aturan Anti-Cheating (Tab/Focus Loss):** Peserta yang meninggalkan halaman ujian / berpindah tab / keluar browser maksimal **3 kali** akan langsung dihentikan ujiannya (*force auto-submit*). Hitungan pelanggaran wajib tersimpan di database agar tidak ter-reset saat *refresh* halaman.
> 5. **Isolasi Akses RBAC (3 Tier):** Seluruh endpoint sensitif wajib dilindungi middleware JWT & RBAC (`admin`, `dosen`, `user`). Role **`dosen`** hanya boleh mengakses, mengubah, dan menghapus kelas, paket, serta soal yang memiliki `created_by = req.user.id`.
> 6. **Idempotensi & Integritas Data:** Operasi simpan jawaban dan submit ujian wajib bersifat *idempoten* dan atomik agar aman dari klik ganda atau gangguan jaringan.
> 7. **Konsistensi Struktur Folder:** Dilarang membuat struktur folder liar di luar peta direktori pada **Bab 8**.

---

## 1. PENDAHULUAN & GAMBARAN UMUM SISTEM

### 1.1 Latar Belakang & Tujuan Proyek
**LearnIt** adalah aplikasi web interaktif berbasis simulasi *Computer-Based Test* (CBT) dua mode (*dual-mode*) yang dirancang untuk:
1. Membantu calon mahasiswa mempersiapkan Seleksi Nasional Berdasarkan Tes (**SNBT**) melalui paket tryout publik.
2. Mendukung kebutuhan akademik kampus seperti **UAS Susulan** secara privat melalui fitur **Kelas** yang dikelola oleh dosen.

Sistem menyediakan pengalaman pengerjaan soal secara *real-time* tanpa memuat ulang halaman (*zero page reload*), dilengkapi manajemen waktu ketat berbasis server, sistem deteksi anti-kecurangan (*anti-tab switch*), penandaan soal ragu-ragu, penyimpanan jawaban *asynchronous*, kalkulasi skor otomatis, serta kontrol pembukaan pembahasan pasca-ujian.

### 1.2 Ruang Lingkup Sistem (*System Scope*)
1. **Area Publik:** Informasi platform, alur kerja simulasi SNBT & ujian kelas, pratinjau paket tryout publik, dan gerbang autentikasi.
2. **Area Peserta / Mahasiswa (`role: user`):** Katalog & filter paket tryout publik (`visibility = 'public'`), fitur **Gabung Kelas** dengan kode unik, akses paket ujian susulan privat (`visibility = 'private'`), ruang simulasi ujian CBT interaktif dengan proteksi anti-pindah halaman, *auto-save* jawaban asinkron, ringkasan statistik performa, serta riwayat nilai dan pembahasan (sesuai pengaturan visibilitas paket).
3. **Area Dosen / Pengajar (`role: dosen`):** Dashboard khusus kelas yang diampu, pembuatan & pengelolaan kelas (beserta kode gabung unik), manajemen paket ujian privat (jadwal buka/tutup, batas percobaan, kontrol sembunyikan pembahasan), manajemen bank soal A–E, serta pemantauan hasil dan pelanggaran mahasiswa di kelasnya.
4. **Area Administrator (`role: admin`):** Dashboard statistik global sistem, manajemen seluruh pengguna (termasuk penetapan role `dosen`), manajemen paket tryout SNBT publik, serta pemantauan seluruh kelas dan bank soal.

### 1.3 Karakteristik Pengguna (*User Personas*)
* **Peserta / Mahasiswa (`user`):** Siswa SMA/SMK/MA pejuang SNBT maupun mahasiswa yang mengikuti ujian susulan. Membutuhkan antarmuka ujian yang responsif, bebas gangguan, dan akurat.
* **Dosen / Pengajar (`dosen`):** Pendidik yang membutuhkan ruang ujian susulan tertutup, terjadwal, maksimal 1 kali pengerjaan, dan kunci jawaban tidak langsung bocor ke peserta lain.
* **Administrator (`admin`):** Pengelola utama platform yang mengatur akun dosen, memelihara sistem, dan menerbitkan paket tryout SNBT publik.

---

## 2. FUNCTIONAL REQUIREMENTS (FR)

### 2.1 Modul Autentikasi & Otorisasi
* **[FR-01] Registrasi Akun Peserta (Dual Method — OTP Email & Google OAuth):**
  * **Metode 1 (Registrasi Manual + OTP Email):** Pendaftaran dengan `nama`, `email` (unik), dan `password` (minimal 8 karakter, di-hash `bcryptjs` salt rounds ≥ 10). Sistem mengirim **kode OTP 6 digit** ke email pendaftar melalui `nodemailer` dan menyimpan data sementara di `email_verifications` (masa berlaku 5–10 menit, maksimal 5 kali percobaan salah). Akun baru benar-benar masuk ke tabel `users` hanya setelah OTP terverifikasi.
  * **Metode 2 (Registrasi / Masuk via Google — Tanpa OTP):** Pengguna menekan tombol **"Lanjutkan dengan Google"**. Backend memverifikasi Google ID Token via `google-auth-library` (`email_verified === true`), lalu otomatis mendaftarkan akun baru (tanpa OTP dan tanpa password) atau langsung login jika email sudah terdaftar.
  * Role default untuk kedua metode adalah `user`. Pembuatan/peningkatan akun menjadi `dosen` hanya dapat dilakukan oleh `admin`.
* **[FR-02] Login & Penerbitan Token JWT:** Mendukung login email/password maupun login Google, lalu menerbitkan JWT dengan *payload* `{ id, email, role }`. Akun yang terdaftar via Google (`password = null`) diarahkan untuk masuk menggunakan tombol Google.
* **[FR-03] Role-Based Access Control (RBAC 3 Tier):** Middleware backend (`auth.middleware.js` & `role.middleware.js`) serta *Route Guards* frontend (`ProtectedRoute.jsx`, `AdminRoute.jsx`, `DosenRoute.jsx`, `GuestRoute.jsx`) memisahkan hak akses `admin`, `dosen`, dan `user`.

### 2.2 Modul Manajemen Kelas (Dosen & Admin)
* **[FR-04] Pembuatan & CRUD Kelas:** `dosen` atau `admin` dapat membuat kelas baru dengan `nama_kelas`, `deskripsi`, dan sistem otomatis menghasilkan `kode_gabung` unik (contoh: `PWD-8X9K`).
* **[FR-05] Gabung Kelas (`Join Class`):** `user` memasukkan `kode_gabung` di dashboard peserta untuk terdaftar pada tabel `class_members` dan otomatis melihat daftar paket ujian privat milik kelas tersebut.
* **[FR-06] Monitoring Anggota & Nilai Kelas:** `dosen` hanya dapat melihat daftar anggota, riwayat nilai, dan jumlah pelanggaran fokus peserta untuk kelas dan paket yang memiliki `created_by = req.user.id`.

### 2.3 Modul Manajemen Paket & Bank Soal
* **[FR-07] CRUD Paket Tryout & Ujian Kelas:** Pengelola dapat mengatur `judul`, `kategori` (`TPS`, `Literasi`, `Campuran`, `Akademik`), `deskripsi`, `durasi_menit`, `is_published`, `visibility` (`public` / `private`), `class_id` (wajib jika `private`), `max_attempts` (`null` = tak terbatas, atau `1` untuk ujian susulan), `start_time`, `end_time`, dan `show_discussion` (`true`/`false`).
* **[FR-08] Kontrol Visibilitas & Jadwal:** Paket `private` disembunyikan dari katalog publik dan hanya dapat dilihat/dikerjakan oleh anggota `class_id` terkait pada rentang waktu antara `start_time` dan `end_time`.
* **[FR-09] CRUD Bank Soal & Opsi Jawaban:** `admin` (semua paket publik) dan `dosen` (khusus paket buatannya sendiri) dapat mengelola `nomor_urut`, `pertanyaan`, 5 opsi jawaban (`A`–`E`), `kunci_jawaban`, `bobot` (default 1), dan `pembahasan`.

### 2.4 Modul Simulasi Pengerjaan Tryout & Anti-Cheating (Peserta)
* **[FR-10] Katalog & Filter Paket:** Peserta melihat paket `is_published = true` dan `visibility = 'public'`, lengkap dengan pencarian dan filter kategori. Paket ujian susulan diakses melalui menu *"Kelas Saya"*.
* **[FR-11] Inisialisasi Sesi Ujian (`Start Attempt`):** Saat memulai ujian, server memvalidasi:
  1. Jika `visibility = 'private'`, pastikan `user` terdaftar di `class_members` untuk `class_id` paket tersebut.
  2. Jika `start_time` / `end_time` diisi, pastikan waktu server saat ini berada di dalam rentang jadwal.
  3. Jika `max_attempts` diisi, pastikan jumlah `attempts` sebelumnya milik user pada paket tersebut masih `< max_attempts` (kecuali ada sesi `ongoing` yang sedang dilanjutkan).
  Jika lolos, server mencatat `waktu_mulai` (`TIMESTAMP` server), `status = 'ongoing'`, `violation_count = 0`, lalu mengirim daftar soal **tanpa** kunci jawaban dan pembahasan.
* **[FR-12] Penyimpanan Jawaban Asynchronous (Auto-Save):** Setiap klik opsi atau tombol "Ragu-ragu" mengirim `PUT /api/attempts/:id/answer` secara *non-blocking*.
* **[FR-13] Navigasi & Timer Hitung Mundur:** Timer tersinkronisasi dengan `(waktu_mulai + durasi_menit) - waktu_server_sekarang`.
* **[FR-14] Pengiriman Jawaban (Manual & Auto-Submit):** Manual lewat tombol "Selesai Ujian" atau otomatis saat timer mencapai `00:00:00`.
* **[FR-15] Deteksi Meninggalkan Halaman / Pindah Tab (`Anti-Cheating`):** Deteksi `visibilitychange` dan `window.blur` mengirim `POST /api/attempts/:id/violation`. Pelanggaran 1/3 dan 2/3 memunculkan `ViolationModal`; pelanggaran **3/3** langsung mengakhiri ujian (*force auto-submit*, `termination_reason = 'violation_limit'`).

### 2.5 Modul Kalkulasi Skor, Riwayat & Pembahasan
* **[FR-16] Validasi Batas Waktu Server:** Toleransi latensi jaringan maksimal 30 detik saat submit.
* **[FR-17] Kalkulasi Skor Otomatis:** Server mencocokkan `jawaban_user` dengan `kunci_jawaban`, menghitung `jumlah_benar`, `jumlah_salah`, `jumlah_kosong`, serta `skor` akhir.
* **[FR-18] Tampilan Hasil & Kontrol Pembahasan:** Setelah `completed`, peserta selalu melihat status selesai. Jika `show_discussion = true`, peserta dapat melihat skor detail, kunci jawaban, dan pembahasan. Jika `show_discussion = false` (umumnya pada UAS susulan), kunci jawaban dan pembahasan **disembunyikan** dari respons API peserta hingga dosen mengaktifkannya.
* **[FR-19] Riwayat Percobaan:** Daftar seluruh percobaan yang pernah diselesaikan oleh peserta.

---

## 3. NON-FUNCTIONAL REQUIREMENTS & STANDAR INDUSTRI (NFR)

* **[NFR-01] Proteksi JWT & RBAC 3 Tier:** `JWT_SECRET` di `.env`; validasi `role` dan kepemilikan data (`created_by`) mutlak di backend middleware/controller. Interceptor Axios menangani `401` (redirect `/login`) dan `403` (akses ditolak).
* **[NFR-02] Pencegahan XSS:** Hindari `dangerouslySetInnerHTML`; gunakan *escaping* bawaan JSX React.
* **[NFR-03] Kebijakan CORS Ketat:** Whitelist eksplisit dari `CLIENT_URL` di `.env`.
* **[NFR-04] Anti-Cheat Payload & Zero Trust Client:** Payload saat `ongoing` dilarang menyertakan `kunci_jawaban`, `pembahasan`, atau `is_correct`. Saat `completed` dengan `show_discussion = false`, `kunci_jawaban` dan `pembahasan` tetap dilarang dikirim ke `user`.
* **[NFR-05] Keandalan Deteksi Fokus:** *Cooldown/debounce* ≥ 1500 ms pada listener fokus; `violation_count` tersimpan di server.
* **[NFR-06] Standar Operasi Asynchronous:** Seluruh HTTP call memakai `async/await` + `try/catch/finally` dengan tombol mutasi *disabled* saat loading.
* **[NFR-07] Request Paralel & Debounce:** Dashboard memakai `Promise.all([...])`; pencarian memakai debounce 300–400 ms + `AbortController`.
* **[NFR-08] Manajemen 4 State UI Wajib:** `Loading`, `Success`, `Empty`, dan `Error` pada setiap halaman data.
* **[NFR-09] Latensi Penyimpanan Jawaban:** Respons `PUT /api/attempts/:id/answer` maksimal 300 ms.
* **[NFR-10] Idempotensi & Transaksi Atomik:** `upsert` pada constraint unik `(attempt_id, question_id)`; validasi `status === 'ongoing'` dalam transaksi saat submit.
* **[NFR-11] Toleransi Jaringan & Persistensi Lokal:** Toleransi keterlambatan 30 detik; cadangan state sementara di `localStorage` via Zustand.
* **[NFR-12] Responsivitas Antarmuka:** Mobile (375px+) hingga Desktop (1280px+).

---

## 4. SPESIFIKASI HALAMAN & DESAIN ANTARMUKA (UI/UX SITEMAP)

### 4.1 Area Publik & Autentikasi
1. **Landing Page (`/`)**: Navbar `LearnIt`, Hero Section dual-mode (Tryout SNBT & Ujian Kampus), keunggulan platform, pratinjau paket publik, footer.
2. **Login (`/login`) & Registrasi (`/register`)**: `GuestRoute`, tombol **"Lanjutkan dengan Google"** (auto-daftar/login tanpa OTP), form manual email & password (khusus registrasi manual berlanjut ke langkah **Verifikasi OTP 6 Digit** dengan tombol *Kirim Ulang OTP* cooldown 60 detik), serta redirect otomatis sesuai role (`/admin/dashboard`, `/dosen/dashboard`, atau `/dashboard`).

### 4.2 Tampilan Sisi Peserta / Mahasiswa (`role: user`)
1. **Dashboard Peserta (`/dashboard`)**: Statistik ringkasan, kartu *"Lanjutkan Ujian"*, tombol cepat *"Gabung Kelas"*, dan pintasan 3 paket SNBT terbaru.
2. **Katalog Paket Tryout (`/packages`)**: Pencarian & filter kategori khusus paket `public`.
3. **Kelas Saya (`/classes`)**: Form input `kode_gabung` untuk bergabung ke kelas ujian susulan + daftar kelas yang diikuti beserta paket ujian di dalamnya (lengkap dengan status jadwal & sisa percobaan).
4. **Halaman Persiapan Ujian (`/tryout/:packageId/prepare`)**: Detail paket, jadwal (jika ada), batas percobaan, kotak tata tertib anti-pindah tab 3x, dan tombol *"Saya Mengerti & Mulai Kerjakan"*.
5. **Ruang Ujian CBT (`/tryout/:attemptId`)**: Layar penuh tanpa distraksi — Header judul & badge pelanggaran (`0/3`), `CountdownTimer`, `ViolationModal`, `QuestionCard` (70%), dan `QuestionNavigationGrid` (30%).
6. **Halaman Hasil & Pembahasan (`/attempts/:attemptId/result`)**: Banner jika dihentikan karena pelanggaran 3x, kartu skor & statistik, serta `DiscussionAccordion` (hanya tampil jika `show_discussion = true`; jika `false`, tampilkan pesan *"Pembahasan & kunci jawaban disembunyikan oleh pengajar hingga periode ujian selesai"*).
7. **Halaman Riwayat Nilai (`/history`)**: Tabel riwayat seluruh percobaan tryout & ujian kelas.

### 4.3 Tampilan Sisi Dosen (`role: dosen`)
1. **Dashboard Dosen (`/dosen/dashboard`)**: `SidebarDosen` + statistik kelas yang diampu, total soal buatan sendiri, dan aktivitas ujian susulan terbaru.
2. **Manajemen Kelas (`/dosen/classes`)**: Tombol *"+ Buat Kelas Baru"*, daftar kelas dengan **Kode Gabung** (tombol *Salin Kode*), jumlah mahasiswa, dan tombol *Kelola Kelas / Paket*.
3. **Detail Kelas & Peserta (`/dosen/classes/:id`)**: Daftar mahasiswa anggota kelas, daftar paket ujian di kelas tersebut, serta tabel rekap nilai & jumlah pelanggaran fokus peserta.
4. **Manajemen Bank Soal (`/dosen/packages/:id/questions`) & Form Soal**: Antarmuka CRUD soal A–E khusus untuk paket milik dosen tersebut.

### 4.4 Tampilan Sisi Administrator (`role: admin`)
1. **Dashboard Admin (`/admin/dashboard`)**: `SidebarAdmin` + statistik global (total user, dosen, kelas, paket, soal, sesi ujian).
2. **Manajemen Paket Tryout (`/admin/packages`)**: CRUD paket publik (`SNBT`) maupun pemantauan seluruh paket.
3. **Manajemen Bank Soal (`/admin/packages/:id/questions`) & Form Soal**: CRUD soal lengkap.
4. **Manajemen Pengguna (`/admin/users`)**: Tabel pengguna beserta aksi ubah role (`user` $\leftrightarrow$ `dosen`).

---

## 5. DESAIN BASIS DATA (ERD & SKEMA TABEL)

Sistem menggunakan basis data relasional (PostgreSQL / MySQL) dengan **Prisma ORM** terdiri dari **9 entitas utama**:

### 5.1 Kardinalitas Relasi
* `users (1)` $\longrightarrow$ `(M) classes` (`created_by`)
* `classes (1)` $\longrightarrow$ `(M) class_members` $\longleftarrow$ `(1) users`
* `classes (1)` $\longrightarrow$ `(M) packages` (`class_id`, opsional/nullable untuk paket publik)
* `users (1)` $\longrightarrow$ `(M) packages` (`created_by`)
* `users (1)` $\longrightarrow$ `(M) attempts`
* `packages (1)` $\longrightarrow$ `(M) questions`
* `questions (1)` $\longrightarrow$ `(M) options`
* `packages (1)` $\longrightarrow$ `(M) attempts`
* `attempts (1)` $\longrightarrow$ `(M) attempt_answers`

### 5.2 Spesifikasi Kolom Tabel Utama (Perubahan & Tambahan)

#### 1. Tabel `users` (Diperbarui)
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `nama` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(150)` | `UNIQUE`, `NOT NULL`, `INDEX` |
| `password` | `VARCHAR(255)` | `NULLABLE` — Hash bcryptjs (`NULL` jika daftar via Google) |
| `google_id` | `VARCHAR(100)` | `UNIQUE`, `NULLABLE` — Sub ID unik dari Google OAuth |
| `role` | `ENUM('admin', 'dosen', 'user')` | `NOT NULL`, `DEFAULT 'user'` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

#### 1b. Tabel `email_verifications` (BARU — Penyimpanan Sementara OTP Registrasi Manual)
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `user_id` | `BIGINT` | `NULLABLE`, `FOREIGN KEY` $\rightarrow$ `users.id` (`ON DELETE CASCADE`), `INDEX` — Opsional jika verifikasi untuk akun yang sudah ada |
| `nama` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(150)` | `UNIQUE`, `NOT NULL`, `INDEX` — Email pendaftar |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` — Hash bcryptjs |
| `otp_hash` | `VARCHAR(255)` | `NOT NULL` — Hash kode OTP 6 digit |
| `expires_at` | `TIMESTAMP` | `NOT NULL` — Batas waktu kedaluwarsa OTP (5–10 menit) |
| `failed_attempts` | `INT` | `NOT NULL`, `DEFAULT 0` — Batas percobaan salah (maksimal 5) |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |

#### 2. Tabel `classes` (BARU)
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `nama_kelas` | `VARCHAR(150)` | `NOT NULL` — Contoh: *UAS Susulan PWD Kelas A* |
| `deskripsi` | `TEXT` | `NULLABLE` |
| `kode_gabung` | `VARCHAR(20)` | `UNIQUE`, `NOT NULL`, `INDEX` — Contoh: `PWD-8X9K` |
| `created_by` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `users.id` (Dosen/Admin pembuat) |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

#### 3. Tabel `class_members` (BARU)
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `class_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `classes.id` (`ON DELETE CASCADE`) |
| `user_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `users.id` (`ON DELETE CASCADE`) |
| `joined_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |

> **Constraint Unik Wajib:** `UNIQUE(class_id, user_id)` agar mahasiswa tidak bisa bergabung dua kali ke kelas yang sama.

#### 4. Tabel `packages` (Diperbarui)
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `judul` | `VARCHAR(150)` | `NOT NULL` |
| `kategori` | `VARCHAR(50)` | `NOT NULL`, `INDEX` — `'TPS'`, `'Literasi'`, `'Campuran'`, `'Akademik'` |
| `deskripsi` | `TEXT` | `NULLABLE` |
| `durasi_menit` | `INT` | `NOT NULL` |
| `is_published` | `BOOLEAN` | `NOT NULL`, `DEFAULT false`, `INDEX` |
| `visibility` | `ENUM('public', 'private')` | `NOT NULL`, `DEFAULT 'public'`, `INDEX` |
| `class_id` | `BIGINT` | `NULLABLE`, `FOREIGN KEY` $\rightarrow$ `classes.id` (`ON DELETE CASCADE`) |
| `max_attempts` | `INT` | `NULLABLE` — `NULL` = bebas (SNBT), `1` = ujian susulan |
| `start_time` | `TIMESTAMP` | `NULLABLE` — Jadwal mulai buka ujian |
| `end_time` | `TIMESTAMP` | `NULLABLE` — Jadwal tutup ujian |
| `show_discussion` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` — Tampilkan kunci & pembahasan pasca-ujian |
| `created_by` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `users.id` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

*(Tabel `questions`, `options`, `attempts`, dan `attempt_answers` tetap sama seperti spesifikasi v3.1 dengan constraint unik `UNIQUE(attempt_id, question_id)` pada `attempt_answers`.)*

---

## 6. KONTRAK RESTFUL API (API SPECIFICATION)

Format respons standar: `{ success, message, data }`.

### 6.1 Endpoint Autentikasi & User
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register/request-otp` | Publik | `{ nama, email, password }` $\rightarrow$ kirim OTP 6 digit ke email via `nodemailer`. |
| `POST` | `/api/auth/register/verify-otp` | Publik | `{ email, otp }` $\rightarrow$ verifikasi OTP, buat akun di `users` (`role: 'user'`), & terbitkan `{ token, user }`. |
| `POST` | `/api/auth/google` | Publik | `{ credential }` (Google ID Token) $\rightarrow$ verifikasi via Google, auto-register/login tanpa OTP, & terbitkan `{ token, user }`. |
| `POST` | `/api/auth/login` | Publik | `{ email, password }` $\rightarrow$ `{ token, user }`. |
| `GET` | `/api/auth/me` | Auth | Profil user aktif. |
| `GET` | `/api/users` | `admin` | Daftar semua pengguna. |
| `PATCH` | `/api/users/:id/role` | `admin` | Mengubah role pengguna (`user` / `dosen` / `admin`). |

### 6.2 Endpoint Manajemen Kelas (Baru)
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/classes` | `admin`, `dosen`, `user` | `admin`: semua kelas; `dosen`: kelas buatannya; `user`: kelas yang sudah diikuti. |
| `POST` | `/api/classes` | `admin`, `dosen` | Membuat kelas baru & generate `kode_gabung` unik. |
| `GET` | `/api/classes/:id` | `admin`, `dosen`, `user` | Detail kelas, daftar paket di dalamnya, & (untuk admin/dosen pemilik) daftar anggota serta rekap nilai. |
| `PUT` | `/api/classes/:id` | `admin`, `dosen` (pemilik) | Edit info kelas. |
| `DELETE` | `/api/classes/:id` | `admin`, `dosen` (pemilik) | Hapus kelas beserta relasinya. |
| `POST` | `/api/classes/join` | `user` | Body: `{ kode_gabung }`. Memasukkan mahasiswa ke `class_members`. |

### 6.3 Endpoint Manajemen Paket & Bank Soal
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/packages` | Publik / Auth | Query `?kategori=&search=`. Jika `user`/publik, hanya mengembalikan `is_published = true` & `visibility = 'public'`. |
| `POST` | `/api/packages` | `admin`, `dosen` | Membuat paket (`dosen` otomatis `visibility = 'private'` & wajib `class_id` miliknya). |
| `PUT` | `/api/packages/:id` | `admin`, `dosen` (pemilik) | Edit paket, jadwal, `max_attempts`, atau `show_discussion`. |
| `DELETE` | `/api/packages/:id` | `admin`, `dosen` (pemilik) | Hapus paket. |
| `GET` | `/api/packages/:id/questions` | `admin`, `dosen` (pemilik) | Mengambil soal lengkap + kunci + pembahasan. |
| `POST` | `/api/packages/:id/questions` | `admin`, `dosen` (pemilik) | Tambah butir soal. |
| `PUT` | `/api/questions/:id` | `admin`, `dosen` (pemilik) | Update butir soal. |
| `DELETE` | `/api/questions/:id` | `admin`, `dosen` (pemilik) | Hapus butir soal. |

### 6.4 Endpoint Sesi Tryout, Pelanggaran & Riwayat
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/packages/:id/start` | `user` | Validasi akses kelas (jika `private`), jadwal (`start_time`/`end_time`), dan `max_attempts`. Mengembalikan soal **TANPA** kunci & pembahasan. |
| `PUT` | `/api/attempts/:id/answer` | `user` | *Upsert* `{ question_id, jawaban_user, is_doubtful }`. |
| `POST` | `/api/attempts/:id/violation` | `user` | Tambah `violation_count`. Jika `>= 3`, langsung *force auto-submit* & kunci status `completed`. |
| `POST` | `/api/attempts/:id/submit` | `user` | Validasi waktu server + kalkulasi skor + kunci status `completed`. |
| `GET` | `/api/attempts/history` | `user` | Daftar riwayat percobaan milik user login. |
| `GET` | `/api/attempts/:id/result` | `user` | Mengembalikan hasil ujian. **Jika `show_discussion === false`, jangan sertakan `kunci_jawaban` dan `pembahasan`.** |

---

## 7. PANDUAN PEMBUATAN DIAGRAM MANUAL (BLUEPRINT DIAGRAM)

* **Aktor 1: Peserta / Mahasiswa (`user`)** — Registrasi/Login, Lihat Katalog SNBT, Gabung Kelas via Kode, Mengerjakan CBT (include: *auto-save*, ragu-ragu, deteksi pelanggaran 3x, submit), Lihat Hasil & Riwayat.
* **Aktor 2: Dosen / Pengajar (`dosen`)** — Login Dosen, Buat & Kelola Kelas (generate kode gabung), Kelola Paket Ujian Privat (jadwal, `max_attempts`, `show_discussion`), Kelola Bank Soal di Kelasnya, Pantau Nilai & Pelanggaran Mahasiswa.
* **Aktor 3: Administrator (`admin`)** — Login Admin, Kelola Seluruh Pengguna & Penetapan Role `dosen`, Kelola Paket SNBT Publik, Kelola Bank Soal, Monitor Statistik Global.

---

## 8. STRUKTUR DIREKTORI MONOREPO (TERKUNCI)

```text
LearnIt-PWD2026/
├── LEARNIT_MASTER_SPEC.md          # Dokumen acuan utama v4.0 ini
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma           # Definisi 9 model + index + @@unique
│   │   └── seed.js                 # Data awal admin, dosen, contoh kelas & SNBT
│   └── src/
│       ├── config/
│       │   ├── cors.js
│       │   ├── database.js
│       │   └── jwt.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── class.controller.js # BARU: CRUD Kelas & Join via kode
│       │   ├── package.controller.js
│       │   ├── question.controller.js
│       │   └── attempt.controller.js
│       ├── middlewares/
│       │   ├── auth.middleware.js
│       │   ├── role.middleware.js  # Update: Support admin, dosen, user
│       │   ├── validate.middleware.js
│       │   └── error.middleware.js
│       ├── services/
│       │   ├── scoreCalculator.service.js
│       │   └── timerValidator.service.js
│       ├── routes/
│       │   ├── index.js
│       │   ├── auth.routes.js
│       │   ├── user.routes.js      # BARU: Manage user & role
│       │   ├── class.routes.js     # BARU: Route kelas
│       │   ├── package.routes.js
│       │   ├── question.routes.js
│       │   └── attempt.routes.js
│       ├── utils/
│       │   ├── response.util.js
│       │   ├── hash.util.js
│       │   └── email.util.js       # BARU: Helper nodemailer untuk kirim OTP email
│       └── index.js
└── frontend/
    ├── public/
    │   └── favicon.ico
    └── src/
        ├── assets/images/
        ├── components/
        │   ├── common/             # Navbar, SidebarAdmin, SidebarDosen, Footer, LoadingSpinner, ConfirmModal, AlertBanner
        │   ├── guards/             # ProtectedRoute, AdminRoute, DosenRoute, GuestRoute
        │   └── exam/               # CountdownTimer, QuestionCard, QuestionNavigationGrid, DoubtfulButton, DiscussionAccordion, ViolationModal
        ├── hooks/                  # useFocusDetector.js
        ├── pages/
        │   ├── public/             # LandingPage, NotFoundPage
        │   ├── auth/               # LoginPage, RegisterPage
        │   ├── user/               # UserDashboardPage, PackageCatalogPage, MyClassesPage, ExamPreparationPage, ExamRoomPage, ExamResultPage, ScoreHistoryPage
        │   ├── dosen/              # DosenDashboardPage, ManageClassesPage, ClassDetailPage, DosenQuestionsPage, DosenQuestionFormPage
        │   └── admin/              # AdminDashboardPage, ManagePackagesPage, ManageQuestionsPage, QuestionFormPage, ManageUsersPage
        ├── services/               # api.js, auth.service.js, class.service.js, package.service.js, question.service.js, attempt.service.js
        ├── store/                  # useAuthStore.js, useExamStore.js
        ├── utils/                  # formatTime.js, formatDate.js
        ├── App.jsx
        ├── index.css
        └── main.jsx