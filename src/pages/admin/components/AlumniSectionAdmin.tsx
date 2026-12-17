import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  BarChart3,
  BookOpenText,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Edit2,
  ExternalLink,
  Eye,
  Filter,
  Image as ImageIcon,
  Inbox,
  Newspaper,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';
import {
  EMPTY_ALUMNI_SHOWCASE,
  type AlumniAgendaItem,
  type AlumniShowcaseConfig,
  type AlumniSubmissionRecord,
  type AlumniSubmissionStatus,
  type AlumniSubmissionType,
  type CuratedAlumniStory,
  type VerifiedAlumniMetric,
} from '../../../lib/services/alumni';
import { containsAlumniKeyword } from '../../alumni/alumniContentParser';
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

type AdminAlumniSubTab = 'submissions' | 'showcase' | 'curation';

const TYPE_LABEL: Record<AlumniSubmissionType, string> = {
  update: 'Pembaruan Data',
  contribution: 'Alumni Berbagi',
  story: 'Kisah Alumni',
};

const TYPE_TONE: Record<AlumniSubmissionType, 'sky' | 'emerald' | 'violet'> = {
  update: 'sky',
  contribution: 'emerald',
  story: 'violet',
};

const STATUS_LABEL: Record<AlumniSubmissionStatus, string> = {
  pending: 'Menunggu Tinjauan',
  reviewed: 'Sudah Ditindaklanjuti',
  approved: 'Terverifikasi',
  archived: 'Diarsipkan',
};

const STATUS_TONE: Record<AlumniSubmissionStatus, 'amber' | 'sky' | 'emerald' | 'slate'> = {
  pending: 'amber',
  reviewed: 'sky',
  approved: 'emerald',
  archived: 'slate',
};

interface AlumniSectionAdminProps {
  onNavigateTab?: (tab: string, options?: { openCreate?: boolean }) => void;
  onPendingCountSync?: () => void;
}

