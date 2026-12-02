import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, Upload, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';

export const NewsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [status, setStatus] = useState('Published');
  const [author, setAuthor] = useState('Admin MAN 2');
  const [imageUrl, setImageUrl] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listNews());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat berita');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('General');
    setStatus('Published');
    setAuthor('Admin MAN 2');
    setImageUrl('');
    setExcerpt('');
    setContent('');
    setFormOpen(false);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setTitle(item.title || '');
    setCategory(item.category || 'General');
    setStatus(item.status || 'Published');
    setAuthor(item.author || 'Admin MAN 2');
    setImageUrl(item.imageUrl || '');
    setExcerpt(item.excerpt || '');
    setContent(item.content || '');
    setFormOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      setImageUrl(res.publicUrl);
      toast.success('Gambar sampul berhasil diunggah');
    } catch (err: any) {
      toast.error(err.message || 'Gagal mengunggah gambar');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title, category, status, author, imageUrl, excerpt, content };
      if (editingId) {
        await adminDashboardApi.updateNews(editingId, payload);
        toast.success('Berita diperbarui');
      } else {
        await adminDashboardApi.createNews(payload);
        toast.success('Berita diterbitkan');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan berita');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus berita ini secara permanen?')) return;
    try {
      await adminDashboardApi.deleteNews(id);
      toast.success('Berita dihapus');
      load();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menghapus berita');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-heading font-bold text-gray-900">Kelola Berita & Artikel</h2>
          <p className="text-xs text-gray-500">Publikasikan berita prestasi, kegiatan, dan pengumuman madrasah.</p>
        </div>
        <button
          type="button"
          onClick={() => (formOpen ? resetForm() : setFormOpen(true))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
        >
          {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {formOpen ? 'Batal' : 'Tulis Berita'}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Judul Berita</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Kategori</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
                  <option value="General">Umum</option>
                  <option value="Academic">Akademik</option>
                  <option value="Event">Kegiatan</option>
                  <option value="Alert">Pengumuman</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Penulis</label>
              <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Gambar Sampul (URL atau Upload)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/admin-api/public/media/..."
                  className="flex-1 px-3 py-2 text-sm rounded-xl border border-gray-200"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-medium cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Upload
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadImage} />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Ringkasan Singkat (Opsional)</label>
            <input type="text" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Isi Artikel (Mendukung HTML aman)</label>
            <textarea
              required
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="<p>Tuliskan isi berita madrasah di sini...</p>"
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600">
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Terbitkan Berita'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-xs text-gray-400">Memuat berita...</p>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-xs text-gray-400">Belum ada berita di CMS mandiri. Klik "Tulis Berita" untuk membuat artikel.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item) => {
              const imgMatch = (item.content || '').match(/<img[^>]+src=["']([^"']+)["']/i);
              const thumb = resolveAssetUrl(item.imageUrl || (imgMatch ? imgMatch[1] : ''));
              return (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4 hover:bg-gray-50/70">
                  <div className="flex items-center gap-3 min-w-0">
                    {thumb ? (
                      <img src={thumb} alt={item.title} className="w-12 h-12 rounded-xl object-cover bg-gray-100 shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold shrink-0">
                        N
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'Published' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                          {item.status}
                        </span>
                        <span className="text-[11px] text-gray-400">{item.category} • {item.author}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900 truncate">{item.title}</h4>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => handleEdit(item)} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100" aria-label="Edit berita">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50" aria-label="Hapus berita">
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
