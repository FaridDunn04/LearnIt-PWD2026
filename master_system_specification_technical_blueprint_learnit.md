# MASTER SYSTEM SPECIFICATION & TECHNICAL BLUEPRINT
**Proyek:** LearnIt — Platform Tryout & Latihan Soal Persiapan SNBT  
**Versi Dokumen:** 3.1 (Production-Grade Baseline, Anti-Cheat Behavioral Security & AI Agent Guardrails)  
**Arsitektur:** Decoupled Monorepo (RESTful API Backend + Single Page Application Frontend)  
**Repositori:** `https://github.com/FaridDunn04/LearnIt-PWD2026.git`

> **PANDUAN PATEN UNTUK AI AGENT & TIM DEVELOPER (STRICT GUARDRAILS)**
> Dokumen ini adalah **Single Source of Truth** untuk pengembangan aplikasi **LearnIt**. Sebelum membuat file baru, mengubah kode, atau memodifikasi skema database, **AI Agent dan Developer WAJIB mematuhi aturan mutlak di bawah ini**:
> 1. **Penulisan Brand:** Gunakan penulisan **`LearnIt`** (`L` kapital, `I` kapital) secara konsisten di seluruh UI, dokumentasi, dan pesan sistem.
> 2. **Arsitektur & Stack Terkunci:** Dilarang mengganti stack yang sudah ditetapkan:
>    * `backend/`: Node.js, Express.js (RESTful API), Prisma ORM v6, `jsonwebtoken`, `bcryptjs`.
>    * `frontend/`: React (Vite), Tailwind CSS, Axios, React Router DOM, Zustand.
> 3. **Zero Trust & Keamanan Ujian:** Endpoint saat ujian berlangsung (`status = 'ongoing'`) **HARAM** mengirimkan `kunci_jawaban` dan `pembahasan` ke browser. Perhitungan skor, validasi batas waktu, dan pencatatan jumlah pelanggaran (`violation_count`) mutlak disimpan dan diverifikasi di *backend*.
> 4. **Aturan Anti-Cheating (Tab/Focus Loss):** Peserta yang meninggalkan halaman ujian / berpindah tab / keluar browser maksimal **3 kali** akan langsung dihentikan ujiannya (*force auto-submit*). Hitungan pelanggaran wajib tersimpan di database agar tidak ter-reset saat *refresh* halaman.
> 5. **Standar Keamanan & Kualitas Kode:** Seluruh endpoint sensitif wajib dilindungi middleware JWT & RBAC; CORS menggunakan *whitelist* eksplisit; konsumsi API di frontend wajib menggunakan `async/await` dengan `try/catch/finally` dan menangani **4 State UI** (`loading`, `success`, `empty`, `error`).
> 6. **Idempotensi & Integritas Data:** Operasi simpan jawaban dan submit ujian wajib bersifat *idempoten* dan atomik agar aman dari klik ganda atau gangguan jaringan.
> 7. **Konsistensi Struktur Folder:** Dilarang membuat struktur folder liar di luar peta direktori pada **Bab 8**.

---

## 1. PENDAHULUAN & GAMBARAN UMUM SISTEM

### 1.1 Latar Belakang & Tujuan Proyek
**LearnIt** adalah aplikasi web interaktif berbasis simulasi *Computer-Based Test* (CBT) yang dirancang untuk membantu calon mahasiswa mempersiapkan Seleksi Nasional Berdasarkan Tes (SNBT). Sistem menyediakan pengalaman pengerjaan soal secara *real-time* tanpa memuat ulang halaman (*zero page reload*), dilengkapi manajemen waktu ketat berbasis server, sistem deteksi anti-kecurangan (*anti-tab switch*), penandaan soal ragu-ragu, penyimpanan jawaban *asynchronous*, kalkulasi skor otomatis, serta analisis pembahasan pasca-ujian.

### 1.2 Ruang Lingkup Sistem (*System Scope*)
1. **Area Publik:** Informasi platform, alur kerja simulasi SNBT, pratinjau paket tryout, dan gerbang autentikasi.
2. **Area Peserta (`role: user`):** Katalog & filter paket tryout, halaman tata tertib persiapan ujian, ruang simulasi ujian CBT interaktif dengan proteksi anti-pindah halaman, *auto-save* jawaban asinkron, ringkasan statistik performa, serta riwayat nilai dan pembahasan lengkap.
3. **Area Administrator (`role: admin`):** Dashboard statistik sistem, manajemen pengguna, manajemen paket tryout (publikasi/draft), serta manajemen bank soal lengkap dengan opsi jawaban A–E, bobot nilai, kunci jawaban, dan pembahasan.

### 1.3 Karakteristik Pengguna (*User Personas*)
* **Peserta (`user`):** Siswa SMA/SMK/MA atau *gap year* pejuang SNBT. Membutuhkan antarmuka ujian yang responsif, bebas gangguan, indikator sisa waktu yang akurat, serta pembahasan soal yang jelas setelah ujian selesai.
* **Administrator (`admin`):** Pengelola konten edukasi/tutor. Membutuhkan antarmuka CRUD yang cepat, terstruktur, dan aman untuk menyusun paket soal, mengatur durasi, menetapkan kunci jawaban, dan memantau aktivitas peserta.

---

## 2. FUNCTIONAL REQUIREMENTS (FR)

