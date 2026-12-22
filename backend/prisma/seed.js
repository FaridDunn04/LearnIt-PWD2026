require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const SEED_PACKAGES = [
  {
    judul: 'Tryout Akbar SNBT #1',
    kategori: 'Campuran',
    deskripsi: 'Simulasi lengkap TPS dan Literasi Bahasa untuk persiapan SNBT.',
    durasi_menit: 120,
    is_published: true,
    visibility: 'public',
    max_attempts: null,
    show_discussion: true,
    questions: [
      {
        nomor_urut: 1,
        pertanyaan:
          'Jika semua mahasiswa baru mengikuti orientasi, dan sebagian peserta orientasi mendapat modul panduan, manakah simpulan yang paling tepat?',
        kunci_jawaban: 'C',
        pembahasan:
          'Karena semua mahasiswa baru mengikuti orientasi dan hanya sebagian peserta orientasi yang mendapat modul, maka sebagian mahasiswa baru belum tentu mendapat modul, namun pasti mengikuti orientasi.',
        bobot: 1,
        options: [
          { label: 'A', teks: 'Semua mahasiswa baru pasti mendapat modul panduan.' },
          { label: 'B', teks: 'Tidak ada mahasiswa baru yang mendapat modul panduan.' },
          { label: 'C', teks: 'Semua mahasiswa baru mengikuti orientasi.' },
          { label: 'D', teks: 'Sebagian mahasiswa baru tidak mengikuti orientasi.' },
          { label: 'E', teks: 'Hanya mahasiswa baru yang boleh ikut orientasi.' },
        ],
      },
      {
        nomor_urut: 2,
        pertanyaan:
          'Diketahui barisan bilangan: 3, 6, 11, 18, 27, ... Bilangan berikutnya pada pola tersebut adalah ...',
        kunci_jawaban: 'B',
        pembahasan:
          'Selisih antar suku berturut-turut adalah +3, +5, +7, +9. Maka selisih berikutnya adalah +11, sehingga 27 + 11 = 38.',
        bobot: 1,
        options: [
          { label: 'A', teks: '36' },
          { label: 'B', teks: '38' },
          { label: 'C', teks: '39' },
          { label: 'D', teks: '40' },
          { label: 'E', teks: '42' },
        ],
      },
      {
        nomor_urut: 3,
        pertanyaan:
          'Sebuah toko memberikan diskon 20% untuk sebuah buku yang harga awalnya Rp100.000. Jika pembeli juga mendapat potongan tambahan Rp10.000 setelah diskon, berapa total yang harus dibayar?',
        kunci_jawaban: 'D',
        pembahasan:
          'Harga setelah diskon 20% = Rp100.000 - Rp20.000 = Rp80.000. Dikurangi potongan tambahan Rp10.000 menjadi Rp70.000.',
        bobot: 1,
        options: [
          { label: 'A', teks: 'Rp55.000' },
          { label: 'B', teks: 'Rp60.000' },
          { label: 'C', teks: 'Rp65.000' },
          { label: 'D', teks: 'Rp70.000' },
          { label: 'E', teks: 'Rp75.000' },
        ],
      },
    ],
  },
  {
    judul: 'Latihan Intensif TPS - Penalaran Umum',
    kategori: 'TPS',
    deskripsi: 'Paket latihan fokus pada penalaran deduktif, induktif, dan kuantitatif.',
    durasi_menit: 60,
    is_published: true,
    visibility: 'public',
    max_attempts: null,
    show_discussion: true,
    questions: [
      {
        nomor_urut: 1,
        pertanyaan:
          'Jika hari ini hujan, maka jalanan licin. Hari ini jalanan tidak licin. Simpulan yang sah adalah ...',
        kunci_jawaban: 'A',
        pembahasan:
          'Berdasarkan modus tollens: jika p -> q dan ~q, maka ~p. Jadi hari ini tidak hujan.',
        bobot: 1,
        options: [
          { label: 'A', teks: 'Hari ini tidak hujan.' },
          { label: 'B', teks: 'Hari ini hujan ringan.' },
          { label: 'C', teks: 'Jalanan sedang diperbaiki.' },
          { label: 'D', teks: 'Besok tidak akan hujan.' },
          { label: 'E', teks: 'Tidak dapat disimpulkan.' },
        ],
      },
      {
        nomor_urut: 2,
        pertanyaan: 'Nilai dari (15 × 4) - (36 ÷ 6) adalah ...',
        kunci_jawaban: 'C',
        pembahasan: '(15 × 4) = 60, lalu (36 ÷ 6) = 6. Maka 60 - 6 = 54.',
        bobot: 1,
        options: [
          { label: 'A', teks: '48' },
          { label: 'B', teks: '52' },
          { label: 'C', teks: '54' },
          { label: 'D', teks: '56' },
          { label: 'E', teks: '60' },
        ],
      },
    ],
  },
];

