import { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import UserLayout from '../../components/layouts/UserLayout';

const FAQ_ITEMS = [
  {
    q: 'Bagaimana cara mengerjakan Tryout SNBT atau Ujian Kelas?',
    a: 'Untuk tryout SNBT publik, buka menu Katalog Tryout lalu pilih paket yang diinginkan. Untuk ujian susulan/kelas, buka menu Kelas Saya dan pastikan kamu sudah tergabung di kelas tersebut.',
  },
  {
    q: 'Apa yang terjadi jika saya berpindah tab atau keluar halaman saat ujian?',
    a: 'Sistem Anti-Cheat akan mencatat pelanggaran fokus. Pelanggaran ke-1 dan ke-2 memunculkan peringatan, sedangkan pelanggaran ke-3 (3/3) akan langsung menghentikan dan mengumpulkan ujian secara otomatis.',
  },
  {
    q: 'Apakah jawaban saya hilang jika koneksi terputus atau halaman di-refresh?',
    a: 'Tidak. Setiap kali kamu memilih opsi jawaban atau menekan tombol Ragu-ragu, jawaban langsung tersimpan otomatis ke server, dan sisa waktu tetap berjalan sesuai waktu server.',
  },
  {
    q: 'Saya daftar menggunakan akun Google, bisakah login memakai password?',
    a: 'Bisa. Buka Pengaturan Akun dari menu profil di kanan atas, lalu buat password manual pada kartu Buat Password Manual. Setelah itu kamu bisa login lewat Google maupun email dan password.',
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <UserLayout>
      <section className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1B22A6] bg-[#FFFCDE] border border-amber-200 px-3.5 py-1 rounded-full mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          Pusat Bantuan
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          Bantuan &amp; FAQ
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1.5 max-w-2xl">
          Pertanyaan yang sering diajukan seputar penggunaan platform CBT LearnIt.
        </p>
      </section>

      <div className="space-y-4 max-w-3xl mb-12">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F7FAFF]/70 transition"
              >
                <span className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#456AFF] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </UserLayout>
  );
}