### 2.1 Modul Autentikasi & Otorisasi
* **[FR-01] Registrasi Akun Peserta:** Sistem menyediakan formulir pendaftaran dengan input `nama`, `email` (unik), dan `password` (minimal 8 karakter). Password wajib di-hash menggunakan `bcryptjs` (salt rounds $\ge 10$) sebelum disimpan ke database. Role default saat registrasi adalah `user`.
* **[FR-02] Login & Penerbitan Token JWT:** Sistem memvalidasi kredensial pengguna dan menghasilkan JSON Web Token (JWT) yang memuat *payload* `{ id, email, role }` dengan masa berlaku tertentu (*expiration*).
* **[FR-03] Role-Based Access Control (RBAC):** Middleware backend (`auth.middleware.js` & `role.middleware.js`) serta *Route Guards* di frontend (`ProtectedRoute.jsx`, `AdminRoute.jsx`, `GuestRoute.jsx`) memisahkan hak akses berdasarkan peran (`admin` vs `user`).

### 2.2 Modul Manajemen Paket & Bank Soal (Admin)
* **[FR-04] CRUD Paket Tryout:** Admin dapat membuat, melihat, mengubah, dan menghapus paket tryout dengan atribut `judul`, `kategori` (`TPS`, `Literasi`, `Campuran`), `deskripsi`, `durasi_menit`, dan status publikasi (`is_published`).
* **[FR-05] Kontrol Publikasi Paket:** Paket dengan status `is_published = false` hanya tampil di panel Admin dan disembunyikan dari katalog Peserta.
* **[FR-06] CRUD Bank Soal & Opsi Jawaban:** Admin dapat menambahkan, mengubah, dan menghapus butir soal di dalam paket tertentu lengkap dengan `nomor_urut`, teks `pertanyaan`, 5 opsi jawaban (`A`, `B`, `C`, `D`, `E`), satu `kunci_jawaban` valid, `bobot` poin (default 1), dan teks `pembahasan`.

### 2.3 Modul Simulasi Pengerjaan Tryout & Anti-Cheating (Peserta)
* **[FR-07] Katalog & Filter Paket:** Peserta dapat melihat daftar paket aktif (`is_published = true`), mencari berdasarkan kata kunci, serta memfilter berdasarkan kategori subtes.
* **[FR-08] Inisialisasi Sesi Ujian (`Start Attempt`):** Ketika peserta memulai ujian, server mencatat `waktu_mulai` (`TIMESTAMP` server saat ini) dengan status `ongoing` dan `violation_count = 0`, lalu mengembalikan daftar soal **tanpa** kunci jawaban dan pembahasan. Jika peserta masih memiliki sesi `ongoing` pada paket yang sama, sistem melanjutkan sesi tersebut beserta sisa hitungan pelanggarannya.
* **[FR-09] Penyimpanan Jawaban Asynchronous (Auto-Save):** Setiap kali peserta memilih opsi jawaban atau menekan tombol "Ragu-ragu" (`is_doubtful`), frontend mengirimkan request `PUT` ke server secara asinkron (*non-blocking*) tanpa me-refresh halaman.
* **[FR-10] Navigasi & Timer Hitung Mundur:** Ruang ujian menampilkan sisa waktu mundur secara *real-time* yang disinkronkan dengan selisih `(waktu_mulai + durasi_menit) - waktu_server_sekarang`, serta panel navigasi nomor soal dengan kode warna status.
* **[FR-11] Pengiriman Jawaban (Manual & Auto-Submit):** Peserta dapat menekan tombol "Selesai Ujian" secara manual. Jika timer mencapai `00:00:00`, sistem secara otomatis memicu proses *submit* lembar jawaban ke server.
* **[FR-12] Deteksi Meninggalkan Halaman / Pindah Tab (`Anti-Cheating`):** Selama sesi ujian berstatus `ongoing`, sistem mendeteksi apabila peserta keluar dari halaman ujian, berpindah tab browser (`visibilitychange`), atau meminimalkan/berpindah aplikasi (`window.blur`). Setiap kali terdeteksi:
  1. Sistem mengirimkan laporan pelanggaran ke server (`POST /api/attempts/:id/violation`) untuk menambah `violation_count` di database.
  2. Pada **pelanggaran ke-1 dan ke-2**, sistem menampilkan modal peringatan tegas (*"Peringatan Pelanggaran (1/3) / (2/3): Anda terdeteksi meninggalkan halaman ujian. Jika dilakukan 3 kali, ujian akan otomatis dihentikan!"*).
* **[FR-13] Penghentian Otomatis Ujian Akibat Pelanggaran (Batas 3 Kali):** Apabila peserta terdeteksi meninggalkan halaman ujian atau membuka tab/browser lain sebanyak **3 kali** (`violation_count >= 3`), sistem langsung mengakhiri sesi ujian secara otomatis (*force auto-submit*), menghitung skor berdasarkan jawaban terakhir yang tersimpan, mengubah status menjadi `completed`, dan mengarahkan peserta ke halaman hasil ujian dengan keterangan bahwa sesi dihentikan karena melewati batas pelanggaran.

