import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Save, Calendar, Users, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import {
  AdminBadge,
  AdminButton,
  AdminConfirmDialog,
  AdminErrorCard,
  AdminField,
  AdminGlassCard,
  AdminIconButton,
  AdminMediaField,
  AdminModal,
  AdminPageHeader,
  AdminSkeleton,
  AdminToggle,
} from './dashboard/AdminPrimitives';

function toDateTimeLocal(val?: string): string {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const PpdbSectionAdmin: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [namaSistem, setNamaSistem] = useState('SIMPMB 2026');
  const [tahunAjaran, setTahunAjaran] = useState('2026/2027');
  const [isActive, setIsActive] = useState(true);
  const [tanggalPengumuman, setTanggalPengumuman] = useState('');
  const [batasDaftarUlang, setBatasDaftarUlang] = useState('');
  const [nomorSk, setNomorSk] = useState('');
  const [namaSk, setNamaSk] = useState('');
  const [brosurUrl, setBrosurUrl] = useState('');
  const [jalur, setJalur] = useState<any[]>([]);
  const [kontakPanitia, setKontakPanitia] = useState<{ nama: string; noHp: string }[]>([]);

  const [brosurLightbox, setBrosurLightbox] = useState<string | null>(null);
  const [confirmRemoveJalurIdx, setConfirmRemoveJalurIdx] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const d = await adminDashboardApi.getPpdb();
      if (!d) return;
      setNamaSistem(d.namaSistem || 'SIMPMB 2026');
      setTahunAjaran(d.tahunAjaran || '2026/2027');
      setIsActive(Boolean(d.isActive ?? true));
      setTanggalPengumuman(d.tanggalPengumuman || '');
      setBatasDaftarUlang(d.batasDaftarUlang || '');
      setNomorSk(d.nomorSk || '');
      setNamaSk(d.namaSk || '');
      setBrosurUrl(d.brosurUrl || '');
      setJalur(Array.isArray(d.jalur) ? d.jalur : []);
      setKontakPanitia(Array.isArray(d.kontakPanitia) ? d.kontakPanitia : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat pengaturan PPDB / PMB.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addJalur = () => {
    setJalur((prev) => [
      ...prev,
      {
        id: `jalur-${Date.now()}`,
        namaJalur: 'REGULER',
        kuota: 100,
        nilaiMinimum: 70,
        jadwalBuka: '',
        jadwalTutup: '',
        persyaratan: 'SKL/Ijazah;Kartu Keluarga;Akta Kelahiran',
        deskripsi: 'Jalur penerimaan murid baru MAN 2 Lombok Timur.',
        isActive: true,
      },
    ]);
  };

  const updateJalur = (idx: number, field: string, value: any) => {
    setJalur((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminDashboardApi.savePpdb({
        namaSistem,
        tahunAjaran,
        isActive,
        tanggalPengumuman,
        batasDaftarUlang,
        nomorSk,
        namaSk,
        brosurUrl,
        jalur,
        kontakPanitia,
      });
      toast.success('Pengaturan Info PPDB / PMB berhasil disimpan.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan info PPDB.');
    } finally {
      setSaving(false);
    }
  };

  const totalKuota = jalur.reduce((sum, j) => sum + Number(j.kuota || 0), 0);

  if (loading) return <AdminSkeleton rows={5} />;
  if (loadError) return <AdminErrorCard message={loadError} onRetry={load} />;

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <AdminPageHeader
        title="Kelola Info PPDB / PMB (/ppdb)"
        description="Atur informasi jalur pendaftaran, brosur, jadwal pengumuman, SK, dan kontak panitia PMB."
        icon={GraduationCap}
        tintBg="bg-emerald-100/80 text-emerald-700"
        badge={
          <AdminBadge tone={isActive ? 'emerald' : 'slate'}>
            {isActive ? 'Aktif' : 'Nonaktif'}
          </AdminBadge>
        }
        action={
          <AdminButton type="submit" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan PPDB'}
          </AdminButton>
        }
      />

      {/* Bento Ringkasan Cepat PMB */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Tahun Ajaran', value: tahunAjaran || '-', cls: 'bg-violet-50/85 text-violet-700' },
          { label: 'Jalur Dibuka', value: `${jalur.filter((j) => j.isActive !== false).length} / ${jalur.length}`, cls: 'bg-sky-50/85 text-sky-700' },
          { label: 'Total Daya Tampung', value: `${totalKuota} Kursi`, cls: 'bg-emerald-50/85 text-emerald-700' },
          { label: 'Kontak Panitia', value: `${kontakPanitia.length} Orang`, cls: 'bg-orange-50/85 text-orange-700' },
        ].map((stat) => (
          <div key={stat.label} className={`mw-glass-card rounded-2xl p-3.5 ${stat.cls}`}>
            <p className="text-[11px] font-semibold opacity-80 truncate">{stat.label}</p>
            <p className="text-base sm:text-lg font-heading font-bold tabular-nums mt-0.5 truncate">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Pengaturan Umum PPDB */}
      <AdminGlassCard className="space-y-4">
        <div className="pb-2.5 border-b border-indigo-100/80">
          <h3 className="text-sm font-heading font-bold text-slate-900">Informasi Umum &amp; Brosur</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AdminField label="Nama Sistem PMB" htmlFor="ppdb-nama-sistem">
            <input
              id="ppdb-nama-sistem"
              type="text"
              value={namaSistem}
              onChange={(e) => setNamaSistem(e.target.value)}
              className="mw-input"
            />
          </AdminField>

          <AdminField label="Tahun Ajaran" htmlFor="ppdb-tahun-ajaran">
            <input
              id="ppdb-tahun-ajaran"
              type="text"
              value={tahunAjaran}
              onChange={(e) => setTahunAjaran(e.target.value)}
              className="mw-input"
            />
          </AdminField>

          <AdminField label="Status Popup & Halaman PMB" htmlFor="ppdb-is-active">
            <select
              id="ppdb-is-active"
              value={isActive ? 'true' : 'false'}
              onChange={(e) => setIsActive(e.target.value === 'true')}
              className="mw-input"
            >
              <option value="true">Aktif (Ditampilkan)</option>
              <option value="false">Nonaktif</option>
            </select>
          </AdminField>

          <AdminField
            label="Tanggal Pengumuman Kelulusan"
            htmlFor="ppdb-tgl-pengumuman"
            helperText="Pilih lewat pemilih tanggal atau tulis format ISO."
            rightSlot={
              <input
                type="datetime-local"
                aria-label="Pemilih tanggal pengumuman"
                value={toDateTimeLocal(tanggalPengumuman)}
                onChange={(e) =>
                  setTanggalPengumuman(e.target.value ? new Date(e.target.value).toISOString() : '')
                }
                className="text-[10px] text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg border border-violet-100 max-w-[140px]"
              />
            }
          >
            <input
              id="ppdb-tgl-pengumuman"
              type="text"
              value={tanggalPengumuman}
              onChange={(e) => setTanggalPengumuman(e.target.value)}
              placeholder="2026-06-02T02:00:00.000Z"
              className="mw-input font-mono text-xs"
            />
          </AdminField>

          <AdminField
            label="Batas Daftar Ulang"
            htmlFor="ppdb-batas-daftar"
            rightSlot={
              <input
                type="datetime-local"
                aria-label="Pemilih batas daftar ulang"
                value={toDateTimeLocal(batasDaftarUlang)}
                onChange={(e) =>
                  setBatasDaftarUlang(e.target.value ? new Date(e.target.value).toISOString() : '')
                }
                className="text-[10px] text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg border border-violet-100 max-w-[140px]"
              />
            }
          >
            <input
              id="ppdb-batas-daftar"
              type="text"
              value={batasDaftarUlang}
              onChange={(e) => setBatasDaftarUlang(e.target.value)}
              placeholder="2026-06-09T06:30:00.000Z"
              className="mw-input font-mono text-xs"
            />
          </AdminField>

          <AdminField label="Nomor SK Kelulusan" htmlFor="ppdb-nomor-sk">
            <input
              id="ppdb-nomor-sk"
              type="text"
              value={nomorSk}
              onChange={(e) => setNomorSk(e.target.value)}
              className="mw-input"
            />
          </AdminField>

          <AdminField label="Judul / Perihal SK" htmlFor="ppdb-nama-sk" className="md:col-span-2">
            <input
              id="ppdb-nama-sk"
              type="text"
              value={namaSk}
              onChange={(e) => setNamaSk(e.target.value)}
              className="mw-input"
            />
          </AdminField>

          <AdminMediaField
            label="Brosur PMB (URL / Upload)"
            value={brosurUrl}
            onChange={setBrosurUrl}
            onPreviewClick={(src) => setBrosurLightbox(src)}
          />
        </div>
      </AdminGlassCard>

      {/* Daftar Jalur Pendaftaran */}
      <AdminGlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-100/80">
          <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-violet-600" />
            Daftar Jalur Pendaftaran ({jalur.length})
          </h3>
          <AdminButton type="button" variant="ghost" onClick={addJalur}>
            <Plus className="w-4 h-4" />
            Tambah Jalur
          </AdminButton>
        </div>

        {jalur.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Belum ada jalur pendaftaran. Klik Tambah Jalur untuk membuat jalur baru.
          </p>
        ) : (
          <div className="space-y-4">
            {jalur.map((j, idx) => (
              <div key={j.id || idx} className="mw-subcard p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-50">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-heading font-bold text-slate-800">
                      {j.namaJalur || 'Jalur Tanpa Nama'}
                    </span>
                    <AdminBadge tone={j.isActive !== false ? 'emerald' : 'slate'}>
                      {j.isActive !== false ? 'Aktif' : 'Nonaktif'}
                    </AdminBadge>
                  </div>
                  <AdminIconButton
                    type="button"
                    tone="danger"
                    onClick={() => setConfirmRemoveJalurIdx(idx)}
                    aria-label="Hapus jalur pendaftaran"
                    title="Hapus Jalur"
                  >
                    <Trash2 className="w-4 h-4" />
                  </AdminIconButton>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <AdminField label="Nama Jalur">
                    <input
                      type="text"
                      value={j.namaJalur || ''}
                      onChange={(e) => updateJalur(idx, 'namaJalur', e.target.value)}
                      placeholder="REGULER / PRESTASI"
                      className="mw-input font-bold"
                    />
                  </AdminField>

                  <AdminField label="Kuota (Kursi)">
                    <input
                      type="number"
                      value={j.kuota ?? 0}
                      onChange={(e) => updateJalur(idx, 'kuota', Number(e.target.value))}
                      className="mw-input"
                    />
                  </AdminField>

                  <AdminField label="Nilai Minimum">
                    <input
                      type="number"
                      value={j.nilaiMinimum ?? 0}
                      onChange={(e) => updateJalur(idx, 'nilaiMinimum', Number(e.target.value))}
                      className="mw-input"
                    />
                  </AdminField>

                  <AdminField label="Status Jalur">
                    <AdminToggle
                      checked={j.isActive !== false}
                      onChange={(next) => updateJalur(idx, 'isActive', next)}
                      label={j.isActive !== false ? 'Jalur Dibuka' : 'Ditutup'}
                    />
                  </AdminField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <AdminField label="Jadwal Buka (YYYY-MM-DD / ISO)">
                    <input
                      type="text"
                      value={j.jadwalBuka || ''}
                      onChange={(e) => updateJalur(idx, 'jadwalBuka', e.target.value)}
                      placeholder="2026-03-01"
                      className="mw-input font-mono text-xs"
                    />
                  </AdminField>
                  <AdminField label="Jadwal Tutup (YYYY-MM-DD / ISO)">
                    <input
                      type="text"
                      value={j.jadwalTutup || ''}
                      onChange={(e) => updateJalur(idx, 'jadwalTutup', e.target.value)}
                      placeholder="2026-04-15"
                      className="mw-input font-mono text-xs"
                    />
                  </AdminField>
                </div>

                <AdminField label="Deskripsi Singkat Jalur">
                  <input
                    type="text"
                    value={j.deskripsi || ''}
                    onChange={(e) => updateJalur(idx, 'deskripsi', e.target.value)}
                    placeholder="Penjelasan singkat kriteria & sasaran jalur"
                    className="mw-input"
                  />
                </AdminField>

                <AdminField
                  label="Daftar Persyaratan"
                  helperText="Pisahkan setiap poin syarat dengan tanda titik koma (;)."
                >
                  <input
                    type="text"
                    value={j.persyaratan || ''}
                    onChange={(e) => updateJalur(idx, 'persyaratan', e.target.value)}
                    placeholder="SKL/Ijazah;Kartu Keluarga;Akta Kelahiran"
                    className="mw-input"
                  />
                </AdminField>
              </div>
            ))}
          </div>
        )}
      </AdminGlassCard>

      {/* Kontak Panitia */}
      <AdminGlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-100/80">
          <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-600" />
            Kontak Panitia PMB ({kontakPanitia.length})
          </h3>
          <AdminButton
            type="button"
            variant="ghost"
            onClick={() => setKontakPanitia((p) => [...p, { nama: '', noHp: '' }])}
          >
            <Plus className="w-4 h-4" />
            Tambah Panitia
          </AdminButton>
        </div>

        {kontakPanitia.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">Belum ada kontak panitia PMB.</p>
        ) : (
          <div className="space-y-3">
            {kontakPanitia.map((k, idx) => (
              <div
                key={idx}
                className="mw-subcard p-3 flex flex-col sm:flex-row sm:items-end gap-2.5"
              >
                <AdminField label={`Nama Panitia #${idx + 1}`} className="flex-1">
                  <input
                    type="text"
                    placeholder="Nama Panitia"
                    value={k.nama}
                    onChange={(e) =>
                      setKontakPanitia((p) =>
                        p.map((x, i) => (i === idx ? { ...x, nama: e.target.value } : x))
                      )
                    }
                    className="mw-input"
                  />
                </AdminField>
                <AdminField label="No. WhatsApp" className="w-full sm:w-52">
                  <input
                    type="text"
                    placeholder="0818..."
                    value={k.noHp}
                    onChange={(e) =>
                      setKontakPanitia((p) =>
                        p.map((x, i) => (i === idx ? { ...x, noHp: e.target.value } : x))
                      )
                    }
                    className="mw-input font-mono text-xs"
                  />
                </AdminField>
                <AdminIconButton
                  type="button"
                  tone="danger"
                  onClick={() => setKontakPanitia((p) => p.filter((_, i) => i !== idx))}
                  aria-label="Hapus kontak panitia"
                  title="Hapus Panitia"
                  className="self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </AdminIconButton>
              </div>
            ))}
          </div>
        )}
      </AdminGlassCard>

      {/* Bottom Sticky Save Bar */}
      <AdminGlassCard className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Pastikan menekan tombol simpan setelah menambah atau mengubah jalur/panitia PMB.
        </p>
        <AdminButton type="submit" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan PPDB'}
        </AdminButton>
      </AdminGlassCard>

      <AdminModal
        isOpen={Boolean(brosurLightbox)}
        onClose={() => setBrosurLightbox(null)}
        title="Pratinjau Brosur PMB"
        maxWidthClass="sm:max-w-xl"
      >
        {brosurLightbox && (
          <img
            src={brosurLightbox}
            alt="Brosur PMB"
            className="w-full max-h-[65vh] object-contain rounded-2xl bg-slate-50"
          />
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={confirmRemoveJalurIdx !== null}
        onClose={() => setConfirmRemoveJalurIdx(null)}
        onConfirm={() => {
          if (confirmRemoveJalurIdx !== null) {
            setJalur((p) => p.filter((_, i) => i !== confirmRemoveJalurIdx));
          }
          setConfirmRemoveJalurIdx(null);
        }}
        title="Hapus Jalur Pendaftaran?"
        message={`Jalur "${
          confirmRemoveJalurIdx !== null ? jalur[confirmRemoveJalurIdx]?.namaJalur || '' : ''
        }" akan dihapus dari daftar (belum permanen sebelum Anda menekan Simpan Pengaturan PPDB).`}
        confirmLabel="Hapus Baris"
      />
    </form>
  );
};
