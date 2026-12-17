import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  ExternalLink,
  ImagePlus,
  Images,
  Link2,
  Newspaper,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_LEVELS,
  type AchievementGalleryImage,
  type AchievementItem,
  resolveAchievementHref,
} from '../../../lib/services/achievements';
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
  AdminToggle,
} from './dashboard/AdminPrimitives';

export const NEWS_PREFILL_STORAGE_KEY = 'mw_news_prefill_from_achievement';

interface AchievementsSectionAdminProps {
  onOpenNewsEditor?: () => void;
}

export const AchievementsSectionAdmin: React.FC<AchievementsSectionAdminProps> = ({
  onOpenNewsEditor,
}) => {
  const [items, setItems] = useState<AchievementItem[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [galleryList, setGalleryList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Structured Form Fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [competitionName, setCompetitionName] = useState('');
  const [rankAward, setRankAward] = useState('');
  const [category, setCategory] = useState<string>('Akademik & Sains');
  const [level, setLevel] = useState<string>('Kabupaten/Kota');
  const [year, setYear] = useState<string>(String(new Date().getFullYear()));
  const [participantName, setParticipantName] = useState('');
  const [participantClass, setParticipantClass] = useState('');
  const [coachName, setCoachName] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [storyContent, setStoryContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [galleryImages, setGalleryImages] = useState<AchievementGalleryImage[]>([]);
  const [newsId, setNewsId] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<'Published' | 'Draft'>('Published');
  const [saving, setSaving] = useState(false);

  // Gallery Picker Modal
  const [galleryPickerTarget, setGalleryPickerTarget] = useState<'cover' | 'doc' | null>(null);
  const [imageLightbox, setImageLightbox] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AchievementItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Filter & Pagination
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [achRes, newsRes, galRes] = await Promise.all([
        adminDashboardApi.listAchievements(),
        adminDashboardApi.listNews().catch(() => []),
        adminDashboardApi.listGallery().catch(() => []),
      ]);
      setItems(Array.isArray(achRes) ? achRes : []);
      setNewsList(Array.isArray(newsRes) ? newsRes : []);
      setGalleryList(Array.isArray(galRes) ? galRes : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat data prestasi.';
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
    setSlug('');
    setCompetitionName('');
    setRankAward('');
    setCategory('Akademik & Sains');
    setLevel('Kabupaten/Kota');
    setYear(String(new Date().getFullYear()));
    setParticipantName('');
    setParticipantClass('');
    setCoachName('');
    setOrganizer('');
    setEventDate('');
    setLocation('');
    setSummary('');
    setStoryContent('');
    setCoverImage('');
    setGalleryImages([]);
    setNewsId('');
    setIsFeatured(false);
    setStatus('Published');
    setFormOpen(false);
  }, []);

  const handleEdit = (item: AchievementItem) => {
    setEditingId(item.id);
    setTitle(item.title || '');
    setSlug(item.slug || '');
    setCompetitionName(item.competitionName || '');
    setRankAward(item.rankAward || '');
    setCategory(item.category || 'Akademik & Sains');
    setLevel(item.level || '');
    setYear(String(item.year || new Date().getFullYear()));
    setParticipantName(item.participantName || '');
    setParticipantClass(item.participantClass || '');
    setCoachName(item.coachName || '');
    setOrganizer(item.organizer || '');
    setEventDate(item.eventDate || '');
    setLocation(item.location || '');
    setSummary(item.summary || '');
    setStoryContent(item.storyContent || '');
    setCoverImage(item.coverImage || '');
    setGalleryImages(Array.isArray(item.galleryImages) ? item.galleryImages : []);
    setNewsId(item.newsId || '');
    setIsFeatured(Boolean(item.isFeatured));
    setStatus(item.status === 'Draft' ? 'Draft' : 'Published');
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        slug: slug.trim() || undefined,
        competitionName,
        rankAward,
        category,
        level,
        year: Number(year) || new Date().getFullYear(),
        participantName,
        participantClass,
        coachName,
        organizer,
        eventDate,
        location,
        summary,
        storyContent,
        coverImage,
        galleryImages: galleryImages.filter((g) => g.url.trim() !== ''),
        newsId: newsId || null,
        isFeatured,
        status,
      };

      if (editingId) {
        await adminDashboardApi.updateAchievement(editingId, payload);
        toast.success('Data prestasi berhasil diperbarui.');
      } else {
        await adminDashboardApi.createAchievement(payload);
        toast.success('Data prestasi berhasil ditambahkan.');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan data prestasi.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteAchievement(deleteTarget.id);
      toast.success('Data prestasi berhasil dihapus.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus data prestasi.');
    } finally {
      setDeleting(false);
    }
  };

  const handleCreateNewsFromAchievement = (item: AchievementItem) => {
    const infoLines = [
      item.competitionName ? `<li><strong>Kompetisi:</strong> ${item.competitionName}</li>` : '',
      item.rankAward ? `<li><strong>Penghargaan:</strong> ${item.rankAward}</li>` : '',
      item.level ? `<li><strong>Tingkat:</strong> ${item.level}</li>` : '',
      item.participantName
        ? `<li><strong>Peserta:</strong> ${item.participantName}${item.participantClass ? ` (${item.participantClass})` : ''}</li>`
        : '',
      item.coachName ? `<li><strong>Pembimbing:</strong> ${item.coachName}</li>` : '',
      item.organizer ? `<li><strong>Penyelenggara:</strong> ${item.organizer}</li>` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const draftBody =
      item.storyContent && item.storyContent.trim()
        ? `${item.storyContent}\n${infoLines ? `<h3>Rincian Pencapaian</h3>\n<ul>${infoLines}</ul>` : ''}`
        : `<p>${item.summary || `Peserta didik MAN 2 Lombok Timur meraih prestasi ${item.rankAward} pada ajang ${item.competitionName}.`}</p>\n${
            infoLines ? `<h3>Rincian Pencapaian</h3>\n<ul>${infoLines}</ul>` : ''
          }`;

    const prefill = {
      achievementId: item.id,
      title: `${item.rankAward} ${item.competitionName}${item.year ? ` (${item.year})` : ''}`,
      category: 'Academic',
      excerpt:
        item.summary ||
        `Capaian ${item.rankAward} pada ${item.competitionName} tingkat ${item.level || 'Madrasah'}.`,
      imageUrl: item.coverImage || item.galleryImages?.[0]?.url || '',
      content: draftBody,
    };

    try {
      sessionStorage.setItem(NEWS_PREFILL_STORAGE_KEY, JSON.stringify(prefill));
    } catch {
      // Ignore storage failures
    }

    if (onOpenNewsEditor) {
      onOpenNewsEditor();
    } else {
      toast.info('Silakan buka menu Berita & Artikel untuk menerbitkan berita baru.');
    }
  };

  const addGalleryRow = () => {
    setGalleryImages((prev) => [...prev, { url: '', caption: '' }]);
  };

  const updateGalleryRow = (idx: number, patch: Partial<AchievementGalleryImage>) => {
    setGalleryImages((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  };

  const moveGalleryRow = (idx: number, dir: -1 | 1) => {
    setGalleryImages((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const removeGalleryRow = (idx: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const selectedLinkedNews = useMemo(
    () => newsList.find((n) => n.id === newsId) || null,
    [newsList, newsId]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeFilter === 'Published' && item.status !== 'Published') return false;
      if (activeFilter === 'Draft' && item.status !== 'Draft') return false;
      if (activeFilter === 'LINKED' && !item.hasActiveNews) return false;
      if (activeFilter === 'STANDALONE' && item.hasActiveNews) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.competitionName.toLowerCase().includes(q) ||
        item.rankAward.toLowerCase().includes(q) ||
        item.participantName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, search, activeFilter]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  const publishedCount = items.filter((i) => i.status === 'Published').length;
  const linkedNewsCount = items.filter((i) => i.hasActiveNews).length;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Kelola Kejuaraan & Prestasi"
        description="Etalase capaian siswa di halaman /prestasi, foto dokumentasi tambahan, serta tautan otomatis ke berita resmi."
        icon={Trophy}
        tintBg="bg-amber-100/80 text-amber-700"
        badge={<AdminBadge tone="emerald">{publishedCount} Publik</AdminBadge>}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/prestasi"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-2xl bg-white/95 hover:bg-white border border-indigo-100 text-xs font-semibold text-slate-700 shadow-sm transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-violet-600" />
              Lihat Etalase Publik
            </a>
            <AdminButton
              type="button"
              onClick={() => {
                if (formOpen && !editingId) {
                  setFormOpen(false);
                } else {
                  resetForm();
                  setFormOpen(true);
                }
              }}
            >
              {formOpen && !editingId ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {formOpen && !editingId ? 'Tutup Form' : 'Tambah Prestasi'}
            </AdminButton>
          </div>
        }
      />

      {formOpen && (
        <AdminGlassCard className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-indigo-100/80">
            <h3 className="text-sm font-heading font-bold text-slate-900">
              {editingId ? 'Sunting Data Prestasi' : 'Tambah Kejuaraan / Prestasi Baru'}
            </h3>
            <AdminIconButton type="button" onClick={resetForm} aria-label="Tutup form">
              <X className="w-4 h-4" />
            </AdminIconButton>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Identitas & Kompetisi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <AdminField label="Judul Prestasi" htmlFor="ach-title" required>
                <input
                  id="ach-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mis. Raih Juara 3 OMI Fisika Kabupaten"
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Nama Kompetisi / Ajang" htmlFor="ach-comp" required>
                <input
                  id="ach-comp"
                  type="text"
                  required
                  value={competitionName}
                  onChange={(e) => setCompetitionName(e.target.value)}
                  placeholder="Mis. Olimpiade Madrasah Indonesia (OMI) Fisika"
                  className="mw-input"
                />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <AdminField label="Peringkat / Penghargaan" htmlFor="ach-rank" required>
                <input
                  id="ach-rank"
                  type="text"
                  required
                  value={rankAward}
                  onChange={(e) => setRankAward(e.target.value)}
                  placeholder="Mis. Juara 1 / Medali Perak"
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Kategori Bidang" htmlFor="ach-category">
                <select
                  id="ach-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mw-input"
                >
                  {ACHIEVEMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField label="Tingkat Kompetisi" htmlFor="ach-level">
                <select
                  id="ach-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mw-input"
                >
                  <option value="">-- Tidak Dicantumkan --</option>
                  {ACHIEVEMENT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField label="Tahun" htmlFor="ach-year" required>
                <input
                  id="ach-year"
                  type="number"
                  min={2000}
                  max={2100}
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="mw-input"
                />
              </AdminField>
            </div>

            {/* Peserta & Penyelenggara */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <AdminField label="Nama Peserta / Tim" htmlFor="ach-participant">
                <input
                  id="ach-participant"
                  type="text"
                  value={participantName}
                  onChange={(e) => setParticipantName(e.target.value)}
                  placeholder="Mis. L. Alvin Adi Winata"
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Kelas / Angkatan Saat Lomba" htmlFor="ach-class">
                <input
                  id="ach-class"
                  type="text"
                  value={participantClass}
                  onChange={(e) => setParticipantClass(e.target.value)}
                  placeholder="Mis. XII IPA / Kelas X-3"
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Guru Pembimbing" htmlFor="ach-coach">
                <input
                  id="ach-coach"
                  type="text"
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  placeholder="Mis. Bapak Saiful, S.Pd."
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Penyelenggara" htmlFor="ach-organizer">
                <input
                  id="ach-organizer"
                  type="text"
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder="Mis. Kemenag Kab. Lombok Timur"
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Tanggal Pelaksanaan" htmlFor="ach-date">
                <input
                  id="ach-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Lokasi Kegiatan" htmlFor="ach-location">
                <input
                  id="ach-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Mis. Selong, Lombok Timur"
                  className="mw-input"
                />
              </AdminField>
            </div>

            {/* Tautan Anti-Duplikasi Berita + Slug */}
            <div className="rounded-2xl bg-violet-50/70 border border-violet-200/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-violet-700" />
                  <span className="text-xs font-bold text-slate-900">
                    Tautan Berita Resmi (Anti-Duplikasi) & Permalink
                  </span>
                </div>
                {newsId ? (
                  selectedLinkedNews?.status === 'Published' ? (
                    <AdminBadge tone="emerald">
                      Klik Kartu → /news/{newsId.slice(0, 8)}… (Berita Aktif)
                    </AdminBadge>
                  ) : (
                    <AdminBadge tone="amber">
                      Berita Draft/Tidak Aktif → Fallback ke /prestasi/…
                    </AdminBadge>
                  )
                ) : (
                  <AdminBadge tone="sky">
                    Klik Kartu → /prestasi/{slug || 'otomatis'} (Halaman Detail Prestasi)
                  </AdminBadge>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <AdminField
                  label="Hubungkan ke Berita yang Sudah Ada (Opsional)"
                  htmlFor="ach-news-id"
                  helperText="Jika ditautkan ke berita berstatus Published, klik foto/judul/kartu prestasi langsung membuka halaman berita tanpa membuat berita ganda."
                >
                  <select
                    id="ach-news-id"
                    value={newsId}
                    onChange={(e) => setNewsId(e.target.value)}
                    className="mw-input"
                  >
                    <option value="">-- Tidak ditautkan (Gunakan Halaman Detail Prestasi) --</option>
                    {newsList.map((n) => (
                      <option key={n.id} value={n.id}>
                        [{n.status}] {n.title}
                      </option>
                    ))}
                  </select>
                </AdminField>

                <AdminField
                  label="Slug URL Detail (/prestasi/:slug)"
                  htmlFor="ach-slug"
                  helperText="Kosongkan agar dibuat otomatis dari judul prestasi. Menjadi fallback aman jika berita terkait dihapus/di-draft."
                >
                  <input
                    id="ach-slug"
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="Otomatis, mis. juara-3-omi-fisika-kabupaten-2026"
                    className="mw-input font-mono text-xs"
                  />
                </AdminField>
              </div>
            </div>

            {/* Media Utama & Galeri Tambahan */}
            <div className="space-y-3">
              <AdminMediaField
                label="Foto Utama Prestasi"
                value={coverImage}
                onChange={setCoverImage}
                purpose="image"
                uploadLabel="Upload Foto Utama"
                onPreviewClick={(resolved) => setImageLightbox(resolved)}
              />
              <div className="flex flex-wrap items-center gap-2 -mt-1">
                <AdminButton
                  type="button"
                  variant="ghost"
                  onClick={() => setGalleryPickerTarget('cover')}
                >
                  <Images className="w-3.5 h-3.5" />
                  Pilih Foto Utama dari Galeri ({galleryList.length})
                </AdminButton>
              </div>
            </div>

            {/* Galeri Dokumentasi Tambahan (Repeater) */}
            <div className="rounded-2xl bg-white/80 border border-indigo-100 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    Dokumentasi Foto Tambahan (Piala, Kegiatan, Sertifikat)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Ditampilkan sebagai galeri foto dengan Lightbox di halaman detail prestasi maupun berita terkait.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <AdminButton
                    type="button"
                    variant="secondary"
                    onClick={() => setGalleryPickerTarget('doc')}
                  >
                    <Images className="w-3.5 h-3.5" />
                    Ambil dari Galeri
                  </AdminButton>
                  <AdminButton type="button" variant="ghost" onClick={addGalleryRow}>
                    <ImagePlus className="w-3.5 h-3.5" />
                    Tambah Slot Foto
                  </AdminButton>
                </div>
              </div>

              {galleryImages.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  Belum ada foto dokumentasi tambahan. Foto utama tetap otomatis ditampilkan di Lightbox detail.
                </p>
              ) : (
                <div className="space-y-3">
                  {galleryImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-indigo-100 bg-slate-50/70 p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-600">
                          Foto Dokumentasi #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <AdminIconButton
                            type="button"
                            onClick={() => moveGalleryRow(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Naikkan urutan foto"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </AdminIconButton>
                          <AdminIconButton
                            type="button"
                            onClick={() => moveGalleryRow(idx, 1)}
                            disabled={idx === galleryImages.length - 1}
                            aria-label="Turunkan urutan foto"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </AdminIconButton>
                          <AdminIconButton
                            type="button"
                            tone="danger"
                            onClick={() => removeGalleryRow(idx)}
                            aria-label="Hapus foto dokumentasi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </AdminIconButton>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <AdminMediaField
                          label="URL / Upload Gambar"
                          value={img.url}
                          onChange={(url) => updateGalleryRow(idx, { url })}
                          purpose="image"
                          onPreviewClick={(resolved) => setImageLightbox(resolved)}
                        />
                        <AdminField label="Keterangan Foto (Caption)">
                          <input
                            type="text"
                            value={img.caption || ''}
                            onChange={(e) => updateGalleryRow(idx, { caption: e.target.value })}
                            placeholder="Mis. Penyerahan piala oleh Kepala Madrasah"
                            className="mw-input"
                          />
                        </AdminField>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ringkasan & Cerita Pencapaian */}
            <AdminField
              label="Ringkasan Singkat Kartu"
              htmlFor="ach-summary"
              helperText="Tampil singkat di kartu etalase dan metadata SEO."
            >
              <textarea
                id="ach-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan prestasi, proses persiapan, dan pencapaian siswa..."
                className="mw-input resize-y"
              />
            </AdminField>

            <AdminHtmlEditor
              label="Cerita Pencapaian Lengkap"
              value={storyContent}
              onChange={setStoryContent}
              rows={6}
              placeholder="<p>Ceritakan proses persiapan, jalannya kompetisi, kontribusi pembimbing, dan makna inspiratif capaian ini...</p>"
            />

            {/* Status & Sorotan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
              <AdminToggle
                checked={isFeatured}
                onChange={setIsFeatured}
                label="Tampilkan di Sorotan Utama (Spotlight)"
                description="Menempatkan prestasi ini di kartu utama paling atas pada halaman /prestasi."
              />

              <AdminField label="Status Publikasi" htmlFor="ach-status">
                <select
                  id="ach-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value === 'Draft' ? 'Draft' : 'Published')}
                  className="mw-input"
                >
                  <option value="Published">Published (Tampil di Website)</option>
                  <option value="Draft">Draft (Disembunyikan)</option>
                </select>
              </AdminField>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton type="button" variant="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton type="submit" disabled={saving}>
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Prestasi'}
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
        searchPlaceholder="Cari judul prestasi, lomba, siswa, atau kategori..."
        activeFilter={activeFilter}
        onFilterChange={(id) => {
          setActiveFilter(id);
          setPage(1);
        }}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'Published', label: 'Published', count: publishedCount },
          { id: 'LINKED', label: 'Terhubung Berita', count: linkedNewsCount },
          { id: 'STANDALONE', label: 'Halaman Mandiri', count: items.length - linkedNewsCount },
          { id: 'Draft', label: 'Draft', count: items.length - publishedCount },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={Trophy}
          title={items.length === 0 ? 'Belum Ada Data Prestasi' : 'Prestasi Tidak Ditemukan'}
          description={
            items.length === 0
              ? 'Klik Tambah Prestasi untuk mendokumentasikan kejuaraan peserta didik di etalase /prestasi.'
              : 'Tidak ada data prestasi yang cocok dengan filter atau pencarian.'
          }
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Tambah Prestasi Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-3">
          <div className="space-y-2.5">
            {paginatedItems.map((item) => {
              const thumb = resolveAssetUrl(item.coverImage || item.galleryImages?.[0]?.url || '');
              const targetHref = resolveAchievementHref(item);

              return (
                <div
                  key={item.id}
                  className="mw-subcard p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 hover:border-amber-200 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    {thumb ? (
                      <button
                        type="button"
                        onClick={() => setImageLightbox(thumb)}
                        className="w-16 h-14 sm:w-20 sm:h-16 rounded-2xl overflow-hidden bg-slate-100 border border-indigo-100 shrink-0"
                        aria-label={`Perbesar foto ${item.title}`}
                      >
                        <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
                      </button>
                    ) : (
                      <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                        <Trophy className="w-6 h-6" />
                      </div>
                    )}

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge tone="amber">{item.rankAward}</AdminBadge>
                        {item.level && <AdminBadge tone="violet">{item.level}</AdminBadge>}
                        <AdminBadge tone="slate">{item.year}</AdminBadge>
                        <AdminBadge tone={item.status === 'Published' ? 'emerald' : 'slate'}>
                          {item.status}
                        </AdminBadge>
                        {item.isFeatured && (
                          <AdminBadge tone="sky">
                            <Sparkles className="w-3 h-3" /> Sorotan
                          </AdminBadge>
                        )}
                      </div>

                      <h4 className="text-sm font-heading font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h4>

                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{item.competitionName}</span>
                        {item.participantName ? ` • ${item.participantName}` : ''}
                        {item.participantClass ? ` (${item.participantClass})` : ''}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-slate-600 font-mono">
                          Tujuan Klik:{' '}
                          <strong className="text-emerald-700">{targetHref}</strong>
                        </span>
                        {item.hasActiveNews ? (
                          <AdminBadge tone="emerald">
                            <Newspaper className="w-3 h-3" /> Tertaut Berita
                          </AdminBadge>
                        ) : (
                          <AdminBadge tone="sky">Halaman Detail Mandiri</AdminBadge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0 justify-end">
                    {!item.newsId && (
                      <AdminButton
                        type="button"
                        variant="ghost"
                        onClick={() => handleCreateNewsFromAchievement(item)}
                        title="Buka editor Berita & Artikel dengan data prestasi terisi otomatis"
                      >
                        <Newspaper className="w-3.5 h-3.5" />
                        Buat Berita
                      </AdminButton>
                    )}

                    <a
                      href={targetHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] px-2.5 rounded-xl border border-indigo-100 bg-white/90 hover:bg-violet-50 text-slate-600 hover:text-violet-700 shadow-sm text-xs font-semibold gap-1"
                      title="Buka halaman publik"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Buka</span>
                    </a>

                    <AdminIconButton
                      type="button"
                      tone="violet"
                      onClick={() => handleEdit(item)}
                      aria-label={`Sunting ${item.title}`}
                      title="Sunting prestasi"
                    >
                      <Edit2 className="w-4 h-4" />
                    </AdminIconButton>

                    <AdminIconButton
                      type="button"
                      tone="danger"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Hapus ${item.title}`}
                      title="Hapus prestasi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </AdminIconButton>
                  </div>
                </div>
              );
            })}
          </div>

          <AdminPagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </AdminGlassCard>
      )}

      {/* Gallery Picker Modal (Reuse existing gallery media without re-upload) */}
      <AdminModal
        isOpen={galleryPickerTarget !== null}
        onClose={() => setGalleryPickerTarget(null)}
        title={
          galleryPickerTarget === 'cover'
            ? 'Pilih Foto Utama dari Galeri'
            : 'Tambahkan Foto dari Galeri ke Dokumentasi'
        }
        subtitle="Gunakan kembali aset foto yang sudah diunggah di Galeri Kegiatan."
        maxWidthClass="sm:max-w-3xl"
      >
        {galleryList.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-8">
            Belum ada foto tersimpan di Galeri Kegiatan.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {galleryList.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  if (galleryPickerTarget === 'cover') {
                    setCoverImage(g.url || '');
                    toast.success('Foto utama dipilih dari galeri.');
                  } else {
                    setGalleryImages((prev) => [
                      ...prev,
                      { url: g.url || '', caption: g.description || g.title || '' },
                    ]);
                    toast.success('Foto ditambahkan ke daftar dokumentasi.');
                  }
                  setGalleryPickerTarget(null);
                }}
                className="group text-left rounded-2xl overflow-hidden border border-indigo-100 bg-white hover:border-violet-400 shadow-sm transition-all"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={resolveAssetUrl(g.url)}
                    alt={g.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-bold text-slate-800 line-clamp-1">{g.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{g.category || 'Galeri'}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </AdminModal>

      {/* Lightbox Modal */}
      <AdminModal
        isOpen={Boolean(imageLightbox)}
        onClose={() => setImageLightbox(null)}
        title="Pratinjau Foto Prestasi"
        maxWidthClass="sm:max-w-3xl"
      >
        {imageLightbox && (
          <img
            src={imageLightbox}
            alt="Pratinjau foto"
            className="w-full max-h-[70vh] object-contain rounded-2xl bg-slate-900"
          />
        )}
      </AdminModal>

      {/* Delete Confirm */}
      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Data Prestasi?"
        message={
          deleteTarget
            ? `Data prestasi "${deleteTarget.title}" akan dihapus dari etalase /prestasi. Jika terhubung ke suatu berita, artikel beritanya tetap aman dan tidak ikut terhapus.`
            : ''
        }
        confirmLabel="Ya, Hapus"
        loading={deleting}
      />
    </div>
  );
};