const PRIVATE_EXAM_PACKAGE = {
  judul: 'UAS Susulan Pemrograman Web Dasar',
  kategori: 'Akademik',
  deskripsi: 'Ujian susulan tertutup khusus mahasiswa kelas PWD-A (maksimal 1 kali percobaan).',
  durasi_menit: 90,
  is_published: true,
  visibility: 'private',
  max_attempts: 1,
  show_discussion: false,
  questions: [
    {
      nomor_urut: 1,
      pertanyaan:
        'Kode status HTTP manakah yang paling tepat dikembalikan server ketika pengguna berhasil login tetapi tidak memiliki hak akses (role) ke suatu endpoint?',
      kunci_jawaban: 'C',
      pembahasan:
        '401 Unauthorized untuk token tidak valid/belum login, sedangkan 403 Forbidden untuk pengguna terautentikasi yang tidak punya izin role.',
      bobot: 50,
      options: [
        { label: 'A', teks: '400 Bad Request' },
        { label: 'B', teks: '401 Unauthorized' },
        { label: 'C', teks: '403 Forbidden' },
        { label: 'D', teks: '404 Not Found' },
        { label: 'E', teks: '500 Internal Server Error' },
      ],
    },
    {
      nomor_urut: 2,
      pertanyaan:
        'Di Prisma ORM, mekanisme apa yang membuat operasi query standar aman dari serangan SQL Injection?',
      kunci_jawaban: 'B',
      pembahasan:
        'Prisma menggunakan parameterized queries (prepared statements) yang memisahkan perintah SQL dari nilai input pengguna.',
      bobot: 50,
      options: [
        { label: 'A', teks: 'Menyimpan password dengan bcryptjs' },
        { label: 'B', teks: 'Parameterized queries / prepared statements' },
        { label: 'C', teks: 'Mengaktifkan CORS wildcard' },
        { label: 'D', teks: 'Menghapus header X-Powered-By' },
        { label: 'E', teks: 'Menggunakan localStorage di browser' },
      ],
    },
  ],
};

