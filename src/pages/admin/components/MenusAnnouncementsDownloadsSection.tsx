import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Upload, ToggleLeft, ToggleRight, Edit2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';

export const MenusSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('/');
  const [icon, setIcon] = useState('');
  const [parentId, setParentId] = useState('');
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listMenus());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat menu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setUrl('/');
    setIcon('');
    setParentId('');
    setOrder(0);
    setIsActive(true);
  };

  const handleEdit = (m: any) => {
    setEditingId(m.id);
    setLabel(m.label || '');
    setUrl(m.url || '/');
    setIcon(m.icon || '');
    setParentId(m.parentId || '');
    setOrder(Number(m.order) || 0);
    setIsActive(Boolean(m.isActive));
  };

  const handleUploadIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      setIcon(res.publicUrl);
      toast.success('Ikon menu diunggah');
    } catch (err: any) {
      toast.error(err.message || 'Gagal unggah ikon');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        label,
        url,
        icon: icon || null,
        parentId: parentId || null,
        order: Number(order) || 0,
        isActive,
      };
      if (editingId) {
        await adminDashboardApi.updateMenu(editingId, payload);
        toast.success('Menu diperbarui');
      } else {
        await adminDashboardApi.createMenu(payload);
        toast.success('Menu ditambahkan');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan menu');
    }
  };

  const handleToggleActive = async (m: any) => {
    try {
      await adminDashboardApi.updateMenu(m.id, {
        label: m.label,
        url: m.url,
        icon: m.icon || null,
        parentId: m.parentId || null,
        order: m.order || 0,
        isActive: !m.isActive,
      });
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus item menu ini?')) return;
    try {
      await adminDashboardApi.deleteMenu(id);
      toast.success('Menu dihapus');
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menghapus menu');
    }
  };

  const roots = items.filter((m) => !m.parentId && m.id !== editingId);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-heading font-bold text-gray-900">Menu Navigasi Header</h2>
        <p className="text-xs text-gray-500">
          Kelola tautan navigasi publik, submenu dropdown, ikon, dan urutan tampil pada header website.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input type="text" required placeholder="Label Menu" value={label} onChange={(e) => setLabel(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <input type="text" required placeholder="URL (mis. /news, /page/visi-misi)" value={url} onChange={(e) => setUrl(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
          <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
            <option value="">Menu Utama (Root)</option>
            {roots.map((r) => (
              <option key={r.id} value={r.id}>Submenu: {r.label}</option>
            ))}
          </select>
          <input type="number" placeholder="Urutan" value={order} onChange={(e) => setOrder(Number(e.target.value))} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px] flex gap-2">
            <input type="text" placeholder="URL Ikon (opsional)" value={icon} onChange={(e) => setIcon(e.target.value)} className="flex-1 px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
            <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-medium cursor-pointer">
              <Upload className="w-4 h-4" />
              Ikon
              <input type="file" accept="image/png,image/webp,image/jpeg" className="hidden" onChange={handleUploadIcon} />
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded text-emerald-700" />
            Aktif
          </label>
          {editingId && (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600">
              <X className="w-4 h-4" /> Batal
            </button>
          )}
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {editingId ? 'Simpan Perubahan' : 'Tambah Menu'}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-center text-xs text-gray-400">Memuat menu...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-400">Belum ada menu kustom mandiri.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((m) => {
              const parent = items.find((p) => p.id === m.parentId);
              const isPlaceholder = m.url === '#';
              return (
                <div key={m.id} className="p-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/70">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-semibold ${m.isActive ? 'text-gray-900' : 'text-gray-400 line-through'}`}>
                        {parent ? `${parent.label} ↳ ` : ''}{m.label}
                      </p>
                      {isPlaceholder && !items.some((c) => c.parentId === m.id) && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                          Link # kosong
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-gray-500 truncate">{m.url} • Urutan {m.order}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => handleToggleActive(m)} className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50" title="Aktif/Nonaktifkan">
                      {m.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                    </button>
                    <button type="button" onClick={() => handleEdit(m)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Edit menu">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(m.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50" aria-label="Hapus menu">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const AnnouncementsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'announcement' | 'image'>('announcement');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('Selengkapnya');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listAnnouncements());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat pengumuman');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminDashboardApi.createAnnouncement({ title, type, description, imageUrl, linkUrl, linkLabel, isActive: true });
      toast.success('Pengumuman popup ditambahkan');
      setTitle('');
      setDescription('');
      setImageUrl('');
      setLinkUrl('');
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menambah pengumuman');
    }
  };

  const handleToggle = async (id: string, nextVal: boolean) => {
    try {
      await adminDashboardApi.toggleAnnouncement(id, nextVal);
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus pengumuman popup ini?')) return;
    try {
      await adminDashboardApi.deleteAnnouncement(id);
      toast.success('Pengumuman dihapus');
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-heading font-bold text-gray-900">Pengumuman Popup Beranda</h2>
        <p className="text-xs text-gray-500">Atur pengumuman popup yang tampil saat pengunjung membuka halaman utama.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" required placeholder="Judul Pengumuman" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <select value={type} onChange={(e) => setType(e.target.value as any)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
            <option value="announcement">Teks + Banner</option>
            <option value="image">Poster Gambar</option>
          </select>
          <input type="text" placeholder="URL Gambar (opsional)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <textarea rows={3} placeholder="Isi pengumuman singkat..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" placeholder="Tautan tujuan (mis. /ppdb)" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <input type="text" placeholder="Label tombol" value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">
            <Plus className="w-4 h-4" /> Tambah Popup
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-center text-xs text-gray-400">Memuat pengumuman...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-400">Belum ada pengumuman popup mandiri.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{a.title}</h4>
                  <p className="text-xs text-gray-500">{a.type} • {a.isActive ? 'Aktif' : 'Nonaktif'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleToggle(a.id, !a.isActive)} className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50" title="Ubah status aktif">
                    {a.isActive ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6 text-gray-400" />}
                  </button>
                  <button type="button" onClick={() => handleDelete(a.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const DownloadsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('pdf_documents');
  const [description, setDescription] = useState('');
  const [manualPath, setManualPath] = useState('');
  const [uploadedFile, setUploadedFile] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listDownloads());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat unduhan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminDashboardApi.uploadFile(file, 'document');
      setUploadedFile(res);
      setManualPath('');
      if (!title) setTitle(res.originalName);
      toast.success('Berkas tervalidasi & siap disimpan');
    } catch (err: any) {
      toast.error(err.message || 'Berkas ditolak');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile && !manualPath.trim()) {
      toast.error('Silakan unggah berkas atau masukkan path/URL dokumen');
      return;
    }
    try {
      const extFromManual = manualPath.split('.').pop()?.toLowerCase() || 'pdf';
      await adminDashboardApi.createDownload(
        uploadedFile
          ? {
              title,
              category,
              description,
              storedName: uploadedFile.storedName,
              fileName: uploadedFile.originalName,
              fileSize: uploadedFile.size,
              fileType: uploadedFile.fileType,
            }
          : {
              title,
              category,
              description,
              filePath: manualPath.trim(),
              fileName: manualPath.trim().split('/').pop() || title,
              fileSize: 0,
              fileType: extFromManual.slice(0, 10),
            }
      );
      toast.success('Dokumen dipublikasikan ke Pusat Unduhan');
      setTitle('');
      setDescription('');
      setManualPath('');
      setUploadedFile(null);
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan dokumen');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus dokumen unduhan ini?')) return;
    try {
      await adminDashboardApi.deleteDownload(id);
      toast.success('Dokumen dihapus');
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-heading font-bold text-gray-900">Pusat Unduhan (/page/unduhan)</h2>
        <p className="text-xs text-gray-500">Unggah dokumen resmi madrasah (PDF, DOCX, XLSX, PPTX, ZIP, gambar) maks. 10 MB atau tautkan arsip server.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" required placeholder="Judul Dokumen" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
            <option value="pdf_documents">Dokumen PDF</option>
            <option value="project_assets">Aset Proyek</option>
            <option value="archive">Arsip (ZIP)</option>
          </select>
          <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/50 hover:bg-emerald-50 text-xs font-semibold text-emerald-800 cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploadedFile ? uploadedFile.originalName : 'Pilih & Upload Berkas'}
            <input type="file" className="hidden" onChange={handleFileChange} />
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input type="text" placeholder="Atau Path/URL berkas (mis. /uploads/downloads/...)" value={manualPath} onChange={(e) => { setManualPath(e.target.value); if (e.target.value) setUploadedFile(null); }} className="px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
          <input type="text" placeholder="Keterangan dokumen (opsional)" value={description} onChange={(e) => setDescription(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={!uploadedFile && !manualPath.trim()} className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50">
            Publikasikan Dokumen
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-center text-xs text-gray-400">Memuat dokumen...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-400">Belum ada dokumen di Pusat Unduhan mandiri.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((d) => (
              <div key={d.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 truncate">{d.title}</h4>
                  <p className="text-xs text-gray-500 truncate">{d.fileName} • {String(d.fileType || '').toUpperCase()} • {d.downloadCount} unduhan</p>
                </div>
                <button type="button" onClick={() => handleDelete(d.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
