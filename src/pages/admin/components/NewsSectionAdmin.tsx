import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Calendar,
  Edit2,
  Eye,
  Newspaper,
  Plus,
  Save,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';
import SafeHtml from '../../../components/SafeHtml';
import { NEWS_PREFILL_STORAGE_KEY } from './AchievementsSectionAdmin';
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

const CATEGORY_LABELS: Record<string, string> = {
  General: 'Umum',
  Academic: 'Akademik',
  Event: 'Kegiatan',
  Alert: 'Pengumuman',
};

function toDateTimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface NewsSectionAdminProps {
  openCreateSignal?: number;
}

export const NewsSectionAdmin: React.FC<NewsSectionAdminProps> = ({ openCreateSignal = 0 }) => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [status, setStatus] = useState('Published');
  const [author, setAuthor] = useState('Admin MAN 2');
  const [publishDateLocal, setPublishDateLocal] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [linkedAchievementId, setLinkedAchievementId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [imageLightbox, setImageLightbox] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listNews();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat daftar berita.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setTitle('');
    setCategory('General');
    setStatus('Published');
    setAuthor('Admin MAN 2');
    setPublishDateLocal('');
    setImageUrl('');
    setExcerpt('');
    setContent('');
    setLinkedAchievementId(null);
    setFormOpen(false);
  }, []);

  useEffect(() => {
    let consumedPrefill = false;
    try {
      const raw = sessionStorage.getItem(NEWS_PREFILL_STORAGE_KEY);
      if (raw) {
        sessionStorage.removeItem(NEWS_PREFILL_STORAGE_KEY);
        const pre = JSON.parse(raw);
        if (pre && typeof pre === 'object') {
          resetForm();
          setTitle(String(pre.title || ''));
          setCategory(String(pre.category || 'Academic'));
          setExcerpt(String(pre.excerpt || ''));
          setImageUrl(String(pre.imageUrl || ''));
          setContent(String(pre.content || ''));
          setLinkedAchievementId(pre.achievementId ? String(pre.achievementId) : null);
          setFormOpen(true);
          consumedPrefill = true;
        }
      }
    } catch {
      // Ignore storage error
    }
    if (!consumedPrefill && openCreateSignal > 0) {
      resetForm();
      setFormOpen(true);
    }
  }, [openCreateSignal, resetForm]);

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setTitle(item.title || '');
    setCategory(item.category || 'General');
    setStatus(item.status || 'Published');
    setAuthor(item.author || 'Admin MAN 2');
    setPublishDateLocal(toDateTimeLocalValue(item.publishDate));
    setImageUrl(item.imageUrl || '');
    setExcerpt(item.excerpt || '');
    setContent(item.content || '');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedDate = publishDateLocal ? new Date(publishDateLocal) : null;
      const isoPublishDate =
        parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : undefined;

      const payload: Record<string, any> = {
        title,
        category,
        status,
        author,
        imageUrl,
        content,
        ...(excerpt.trim() ? { excerpt: excerpt.trim() } : {}),
        ...(isoPublishDate ? { publishDate: isoPublishDate } : {}),
      };

      if (editingId) {
        await adminDashboardApi.updateNews(editingId, payload);
        toast.success('Berita berhasil diperbarui.');
      } else {
        const created = await adminDashboardApi.createNews(payload);
        if (linkedAchievementId && created?.id) {
          try {
            const list = await adminDashboardApi.listAchievements();
            const targetAch = Array.isArray(list)
              ? list.find((a) => a.id === linkedAchievementId)
              : null;
            if (targetAch) {
              await adminDashboardApi.updateAchievement(targetAch.id, {
                ...targetAch,
                newsId: created.id,
              });
              toast.success('Berita diterbitkan dan otomatis ditautkan ke data prestasi!');
            } else {
              toast.success('Berita berhasil diterbitkan.');
            }
          } catch {
            toast.success('Berita diterbitkan (silakan tautkan di menu Prestasi jika belum tersambung).');
          }
        } else {
          toast.success('Berita berhasil diterbitkan.');
        }
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan berita.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteNews(deleteTarget.id);
      toast.success('Berita berhasil dihapus.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus berita.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === 'Published' && item.status !== 'Published') return false;
      if (statusFilter === 'Draft' && item.status !== 'Draft') return false;
      if (['General', 'Academic', 'Event', 'Alert'].includes(statusFilter) && item.category !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.author || '').toLowerCase().includes(q) ||
        String(item.excerpt || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  const publishedCount = items.filter((i) => i.status === 'Published').length;
  const draftCount = items.length - publishedCount;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Kelola Berita & Artikel"
        description="Publikasikan berita prestasi, kegiatan, dan pengumuman resmi madrasah."
        icon={Newspaper}
        tintBg="bg-sky-100/80 text-sky-700"
        badge={<AdminBadge tone="sky">{items.length} Artikel</AdminBadge>}
        action={
          <AdminButton
            type="button"
            variant={formOpen ? 'secondary' : 'primary'}
            onClick={() => (formOpen ? resetForm() : setFormOpen(true))}
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {formOpen ? 'Tutup Editor' : 'Tulis Berita'}
          </AdminButton>
        }
      />

      {formOpen && (
        <AdminGlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-100/80">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                {editingId ? 'Edit Berita / Artikel' : 'Tulis Berita Baru'}
              </h3>
              <AdminBadge tone={status === 'Published' ? 'emerald' : 'amber'}>
                {status}
              </AdminBadge>
            </div>

            {linkedAchievementId && !editingId && (
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                <Trophy className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Berita ini dibuat dari data <strong>Kejuaraan &amp; Prestasi</strong> dan akan ditautkan otomatis setelah diterbitkan.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField label="Judul Berita" htmlFor="news-title" required>
                <input
                  id="news-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Siswa MAN 2 Raih Medali KSM Provinsi"
                  className="mw-input"
                />
              </AdminField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminField label="Kategori" htmlFor="news-category">
                  <select
                    id="news-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mw-input"
                  >
                    <option value="General">Umum</option>
                    <option value="Academic">Akademik</option>
                    <option value="Event">Kegiatan</option>
                    <option value="Alert">Pengumuman</option>
                  </select>
                </AdminField>

                <AdminField label="Status Publikasi" htmlFor="news-status">
                  <select
                    id="news-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="mw-input"
                  >
                    <option value="Published">Published (Tayang)</option>
                    <option value="Draft">Draft (Simpan Konsep)</option>
                  </select>
                </AdminField>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <AdminField label="Penulis" htmlFor="news-author">
                <input
                  id="news-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField
                label="Tanggal Publikasi"
                htmlFor="news-publish-date"
                helperText="Kosongkan untuk memakai waktu sekarang."
              >
                <input
                  id="news-publish-date"
                  type="datetime-local"
                  value={publishDateLocal}
                  onChange={(e) => setPublishDateLocal(e.target.value)}
                  className="mw-input text-xs"
                />
              </AdminField>

              <AdminMediaField
                label="Gambar Sampul (URL atau Upload)"
                value={imageUrl}
                onChange={setImageUrl}
                onPreviewClick={(src) => setImageLightbox(src)}
              />
            </div>

            <AdminField
              label="Ringkasan Singkat (Opsional)"
              htmlFor="news-excerpt"
              helperText="Jika dikosongkan, sistem otomatis mengambil ringkasan awal dari isi artikel."
            >
              <input
                id="news-excerpt"
                type="text"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Ringkasan pendek yang tampil pada kartu beranda..."
                className="mw-input"
              />
            </AdminField>

            <AdminHtmlEditor
              label="Isi Artikel"
              value={content}
              onChange={setContent}
              required
              rows={8}
              placeholder="<p>Tuliskan isi berita madrasah di sini...</p>"
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton type="button" variant="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton type="submit" disabled={saving}>
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Terbitkan Berita'}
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
        searchPlaceholder="Cari judul, penulis, atau ringkasan berita..."
        activeFilter={statusFilter}
        onFilterChange={(id) => {
          setStatusFilter(id);
          setPage(1);
        }}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'Published', label: 'Published', count: publishedCount },
          { id: 'Draft', label: 'Draft', count: draftCount },
          { id: 'Academic', label: 'Akademik' },
          { id: 'Event', label: 'Kegiatan' },
          { id: 'Alert', label: 'Pengumuman' },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={Newspaper}
          title={items.length === 0 ? 'Belum Ada Berita' : 'Berita Tidak Ditemukan'}
          description={
            items.length === 0
              ? 'Klik tombol Tulis Berita untuk menerbitkan artikel pertama madrasah.'
              : 'Tidak ada berita yang cocok dengan pencarian atau filter Anda.'
          }
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Tulis Berita Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-3">
          <div className="space-y-2.5">
            {paginatedItems.map((item) => {
              const imgMatch = (item.content || '').match(/<img[^>]+src=["']([^"']+)["']/i);
              const thumb = resolveAssetUrl(item.imageUrl || (imgMatch ? imgMatch[1] : ''));
              const dateLabel = item.publishDate
                ? new Date(item.publishDate).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : '';

              return (
                <div
                  key={item.id}
                  className="mw-subcard p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-violet-200 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    {thumb ? (
                      <button
                        type="button"
                        onClick={() => setImageLightbox(thumb)}
                        className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 border border-white shadow-sm shrink-0"
                        title="Lihat gambar sampul"
                      >
                        <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
                      </button>
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-sky-100/80 text-sky-700 flex items-center justify-center shrink-0">
                        <Newspaper className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge tone={item.status === 'Published' ? 'emerald' : 'amber'}>
                          {item.status}
                        </AdminBadge>
                        <AdminBadge tone="violet">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </AdminBadge>
                        {dateLabel && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Calendar className="w-3 h-3" />
                            {dateLabel}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-heading font-bold text-slate-900 line-clamp-2 sm:truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate">Oleh: {item.author || 'Admin'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-indigo-50">
                    <AdminIconButton
                      type="button"
                      tone="violet"
                      onClick={() => setPreviewItem(item)}
                      aria-label="Pratinjau berita"
                      title="Pratinjau Artikel"
                    >
                      <Eye className="w-4 h-4" />
                    </AdminIconButton>
                    <AdminIconButton
                      type="button"
                      tone="neutral"
                      onClick={() => handleEdit(item)}
                      aria-label="Edit berita"
                      title="Edit Berita"
                    >
                      <Edit2 className="w-4 h-4" />
                    </AdminIconButton>
                    <AdminIconButton
                      type="button"
                      tone="danger"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Hapus berita"
                      title="Hapus Berita"
                    >
                      <Trash2 className="w-4 h-4" />
                    </AdminIconButton>
                  </div>
                </div>
              );
            })}
          </div>
          <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </AdminGlassCard>
      )}

      <AdminModal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || 'Pratinjau Artikel'}
        subtitle={
          previewItem
            ? `${CATEGORY_LABELS[previewItem.category] || previewItem.category} • ${previewItem.author || 'Admin'}`
            : undefined
        }
        maxWidthClass="sm:max-w-2xl"
        footer={
          previewItem && (
            <>
              <a
                href={`/news/${previewItem.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-2xl bg-white border border-indigo-100 text-xs font-semibold text-violet-700 hover:bg-violet-50"
              >
                Buka di Halaman Publik
              </a>
              <AdminButton
                type="button"
                onClick={() => {
                  const item = previewItem;
                  setPreviewItem(null);
                  handleEdit(item);
                }}
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Artikel
              </AdminButton>
            </>
          )
        }
      >
        {previewItem && (
          <div className="space-y-4">
            {previewItem.imageUrl && (
              <img
                src={resolveAssetUrl(previewItem.imageUrl)}
                alt={previewItem.title}
                className="w-full max-h-60 object-cover rounded-2xl border border-indigo-100"
              />
            )}
            <SafeHtml
              content={previewItem.content || ''}
              as="article"
              className="prose prose-sm max-w-none prose-headings:font-heading prose-a:text-violet-700 prose-img:rounded-xl"
            />
          </div>
        )}
      </AdminModal>

      <AdminModal
        isOpen={Boolean(imageLightbox)}
        onClose={() => setImageLightbox(null)}
        title="Pratinjau Gambar Sampul"
        maxWidthClass="sm:max-w-xl"
      >
        {imageLightbox && (
          <img
            src={imageLightbox}
            alt="Pratinjau sampul"
            className="w-full max-h-[65vh] object-contain rounded-2xl bg-slate-50"
          />
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Berita?"
        message={`Berita "${deleteTarget?.title || ''}" akan dihapus permanen dari CMS mandiri.`}
        confirmLabel="Ya, Hapus Berita"
        loading={deleting}
      />
    </div>
  );
};
