import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Save, Calendar, Users, Upload, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';

export const PpdbSectionAdmin: React.FC = () => {
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    adminDashboardApi
      .getPpdb()
      .then((d) => {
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
      })
      .catch((e) => toast.error(e.message || 'Gagal memuat pengaturan PPDB'))
      .finally(() => setLoading(false));
  }, []);

  const handleUploadBrosur = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      setBrosurUrl(res.publicUrl);
      toast.success('Brosur PPDB berhasil diunggah');
    } catch (err: any) {
      toast.error(err.message || 'Gagal mengunggah brosur');
    }
  };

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
      toast.success('Pengaturan Info PPDB / PMB berhasil disimpan');
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan info PPDB');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-8 text-center text-xs text-gray-400">Memuat data PPDB / PMB...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-heading font-bold text-gray-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-700" />
            Kelola Info PPDB / PMB (/ppdb)
          </h2>
          <p className="text-xs text-gray-500">
            Atur informasi jalur pendaftaran, brosur, jadwal pengumuman, dan kontak panitia PMB.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan PPDB'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Sistem PMB</label>
          <input type="text" value={namaSistem} onChange={(e) => setNamaSistem(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Tahun Ajaran</label>
          <input type="text" value={tahunAjaran} onChange={(e) => setTahunAjaran(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Status Popup & Halaman PMB</label>
          <select value={isActive ? 'true' : 'false'} onChange={(e) => setIsActive(e.target.value === 'true')} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
            <option value="true">Aktif (Ditampilkan)</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Tanggal Pengumuman (ISO / YYYY-MM-DD)</label>
          <input type="text" value={tanggalPengumuman} onChange={(e) => setTanggalPengumuman(e.target.value)} placeholder="2026-06-02T02:00:00.000Z" className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Batas Daftar Ulang</label>
          <input type="text" value={batasDaftarUlang} onChange={(e) => setBatasDaftarUlang(e.target.value)} placeholder="2026-06-09T06:30:00.000Z" className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nomor SK Kelulusan</label>
          <input type="text" value={nomorSk} onChange={(e) => setNomorSk(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">Judul / Perihal SK</label>
          <input type="text" value={namaSk} onChange={(e) => setNamaSk(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Brosur PMB (URL / Upload)</label>
          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <input type="text" value={brosurUrl} onChange={(e) => setBrosurUrl(e.target.value)} className="min-w-0 flex-1 px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <label className="inline-flex items-center px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold cursor-pointer shrink-0">
              <Upload className="w-4 h-4" />
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadBrosur} />
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-heading font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            Daftar Jalur Pendaftaran
          </h3>
          <button type="button" onClick={addJalur} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100">
            <Plus className="w-3.5 h-3.5" /> Tambah Jalur
          </button>
        </div>
        {jalur.length === 0 ? (
          <p className="text-xs text-gray-400">Belum ada jalur pendaftaran.</p>
        ) : (
          <div className="space-y-4">
            {jalur.map((j, idx) => (
              <div key={j.id || idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                    <input type="text" value={j.namaJalur || ''} onChange={(e) => updateJalur(idx, 'namaJalur', e.target.value)} placeholder="REGULER / PRESTASI" className="px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white" />
                    <input type="number" value={j.kuota ?? 0} onChange={(e) => updateJalur(idx, 'kuota', Number(e.target.value))} placeholder="Kuota" className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white" />
                    <input type="number" value={j.nilaiMinimum ?? 0} onChange={(e) => updateJalur(idx, 'nilaiMinimum', Number(e.target.value))} placeholder="Min. Nilai" className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white" />
                  </div>
                  <button type="button" onClick={() => setJalur((p) => p.filter((_, i) => i !== idx))} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input type="text" value={j.jadwalBuka || ''} onChange={(e) => updateJalur(idx, 'jadwalBuka', e.target.value)} placeholder="Jadwal Buka (ISO)" className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white font-mono" />
                  <input type="text" value={j.jadwalTutup || ''} onChange={(e) => updateJalur(idx, 'jadwalTutup', e.target.value)} placeholder="Jadwal Tutup (ISO)" className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white font-mono" />
                </div>
                <input type="text" value={j.deskripsi || ''} onChange={(e) => updateJalur(idx, 'deskripsi', e.target.value)} placeholder="Deskripsi singkat jalur" className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white" />
                <input type="text" value={j.persyaratan || ''} onChange={(e) => updateJalur(idx, 'persyaratan', e.target.value)} placeholder="Persyaratan (pisahkan dengan titik koma ;)" className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-heading font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            Kontak Panitia PMB
          </h3>
          <button
            type="button"
            onClick={() => setKontakPanitia((p) => [...p, { nama: '', noHp: '' }])}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Panitia
          </button>
        </div>
        {kontakPanitia.map((k, idx) => (
          <div key={idx} className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
            <input
              type="text"
              placeholder="Nama Panitia"
              value={k.nama}
              onChange={(e) => setKontakPanitia((p) => p.map((x, i) => (i === idx ? { ...x, nama: e.target.value } : x)))}
              className="min-w-0 flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200"
            />
            <input
              type="text"
              placeholder="No. WhatsApp (08...)"
              value={k.noHp}
              onChange={(e) => setKontakPanitia((p) => p.map((x, i) => (i === idx ? { ...x, noHp: e.target.value } : x)))}
              className="w-full sm:w-44 px-3 py-2 text-xs rounded-xl border border-gray-200 font-mono"
            />
            <button type="button" onClick={() => setKontakPanitia((p) => p.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-50 rounded-lg shrink-0" aria-label="Hapus kontak panitia">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
};