### 2.4 Modul Kalkulasi Skor, Riwayat & Pembahasan
* **[FR-14] Validasi Batas Waktu Server:** Saat endpoint `submit` dipanggil, server memvalidasi apakah waktu saat ini $\le (\text{waktu\_mulai} + \text{durasi\_menit} + 30\text{ detik toleransi latensi})$.
* **[FR-15] Kalkulasi Skor Otomatis:** Server mencocokkan seluruh `jawaban_user` dengan `kunci_jawaban` berdasarkan `question_id`, menghitung total `jumlah_benar`, `jumlah_salah`, dan `jumlah_kosong`, menjumlahkan `bobot` dari setiap soal yang benar menjadi `skor` akhir, lalu mengubah status menjadi `completed`.
* **[FR-16] Tampilan Hasil & Pembahasan:** Setelah ujian berstatus `completed`, peserta dapat melihat skor akhir, statistik jawaban benar/salah/kosong, jumlah pelanggaran yang tercatat, serta membuka kunci jawaban dan teks pembahasan untuk setiap soal.
* **[FR-17] Riwayat Percobaan:** Peserta dapat mengakses daftar seluruh percobaan tryout yang pernah diselesaikan beserta tanggal pengerjaan dan skornya.

---

## 3. NON-FUNCTIONAL REQUIREMENTS & STANDAR INDUSTRI (NFR)

Bagian ini mengunci standar keamanan, kualitas kode *asynchronous*, dan ketangguhan arsitektur aplikasi:

### 3.1 Keamanan Aplikasi (*Application Security*)
* **[NFR-01] Proteksi JWT & RBAC Berlapis:**
  * *Secret key* JWT wajib disimpan di environment variable (`JWT_SECRET` di `.env`) dan tidak pernah ditulis langsung di kode sumber.
  * Validasi peran (`admin` vs `user`) wajib ditegakkan di *backend middleware* pada setiap rute terproteksi, tidak hanya mengandalkan penyembunyian tombol di UI.
  * Interceptor Axios di frontend wajib menangkap status `401 Unauthorized` (menghapus token kedaluwarsa & mengarahkan ke `/login`) dan `403 Forbidden` (menampilkan peringatan akses ditolak).
* **[NFR-02] Pencegahan XSS (*Cross-Site Scripting*):**
  * Seluruh data dari API dan input pengguna dirender secara aman menggunakan mekanisme *escaping* bawaan JSX React (`{data}`).
  * Penggunaan `dangerouslySetInnerHTML` dilarang keras kecuali konten telah melalui proses sanitasi HTML yang ketat.
* **[NFR-03] Kebijakan CORS Ketat (*Whitelist Origin*):**
  * Konfigurasi CORS di Express (`config/cors.js`) dilarang menggunakan *wildcard* (`*`) pada lingkungan produksi. Server hanya mengizinkan origin frontend yang terdaftar secara eksplisit di `.env` (`CLIENT_URL`) dan menangani *preflight request* (`OPTIONS`) dengan benar.
* **[NFR-04] Anti-Cheat Payload & Zero Trust Client:**
  * Payload API saat ujian berstatus `ongoing` dilarang menyertakan kolom `kunci_jawaban`, `pembahasan`, dan `is_correct`.
  * Seluruh input body dari client wajib divalidasi di backend melalui `validate.middleware.js` sebelum menyentuh database.
* **[NFR-05] Keandalan Deteksi Fokus & Anti-Bypass:**
  * Event listener deteksi perpindahan halaman (`visibilitychange` dan `blur`) wajib dilengkapi mekanisme *cooldown/debounce* ($\ge 1500\text{ ms}$) agar satu kali perpindahan tab tidak memicu dua kali hitungan pelanggaran secara bersamaan.
  * Counter pelanggaran (`violation_count`) disimpan di server (`attempts.violation_count`) sehingga melakukan *refresh* halaman (`F5`) tidak akan menghapus catatan pelanggaran peserta.

### 3.2 Kualitas Kode, Performa & UX (*Frontend & API Quality*)
* **[NFR-06] Standar Operasi Asynchronous:**
  * Seluruh komunikasi HTTP wajib menggunakan pola `async / await` dengan blok `try / catch / finally`.
  * Tombol aksi yang memicu mutasi data (Login, Simpan Soal, Submit Ujian) wajib dinonaktifkan (`disabled = true`) saat request berlangsung dan wajib diaktifkan kembali di dalam blok `finally` untuk mencegah tombol macet saat terjadi error.
* **[NFR-07] Request Paralel & Pembatalan Request Usang:**
  * Halaman dashboard yang membutuhkan beberapa data independen sekaligus (misalnya statistik + daftar paket terbaru) wajib dimuat secara paralel menggunakan `await Promise.all([...])` untuk meminimalkan waktu muat.
  * Fitur pencarian dan filter paket wajib menerapkan teknik **debounce (300–400 ms)** serta **`AbortController`** untuk membatalkan request lama dan mencegah *race condition*.
* **[NFR-08] Manajemen Empat State UI Wajib:**
  * Setiap halaman atau komponen yang mengambil data dari API wajib menangani dan menampilkan 4 kondisi secara jelas: **Loading** (spinner/skeleton), **Success** (data terender), **Empty** (pesan informatif saat data kosong), dan **Error** (pesan spesifik sesuai kode HTTP + tombol "Coba Lagi"). Tidak boleh ada layar putih kosong tanpa keterangan.
* **[NFR-09] Latensi Penyimpanan Jawaban:**
  * Waktu respons endpoint `PUT /api/attempts/:id/answer` maksimal **300 ms** agar perpindahan antar-nomor soal berlangsung mulus (*zero lag*).

