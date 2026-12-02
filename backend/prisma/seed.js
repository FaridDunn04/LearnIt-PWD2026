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

async function main() {
  const adminPassword = await bcrypt.hash('admin12345', 10);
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

  await prisma.user.upsert({
    where: { email: 'peserta@learnit.id' },
    update: {},
    create: {
      nama: 'Peserta SNBT',
      email: 'peserta@learnit.id',
      password: userPassword,
      role: 'user',
    },
  });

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

  console.log('Seed data LearnIt berhasil dimasukkan.');
}

main()
  .catch((err) => {
    console.error('Gagal menjalankan seeder:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