export const AlumniSectionAdmin: React.FC<AlumniSectionAdminProps> = ({
  onNavigateTab,
  onPendingCountSync,
}) => {
  const [subTab, setSubTab] = useState<AdminAlumniSubTab>('submissions');

  const [submissions, setSubmissions] = useState<AlumniSubmissionRecord[]>([]);
  const [showcase, setShowcase] = useState<AlumniShowcaseConfig>(EMPTY_ALUMNI_SHOWCASE);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [galleryList, setGalleryList] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Submissions filter & pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [gradYearFilter, setGradYearFilter] = useState<string>('ALL');
  const [storyReadyOnly, setStoryReadyOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [exportingCsv, setExportingCsv] = useState(false);

  // Detail & Moderation Modal
  const [detailItem, setDetailItem] = useState<AlumniSubmissionRecord | null>(null);
  const [editStatus, setEditStatus] = useState<AlumniSubmissionStatus>('reviewed');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AlumniSubmissionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Showcase editing state
  const [savingShowcase, setSavingShowcase] = useState(false);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [storyForm, setStoryForm] = useState<CuratedAlumniStory>({
    id: '',
    name: '',
    gradYear: '',
    program: '',
    roleOrAchievement: '',
    quoteOrSummary: '',
    imageUrl: '',
    sourceSubmissionId: '',
    status: 'Published',
  });

  const [agendaModalOpen, setAgendaModalOpen] = useState(false);
  const [editingAgendaId, setEditingAgendaId] = useState<string | null>(null);
  const [agendaForm, setAgendaForm] = useState<AlumniAgendaItem>({
    id: '',
    title: '',
    dateText: '',
    location: '',
    description: '',
    isActive: true,
  });

  const [metricModalOpen, setMetricModalOpen] = useState(false);
  const [editingMetricId, setEditingMetricId] = useState<string | null>(null);
  const [metricForm, setMetricForm] = useState<VerifiedAlumniMetric>({
    id: '',
    value: '',
    label: '',
    note: '',
    isActive: true,
  });

  const [curationSearch, setCurationSearch] = useState('');
  const [galleryPickerOpen, setGalleryPickerOpen] = useState<'hero' | 'story' | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [subRes, scRes, nRes, gRes] = await Promise.all([
        adminDashboardApi.listAlumniSubmissions(),
        adminDashboardApi.getAlumniShowcase(),
        adminDashboardApi.listNews().catch(() => []),
        adminDashboardApi.listGallery().catch(() => []),
      ]);
      setSubmissions(Array.isArray(subRes) ? subRes : []);
      if (scRes && typeof scRes === 'object') {
        setShowcase({ ...EMPTY_ALUMNI_SHOWCASE, ...scRes });
      }
      setNewsList(Array.isArray(nRes) ? nRes : []);
      setGalleryList(Array.isArray(gRes) ? gRes : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat modul Keluarga Alumni.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const persistShowcase = async (nextConfig: AlumniShowcaseConfig, successMsg: string) => {
    setSavingShowcase(true);
    try {
      const res = await adminDashboardApi.saveAlumniShowcase(nextConfig);
      if (res?.data && typeof res.data === 'object') {
        setShowcase({ ...EMPTY_ALUMNI_SHOWCASE, ...res.data });
      } else {
        setShowcase(nextConfig);
      }
      toast.success(successMsg);
      return true;
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan konten showcase Alumni.');
      return false;
    } finally {
      setSavingShowcase(false);
    }
  };

  /* ── Submission KPIs & Filters ── */

  const gradYearOptions = useMemo(() => {
    const yrs = Array.from(new Set(submissions.map((s) => s.gradYear).filter(Boolean)));
    return yrs.sort((a, b) => Number(b) - Number(a));
  }, [submissions]);

  const counts = useMemo(() => {
    let pending = 0;
    let reviewed = 0;
    let approved = 0;
    let archived = 0;
    let storyReady = 0;
    for (const s of submissions) {
      if (s.status === 'pending') pending++;
      else if (s.status === 'reviewed') reviewed++;
      else if (s.status === 'approved') approved++;
      else if (s.status === 'archived') archived++;
      if (s.allowStoryContact) storyReady++;
    }
    return {
      total: submissions.length,
      pending,
      reviewed,
      approved,
      archived,
      storyReady,
      publishedStories: showcase.stories.filter((s) => s.status !== 'Draft').length,
      activeAgendas: showcase.agendas.filter((a) => a.isActive !== false).length,
    };
  }, [submissions, showcase.stories, showcase.agendas]);

  const filteredSubmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && item.submissionType !== typeFilter) return false;
      if (gradYearFilter !== 'ALL' && item.gradYear !== gradYearFilter) return false;
      if (storyReadyOnly && !item.allowStoryContact) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.gradYear.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.institutionOrCompany.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.program.toLowerCase().includes(q) ||
        item.contributionInterest.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [submissions, search, statusFilter, typeFilter, gradYearFilter, storyReadyOnly]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredSubmissions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedSubmissions = filteredSubmissions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const openDetailModal = (item: AlumniSubmissionRecord) => {
    setDetailItem(item);
    setEditStatus(item.status === 'pending' ? 'reviewed' : item.status);
    setEditAdminNotes(item.adminNotes || '');
  };

  const handleSaveModeration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailItem) return;
    setUpdatingStatus(true);
    try {
      const res = await adminDashboardApi.updateAlumniSubmission(detailItem.id, {
        status: editStatus,
        adminNotes: editAdminNotes,
      });
      setSubmissions((prev) =>
        prev.map((row) =>
          row.id === detailItem.id
            ? {
                ...row,
                status: editStatus,
                adminNotes: editAdminNotes,
                reviewedAt: res?.reviewedAt || row.reviewedAt,
                reviewedBy: res?.reviewedBy || row.reviewedBy,
              }
            : row
        )
      );
      setDetailItem((prev) =>
        prev
          ? {
              ...prev,
              status: editStatus,
              adminNotes: editAdminNotes,
              reviewedAt: res?.reviewedAt || prev.reviewedAt,
              reviewedBy: res?.reviewedBy || prev.reviewedBy,
            }
          : null
      );
      toast.success('Status & catatan pengajuan alumni disimpan.');
      onPendingCountSync?.();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal memperbarui pengajuan alumni.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const confirmDeleteSubmission = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteAlumniSubmission(deleteTarget.id);
      toast.success('Data pengajuan alumni dihapus.');
      if (detailItem?.id === deleteTarget.id) setDetailItem(null);
      setSubmissions((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      onPendingCountSync?.();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus data pengajuan.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await adminDashboardApi.downloadAlumniCsv({
        status: statusFilter,
        type: typeFilter,
        gradYear: gradYearFilter,
        storyReady: storyReadyOnly,
        q: search,
      });
      toast.success('File CSV rekap data alumni berhasil diunduh.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengekspor CSV.');
    } finally {
      setExportingCsv(false);
    }
  };

  /* ── Curate Submission -> Story Draft (Opt-In Aware) ── */

  const handleCurateFromSubmission = (sub: AlumniSubmissionRecord) => {
    const roleDefault = [sub.activityStatus, sub.institutionOrCompany]
      .filter(Boolean)
      .join(' — ');

    setDetailItem(null);
    setSubTab('showcase');
    setEditingStoryId(null);
    setStoryForm({
      id: `story-${Date.now()}`,
      name: sub.fullName,
      gradYear: sub.gradYear,
      program: sub.program || '',
      roleOrAchievement: roleDefault || 'Alumni MAN 2 Lombok Timur',
      quoteOrSummary:
        sub.message ||
        `${sub.fullName} merupakan alumni angkatan ${sub.gradYear} MAN 2 Lombok Timur yang kini beraktivitas di ${sub.institutionOrCompany || sub.city || 'masyarakat'}.`,
      imageUrl: '',
      sourceSubmissionId: sub.id,
      // Default to Draft so admin reviews consent & wording first (privacy-by-design)
      status: 'Draft',
    });
    setStoryModalOpen(true);
    if (!sub.allowStoryContact) {
      toast.info(
        'Catatan Privasi: Pengirim belum mencentang opsi bersedia dihubungi untuk profil publik. Pastikan ada izin langsung sebelum mengubah status ke Published.'
      );
    } else {
      toast.success('Data dipindahkan ke draf Profil & Kisah Alumni. Tinjau lalu terbitkan jika siap.');
    }
  };

  /* ── Stories CRUD ── */

  const openNewStoryModal = () => {
    setEditingStoryId(null);
    setStoryForm({
      id: `story-${Date.now()}`,
      name: '',
      gradYear: '',
      program: '',
      roleOrAchievement: '',
      quoteOrSummary: '',
      imageUrl: '',
      sourceSubmissionId: '',
      status: 'Published',
    });
    setStoryModalOpen(true);
  };

  const openEditStoryModal = (story: CuratedAlumniStory) => {
    setEditingStoryId(story.id);
    setStoryForm({ ...story, status: story.status === 'Draft' ? 'Draft' : 'Published' });
    setStoryModalOpen(true);
  };

  const saveStoryModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyForm.name.trim() || !storyForm.quoteOrSummary.trim()) {
      toast.error('Nama alumni dan kutipan/cerita wajib diisi.');
      return;
    }
    const nextStories = editingStoryId
      ? showcase.stories.map((s) => (s.id === editingStoryId ? storyForm : s))
      : [...showcase.stories, { ...storyForm, id: storyForm.id || `story-${Date.now()}` }];
    const ok = await persistShowcase(
      { ...showcase, stories: nextStories },
      editingStoryId ? 'Profil kisah alumni diperbarui.' : 'Profil kisah alumni ditambahkan.'
    );
    if (ok) setStoryModalOpen(false);
  };

  const moveStory = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= showcase.stories.length) return;
    const copy = [...showcase.stories];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    await persistShowcase({ ...showcase, stories: copy }, 'Urutan kisah alumni diperbarui.');
  };

  const deleteStory = async (id: string) => {
    const next = showcase.stories.filter((s) => s.id !== id);
    await persistShowcase({ ...showcase, stories: next }, 'Profil kisah alumni dihapus.');
  };

  /* ── Metrics CRUD (max 4 verified cards) ── */

  const openMetricModal = (metric?: VerifiedAlumniMetric) => {
    if (metric) {
      setEditingMetricId(metric.id || null);
      setMetricForm({ isActive: true, ...metric });
    } else {
      setEditingMetricId(null);
      setMetricForm({
        id: `metric-${Date.now()}`,
        value: '',
        label: '',
        note: '',
        isActive: true,
      });
    }
    setMetricModalOpen(true);
  };

  const saveMetricModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricForm.value.trim() || !metricForm.label.trim()) {
      toast.error('Angka/nilai metrik dan label wajib diisi.');
      return;
    }
    const nextMetrics = editingMetricId
      ? showcase.metrics.map((m) => (m.id === editingMetricId ? metricForm : m))
      : [...showcase.metrics, { ...metricForm, id: metricForm.id || `metric-${Date.now()}` }];
    const ok = await persistShowcase(
      { ...showcase, metrics: nextMetrics.slice(0, 4) },
      editingMetricId ? 'Metrik jejak alumni diperbarui.' : 'Metrik jejak alumni ditambahkan.'
    );
    if (ok) setMetricModalOpen(false);
  };

  const deleteMetric = async (id?: string) => {
    if (!id) return;
    const next = showcase.metrics.filter((m) => m.id !== id);
    await persistShowcase({ ...showcase, metrics: next }, 'Metrik jejak alumni dihapus.');
  };

  /* ── Agendas CRUD ── */

  const openAgendaModal = (agenda?: AlumniAgendaItem) => {
    if (agenda) {
      setEditingAgendaId(agenda.id);
      setAgendaForm({ isActive: true, ...agenda });
    } else {
      setEditingAgendaId(null);
      setAgendaForm({
        id: `agenda-${Date.now()}`,
        title: '',
        dateText: '',
        location: '',
        description: '',
        isActive: true,
      });
    }
    setAgendaModalOpen(true);
  };

  const saveAgendaModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaForm.title.trim() || !agendaForm.dateText.trim()) {
      toast.error('Judul agenda dan jadwal waktu wajib diisi.');
      return;
    }
    const nextAgendas = editingAgendaId
      ? showcase.agendas.map((a) => (a.id === editingAgendaId ? agendaForm : a))
      : [...showcase.agendas, { ...agendaForm, id: agendaForm.id || `agenda-${Date.now()}` }];
    const ok = await persistShowcase(
      { ...showcase, agendas: nextAgendas },
      editingAgendaId ? 'Agenda alumni diperbarui.' : 'Agenda alumni ditambahkan.'
    );
    if (ok) setAgendaModalOpen(false);
  };

  const deleteAgenda = async (id: string) => {
    const next = showcase.agendas.filter((a) => a.id !== id);
    await persistShowcase({ ...showcase, agendas: next }, 'Agenda alumni dihapus.');
  };

  /* ── Curation Helpers (News & Gallery for /alumni Sections 5 & 6) ── */

  const toggleNewsCuration = async (newsId: string, action: 'include' | 'exclude' | 'auto') => {
    const nextInc = showcase.includedNewsIds.filter((id) => id !== newsId);
    const nextExc = showcase.excludedNewsIds.filter((id) => id !== newsId);
    if (action === 'include') nextInc.push(newsId);
    if (action === 'exclude') nextExc.push(newsId);
    await persistShowcase(
      { ...showcase, includedNewsIds: nextInc, excludedNewsIds: nextExc },
      action === 'exclude'
        ? 'Artikel dikecualikan dari halaman /alumni.'
        : action === 'include'
          ? 'Artikel disematkan di halaman /alumni.'
          : 'Pengaturan artikel dikembalikan ke deteksi otomatis.'
    );
  };

  const toggleGalleryCuration = async (galId: string, action: 'include' | 'exclude' | 'auto') => {
    const nextInc = showcase.includedGalleryIds.filter((id) => id !== galId);
    const nextExc = showcase.excludedGalleryIds.filter((id) => id !== galId);
    if (action === 'include') nextInc.push(galId);
    if (action === 'exclude') nextExc.push(galId);
    await persistShowcase(
      { ...showcase, includedGalleryIds: nextInc, excludedGalleryIds: nextExc },
      action === 'exclude'
        ? 'Foto dikecualikan dari halaman /alumni.'
        : action === 'include'
          ? 'Foto disematkan ke galeri alumni.'
          : 'Pengaturan foto dikembalikan ke deteksi otomatis.'
    );
  };

  const publishedNews = useMemo(
    () =>
      newsList.filter((n) => !n.status || String(n.status).toLowerCase() === 'published'),
    [newsList]
  );

  const curationQuery = curationSearch.trim().toLowerCase();

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Keluarga Besar Alumni & Lulusan"
        description="Kelola data lulusan masuk dari formulir /alumni, kurasi kisah inspiratif, metrik terverifikasi, agenda reuni, serta berita & galeri alumni."
        icon={Users}
        tintBg="bg-teal-100/80 text-teal-700"
        badge={
          counts.pending > 0 ? (
            <AdminBadge tone="amber">{counts.pending} Menunggu Tinjauan</AdminBadge>
          ) : (
            <AdminBadge tone="emerald">{counts.total} Data Masuk</AdminBadge>
          )
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/alumni"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-2xl bg-white/95 hover:bg-white border border-indigo-100 text-xs font-semibold text-slate-700 shadow-sm transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-violet-600" />
              Lihat Halaman /alumni
            </a>
          </div>
        }
      />

      {/* Mini Bento KPI Strip + Sub-tab Switcher */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminGlassCard className="!p-3.5 sm:!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100/80 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500 truncate">Menunggu Tinjauan</p>
            <p className="text-lg sm:text-xl font-heading font-bold text-slate-900 tabular-nums">
              {counts.pending}
              <span className="text-xs font-normal text-slate-400 ml-1">/ {counts.total}</span>
            </p>
          </div>
        </AdminGlassCard>

        <AdminGlassCard className="!p-3.5 sm:!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500 truncate">Siap Diceritakan</p>
            <p className="text-lg sm:text-xl font-heading font-bold text-slate-900 tabular-nums">
              {counts.storyReady}
              <span className="text-xs font-normal text-slate-400 ml-1">Opt-in</span>
            </p>
          </div>
        </AdminGlassCard>

        <AdminGlassCard className="!p-3.5 sm:!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-violet-100/80 text-violet-700 flex items-center justify-center shrink-0">
            <BookOpenText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500 truncate">Profil Kisah Terbit</p>
            <p className="text-lg sm:text-xl font-heading font-bold text-slate-900 tabular-nums">
              {counts.publishedStories}
              <span className="text-xs font-normal text-slate-400 ml-1">Kisah</span>
            </p>
          </div>
        </AdminGlassCard>

        <AdminGlassCard className="!p-3.5 sm:!p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-100/80 text-sky-700 flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500 truncate">Agenda Aktif</p>
            <p className="text-lg sm:text-xl font-heading font-bold text-slate-900 tabular-nums">
              {counts.activeAgendas}
              <span className="text-xs font-normal text-slate-400 ml-1">Agenda</span>
            </p>
          </div>
        </AdminGlassCard>
      </div>

      {/* Sub-navigation Switcher */}
      <AdminGlassCard className="!p-2">
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-1.5"
          role="tablist"
          aria-label="Sub-menu Pengelolaan Alumni"
        >
          {[
            {
              id: 'submissions' as const,
              label: 'Data Masuk & Moderasi',
              badge: counts.pending > 0 ? counts.pending : undefined,
              icon: Inbox,
            },
            {
              id: 'showcase' as const,
              label: 'Kisah, Metrik & Agenda',
              icon: Sparkles,
            },
            {
              id: 'curation' as const,
              label: 'Kurasi Berita & Galeri',
              icon: Newspaper,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`min-h-[44px] px-4 py-2 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                  active
                    ? 'mw-pill-active text-white'
                    : 'text-slate-600 hover:bg-white/90 hover:text-violet-700'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? 'bg-white text-violet-700' : 'bg-orange-500 text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </AdminGlassCard>

      {loading ? (
        <AdminSkeleton rows={5} />
      ) : loadError && submissions.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={loadAll} />
      ) : subTab === 'submissions' ? (
        /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
         * TAB 1: DATA MASUK & MODERASI PENGAJUAN ALUMNI
         * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
        <div className="space-y-4">
          <AdminFilterBar
            search={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            searchPlaceholder="Cari nama alumni, tahun lulus, kota, kampus/instansi, email..."
            activeFilter={statusFilter}
            onFilterChange={(id) => {
              setStatusFilter(id);
              setPage(1);
            }}
            totalShowing={filteredSubmissions.length}
            rightSlot={
              <AdminButton
                type="button"
                variant="secondary"
                disabled={exportingCsv || filteredSubmissions.length === 0}
                onClick={handleExportCsv}
              >
                <Download className="w-3.5 h-3.5 text-emerald-700" />
                {exportingCsv ? 'Mengekspor...' : 'Ekspor CSV'}
              </AdminButton>
            }
            filters={[
              { id: 'ALL', label: 'Semua Status', count: counts.total },
              { id: 'pending', label: 'Menunggu Tinjauan', count: counts.pending },
              { id: 'reviewed', label: 'Ditindaklanjuti', count: counts.reviewed },
              { id: 'approved', label: 'Terverifikasi', count: counts.approved },
              { id: 'archived', label: 'Diarsipkan', count: counts.archived },
            ]}
          />

          {/* Secondary Filter Strip (Type, GradYear, Story Opt-in) */}
          <AdminGlassCard className="!p-3 sm:!p-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Filter className="w-3.5 h-3.5 text-violet-600" />
                Filter Lanjut:
              </span>
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter jenis pengajuan"
                className="h-9 px-3 rounded-xl bg-white border border-indigo-100 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                <option value="ALL">Semua Jenis Pengajuan</option>
                <option value="update">Pembaruan Data Lulusan</option>
                <option value="contribution">Alumni Berbagi</option>
                <option value="story">Kisah Alumni</option>
              </select>

              <select
                value={gradYearFilter}
                onChange={(e) => {
                  setGradYearFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter tahun lulus"
                className="h-9 px-3 rounded-xl bg-white border border-indigo-100 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                <option value="ALL">Semua Angkatan</option>
                {gradYearOptions.map((y) => (
                  <option key={y} value={y}>
                    Lulusan {y}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setStoryReadyOnly((v) => !v);
                  setPage(1);
                }}
                aria-pressed={storyReadyOnly}
                className={`h-9 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  storyReadyOnly
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-600 border-indigo-100 hover:border-emerald-300'
                }`}
              >
                Siap Diceritakan ({counts.storyReady})
              </button>
            </div>

            {(typeFilter !== 'ALL' || gradYearFilter !== 'ALL' || storyReadyOnly || search || statusFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                  setTypeFilter('ALL');
                  setGradYearFilter('ALL');
                  setStoryReadyOnly(false);
                  setPage(1);
                }}
                className="text-xs font-semibold text-rose-600 hover:underline px-2"
              >
                Reset Filter
              </button>
            )}
          </AdminGlassCard>

          {filteredSubmissions.length === 0 ? (
            <AdminEmptyState
              icon={Users}
              title={submissions.length === 0 ? 'Belum Ada Data Alumni Masuk' : 'Data Tidak Ditemukan'}
              description={
                submissions.length === 0
                  ? 'Pengajuan pembaruan data lulusan, pendaftaran narasumber Alumni Berbagi, dan kiriman kisah alumni dari halaman /alumni akan masuk langsung ke sini.'
                  : 'Tidak ada data pengajuan yang sesuai dengan filter pencarian saat ini.'
              }
            />
          ) : (
            <AdminGlassCard className="space-y-3">
              <div className="space-y-2.5">
                {paginatedSubmissions.map((item) => {
                  const dateLabel = item.createdAt
                    ? new Date(item.createdAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-';

                  return (
                    <div
                      key={item.id}
                      className={`mw-subcard p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${
                        item.status === 'pending'
                          ? 'border-amber-200 bg-amber-50/35'
                          : 'hover:border-violet-200'
                      }`}
                    >
                      <div className="min-w-0 space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <AdminBadge tone={STATUS_TONE[item.status] || 'slate'}>
                            {STATUS_LABEL[item.status] || item.status}
                          </AdminBadge>
                          <AdminBadge tone={TYPE_TONE[item.submissionType] || 'sky'}>
                            {TYPE_LABEL[item.submissionType] || item.submissionType}
                          </AdminBadge>
                          <AdminBadge tone="slate">
                            Lulus {item.gradYear}
                            {item.entryYear ? ` (Masuk ${item.entryYear})` : ''}
                          </AdminBadge>
                          {item.allowStoryContact && (
                            <AdminBadge tone="emerald">
                              <Sparkles className="w-3 h-3" /> Siap Dikurasi
                            </AdminBadge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <h4 className="text-sm font-heading font-bold text-slate-900">
                            {item.fullName}
                          </h4>
                          {item.program && (
                            <span className="text-xs text-slate-500">• {item.program}</span>
                          )}
                          {item.city && (
                            <span className="text-xs text-slate-500">• Domisili: {item.city}</span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600">
                          {item.activityStatus ? `${item.activityStatus}` : ''}
                          {item.institutionOrCompany
                            ? `${item.activityStatus ? ' di ' : ''}${item.institutionOrCompany}`
                            : ''}
                          {item.contributionInterest
                            ? `${item.activityStatus || item.institutionOrCompany ? ' • ' : ''}Minat: ${item.contributionInterest}`
                            : ''}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                          <span>{dateLabel}</span>
                          <span>Email: {item.email}</span>
                          {item.phone && <span>WA: {item.phone}</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0 justify-end">
                        <AdminButton
                          type="button"
                          variant="secondary"
                          onClick={() => openDetailModal(item)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Tinjau
                        </AdminButton>

                        <AdminButton
                          type="button"
                          variant="ghost"
                          onClick={() => handleCurateFromSubmission(item)}
                          title="Buat draf profil kisah inspiratif di website dari pengajuan ini"
                        >
                          <BookOpenText className="w-3.5 h-3.5" />
                          Kurasi Kisah
                        </AdminButton>

                        <AdminIconButton
                          type="button"
                          tone="danger"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Hapus data ${item.fullName}`}
                          title="Hapus pengajuan"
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
        </div>
      ) : subTab === 'showcase' ? (
        /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
         * TAB 2: PROFIL KISAH, METRIK TERVERIFIKASI, AGENDA & NARASI
         * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
        <div className="space-y-5">
          {/* Sub-blok A: Profil & Kisah Alumni Inspiratif (Seksi 4) */}
          <AdminGlassCard className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-100/80">
              <div>
                <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900 flex items-center gap-2">
                  <BookOpenText className="w-4 h-4 text-violet-600" />
                  <span>Profil &amp; Kisah Alumni Inspiratif (Seksi 4 /alumni)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kisah berstatus Published akan tampil dalam layout majalah pada halaman /alumni. Hanya terbitkan setelah ada persetujuan alumni terkait.
                </p>
              </div>
              <AdminButton type="button" onClick={openNewStoryModal} disabled={savingShowcase}>
                <Plus className="w-4 h-4" />
                Tambah Kisah Alumni
              </AdminButton>
            </div>

            {showcase.stories.length === 0 ? (
              <div className="rounded-2xl bg-slate-50/80 border border-indigo-100/80 p-5 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Belum ada profil kisah alumni yang dikurasi.
                </p>
                <p className="text-[11px] text-slate-500 max-w-lg mx-auto">
                  Di halaman publik /alumni, seksi ini menampilkan ajakan berbagi kisah yang jujur (tanpa tokoh fiktif). Klik <strong>Tambah Kisah Alumni</strong> atau gunakan tombol <strong>Kurasi Kisah</strong> pada Tab Data Masuk.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {showcase.stories.map((st, idx) => (
                  <div
                    key={st.id}
                    className="mw-subcard p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      {st.imageUrl ? (
                        <img
                          src={resolveAssetUrl(st.imageUrl)}
                          alt={st.name}
                          className="w-12 h-12 rounded-2xl object-cover border border-indigo-100 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-heading font-bold text-sm shrink-0">
                          {st.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <AdminBadge tone={st.status === 'Draft' ? 'amber' : 'emerald'}>
                            {st.status || 'Published'}
                          </AdminBadge>
                          {idx === 0 && (
                            <AdminBadge tone="violet">Sorotan Utama</AdminBadge>
                          )}
                          {st.gradYear && (
                            <AdminBadge tone="slate">Angkatan {st.gradYear}</AdminBadge>
                          )}
                        </div>
                        <h4 className="text-sm font-heading font-bold text-slate-900 truncate">
                          {st.name}
                        </h4>
                        <p className="text-xs text-slate-500 truncate">{st.roleOrAchievement}</p>
                        <p className="text-xs text-slate-600 line-clamp-2 italic">
                          &ldquo;{st.quoteOrSummary}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 justify-end">
                      <AdminIconButton
                        type="button"
                        onClick={() => moveStory(idx, -1)}
                        disabled={idx === 0 || savingShowcase}
                        aria-label="Naikkan urutan"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </AdminIconButton>
                      <AdminIconButton
                        type="button"
                        onClick={() => moveStory(idx, 1)}
                        disabled={idx === showcase.stories.length - 1 || savingShowcase}
                        aria-label="Turunkan urutan"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </AdminIconButton>
                      <AdminIconButton
                        type="button"
                        tone="violet"
                        onClick={() => openEditStoryModal(st)}
                        aria-label={`Edit kisah ${st.name}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </AdminIconButton>
                      <AdminIconButton
                        type="button"
                        tone="danger"
                        onClick={() => deleteStory(st.id)}
                        disabled={savingShowcase}
                        aria-label={`Hapus kisah ${st.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </AdminIconButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminGlassCard>

          {/* Sub-blok B: Angka & Jejak Terverifikasi (Seksi 3) */}
          <AdminGlassCard className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-100/80">
              <div>
                <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-700" />
                  <span>Angka &amp; Jejak Terverifikasi (Seksi 3 /alumni)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Opsional (maks. 4 kartu). Hanya tampil bila diisi data rekap valid. Jika kosong/nonaktif, halaman /alumni otomatis menampilkan 4 Pilar Kebersamaan Alumni tanpa angka fiktif.
                </p>
              </div>
              <AdminButton
                type="button"
                variant="secondary"
                disabled={savingShowcase || showcase.metrics.length >= 4}
                onClick={() => openMetricModal()}
              >
                <Plus className="w-4 h-4" />
                Tambah Metrik ({showcase.metrics.length}/4)
              </AdminButton>
            </div>

            {showcase.metrics.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Belum ada metrik angka terverifikasi — halaman publik saat ini menampilkan 4 Pilar Kualitatif.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {showcase.metrics.map((m) => (
                  <div
                    key={m.id || m.label}
                    className="mw-subcard p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <AdminBadge tone={m.isActive !== false ? 'emerald' : 'slate'}>
                          {m.isActive !== false ? 'Aktif' : 'Nonaktif'}
                        </AdminBadge>
                        <div className="flex items-center gap-1">
                          <AdminIconButton
                            type="button"
                            tone="violet"
                            onClick={() => openMetricModal(m)}
                            aria-label={`Edit metrik ${m.label}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </AdminIconButton>
                          <AdminIconButton
                            type="button"
                            tone="danger"
                            onClick={() => deleteMetric(m.id)}
                            aria-label={`Hapus metrik ${m.label}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </AdminIconButton>
                        </div>
                      </div>
                      <p className="text-xl font-heading font-extrabold text-emerald-800">{m.value}</p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">{m.label}</p>
                      {m.note && <p className="text-[11px] text-slate-500 mt-0.5">{m.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminGlassCard>

          {/* Sub-blok C: Agenda & Temu Alumni (Seksi 8) */}
          <AdminGlassCard className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-100/80">
              <div>
                <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900 flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-sky-600" />
                  <span>Agenda &amp; Temu Alumni (Seksi 8 /alumni)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Jadwal resmi temu alumni, reuni lintas angkatan, atau forum alumni berbagi bersama siswa.
                </p>
              </div>
              <AdminButton type="button" variant="secondary" onClick={() => openAgendaModal()}>
                <Plus className="w-4 h-4" />
                Tambah Agenda
              </AdminButton>
            </div>

            {showcase.agendas.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Belum ada agenda temu alumni yang dijadwalkan. Halaman publik menampilkan ajakan koordinasi reuni resmi.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {showcase.agendas.map((ag) => (
                  <div
                    key={ag.id}
                    className="mw-subcard p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge tone={ag.isActive !== false ? 'emerald' : 'slate'}>
                          {ag.isActive !== false ? 'Tampil di Web' : 'Arsip'}
                        </AdminBadge>
                        <AdminBadge tone="sky">{ag.dateText}</AdminBadge>
                      </div>
                      <h4 className="text-sm font-heading font-bold text-slate-900">{ag.title}</h4>
                      {ag.location && (
                        <p className="text-xs text-slate-500">Lokasi: {ag.location}</p>
                      )}
                      {ag.description && (
                        <p className="text-xs text-slate-600 line-clamp-2">{ag.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <AdminIconButton
                        type="button"
                        tone="violet"
                        onClick={() => openAgendaModal(ag)}
                        aria-label={`Edit agenda ${ag.title}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </AdminIconButton>
                      <AdminIconButton
                        type="button"
                        tone="danger"
                        onClick={() => deleteAgenda(ag.id)}
                        aria-label={`Hapus agenda ${ag.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </AdminIconButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminGlassCard>

          {/* Sub-blok D: Pengantar Tentang Alumni & Hero Opsional (Seksi 1 & 2) */}
          <AdminGlassCard className="space-y-4">
            <div className="pb-3 border-b border-indigo-100/80">
              <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900">
                Narasi Tentang Komunitas Alumni &amp; Hero Halaman (Seksi 1–2)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menyimpan narasi pengantar secara langsung di sini (otomatis disinkronkan dengan halaman dinamis <code>alumni-profil</code>). Bagian Hero dapat dibiarkan kosong untuk memakai templat resmi bawaan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <AdminField
                label="Judul Hero Khusus (Opsional)"
                htmlFor="alumni-hero-title-input"
                helperText="Kosongkan untuk memakai default: Satu Almamater, Sejuta Cerita."
              >
                <input
                  id="alumni-hero-title-input"
                  type="text"
                  value={showcase.heroTitle}
                  onChange={(e) => setShowcase((prev) => ({ ...prev, heroTitle: e.target.value }))}
                  placeholder="Satu Almamater, Sejuta Cerita."
                  className="mw-input"
                />
              </AdminField>

              <AdminField
                label="Subjudul Hero (Opsional)"
                htmlFor="alumni-hero-sub-input"
              >
                <input
                  id="alumni-hero-sub-input"
                  type="text"
                  value={showcase.heroSubtitle}
                  onChange={(e) =>
                    setShowcase((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                  }
                  placeholder="Menyambung silaturahmi lintas angkatan lulusan MAN 2 Lombok Timur..."
                  className="mw-input"
                />
              </AdminField>
            </div>

            <div className="space-y-2">
              <AdminMediaField
                label="Foto Hero Alumni (Opsional)"
                value={showcase.heroImageUrl}
                onChange={(url) => setShowcase((prev) => ({ ...prev, heroImageUrl: url }))}
                helperText="Kosongkan untuk menggunakan foto gedung kampus utama /hero-building.webp."
              />
              {galleryList.length > 0 && (
                <AdminButton
                  type="button"
                  variant="ghost"
                  onClick={() => setGalleryPickerOpen('hero')}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Pilih dari Galeri ({galleryList.length})
                </AdminButton>
              )}
            </div>

            <AdminHtmlEditor
              label="Narasi Tentang Keluarga Besar Alumni"
              value={showcase.aboutHtml}
              onChange={(html) => setShowcase((prev) => ({ ...prev, aboutHtml: html }))}
              rows={7}
              placeholder="<p>Tuliskan sambutan, visi kebersamaan, atau sejarah singkat ikatan alumni...</p>"
            />

            <div className="flex justify-end pt-2 border-t border-indigo-100/80">
              <AdminButton
                type="button"
                disabled={savingShowcase}
                onClick={() =>
                  persistShowcase(showcase, 'Narasi & pengaturan Hero Alumni berhasil disimpan.')
                }
              >
                <Save className="w-4 h-4" />
                {savingShowcase ? 'Menyimpan...' : 'Simpan Narasi & Hero Alumni'}
              </AdminButton>
            </div>
          </AdminGlassCard>
        </div>
      ) : (
        /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
         * TAB 3: KURASI BERITA & GALERI ALUMNI (SEKSI 5 & 6)
         * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
        <div className="space-y-4">
          <AdminGlassCard className="!p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                Kendali Berita &amp; Foto Galeri yang Tampil di /alumni
              </h3>
              <p className="text-xs text-slate-500">
                Secara bawaan halaman /alumni menyaring berita &amp; galeri yang memuat kata kunci alumni/reuni/pelepasan. Di sini Anda dapat mengecualikan artikel yang tidak relevan atau menyematkan foto/artikel secara manual.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onNavigateTab && (
                <>
                  <AdminButton
                    type="button"
                    variant="secondary"
                    onClick={() => onNavigateTab('news', { openCreate: true })}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tulis Berita Alumni
                  </AdminButton>
                  <AdminButton
                    type="button"
                    variant="ghost"
                    onClick={() => onNavigateTab('gallery')}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Kelola Galeri
                  </AdminButton>
                </>
              )}
            </div>
          </AdminGlassCard>

          <AdminFilterBar
            search={curationSearch}
            onSearchChange={setCurationSearch}
            searchPlaceholder="Cari judul berita atau foto galeri untuk diatur ke halaman Alumni..."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* News Curation */}
            <AdminGlassCard className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-indigo-100/80">
                <h4 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-sky-600" />
                  <span>Artikel Berita Terbit ({publishedNews.length})</span>
                </h4>
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {publishedNews
                  .filter((n) =>
                    !curationQuery
                      ? true
                      : `${n.title || ''} ${n.excerpt || ''}`.toLowerCase().includes(curationQuery)
                  )
                  .map((n) => {
                    const id = String(n.id);
                    const isIncluded = showcase.includedNewsIds.includes(id);
                    const isExcluded = showcase.excludedNewsIds.includes(id);
                    const autoMatch = containsAlumniKeyword(
                      `${n.title || ''} ${n.excerpt || ''} ${n.category || ''}`
                    );
                    const effectivelyShown = !isExcluded && (isIncluded || autoMatch);

                    return (
                      <div key={id} className="mw-subcard p-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {effectivelyShown ? (
                            <AdminBadge tone="emerald">Tampil di /alumni</AdminBadge>
                          ) : (
                            <AdminBadge tone="slate">Tidak Tampil</AdminBadge>
                          )}
                          {isIncluded && <AdminBadge tone="sky">Disematkan Manual</AdminBadge>}
                          {isExcluded && <AdminBadge tone="amber">Dikecualikan Manual</AdminBadge>}
                          {!isIncluded && !isExcluded && autoMatch && (
                            <AdminBadge tone="violet">Cocok Keyword Otomatis</AdminBadge>
                          )}
                        </div>

                        <p className="text-xs font-bold text-slate-800 leading-snug">{n.title}</p>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {!effectivelyShown && (
                            <AdminButton
                              type="button"
                              variant="ghost"
                              disabled={savingShowcase}
                              onClick={() => toggleNewsCuration(id, 'include')}
                            >
                              Tampilkan di Alumni
                            </AdminButton>
                          )}
                          {effectivelyShown && (
                            <AdminButton
                              type="button"
                              variant="danger"
                              disabled={savingShowcase}
                              onClick={() => toggleNewsCuration(id, 'exclude')}
                            >
                              Keluarkan dari Alumni
                            </AdminButton>
                          )}
                          {(isIncluded || isExcluded) && (
                            <AdminButton
                              type="button"
                              variant="secondary"
                              disabled={savingShowcase}
                              onClick={() => toggleNewsCuration(id, 'auto')}
                            >
                              Mode Otomatis
                            </AdminButton>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </AdminGlassCard>

            {/* Gallery Curation */}
            <AdminGlassCard className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-indigo-100/80">
                <h4 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  <span>Foto Galeri Kegiatan ({galleryList.length})</span>
                </h4>
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {galleryList
                  .filter((g) =>
                    !curationQuery
                      ? true
                      : `${g.title || ''} ${g.description || ''} ${g.category || ''}`
                          .toLowerCase()
                          .includes(curationQuery)
                  )
                  .map((g) => {
                    const id = String(g.id);
                    const isIncluded = showcase.includedGalleryIds.includes(id);
                    const isExcluded = showcase.excludedGalleryIds.includes(id);
                    const autoMatch = containsAlumniKeyword(
                      `${g.title || ''} ${g.description || ''} ${g.category || ''}`
                    );
                    const effectivelyShown = !isExcluded && (isIncluded || autoMatch);

                    return (
                      <div key={id} className="mw-subcard p-3 flex items-start gap-3">
                        <img
                          src={resolveAssetUrl(g.url)}
                          alt={g.title}
                          className="w-16 h-12 rounded-xl object-cover shrink-0 bg-slate-100"
                        />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            {effectivelyShown ? (
                              <AdminBadge tone="emerald">Tampil di /alumni</AdminBadge>
                            ) : (
                              <AdminBadge tone="slate">Tidak Tampil</AdminBadge>
                            )}
                            {isIncluded && <AdminBadge tone="sky">Disematkan</AdminBadge>}
                            {isExcluded && <AdminBadge tone="amber">Dikecualikan</AdminBadge>}
                          </div>
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">{g.title}</p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {!effectivelyShown && (
                              <AdminButton
                                type="button"
                                variant="ghost"
                                disabled={savingShowcase}
                                onClick={() => toggleGalleryCuration(id, 'include')}
                              >
                                Sematkan di Alumni
                              </AdminButton>
                            )}
                            {effectivelyShown && (
                              <AdminButton
                                type="button"
                                variant="danger"
                                disabled={savingShowcase}
                                onClick={() => toggleGalleryCuration(id, 'exclude')}
                              >
                                Keluarkan
                              </AdminButton>
                            )}
                            {(isIncluded || isExcluded) && (
                              <AdminButton
                                type="button"
                                variant="secondary"
                                disabled={savingShowcase}
                                onClick={() => toggleGalleryCuration(id, 'auto')}
                              >
                                Otomatis
                              </AdminButton>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </AdminGlassCard>
          </div>
        </div>
      )}

      {/* ── MODAL: DETAIL & TINDAK LANJUT PENGAJUAN ALUMNI ── */}
      <AdminModal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem ? detailItem.fullName : 'Detail Alumni'}
        subtitle={
          detailItem
            ? `${TYPE_LABEL[detailItem.submissionType] || detailItem.submissionType} • Lulusan ${detailItem.gradYear}`
            : undefined
        }
        maxWidthClass="sm:max-w-2xl"
      >
        {detailItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <AdminBadge tone={STATUS_TONE[detailItem.status]}>
                {STATUS_LABEL[detailItem.status]}
              </AdminBadge>
              <AdminBadge tone="emerald">
                <ShieldCheck className="w-3 h-3" /> Disetujui UU PDP
              </AdminBadge>
              {detailItem.allowStoryContact ? (
                <AdminBadge tone="violet">Bersedia Dikurasi untuk Profil Publik</AdminBadge>
              ) : (
                <AdminBadge tone="slate">Khusus Internal (Tidak untuk Publikasi)</AdminBadge>
              )}
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Nama Lengkap', val: detailItem.fullName },
                {
                  label: 'Tahun Masuk / Lulus',
                  val: `${detailItem.entryYear ? `Masuk ${detailItem.entryYear} • ` : ''}Lulus ${detailItem.gradYear}`,
                },
                { label: 'Jurusan / Program', val: detailItem.program || '-' },
                { label: 'Domisili', val: detailItem.city || '-' },
                { label: 'Aktivitas Saat Ini', val: detailItem.activityStatus || '-' },
                { label: 'Kampus / Instansi / Usaha', val: detailItem.institutionOrCompany || '-' },
                { label: 'Email Aktif (Privat)', val: detailItem.email },
                { label: 'No. HP / WhatsApp (Privat)', val: detailItem.phone || '-' },
                ...(detailItem.contributionInterest
                  ? [{ label: 'Minat Kontribusi', val: detailItem.contributionInterest }]
                  : []),
              ].map((row) => (
                <div
                  key={row.label}
                  className="p-3 rounded-2xl bg-white/90 border border-indigo-100/80"
                >
                  <dt className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    {row.label}
                  </dt>
                  <dd className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5 break-words">
                    {row.val}
                  </dd>
                </div>
              ))}
            </dl>

            {detailItem.message && (
              <div className="p-3.5 rounded-2xl bg-white/90 border border-indigo-100/80 space-y-1">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Pesan / Kisah Alumni
                </p>
                <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {detailItem.message}
                </p>
              </div>
            )}

            <form
              onSubmit={handleSaveModeration}
              className="rounded-2xl bg-violet-50/75 border border-violet-200/80 p-4 space-y-3"
            >
              <h4 className="text-xs font-bold text-slate-900">Tindak Lanjut &amp; Catatan Admin</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminField label="Status Peninjauan" htmlFor="sub-mod-status">
                  <select
                    id="sub-mod-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AlumniSubmissionStatus)}
                    className="mw-input"
                  >
                    <option value="pending">Menunggu Tinjauan</option>
                    <option value="reviewed">Sudah Ditindaklanjuti</option>
                    <option value="approved">Terverifikasi / Disetujui</option>
                    <option value="archived">Diarsipkan</option>
                  </select>
                </AdminField>

                {detailItem.reviewedAt && (
                  <div className="flex flex-col justify-end pb-1 text-[11px] text-slate-500">
                    <span>
                      Terakhir ditinjau oleh <strong>@{detailItem.reviewedBy || 'admin'}</strong>
                    </span>
                    <span>
                      {new Date(detailItem.reviewedAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                )}
              </div>

              <AdminField label="Catatan Internal Pengelola" htmlFor="sub-mod-notes">
                <textarea
                  id="sub-mod-notes"
                  rows={2}
                  value={editAdminNotes}
                  onChange={(e) => setEditAdminNotes(e.target.value)}
                  placeholder="Mis. Sudah dihubungi via WhatsApp untuk jadwal narasumber..."
                  className="mw-input resize-y"
                />
              </AdminField>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <AdminButton
                  type="button"
                  variant="ghost"
                  onClick={() => handleCurateFromSubmission(detailItem)}
                >
                  <BookOpenText className="w-4 h-4" />
                  Jadikan Draf Profil Kisah
                </AdminButton>
                <div className="flex items-center gap-2">
                  <AdminButton
                    type="button"
                    variant="secondary"
                    onClick={() => setDetailItem(null)}
                  >
                    Tutup
                  </AdminButton>
                  <AdminButton type="submit" disabled={updatingStatus}>
                    <CheckCircle2 className="w-4 h-4" />
                    {updatingStatus ? 'Menyimpan...' : 'Simpan Tindak Lanjut'}
                  </AdminButton>
                </div>
              </div>
            </form>
          </div>
        )}
      </AdminModal>

      {/* ── MODAL: TAMBAH / EDIT PROFIL KISAH ALUMNI ── */}
      <AdminModal
        isOpen={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        title={editingStoryId ? 'Sunting Profil Kisah Alumni' : 'Tambah Profil Kisah Alumni'}
        subtitle="Ditampilkan pada seksi Kisah Perjalanan Lulusan di /alumni."
        maxWidthClass="sm:max-w-2xl"
      >
        <form onSubmit={saveStoryModal} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminField label="Nama Alumni" htmlFor="st-name" required>
              <input
                id="st-name"
                type="text"
                required
                value={storyForm.name}
                onChange={(e) => setStoryForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Mis. Ahmad Fauzi, S.Pd."
                className="mw-input"
              />
            </AdminField>

            <AdminField label="Tahun Lulus / Angkatan" htmlFor="st-grad" required>
              <input
                id="st-grad"
                type="text"
                required
                value={storyForm.gradYear}
                onChange={(e) => setStoryForm((p) => ({ ...p, gradYear: e.target.value }))}
                placeholder="Mis. 2019"
                className="mw-input"
              />
            </AdminField>

            <AdminField label="Jurusan Saat di Madrasah" htmlFor="st-prog">
              <input
                id="st-prog"
                type="text"
                value={storyForm.program || ''}
                onChange={(e) => setStoryForm((p) => ({ ...p, program: e.target.value }))}
                placeholder="Mis. IPA / IPS / Keagamaan"
                className="mw-input"
              />
            </AdminField>

            <AdminField label="Status Publikasi" htmlFor="st-status">
              <select
                id="st-status"
                value={storyForm.status || 'Published'}
                onChange={(e) =>
                  setStoryForm((p) => ({
                    ...p,
                    status: e.target.value === 'Draft' ? 'Draft' : 'Published',
                  }))
                }
                className="mw-input"
              >
                <option value="Published">Published (Tampil di /alumni)</option>
                <option value="Draft">Draft (Simpan sebagai Draf)</option>
              </select>
            </AdminField>
          </div>

          <AdminField label="Profesi / Kampus / Pencapaian" htmlFor="st-role" required>
            <input
              id="st-role"
              type="text"
              required
              value={storyForm.roleOrAchievement}
              onChange={(e) =>
                setStoryForm((p) => ({ ...p, roleOrAchievement: e.target.value }))
              }
              placeholder="Mis. Mahasiswa Magister Pendidikan Matematika UNY"
              className="mw-input"
            />
          </AdminField>

          <div className="space-y-2">
            <AdminMediaField
              label="Foto Profil Alumni (Opsional)"
              value={storyForm.imageUrl || ''}
              onChange={(url) => setStoryForm((p) => ({ ...p, imageUrl: url }))}
            />
            {galleryList.length > 0 && (
              <AdminButton
                type="button"
                variant="ghost"
                onClick={() => setGalleryPickerOpen('story')}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Pilih Foto dari Galeri
              </AdminButton>
            )}
          </div>

          <AdminField label="Kutipan / Kisah Inspiratif" htmlFor="st-quote" required>
            <textarea
              id="st-quote"
              rows={4}
              required
              value={storyForm.quoteOrSummary}
              onChange={(e) => setStoryForm((p) => ({ ...p, quoteOrSummary: e.target.value }))}
              placeholder="Tuliskan cerita perjalanan alumni dan pesan inspiratif bagi peserta didik..."
              className="mw-input resize-y"
            />
          </AdminField>

          <div className="flex justify-end gap-2 pt-2 border-t border-indigo-100/80">
            <AdminButton type="button" variant="secondary" onClick={() => setStoryModalOpen(false)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={savingShowcase}>
              <Save className="w-4 h-4" />
              {savingShowcase ? 'Menyimpan...' : 'Simpan Kisah'}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* ── MODAL: METRIK TERVERIFIKASI ── */}
      <AdminModal
        isOpen={metricModalOpen}
        onClose={() => setMetricModalOpen(false)}
        title={editingMetricId ? 'Sunting Metrik Alumni' : 'Tambah Metrik Jejak Alumni'}
        subtitle="Pastikan hanya menggunakan angka faktual yang telah diverifikasi."
        maxWidthClass="sm:max-w-md"
      >
        <form onSubmit={saveMetricModal} className="space-y-3.5">
          <AdminField label="Angka / Nilai" htmlFor="met-val" required>
            <input
              id="met-val"
              type="text"
              required
              value={metricForm.value}
              onChange={(e) => setMetricForm((p) => ({ ...p, value: e.target.value }))}
              placeholder="Mis. 18 Angkatan / 85%"
              className="mw-input"
            />
          </AdminField>

          <AdminField label="Label Singkat" htmlFor="met-lbl" required>
            <input
              id="met-lbl"
              type="text"
              required
              value={metricForm.label}
              onChange={(e) => setMetricForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="Mis. Angkatan Terdata di Portal"
              className="mw-input"
            />
          </AdminField>

          <AdminField label="Keterangan Sumber (Opsional)" htmlFor="met-note">
            <input
              id="met-note"
              type="text"
              value={metricForm.note || ''}
              onChange={(e) => setMetricForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="Mis. Rekap Humas per Des 2026"
              className="mw-input"
            />
          </AdminField>

          <AdminToggle
            checked={metricForm.isActive !== false}
            onChange={(next) => setMetricForm((p) => ({ ...p, isActive: next }))}
            label="Tampilkan di Halaman /alumni"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-indigo-100/80">
            <AdminButton type="button" variant="secondary" onClick={() => setMetricModalOpen(false)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={savingShowcase}>
              <Save className="w-4 h-4" />
              Simpan
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* ── MODAL: AGENDA ALUMNI ── */}
      <AdminModal
        isOpen={agendaModalOpen}
        onClose={() => setAgendaModalOpen(false)}
        title={editingAgendaId ? 'Sunting Agenda Alumni' : 'Tambah Agenda & Temu Alumni'}
        maxWidthClass="sm:max-w-lg"
      >
        <form onSubmit={saveAgendaModal} className="space-y-3.5">
          <AdminField label="Nama Kegiatan / Agenda" htmlFor="ag-title" required>
            <input
              id="ag-title"
              type="text"
              required
              value={agendaForm.title}
              onChange={(e) => setAgendaForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Mis. Reuni Akbar & Silaturahmi Lintas Angkatan"
              className="mw-input"
            />
          </AdminField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminField label="Tanggal / Waktu" htmlFor="ag-date" required>
              <input
                id="ag-date"
                type="text"
                required
                value={agendaForm.dateText}
                onChange={(e) => setAgendaForm((p) => ({ ...p, dateText: e.target.value }))}
                placeholder="Mis. Sabtu, 10 Januari 2027 • 08.30 WITA"
                className="mw-input"
              />
            </AdminField>

            <AdminField label="Lokasi (Opsional)" htmlFor="ag-loc">
              <input
                id="ag-loc"
                type="text"
                value={agendaForm.location || ''}
                onChange={(e) => setAgendaForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Mis. Aula MAN 2 Lombok Timur"
                className="mw-input"
              />
            </AdminField>
          </div>

          <AdminField label="Keterangan Agenda" htmlFor="ag-desc">
            <textarea
              id="ag-desc"
              rows={3}
              value={agendaForm.description}
              onChange={(e) => setAgendaForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Deskripsi singkat agenda acara dan sasaran peserta..."
              className="mw-input resize-y"
            />
          </AdminField>

          <AdminToggle
            checked={agendaForm.isActive !== false}
            onChange={(next) => setAgendaForm((p) => ({ ...p, isActive: next }))}
            label="Tampilkan Agenda di Website"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-indigo-100/80">
            <AdminButton type="button" variant="secondary" onClick={() => setAgendaModalOpen(false)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" disabled={savingShowcase}>
              <Save className="w-4 h-4" />
              Simpan Agenda
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* ── MODAL: PICKER GALERI ── */}
      <AdminModal
        isOpen={galleryPickerOpen !== null}
        onClose={() => setGalleryPickerOpen(null)}
        title="Pilih Foto dari Galeri Kegiatan"
        maxWidthClass="sm:max-w-3xl"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {galleryList.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                if (galleryPickerOpen === 'hero') {
                  setShowcase((prev) => ({ ...prev, heroImageUrl: g.url || '' }));
                } else {
                  setStoryForm((prev) => ({ ...prev, imageUrl: g.url || '' }));
                }
                setGalleryPickerOpen(null);
                toast.success('Foto dipilih dari Galeri.');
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
              </div>
            </button>
          ))}
        </div>
      </AdminModal>

      {/* ── DIALOG KONFIRMASI HAPUS ── */}
      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteSubmission}
        title="Hapus Pengajuan Alumni?"
        message={
          deleteTarget
            ? `Data pengajuan atas nama "${deleteTarget.fullName}" (Lulus ${deleteTarget.gradYear}) akan dihapus permanen.`
            : ''
        }
        confirmLabel="Ya, Hapus"
        loading={deleting}
      />
    </div>
  );
};