### 3.3 Ketangguhan Sistem & Integritas Data (*Resilience & Data Integrity*)
* **[NFR-10] Idempotensi & Transaksi Atomik:**
  * Penyimpanan jawaban (`PUT /api/attempts/:id/answer`) wajib menggunakan operasi atomik `upsert` berdasarkan constraint unik `(attempt_id, question_id)` sehingga pengiriman berulang akibat koneksi tidak stabil tidak menimbulkan duplikasi baris.
  * Endpoint `POST /api/attempts/:id/submit` wajib memeriksa kondisi `status === 'ongoing'` di dalam transaksi database untuk mencegah *double submission* dan kalkulasi skor ganda.
* **[NFR-11] Toleransi Jaringan & Persistensi Lokal:**
  * Server memberikan toleransi keterlambatan jaringan sebesar **30 detik** saat proses *auto-submit* berakhirnya waktu ujian.
  * State lembar jawaban di Zustand disinkronkan dengan penyimpanan lokal (`localStorage`) sebagai cadangan sementara apabila koneksi internet peserta terputus sesaat di tengah ujian.
* **[NFR-12] Responsivitas Antarmuka:**
  * Seluruh halaman publik, peserta, dan admin responsif pada layar desktop (`1280px` ke atas) maupun perangkat mobile/tablet (`375px` ke atas).

---

## 4. SPESIFIKASI HALAMAN & DESAIN ANTARMUKA (UI/UX SITEMAP)

Bagian ini menjadi acuan baku bagi tim Frontend dalam membangun komponen dan tata letak setiap halaman:

### 4.1 Area Publik & Autentikasi
1. **Landing Page (`/`)**
   * **Akses:** Publik (Semua pengunjung).
   * **Komponen Utama:** Navbar (Logo `LearnIt`, tombol Masuk & Daftar), Hero Section (Headline persiapan SNBT, ilustrasi, tombol CTA *"Mulai Tryout Sekarang"*), Bagian Keunggulan Platform (Simulasi CBT Real-time, Sistem Anti-Curang, Pembahasan Lengkap, Analisis Skor), Pratinjau Paket Tryout Populer, dan Footer.
2. **Halaman Login (`/login`) & Registrasi (`/register`)**
   * **Akses:** Publik (`GuestRoute` — pengguna yang sudah login otomatis dialihkan ke dashboard sesuai rolenya).
   * **Komponen Utama:** Form terpusat dengan validasi input *client-side*, indikator *loading* pada tombol submit, pesan error spesifik (misal: *"Email atau password salah"*), serta pengalihan otomatis ke `/admin/dashboard` (jika `admin`) atau `/dashboard` (jika `user`).

### 4.2 Tampilan Sisi Peserta (`role: user`)
1. **Dashboard Peserta (`/dashboard`)**
   * **Tata Letak:** Navbar Peserta + Konten Utama.
   * **Komponen & Data:** Banner sapaan pengguna; 3 Kartu Statistik Ringkasan (*Total Tryout Selesai*, *Rata-rata Skor*, *Skor Tertinggi*); Bagian *"Lanjutkan Ujian"* (muncul jika ada sesi berstatus `ongoing`); serta daftar pintasan 3 Paket Tryout Terbaru.
2. **Katalog Paket Tryout (`/packages`)**
   * **Komponen & Data:** Input pencarian (*debounced*), Tab Filter Kategori (`Semua`, `TPS`, `Literasi`, `Campuran`), dan Grid Kartu Paket. Setiap kartu menampilkan judul paket, badge kategori, jumlah soal, durasi pengerjaan (menit), deskripsi singkat, dan tombol *"Mulai Tryout"*.
3. **Halaman Persiapan Ujian (`/tryout/:packageId/prepare`)**
   * **Komponen & Data:** Ringkasan detail paket yang dipilih, **Kotak Peringatan Tata Tertib Ujian** (menjelaskan aturan *auto-submit* waktu habis, fungsi tombol ragu-ragu, serta **larangan keras keluar browser / berpindah tab maksimal 3 kali**), dan tombol konfirmasi *"Saya Mengerti & Mulai Kerjakan"* yang memanggil `POST /api/packages/:id/start`.
4. **Ruang Ujian CBT (`/tryout/:attemptId`) — *Layar Penuh Tanpa Distraksi***
   * **Header Ujian:** Judul paket dan badge indikator pelanggaran (`Peringatan: 0/3`) di sisi kiri; Penunjuk sisa waktu hitung mundur (`CountdownTimer`) dengan peringatan warna merah saat sisa waktu $< 5\text{ menit}$ di sisi kanan.
   * **Modal Peringatan Pelanggaran (`ViolationModal`):** Pop-up berlatar merah/kuning yang langsung muncul setiap kali peserta kembali ke halaman ujian setelah terdeteksi keluar tab/browser, menampilkan pesan peringatan keras dan jumlah sisa kesempatan (`1/3` atau `2/3`).
   * **Panel Kiri (70% lebar layar — `QuestionCard`):** Nomor soal aktif, teks pertanyaan, daftar opsi pilihan ganda **A, B, C, D, E** yang dapat diklik, serta bar navigasi bawah berisi tombol *"Sebelumnya"*, tombol penanda *"Ragu-ragu"* (Kuning), dan tombol *"Selanjutnya"*.
   * **Panel Kanan (30% lebar layar — `QuestionNavigationGrid`):** Grid kotak nomor soal (`1` s.d. `N`) dengan kode warna status:
     * **Hijau:** Sudah dijawab.
     * **Kuning:** Ditandai ragu-ragu.
     * **Abu-abu:** Belum dijawab (kosong).
     * **Border Tebal:** Nomor soal yang sedang aktif dibuka.
   * **Aksi Akhir:** Tombol *"Selesai & Kumpulkan Jawaban"* yang memunculkan modal konfirmasi (`ConfirmModal`) sebelum memanggil endpoint submit.