async function main() {
  const adminPassword = await bcrypt.hash('admin12345', 10);
  const dosenPassword = await bcrypt.hash('dosen12345', 10);
  const userPassword = await bcrypt.hash('peserta12345', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@learnit.id' },
    update: {},
    create: {
      nama: 'Admin LearnIt',
      email: 'admin@learnit.id',
      password: adminPassword,
      role: 'admin',
    },
  });

  const dosen = await prisma.user.upsert({
    where: { email: 'dosen@learnit.id' },
    update: {},
    create: {
      nama: 'Dosen Pengampu PWD',
      email: 'dosen@learnit.id',
      password: dosenPassword,
      role: 'dosen',
    },
  });

  const peserta = await prisma.user.upsert({
    where: { email: 'peserta@learnit.id' },
    update: {},
    create: {
      nama: 'Peserta SNBT',
      email: 'peserta@learnit.id',
      password: userPassword,
      role: 'user',
    },
  });

  // Mahasiswa tambahan (belum gabung kelas) untuk mengetes POST /api/classes/join
  await prisma.user.upsert({
    where: { email: 'mahasiswa@learnit.id' },
    update: {},
    create: {
      nama: 'Mahasiswa Uji Join',
      email: 'mahasiswa@learnit.id',
      password: userPassword,
      role: 'user',
    },
  });

  // Paket SNBT Publik
  for (const pkg of SEED_PACKAGES) {
    const existing = await prisma.package.findFirst({
      where: { judul: pkg.judul },
    });

    if (existing) continue;

    await prisma.package.create({
      data: {
        judul: pkg.judul,
        kategori: pkg.kategori,
        deskripsi: pkg.deskripsi,
        durasi_menit: pkg.durasi_menit,
        is_published: pkg.is_published,
        visibility: pkg.visibility,
        max_attempts: pkg.max_attempts,
        show_discussion: pkg.show_discussion,
        created_by: admin.id,
        questions: {
          create: pkg.questions.map((q) => ({
            nomor_urut: q.nomor_urut,
            pertanyaan: q.pertanyaan,
            kunci_jawaban: q.kunci_jawaban,
            pembahasan: q.pembahasan,
            bobot: q.bobot,
            options: {
              create: q.options,
            },
          })),
        },
      },
    });
  }

  // Kelas contoh milik Dosen + Keanggotaan + Paket Ujian Susulan Privat
  const kelas = await prisma.class.upsert({
    where: { kode_gabung: 'PWD-8X9K' },
    update: {},
    create: {
      nama_kelas: 'UAS Susulan PWD Kelas A',
      deskripsi: 'Kelas khusus ujian susulan mata kuliah Pemrograman Web Dasar.',
      kode_gabung: 'PWD-8X9K',
      created_by: dosen.id,
    },
  });

  await prisma.classMember.upsert({
    where: {
      class_id_user_id: {
        class_id: kelas.id,
        user_id: peserta.id,
      },
    },
    update: {},
    create: {
      class_id: kelas.id,
      user_id: peserta.id,
    },
  });

  const existingPrivatePkg = await prisma.package.findFirst({
    where: { judul: PRIVATE_EXAM_PACKAGE.judul },
  });

  if (!existingPrivatePkg) {
    const now = new Date();
    const startTime = new Date(now.getTime() - 60 * 60 * 1000); // aktif sejak 1 jam lalu
    const endTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // berlaku 7 hari ke depan

    await prisma.package.create({
      data: {
        judul: PRIVATE_EXAM_PACKAGE.judul,
        kategori: PRIVATE_EXAM_PACKAGE.kategori,
        deskripsi: PRIVATE_EXAM_PACKAGE.deskripsi,
        durasi_menit: PRIVATE_EXAM_PACKAGE.durasi_menit,
        is_published: PRIVATE_EXAM_PACKAGE.is_published,
        visibility: PRIVATE_EXAM_PACKAGE.visibility,
        class_id: kelas.id,
        max_attempts: PRIVATE_EXAM_PACKAGE.max_attempts,
        start_time: startTime,
        end_time: endTime,
        show_discussion: PRIVATE_EXAM_PACKAGE.show_discussion,
        created_by: dosen.id,
        questions: {
          create: PRIVATE_EXAM_PACKAGE.questions.map((q) => ({
            nomor_urut: q.nomor_urut,
            pertanyaan: q.pertanyaan,
            kunci_jawaban: q.kunci_jawaban,
            pembahasan: q.pembahasan,
            bobot: q.bobot,
            options: {
              create: q.options,
            },
          })),
        },
      },
    });
  }

  console.log('Seed data LearnIt v4.0 berhasil dimasukkan.');
}

main()
  .catch((err) => {
    console.error('Gagal menjalankan seeder:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });