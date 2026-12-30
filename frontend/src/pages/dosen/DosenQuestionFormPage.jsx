import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import SidebarDosen from '../../components/common/SidebarDosen';
import api from '../../services/api';

const optionLabels = ['A', 'B', 'C', 'D', 'E'];

const createEmptyOptions = () =>
  optionLabels.map((label) => ({ label, teks_opsi: '' }));

export default function DosenQuestionFormPage() {
  const { id: packageId, questionId } = useParams();
  const isEdit = Boolean(questionId);
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [nomorUrut, setNomorUrut] = useState(1);
  const [pertanyaan, setPertanyaan] = useState('');
  const [options, setOptions] = useState(createEmptyOptions);
  const [kunciJawaban, setKunciJawaban] = useState('A');
  const [bobot, setBobot] = useState(1);
  const [pembahasan, setPembahasan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    const stateQ = location.state?.question;
    if (stateQ) {
      setNomorUrut(stateQ.nomor_urut ?? 1);
      setPertanyaan(stateQ.pertanyaan || '');
      setKunciJawaban(stateQ.kunci_jawaban || 'A');
      setBobot(stateQ.bobot ?? 1);
      setPembahasan(stateQ.pembahasan || '');

      if (Array.isArray(stateQ.options) && stateQ.options.length > 0) {
        setOptions(
          optionLabels.map((label) => {
            const found = stateQ.options.find(
              (o) => (o.label ?? o.kode_opsi) === label
            );
            return {
              label,
              teks_opsi: found?.teks ?? found?.teks_opsi ?? found?.text ?? '',
            };
          })
        );
      }
    }
  }, [isEdit, location.state]);

  const handleOptionChange = (label, value) => {
    setOptions((prev) =>
      prev.map((opt) =>
        opt.label === label ? { ...opt, teks_opsi: value } : opt
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pertanyaan.trim()) {
      setError('Teks pertanyaan wajib diisi.');
      return;
    }

    const emptyOpt = options.find((opt) => !opt.teks_opsi.trim());
    if (emptyOpt) {
      setError(`Opsi ${emptyOpt.label} wajib diisi.`);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        nomor_urut: Number(nomorUrut) || 1,
        pertanyaan: pertanyaan.trim(),
        kunci_jawaban: kunciJawaban,
        bobot: Number(bobot) || 1,
        pembahasan: pembahasan.trim() || null,
        options: options.map((opt) => ({
            label: opt.label,
            teks: opt.teks_opsi.trim(),
            teks_opsi: opt.teks_opsi.trim(),
        })),
      };

      if (isEdit) {
        await api.put(`/questions/${questionId}`, payload);
      } else {
        await api.post(`/packages/${packageId}/questions`, payload);
      }

      navigate(`/dosen/packages/${packageId}/questions`);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menyimpan soal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      <SidebarDosen isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-surface px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-ink lg:hidden"
            >
              ☰
            </button>
            <Link
              to={`/dosen/packages/${packageId}/questions`}
              className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-slate-50"
            >
              ← Kembali
            </Link>
            <h1 className="truncate text-lg font-bold text-ink lg:text-xl">
              {isEdit ? 'Edit Soal' : 'Tambah Soal Baru'}
            </h1>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <form
            onSubmit={handleSubmit}
            className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm lg:p-6"
          >
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Nomor Urut
                </label>
                <input
                  type="number"
                  min={1}
                  value={nomorUrut}
                  onChange={(e) => setNomorUrut(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Kunci Jawaban
                </label>
                <select
                  value={kunciJawaban}
                  onChange={(e) => setKunciJawaban(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface px-3.5 py-2 text-sm outline-none focus:border-primary"
                >
                  {optionLabels.map((lbl) => (
                    <option key={lbl} value={lbl}>
                      Opsi {lbl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Bobot Nilai
                </label>
                <input
                  type="number"
                  min={1}
                  value={bobot}
                  onChange={(e) => setBobot(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Pertanyaan <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={pertanyaan}
                onChange={(e) => setPertanyaan(e.target.value)}
                placeholder="Tuliskan isi pertanyaan di sini..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-ink">
                Opsi Jawaban (A–E) <span className="text-rose-500">*</span>
              </p>
              {options.map((opt) => (
                <div key={opt.label} className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                      kunciJawaban === opt.label
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-canvas text-ink-muted'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <input
                    type="text"
                    value={opt.teks_opsi}
                    onChange={(e) =>
                      handleOptionChange(opt.label, e.target.value)
                    }
                    placeholder={`Teks pilihan ${opt.label}`}
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary"
                    required
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Pembahasan (Opsional)
              </label>
              <textarea
                rows={3}
                value={pembahasan}
                onChange={(e) => setPembahasan(e.target.value)}
                placeholder="Tuliskan penjelasan jawaban benar..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Link
                to={`/dosen/packages/${packageId}/questions`}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
              >
                {submitting
                  ? 'Menyimpan...'
                  : isEdit
                  ? 'Simpan Perubahan'
                  : 'Simpan Soal'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}