5. **Halaman Hasil & Pembahasan (`/attempts/:attemptId/result`)**
   * **Komponen & Data:** Banner informasi jika ujian berakhir akibat batas pelanggaran 3 kali; Kartu Skor Utama (`skor` akhir); Ringkasan Statistik (Jumlah Benar, Jumlah Salah, Jumlah Kosong, Jumlah Pelanggaran Fokus, Waktu Pengerjaan); serta daftar akordeon/kartu pembahasan per nomor soal (`DiscussionAccordion`) yang menampilkan pertanyaan, jawaban peserta, kunci jawaban benar, status benar/salah, dan teks pembahasan lengkap.
6. **Halaman Riwayat Nilai (`/history`)**
   * **Komponen & Data:** Tabel responsif berisi daftar seluruh percobaan tryout yang telah selesai (`status = 'completed'`), mencakup nama paket, kategori, tanggal pengerjaan, jumlah pelanggaran, skor akhir, dan tombol aksi *"Lihat Pembahasan"*.

### 4.3 Tampilan Sisi Administrator (`role: admin`)
1. **Dashboard Admin (`/admin/dashboard`)**
   * **Tata Letak:** `SidebarAdmin` tetap di sisi kiri + Area Konten Utama di sisi kanan.
   * **Komponen & Data:** 4 Kartu Statistik Sistem (*Total Peserta Terdaftar*, *Total Paket Tryout*, *Total Butir Soal*, *Total Sesi Ujian Dikerjakan*), serta tabel aktivitas pengerjaan tryout terbaru oleh peserta (termasuk status pelanggaran jika ada).
2. **Manajemen Paket Tryout (`/admin/packages`)**
   * **Komponen & Data:** Tombol *"+ Tambah Paket Baru"*, tabel daftar paket tryout dengan kolom Judul, Kategori, Durasi, Jumlah Soal, Toggle/Badge Status Publikasi (`Published` / `Draft`), serta tombol aksi (*Kelola Soal*, *Edit Paket*, *Hapus Paket* dengan konfirmasi).
3. **Manajemen Bank Soal (`/admin/packages/:id/questions`)**
   * **Komponen & Data:** Header informasi paket aktif, tombol *"+ Tambah Soal"*, dan daftar butir soal terurut berdasarkan `nomor_urut`. Setiap item menampilkan cuplikan pertanyaan, badge kunci jawaban, bobot poin, serta tombol *Edit* dan *Hapus*.
4. **Form Tambah / Edit Soal (`/admin/packages/:id/questions/new` & `.../edit`)**
   * **Komponen & Data:** Formulir terstruktur berisi input `nomor_urut`, textarea `pertanyaan`, 5 kolom input teks opsi jawaban (`A`, `B`, `C`, `D`, `E`), dropdown/radio pemilihan `kunci_jawaban`, input angka `bobot`, dan textarea `pembahasan`.
5. **Manajemen Pengguna (`/admin/users`)**
   * **Komponen & Data:** Tabel daftar pengguna terdaftar (Nama, Email, Role, Tanggal Bergabung, Jumlah Tryout Dikerjakan) untuk pemantauan akun peserta dan admin.

---

## 5. DESAIN BASIS DATA (ERD & SKEMA TABEL)

Sistem menggunakan basis data relasional (PostgreSQL / MySQL) yang dikelola melalui **Prisma ORM** dengan 6 entitas utama:

### 5.1 Kardinalitas Relasi
* `users (1)` $\longrightarrow$ `(M) packages` : Satu Admin dapat membuat banyak paket tryout (`created_by`).
* `users (1)` $\longrightarrow$ `(M) attempts` : Satu Peserta dapat memiliki banyak riwayat percobaan tryout.
* `packages (1)` $\longrightarrow$ `(M) questions` : Satu paket tryout terdiri dari banyak butir soal.
* `questions (1)` $\longrightarrow$ `(M) options` : Satu butir soal memiliki tepat 5 pilihan jawaban (`A` sampai `E`).
* `packages (1)` $\longrightarrow$ `(M) attempts` : Satu paket tryout dapat dikerjakan dalam banyak percobaan.
* `attempts (1)` $\longrightarrow$ `(M) attempt_answers` : Satu sesi percobaan menyimpan banyak catatan jawaban per soal.

### 5.2 Spesifikasi Kolom & Constraint Tabel

#### 1. Tabel `users`
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `nama` | `VARCHAR(100)` | `NOT NULL` — Nama lengkap pengguna |
| `email` | `VARCHAR(150)` | `UNIQUE`, `NOT NULL`, `INDEX` — Email login |
| `password` | `VARCHAR(255)` | `NOT NULL` — Hash bcryptjs |
| `role` | `ENUM('admin', 'user')` | `NOT NULL`, `DEFAULT 'user'` — Hak akses |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

