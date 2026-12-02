import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Upload, Edit2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';

export const GallerySectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listGallery());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat galeri');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      setUrl(res.publicUrl);
      toast.success('Foto diunggah');
    } catch (err: any) {
      toast.error(err.message || 'Gagal mengunggah foto');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminDashboardApi.createGallery({ title, category, description, url });
      toast.success('Foto ditambahkan ke galeri');
      setTitle('');
      setDescription('');
      setUrl('');
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menambah foto');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus foto ini dari galeri?')) return;
    try {
      await adminDashboardApi.deleteGallery(id);
      toast.success('Foto dihapus');
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menghapus foto');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-heading font-bold text-gray-900">Galeri Kegiatan Madrasah</h2>
        <p className="text-xs text-gray-500">Unggah dokumentasi foto resmi madrasah dengan validasi gambar ketat.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input type="text" required placeholder="Judul Foto" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <input type="text" placeholder="Kategori (mis. Akademik, Prestasi)" value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <div className="flex gap-2">
            <input type="text" required placeholder="URL Foto atau Upload" value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-medium cursor-pointer">
              <Upload className="w-4 h-4" />
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
            </label>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" placeholder="Deskripsi singkat (opsional)" value={description} onChange={(e) => setDescription(e.target.value)} className="flex-1 px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-50">
            <Plus className="w-4 h-4" />
            {submitting ? 'Menambahkan...' : 'Tambah Foto'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p className="text-xs text-gray-400 col-span-full py-6 text-center">Memuat galeri...</p>
        ) : items.length === 0 ? (
          <p className="text-xs text-gray-400 col-span-full py-6 text-center bg-white rounded-2xl border border-gray-200">Belum ada foto galeri mandiri.</p>
        ) : (
          items.map((g) => (
            <div key={g.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col">
              <div className="aspect-video bg-gray-100 overflow-hidden">
                <img src={resolveAssetUrl(g.url)} alt={g.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">{g.title}</p>
                  <p className="text-[11px] text-gray-400 truncate">{g.category}</p>
                </div>
                <button type="button" onClick={() => handleDelete(g.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50" aria-label="Hapus foto">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const PagesSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState('Published');
  const [metaDescription, setMetaDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listPages());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat halaman');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setStatus('Published');
    setMetaDescription('');
    setCoverImage('');
    setContent('');
    setFormOpen(false);
  };

  const handleEdit = (p: any) => {
    setEditingId(p.id);
    setTitle(p.title || '');
    setSlug(p.slug || '');
    setStatus(p.status || 'Published');
    setMetaDescription(p.metaDescription || '');
    setCoverImage(p.coverImage || '');
    setContent(p.content || '');
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title, slug: slug || title, status, metaDescription, coverImage, content };
      if (editingId) {
        await adminDashboardApi.updatePage(editingId, payload);
        toast.success('Halaman diperbarui');
      } else {
        await adminDashboardApi.createPage(payload);
        toast.success('Halaman dibuat');
      }
      reset();
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan halaman');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus halaman ini?')) return;
    try {
      await adminDashboardApi.deletePage(id);
      toast.success('Halaman dihapus');
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menghapus halaman');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-heading font-bold text-gray-900">Halaman Dinamis (/page/:slug)</h2>
          <p className="text-xs text-gray-500">Kelola halaman profil madrasah seperti Visi Misi, Sejarah, Kepala Madrasah.</p>
        </div>
        <button type="button" onClick={() => (formOpen ? reset() : setFormOpen(true))} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">
          {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {formOpen ? 'Batal' : 'Buat Halaman'}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input type="text" required placeholder="Judul Halaman" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <input type="text" required placeholder="Slug (mis. visi-misi)" value={slug} onChange={(e) => setSlug(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input type="text" placeholder="Deskripsi SEO singkat" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <input type="text" placeholder="URL Gambar Header (opsional)" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <textarea required rows={7} placeholder="<p>Isi konten halaman...</p>" value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
          <div className="flex justify-end gap-2">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan Halaman'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-center text-xs text-gray-400">Memuat halaman...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-400">Belum ada halaman dinamis mandiri.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{p.title}</h4>
                  <p className="text-xs font-mono text-emerald-700">/page/{p.slug} • {p.status}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => handleEdit(p)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"><Edit2 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleDelete(p.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
