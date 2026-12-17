import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Edit2,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';
import SafeHtml from '../../../components/SafeHtml';
import {
  AdminBadge,
  AdminButton,
  AdminConfirmDialog,
  AdminEmptyState,
  AdminErrorCard,
  AdminField,
  AdminFilterBar,
  AdminGlassCard,
  AdminHtmlEditor,
  AdminIconButton,
  AdminMediaField,
  AdminModal,
  AdminPageHeader,
  AdminPagination,
  AdminSkeleton,
} from './dashboard/AdminPrimitives';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 3: GALERI KEGIATAN
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export const GallerySectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kegiatan');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [lightboxItem, setLightboxItem] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listGallery();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat galeri.';
      setLoadError(msg);
      toast.error(msg);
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
    setCategory('Kegiatan');
    setDescription('');
    setUrl('');
    setFormOpen(false);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setTitle(item.title || '');
    setCategory(item.category || 'General');
    setDescription(item.description || '');
    setUrl(item.url || '');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { title, category, description, url };
      if (editingId) {
        await adminDashboardApi.updateGallery(editingId, payload);
        toast.success('Foto galeri berhasil diperbarui.');
      } else {
        await adminDashboardApi.createGallery(payload);
        toast.success('Foto ditambahkan ke galeri.');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan foto galeri.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteGallery(deleteTarget.id);
      toast.success('Foto dihapus dari galeri.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus foto.');
    } finally {
      setDeleting(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((g) => {
      if (g.category) set.add(String(g.category));
    });
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((g) => {
      if (categoryFilter !== 'ALL' && g.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        String(g.title || '').toLowerCase().includes(q) ||
        String(g.description || '').toLowerCase().includes(q) ||
        String(g.category || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, categoryFilter]);

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Galeri Kegiatan Madrasah"
        description="Unggah, sunting, dan kelola dokumentasi foto resmi kegiatan madrasah."
        icon={ImageIcon}
        tintBg="bg-indigo-100/80 text-indigo-700"
        badge={<AdminBadge tone="violet">{items.length} Foto</AdminBadge>}
        action={
          <AdminButton
            type="button"
            variant={formOpen ? 'secondary' : 'primary'}
            onClick={() => (formOpen ? resetForm() : setFormOpen(true))}
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {formOpen ? 'Tutup Form' : 'Tambah Foto'}
          </AdminButton>
        }
      />

      {formOpen && (
        <AdminGlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pb-3 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                {editingId ? 'Edit Dokumentasi Foto' : 'Unggah Foto Dokumentasi Baru'}
              </h3>
              <AdminBadge tone="violet">JPG / PNG / WEBP</AdminBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField label="Judul Foto" htmlFor="gallery-title" required>
                <input
                  id="gallery-title"
                  type="text"
                  required
                  placeholder="Contoh: Upacara Hari Amal Bakti Kemenag"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Kategori / Album" htmlFor="gallery-category">
                <input
                  id="gallery-category"
                  type="text"
                  list="gallery-category-options"
                  placeholder="Mis. Kegiatan, Prestasi, Profil"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mw-input"
                />
                <datalist id="gallery-category-options">
                  <option value="Kegiatan" />
                  <option value="Prestasi" />
                  <option value="Akademik" />
                  <option value="Profil" />
                  <option value="General" />
                </datalist>
              </AdminField>
            </div>

            <AdminMediaField
              label="Foto (URL Gambar atau Upload File)"
              required
              value={url}
              onChange={setUrl}
              onPreviewClick={(src) => setLightboxItem({ title: title || 'Pratinjau Foto', url: src, category, description })}
            />

            <AdminField label="Deskripsi / Keterangan (Opsional)" htmlFor="gallery-desc">
              <input
                id="gallery-desc"
                type="text"
                placeholder="Lokasi, peserta, atau catatan singkat kegiatan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mw-input"
              />
            </AdminField>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton type="button" variant="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton type="submit" disabled={submitting}>
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Foto'}
              </AdminButton>
            </div>
          </form>
        </AdminGlassCard>
      )}

      <AdminFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari judul, album kategori, atau keterangan foto..."
        activeFilter={categoryFilter}
        onFilterChange={(id) => {
          setCategoryFilter(id);
          setPage(1);
        }}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          ...categories.map((c) => ({ id: c, label: c })),
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={ImageIcon}
          title={items.length === 0 ? 'Galeri Masih Kosong' : 'Foto Tidak Ditemukan'}
          description={
            items.length === 0
              ? 'Klik Tambah Foto untuk mengunggah dokumentasi pertama ke galeri.'
              : 'Tidak ada foto yang cocok dengan kata kunci atau kategori pilihan.'
          }
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Tambah Foto Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedItems.map((g) => {
              const resolved = resolveAssetUrl(g.url);
              return (
                <div
                  key={g.id}
                  className="mw-subcard overflow-hidden flex flex-col group hover:border-violet-200 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem({ ...g, url: resolved })}
                    className="relative aspect-video bg-slate-100 overflow-hidden w-full text-left"
                    title="Klik untuk memperbesar"
                  >
                    <img
                      src={resolved}
                      alt={g.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5">
                      <AdminBadge tone="violet">{g.category}</AdminBadge>
                    </span>
                  </button>
                  <div className="p-3.5 flex items-center justify-between gap-2 flex-1">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-heading font-bold text-slate-900 truncate">
                        {g.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {g.description || 'Dokumentasi madrasah'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <AdminIconButton
                        type="button"
                        tone="violet"
                        onClick={() => setLightboxItem({ ...g, url: resolved })}
                        aria-label="Lihat foto"
                        title="Lihat ukuran penuh"
                      >
                        <Eye className="w-4 h-4" />
                      </AdminIconButton>
                      <AdminIconButton
                        type="button"
                        tone="neutral"
                        onClick={() => handleEdit(g)}
                        aria-label="Edit foto"
                        title="Edit info / foto"
                      >
                        <Edit2 className="w-4 h-4" />
                      </AdminIconButton>
                      <AdminIconButton
                        type="button"
                        tone="danger"
                        onClick={() => setDeleteTarget(g)}
                        aria-label="Hapus foto"
                        title="Hapus foto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </AdminIconButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </AdminGlassCard>
      )}

      <AdminModal
        isOpen={Boolean(lightboxItem)}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.title || 'Pratinjau Foto'}
        subtitle={lightboxItem?.category ? `Kategori: ${lightboxItem.category}` : undefined}
        maxWidthClass="sm:max-w-2xl"
      >
        {lightboxItem && (
          <div className="space-y-3">
            <img
              src={resolveAssetUrl(lightboxItem.url)}
              alt={lightboxItem.title}
              className="w-full max-h-[60vh] object-contain rounded-2xl bg-slate-50 border border-indigo-100"
            />
            {lightboxItem.description && (
              <p className="text-xs text-slate-600 leading-relaxed">{lightboxItem.description}</p>
            )}
          </div>
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Foto Galeri?"
        message={`Foto "${deleteTarget?.title || ''}" akan dihapus permanen dari galeri publik.`}
        confirmLabel="Ya, Hapus Foto"
        loading={deleting}
      />
    </div>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 4: HALAMAN DINAMIS
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const PagesSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState('Published');
  const [metaDescription, setMetaDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [coverLightbox, setCoverLightbox] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listPages();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat halaman dinamis.';
      setLoadError(msg);
      toast.error(msg);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        slug: slug || title,
        status,
        metaDescription,
        coverImage,
        content,
      };
      if (editingId) {
        await adminDashboardApi.updatePage(editingId, payload);
        toast.success('Halaman berhasil diperbarui.');
      } else {
        await adminDashboardApi.createPage(payload);
        toast.success('Halaman baru berhasil dibuat.');
      }
      reset();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan halaman.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deletePage(deleteTarget.id);
      toast.success('Halaman berhasil dihapus.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) reset();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus halaman.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((p) => {
      if (statusFilter === 'Published' && p.status !== 'Published') return false;
      if (statusFilter === 'Draft' && p.status !== 'Draft') return false;
      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.slug || '').toLowerCase().includes(q) ||
        String(p.metaDescription || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Halaman Dinamis (/page/:slug)"
        description="Kelola halaman profil madrasah seperti Visi Misi, Sejarah, Sambutan Kepala Madrasah."
        icon={FileText}
        tintBg="bg-purple-100/80 text-purple-700"
        badge={<AdminBadge tone="violet">{items.length} Halaman</AdminBadge>}
        action={
          <AdminButton
            type="button"
            variant={formOpen ? 'secondary' : 'primary'}
            onClick={() => (formOpen ? reset() : setFormOpen(true))}
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {formOpen ? 'Tutup Form' : 'Buat Halaman'}
          </AdminButton>
        }
      />

      {formOpen && (
        <AdminGlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pb-3 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                {editingId ? 'Edit Halaman Dinamis' : 'Buat Halaman Dinamis Baru'}
              </h3>
              <AdminBadge tone={status === 'Published' ? 'emerald' : 'amber'}>{status}</AdminBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <AdminField label="Judul Halaman" htmlFor="page-title" required>
                <input
                  id="page-title"
                  type="text"
                  required
                  placeholder="Contoh: Visi & Misi Madrasah"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField
                label="Slug URL (/page/:slug)"
                htmlFor="page-slug"
                required
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setSlug(toSlug(title))}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:underline"
                  >
                    <Sparkles className="w-3 h-3" />
                    Auto dari Judul
                  </button>
                }
              >
                <input
                  id="page-slug"
                  type="text"
                  required
                  placeholder="visi-misi"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="mw-input font-mono text-xs"
                />
              </AdminField>

              <AdminField label="Status Publikasi" htmlFor="page-status">
                <select
                  id="page-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mw-input"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </AdminField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField label="Deskripsi SEO Singkat" htmlFor="page-meta">
                <input
                  id="page-meta"
                  type="text"
                  placeholder="Ringkasan untuk mesin pencari & meta tag halaman"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminMediaField
                label="Gambar Header Halaman (Opsional)"
                value={coverImage}
                onChange={setCoverImage}
                onPreviewClick={(src) => setCoverLightbox(src)}
              />
            </div>

            <AdminHtmlEditor
              label="Isi Konten Halaman"
              value={content}
              onChange={setContent}
              required
              rows={8}
              placeholder="<p>Tuliskan konten halaman profil madrasah...</p>"
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton type="button" variant="secondary" onClick={reset}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton type="submit" disabled={saving}>
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Halaman'}
              </AdminButton>
            </div>
          </form>
        </AdminGlassCard>
      )}

      <AdminFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari judul, slug, atau deskripsi SEO halaman..."
        activeFilter={statusFilter}
        onFilterChange={(id) => {
          setStatusFilter(id);
          setPage(1);
        }}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'Published', label: 'Published', count: items.filter((p) => p.status === 'Published').length },
          { id: 'Draft', label: 'Draft', count: items.filter((p) => p.status !== 'Published').length },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={FileText}
          title={items.length === 0 ? 'Belum Ada Halaman Dinamis' : 'Halaman Tidak Ditemukan'}
          description="Buat halaman profil madrasah agar dapat ditautkan dari menu navigasi website."
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Buat Halaman Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-3">
          <div className="space-y-2.5">
            {paginatedItems.map((p) => (
              <div
                key={p.id}
                className="mw-subcard p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-violet-200 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <AdminBadge tone={p.status === 'Published' ? 'emerald' : 'amber'}>
                      {p.status}
                    </AdminBadge>
                    <span className="text-[11px] font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full truncate max-w-full">
                      /page/{p.slug}
                    </span>
                  </div>
                  <h4 className="text-sm font-heading font-bold text-slate-900 truncate">{p.title}</h4>
                  {p.metaDescription && (
                    <p className="text-[11px] text-slate-500 truncate">{p.metaDescription}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-indigo-50">
                  <a
                    href={`/page/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Buka halaman di website publik"
                    aria-label="Lihat halaman publik"
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] px-2 rounded-xl border bg-white/90 hover:bg-sky-50 border-indigo-100 text-sky-700 shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <AdminIconButton
                    type="button"
                    tone="violet"
                    onClick={() => setPreviewItem(p)}
                    aria-label="Pratinjau konten halaman"
                    title="Pratinjau Halaman"
                  >
                    <Eye className="w-4 h-4" />
                  </AdminIconButton>
                  <AdminIconButton
                    type="button"
                    tone="neutral"
                    onClick={() => handleEdit(p)}
                    aria-label="Edit halaman"
                    title="Edit Halaman"
                  >
                    <Edit2 className="w-4 h-4" />
                  </AdminIconButton>
                  <AdminIconButton
                    type="button"
                    tone="danger"
                    onClick={() => setDeleteTarget(p)}
                    aria-label="Hapus halaman"
                    title="Hapus Halaman"
                  >
                    <Trash2 className="w-4 h-4" />
                  </AdminIconButton>
                </div>
              </div>
            ))}
          </div>
          <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </AdminGlassCard>
      )}

      <AdminModal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || 'Pratinjau Halaman'}
        subtitle={previewItem ? `/page/${previewItem.slug}` : undefined}
        maxWidthClass="sm:max-w-2xl"
      >
        {previewItem && (
          <div className="space-y-4">
            {previewItem.coverImage && (
              <img
                src={resolveAssetUrl(previewItem.coverImage)}
                alt={previewItem.title}
                className="w-full max-h-52 object-cover rounded-2xl border border-indigo-100"
              />
            )}
            <SafeHtml
              content={previewItem.content || ''}
              as="article"
              className="prose prose-sm max-w-none prose-headings:font-heading prose-a:text-violet-700"
            />
          </div>
        )}
      </AdminModal>

      <AdminModal
        isOpen={Boolean(coverLightbox)}
        onClose={() => setCoverLightbox(null)}
        title="Pratinjau Gambar Header"
        maxWidthClass="sm:max-w-xl"
      >
        {coverLightbox && (
          <img
            src={coverLightbox}
            alt="Gambar Header"
            className="w-full max-h-[65vh] object-contain rounded-2xl bg-slate-50"
          />
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Halaman Dinamis?"
        message={`Halaman "${deleteTarget?.title || ''}" (/page/${deleteTarget?.slug || ''}) akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Halaman"
        loading={deleting}
      />
    </div>
  );
};