#### 2. Tabel `packages`
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `judul` | `VARCHAR(150)` | `NOT NULL` — Contoh: *Tryout Akbar SNBT #1* |
| `kategori` | `VARCHAR(50)` | `NOT NULL`, `INDEX` — `'TPS'`, `'Literasi'`, `'Campuran'` |
| `deskripsi` | `TEXT` | `NULLABLE` — Deskripsi singkat paket |
| `durasi_menit` | `INT` | `NOT NULL` — Batas waktu pengerjaan dalam menit |
| `is_published` | `BOOLEAN` | `NOT NULL`, `DEFAULT false`, `INDEX` — Status tayang |
| `created_by` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `users.id` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

#### 3. Tabel `questions`
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `package_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `packages.id` (`ON DELETE CASCADE`), `INDEX` |
| `nomor_urut` | `INT` | `NOT NULL` — Urutan tampil soal dalam paket |
| `pertanyaan` | `TEXT` | `NOT NULL` — Teks butir soal |
| `kunci_jawaban` | `CHAR(1)` | `NOT NULL` — `'A'`, `'B'`, `'C'`, `'D'`, atau `'E'` |
| `pembahasan` | `TEXT` | `NULLABLE` — Penjelasan penyelesaian soal |
| `bobot` | `INT` | `NOT NULL`, `DEFAULT 1` — Poin nilai soal |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

#### 4. Tabel `options`
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `question_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `questions.id` (`ON DELETE CASCADE`), `INDEX` |
| `label` | `CHAR(1)` | `NOT NULL` — `'A'`, `'B'`, `'C'`, `'D'`, atau `'E'` |
| `teks` | `TEXT` | `NOT NULL` — Isi pilihan jawaban |

#### 5. Tabel `attempts`
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `user_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `users.id`, `INDEX` |
| `package_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `packages.id`, `INDEX` |
| `waktu_mulai` | `TIMESTAMP` | `NOT NULL` — Waktu server saat ujian dimulai |
| `waktu_selesai` | `TIMESTAMP` | `NULLABLE` — Waktu server saat ujian dikumpulkan |
| `status` | `ENUM('ongoing', 'completed')` | `NOT NULL`, `DEFAULT 'ongoing'` |
| `violation_count` | `INT` | `NOT NULL`, `DEFAULT 0` — Jumlah pelanggaran keluar halaman (maksimal 3) |
| `termination_reason` | `VARCHAR(50)` | `NULLABLE` — `'manual'`, `'timeout'`, atau `'violation_limit'` |
| `jumlah_benar` | `INT` | `NOT NULL`, `DEFAULT 0` |
| `jumlah_salah` | `INT` | `NOT NULL`, `DEFAULT 0` |
| `jumlah_kosong` | `INT` | `NOT NULL`, `DEFAULT 0` |
| `skor` | `DECIMAL(5,2)` | `NOT NULL`, `DEFAULT 0.00` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` |

#### 6. Tabel `attempt_answers`
| Kolom | Tipe Data | Constraint & Keterangan |
| :--- | :--- | :--- |
| `id` | `BIGINT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `attempt_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `attempts.id` (`ON DELETE CASCADE`) |
| `question_id` | `BIGINT` | `FOREIGN KEY` $\rightarrow$ `questions.id` (`ON DELETE CASCADE`) |
| `jawaban_user` | `CHAR(1)` | `NULLABLE` — `'A'`–`'E'` atau `NULL` jika kosong |
| `is_doubtful` | `BOOLEAN` | `NOT NULL`, `DEFAULT false` — Status tombol Ragu-ragu |
| `is_correct` | `BOOLEAN` | `NULLABLE` — Diisi saat kalkulasi skor selesai |

> **Constraint Unik Wajib:** `UNIQUE(attempt_id, question_id)` (`@@unique([attemptId, questionId])` pada Prisma) untuk menjamin operasi *upsert* jawaban bersifat idempoten.

---

## 6. KONTRAK RESTFUL API (API SPECIFICATION)

Seluruh respons API menggunakan format JSON terstandar (`response.util.js`):
```json
{
  "success": true,
  "message": "Pesan deskriptif",
  "data": {}
}
```

### 6.1 Endpoint Autentikasi
| Method | Endpoint | Akses | Request Body / Params | Respons Sukses |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik | `{ nama, email, password }` | `201 Created` + data user |
| `POST` | `/api/auth/login` | Publik | `{ email, password }` | `200 OK` + `{ token, user }` |
| `GET` | `/api/auth/me` | Auth (`user`/`admin`) | Header `Authorization: Bearer <token>` | `200 OK` + profil user aktif |

### 6.2 Endpoint Manajemen Paket & Bank Soal
| Method | Endpoint | Akses | Keterangan & Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/packages` | Publik / Auth | Query `?kategori=&search=`. Jika `user`/publik, hanya mengembalikan `is_published = true`. |
| `POST` | `/api/packages` | `admin` | Membuat paket baru: `{ judul, kategori, deskripsi, durasi_menit, is_published }`. |
| `PUT` | `/api/packages/:id` | `admin` | Memperbarui data atau status publikasi paket tryout. |
| `DELETE` | `/api/packages/:id` | `admin` | Menghapus paket tryout beserta soal di dalamnya. |
| `GET` | `/api/packages/:id/questions` | `admin` | Mengambil seluruh butir soal dalam paket lengkap dengan opsi A–E, kunci jawaban, dan pembahasan. |
| `POST` | `/api/packages/:id/questions` | `admin` | Menambah soal baru: `{ nomor_urut, pertanyaan, kunci_jawaban, pembahasan, bobot, options: [{ label, teks }] }`. |
| `PUT` | `/api/questions/:id` | `admin` | Memperbarui butir soal dan opsi jawabannya. |
| `DELETE` | `/api/questions/:id` | `admin` | Menghapus butir soal. |

### 6.3 Endpoint Sesi Tryout, Pelanggaran, Jawaban & Riwayat (Peserta)
| Method | Endpoint | Akses | Keterangan & Logika Server |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/packages/:id/start` | `user` | Membuat sesi `attempts` baru (`waktu_mulai = now()`, `status = 'ongoing'`, `violation_count = 0`) atau mengembalikan sesi `ongoing` yang belum selesai. Mengembalikan daftar soal **TANPA** `kunci_jawaban` dan `pembahasan`. |
| `PUT` | `/api/attempts/:id/answer` | `user` | Body: `{ question_id, jawaban_user, is_doubtful }`. Memvalidasi kepemilikan `user_id`, status `ongoing`, dan sisa waktu, lalu melakukan `upsert` ke `attempt_answers`. |
| `POST` | `/api/attempts/:id/violation` | `user` | Mencatat pelanggaran keluar tab/browser (`violation_count + 1`). Jika `violation_count >= 3`, server langsung memanggil `scoreCalculator.service.js`, mengubah status menjadi `'completed'` (`termination_reason = 'violation_limit'`), dan mengembalikan `{ violation_count, is_terminated: true }`. Jika `< 3`, mengembalikan `{ violation_count, is_terminated: false }`. |
| `POST` | `/api/attempts/:id/submit` | `user` | Body opsional: `{ reason: 'manual' | 'timeout' }`. Memvalidasi waktu server ($\le \text{waktu\_mulai} + \text{durasi} + 30\text{ detik}$), menjalankan `scoreCalculator.service.js`, mengunci status menjadi `'completed'`, dan mengembalikan hasil akhir. |
| `GET` | `/api/attempts/history` | `user` | Mengambil daftar riwayat seluruh percobaan milik peserta yang sedang login. |
| `GET` | `/api/attempts/:id/result` | `user` | Hanya dapat diakses jika `status === 'completed'`. Mengembalikan skor, statistik benar/salah/kosong, `violation_count`, `termination_reason`, serta seluruh soal lengkap dengan `kunci_jawaban` dan `pembahasan`. |

---

## 7. PANDUAN PEMBUATAN DIAGRAM MANUAL (BLUEPRINT DIAGRAM)

Gunakan spesifikasi alur di bawah ini untuk menggambar diagram sistem secara manual pada aplikasi diagram pilihanmu (Draw.io / StarUML / Lucidchart):

### 7.1 Use Case Diagram
* **Aktor 1: Peserta (`user`)**
  * Melakukan Registrasi & Login
  * Melihat Katalog & Filter Paket Tryout
  * Mengerjakan Simulasi Tryout CBT *(include: Simpan Jawaban Otomatis, Tandai Ragu-ragu, Deteksi Pelanggaran Fokus, Submit Jawaban)*
  * Melihat Skor Akhir & Pembahasan Soal
  * Melihat Riwayat Nilai Tryout
* **Aktor 2: Administrator (`admin`)**
  * Login Admin
  * Mengelola Paket Tryout (CRUD & Publikasi)
  * Mengelola Bank Soal & Opsi Jawaban (CRUD)
  * Melihat Statistik Sistem & Daftar Pengguna

### 7.2 Activity Diagram — Alur Pengerjaan Tryout CBT & Anti-Cheating
1. **[Peserta]** Memilih paket tryout, membaca aturan larangan keluar halaman di halaman Persiapan, dan menekan tombol *"Mulai Kerjakan"*.
2. **[Sistem]** Mengecek apakah ada sesi `ongoing` untuk paket tersebut.
   * *Jika Ya:* Muat sesi lama beserta jawaban tersimpan dan `violation_count` terakhir.
   * *Jika Tidak:* Buat record `attempts` baru dengan `waktu_mulai = waktu server sekarang` dan `violation_count = 0`.
3. **[Sistem]** Menampilkan ruang ujian CBT, menjalankan *countdown timer*, mengaktifkan listener deteksi fokus (`visibilitychange` & `blur`), dan merender soal tanpa kunci jawaban.
4. **[Percabangan Monitoring Fokus - Selama Ujian Berlangsung]:**
   * *Apakah peserta terdeteksi meninggalkan tab / keluar browser?*
     * *Jika Ya:* Kirim `POST /violation` ke server $\rightarrow$ `violation_count` bertambah 1.
       * *Cek apakah `violation_count >= 3`?*
         * *Jika Ya:* Langsung hentikan ujian (*force auto-submit*), hitung skor, ubah status ke `completed`, dan arahkan ke halaman Hasil Ujian dengan notifikasi pelanggaran batas maksimal.
         * *Jika Tidak (1/3 atau 2/3):* Tampilkan modal peringatan keras di layar peserta dan lanjutkan ujian.
5. **[Peserta]** Memilih opsi jawaban (A–E) atau menekan tombol *"Ragu-ragu"*.
6. **[Sistem]** Mengirimkan request `PUT /answer` secara *asynchronous* di latar belakang tanpa memuat ulang halaman.
7. **[Percabangan Penyelesaian Ujian]:**
   * *Apakah waktu habis (`00:00:00`)?* $\rightarrow$ Sistem otomatis memicu proses *submit* (`reason: 'timeout'`).
   * *Apakah peserta menekan tombol "Selesai Ujian"?* $\rightarrow$ Tampilkan modal konfirmasi $\rightarrow$ Peserta konfirmasi $\rightarrow$ Picu proses *submit* (`reason: 'manual'`).
   * *Jika Tidak keduanya:* Kembali ke langkah 4/5.
8. **[Sistem]** Memvalidasi batas waktu di server, menghitung skor otomatis (`scoreCalculator`), mengubah status menjadi `completed`, dan mengarahkan peserta ke halaman Hasil & Pembahasan.

### 7.3 Sequence Diagram — Deteksi Pelanggaran & Validasi Skor (`Violation / Submit`)
1. `ExamRoomPage (Frontend)` $\rightarrow$ `POST /api/attempts/:id/violation (Backend Controller)`: Terpicu otomatis saat browser mendeteksi `visibilitychange` / `blur` (dengan cooldown 1.5 detik).
2. `Controller` $\rightarrow$ `authMiddleware & roleMiddleware`: Memverifikasi token JWT dan memastikan role adalah `user`.
3. `Controller` $\rightarrow$ `Prisma ORM (Database)`: Menambah nilai `violation_count` pada tabel `attempts` untuk `attempt_id` terkait.
4. `Controller` $\rightarrow$ **Evaluasi Batas Pelanggaran:**
   * *Jika `violation_count < 3`:* Mengembalikan `200 OK` `{ violation_count, is_terminated: false }` $\rightarrow$ Frontend memunculkan `ViolationModal` peringatan.
   * *Jika `violation_count >= 3`:* Controller memanggil `scoreCalculator.service` untuk mencocokkan jawaban, menghitung skor, dan mengunci status `attempts` menjadi `'completed'` (`termination_reason = 'violation_limit'`), lalu mengembalikan `200 OK` `{ is_terminated: true }` $\rightarrow$ Frontend langsung mengarahkan peserta ke `/attempts/:id/result`.

---

## 8. STRUKTUR DIREKTORI MONOREPO (TERKUNCI)

Setiap penambahan file kode wajib ditempatkan sesuai struktur hierarki berikut:

```text
LearnIt-PWD2026/
├── LEARNIT_MASTER_SPEC.md          # Dokumen acuan utama ini
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma           # Definisi 6 model + index + @@unique
│   │   └── seed.js                 # Data awal akun admin & contoh paket SNBT
│   └── src/
│       ├── config/
│       │   ├── cors.js             # Whitelist origin frontend
│       │   ├── database.js         # Instance PrismaClient
│       │   └── jwt.js              # Konfigurasi secret & expiry token
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── package.controller.js
│       │   ├── question.controller.js
│       │   └── attempt.controller.js
│       ├── middlewares/
│       │   ├── auth.middleware.js  # Verifikasi Bearer JWT
│       │   ├── role.middleware.js  # Pengecekan RBAC (admin / user)
│       │   ├── validate.middleware.js # Validasi payload request
│       │   └── error.middleware.js # Global error handler terstruktur
│       ├── services/
│       │   ├── scoreCalculator.service.js
│       │   └── timerValidator.service.js
│       ├── routes/
│       │   ├── index.js
│       │   ├── auth.routes.js
│       │   ├── package.routes.js
│       │   ├── question.routes.js
│       │   └── attempt.routes.js
│       ├── utils/
│       │   ├── response.util.js    # Format standar JSON response
│       │   └── hash.util.js        # Helper bcryptjs
│       └── index.js                # Entry point Express server
└── frontend/
    ├── public/
    │   └── favicon.ico
    └── src/
        ├── assets/images/
        ├── components/
        │   ├── common/             # Navbar, SidebarAdmin, Footer, LoadingSpinner, ConfirmModal, AlertBanner
        │   ├── guards/             # ProtectedRoute, AdminRoute, GuestRoute
        │   └── exam/               # CountdownTimer, QuestionCard, QuestionNavigationGrid, DoubtfulButton, DiscussionAccordion, ViolationModal
        ├── hooks/                  # useFocusDetector.js (Hook deteksi visibilitychange & blur + cooldown)
        ├── pages/
        │   ├── public/             # LandingPage, NotFoundPage
        │   ├── auth/               # LoginPage, RegisterPage
        │   ├── user/               # UserDashboardPage, PackageCatalogPage, ExamPreparationPage, ExamRoomPage, ExamResultPage, ScoreHistoryPage
        │   └── admin/              # AdminDashboardPage, ManagePackagesPage, ManageQuestionsPage, QuestionFormPage, ManageUsersPage
        ├── services/               # api.js (Axios instance + interceptors), auth.service.js, package.service.js, question.service.js, attempt.service.js
        ├── store/                  # useAuthStore.js, useExamStore.js (Zustand)
        ├── utils/                  # formatTime.js, formatDate.js
        ├── App.jsx
        ├── index.css
        └── main.jsx
```