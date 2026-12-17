import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Lock,
  Mail,
  Megaphone,
  Menu as MenuIcon,
  Newspaper,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { adminDashboardApi, AdminUser } from '../../../lib/adminApi';
import { fetchPublicHybrid } from '../../../lib/api';
import {
  CapsuleActivityBars,
  CompositionDonutChart,
  SplineTrendChart,
  TrendPoint,
} from './dashboard/DashboardCharts';
import { AdminConfirmDialog } from './dashboard/AdminPrimitives';

interface OverviewProps {
  data: any;
  user?: AdminUser | null;
  schoolName?: string;
  loading?: boolean;
  error?: string | null;
  syncing?: boolean;
  onRetry?: () => void;
  onSyncLegacy?: (overwrite: boolean) => void;
  onLocalizeMedia?: () => void;
  onNavigateTab: (tab: string, options?: { openCreate?: boolean }) => void;
}

function toLocalYmd(input: string | Date): string | null {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildPastDays(dayCount: number): Array<{ dateKey: string; label: string; fullLabel: string }> {
  const result: Array<{ dateKey: string; label: string; fullLabel: string }> = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);

  for (let offset = dayCount - 1; offset >= 0; offset--) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    const dateKey = toLocalYmd(d)!;
    const label =
      dayCount <= 7
        ? d.toLocaleDateString('id-ID', { weekday: 'short' }).replace('.', '')
        : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    const fullLabel = d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    result.push({ dateKey, label, fullLabel });
  }
  return result;
}

export const OverviewSection: React.FC<OverviewProps> = ({
  data,
  user,
  schoolName = 'MAN 2 Lombok Timur',
  loading = false,
  error = null,
  syncing = false,
  onRetry,
  onSyncLegacy,
  onLocalizeMedia,
  onNavigateTab,
}) => {
  const [trendRange, setTrendRange] = useState<7 | 30>(7);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [newsList, setNewsList] = useState<any[]>([]);
  const [downloadsList, setDownloadsList] = useState<any[]>([]);
  const [publicStats, setPublicStats] = useState<{
    totalSiswa: number;
    totalGTK: number;
    totalRombel: number;
    totalBerita: number;
  } | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [confirmSyncOpen, setConfirmSyncOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setMetricsLoading(true);
    Promise.all([
      adminDashboardApi.listAuditLogs().catch(() => []),
      adminDashboardApi.listNews().catch(() => []),
      adminDashboardApi.listDownloads().catch(() => []),
      fetchPublicHybrid<{ totalSiswa: number; totalGTK: number; totalRombel: number; totalBerita: number } | null>(
        '/stats',
        '/analytics/public-stats'
      ).catch(() => null),
    ])
      .then(([logsRes, newsRes, dlRes, pubRes]) => {
        if (!active) return;
        setAuditLogs(Array.isArray(logsRes) ? logsRes : []);
        setNewsList(Array.isArray(newsRes) ? newsRes : []);
        setDownloadsList(Array.isArray(dlRes) ? dlRes : []);
        if (pubRes && typeof pubRes === 'object') {
          setPublicStats(pubRes);
        }
      })
      .finally(() => {
        if (active) setMetricsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [data]);

  const counts = data?.counts || {};
  const security = data?.security || {};
  const recentLogs: any[] = data?.recentLogs || [];

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const firstName = useMemo(() => {
    const raw = (user?.fullName || user?.username || 'Administrator').trim();
    return raw.split(/\s+/)[0];
  }, [user]);

  // Real time-series aggregation from /dashboard/audit-logs and /dashboard/news
  const trendPoints = useMemo<TrendPoint[]>(() => {
    const days = buildPastDays(trendRange);
    const logsForSeries = auditLogs.length > 0 ? auditLogs : recentLogs;
    const logByDay = new Map<string, number>();
    const newsByDay = new Map<string, number>();

    for (const l of logsForSeries) {
      const k = l?.createdAt ? toLocalYmd(l.createdAt) : null;
      if (k) logByDay.set(k, (logByDay.get(k) || 0) + 1);
    }
    for (const n of newsList) {
      const k = n?.publishDate ? toLocalYmd(n.publishDate) : n?.updatedAt ? toLocalYmd(n.updatedAt) : null;
      if (k) newsByDay.set(k, (newsByDay.get(k) || 0) + 1);
    }

    return days.map((d) => {
      const newsCount = newsByDay.get(d.dateKey) || 0;
      const logCount = logByDay.get(d.dateKey) || 0;
      return {
        dateKey: d.dateKey,
        label: d.label,
        fullLabel: d.fullLabel,
        newsCount,
        logCount,
        count: newsCount + logCount,
      };
    });
  }, [trendRange, auditLogs, recentLogs, newsList]);

  // Always 7-day capsule bar series for "Aktivitas Mingguan"
  const weeklyBarItems = useMemo(() => {
    const days = buildPastDays(7);
    const logsForSeries = auditLogs.length > 0 ? auditLogs : recentLogs;
    const map = new Map<string, number>();
    for (const l of logsForSeries) {
      const k = l?.createdAt ? toLocalYmd(l.createdAt) : null;
      if (k) map.set(k, (map.get(k) || 0) + 1);
    }
    for (const n of newsList) {
      const k = n?.publishDate ? toLocalYmd(n.publishDate) : null;
      if (k) map.set(k, (map.get(k) || 0) + 1);
    }

    const styles = [
      { grad: 'bg-gradient-to-t from-violet-500 to-purple-400', dot: '#8B5CF6' },
      { grad: 'bg-gradient-to-t from-blue-500 to-sky-400', dot: '#3B82F6' },
      { grad: 'bg-gradient-to-t from-indigo-500 to-violet-400', dot: '#6366F1' },
      { grad: 'bg-gradient-to-t from-pink-500 to-rose-400', dot: '#EC4899' },
      { grad: 'bg-gradient-to-t from-sky-500 to-cyan-400', dot: '#0EA5E9' },
      { grad: 'bg-gradient-to-t from-purple-500 to-fuchsia-400', dot: '#A855F7' },
      { grad: 'bg-gradient-to-t from-amber-500 to-orange-400', dot: '#F59E0B' },
    ];

    return days.map((d, idx) => ({
      key: d.dateKey,
      label: d.label,
      value: map.get(d.dateKey) || 0,
      accentGradient: styles[idx % styles.length].grad,
      dotColor: styles[idx % styles.length].dot,
    }));
  }, [auditLogs, recentLogs, newsList]);

  const totalDownloadsCount = useMemo(
    () => downloadsList.reduce((sum, item) => sum + Number(item?.downloadCount || 0), 0),
    [downloadsList]
  );

  const newsPublishedCount = Number(counts.publishedNews ?? 0);
  const newsTotalCount = Number(counts.news ?? 0);
  const galleryCount = Number(counts.gallery ?? 0);
  const downloadsCount = Number(counts.downloads ?? 0);
  const pagesCount = Number(counts.pages ?? 0);
  const menusCount = Number(counts.menus ?? 0);
  const announcementsCount = Number(counts.announcements ?? 0);
  const unreadContacts = Number(counts.unreadContacts ?? 0);
  const totalContacts = Number(counts.totalContacts ?? 0);

  const totalCmsItems = newsPublishedCount + galleryCount + pagesCount + menusCount + downloadsCount;
  const publishRatio =
    newsTotalCount > 0 ? `${Math.round((newsPublishedCount / newsTotalCount) * 100)}%` : '100%';

  const donutSlices = [
    { id: 'news', label: 'Berita Terbit', value: newsPublishedCount, color: '#8B5CF6', tab: 'news' },
    { id: 'gallery', label: 'Foto Galeri', value: galleryCount, color: '#60A5FA', tab: 'gallery' },
    { id: 'pages', label: 'Halaman Profil/CMS', value: pagesCount, color: '#EC4899', tab: 'pages' },
    { id: 'menus', label: 'Menu Navigasi', value: menusCount, color: '#F59E0B', tab: 'menus' },
    { id: 'downloads', label: 'Dokumen Unduhan', value: downloadsCount, color: '#10B981', tab: 'downloads' },
  ];

  const securityChecks = [
    { label: 'Koneksi HTTPS', ok: Boolean(security.https), note: security.https ? 'Aktif' : 'HTTP Lokal' },
    { label: 'Setup Admin Terkunci', ok: Boolean(security.setupLocked), note: security.setupLocked ? 'Terkunci' : 'Belum terkunci' },
    { label: 'Isolasi Direktori Data', ok: Boolean(security.dataOutsideWebroot), note: security.dataOutsideWebroot ? 'Di luar webroot' : 'Terproteksi' },
    { label: 'Mode Maintenance', ok: !security.maintenanceMode, note: security.maintenanceMode ? 'Aktif' : 'Website Normal' },
  ];

  const quickShortcuts = [
    { label: 'Berita', sub: `${newsPublishedCount} terbit`, tab: 'news', icon: Newspaper, chipCls: 'bg-violet-100/80 text-violet-700' },
    { label: 'Prestasi', sub: `${Number(counts.achievements ?? 0)} data`, tab: 'achievements', icon: Trophy, chipCls: 'bg-amber-100/80 text-amber-700' },
    { label: 'Alumni', sub: `${Number(counts.alumniTotal ?? 0)} masuk`, tab: 'alumni', icon: Users, chipCls: 'bg-teal-100/80 text-teal-700' },
    { label: 'Halaman', sub: `${pagesCount} slug`, tab: 'pages', icon: FileText, chipCls: 'bg-sky-100/80 text-sky-700' },
    { label: 'Popup', sub: `${announcementsCount} aktif`, tab: 'announcements', icon: Megaphone, chipCls: 'bg-pink-100/80 text-pink-700' },
    { label: 'PPDB', sub: counts.ppdb ? 'Aktif' : 'Default', tab: 'ppdb', icon: GraduationCap, chipCls: 'bg-emerald-100/80 text-emerald-700' },
  ];

  if (loading && !data) {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="Memuat ringkasan dashboard">
        <div className="h-16 rounded-2xl bg-white/75 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 h-72 rounded-[26px] bg-white/75 animate-pulse" />
          <div className="lg:col-span-4 space-y-3">
            <div className="h-22 rounded-[22px] bg-violet-200/70 animate-pulse" />
            <div className="h-22 rounded-[22px] bg-sky-200/70 animate-pulse" />
            <div className="h-22 rounded-[22px] bg-orange-200/70 animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-56 rounded-[26px] bg-white/75 animate-pulse" />
          <div className="h-56 rounded-[26px] bg-white/75 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="mw-glass-card rounded-[26px] p-6 sm:p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-base font-heading font-bold text-slate-900">
          Gagal Memuat Ringkasan Dashboard
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full mw-grad-cta text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Coba Muat Ulang
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. WELCOME HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-slate-900 tracking-tight truncate">
            Selamat Datang, {firstName}!
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {schoolName} &bull; Ringkasan website publik ({todayFormatted})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('news', { openCreate: true })}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full mw-grad-cta text-white text-xs font-semibold hover:brightness-105 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            Tulis Berita
          </button>
          {onSyncLegacy && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => onSyncLegacy(false)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-white/90 hover:bg-white border border-indigo-100 text-slate-700 text-xs font-semibold shadow-sm active:scale-[0.98] transition-all disabled:opacity-55"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-violet-600 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Menyinkronkan...' : 'Tarik Data Baru'}
            </button>
          )}
        </div>
      </div>

      {/* 2. TOP BENTO ROW: SPLINE TREND CHART (LEFT 8) + 3 PASTEL HERO STAT CARDS (RIGHT 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Cards first on tight mobile for immediate KPI scan, right side on desktop */}
        <div className="lg:col-span-4 lg:order-2 grid grid-cols-1 min-[340px]:grid-cols-2 lg:grid-cols-1 gap-3">
          {/* Card 1: Pastel Lavender-Violet — Berita Terbit */}
          <button
            type="button"
            onClick={() => onNavigateTab('news')}
            className="col-span-1 text-left rounded-[22px] p-3.5 sm:p-5 text-white mw-grad-lavender hover:brightness-[1.03] active:scale-[0.99] transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-3 group"
          >
            <div className="flex items-center justify-between lg:justify-start gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Newspaper className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0 lg:hidden" />
              <div className="hidden lg:block min-w-0">
                <p className="text-xs font-medium text-violet-100 truncate">Berita Terbit</p>
                <p className="text-2xl font-heading font-bold tabular-nums leading-tight mt-0.5">
                  {newsPublishedCount}
                  <span className="text-sm font-medium text-violet-100/85 ml-1">
                    / {newsTotalCount}
                  </span>
                </p>
                <p className="text-[11px] text-violet-100/85 mt-0.5">
                  {publishRatio} artikel terbit
                </p>
              </div>
            </div>
            <div className="lg:hidden min-w-0">
              <p className="text-[11px] font-medium text-violet-100">Berita Terbit</p>
              <p className="text-xl font-heading font-bold tabular-nums leading-tight mt-0.5">
                {newsPublishedCount}
                <span className="text-xs font-medium text-violet-100/85 ml-1">/ {newsTotalCount}</span>
              </p>
              <p className="text-[10px] text-violet-100/90 mt-0.5">{publishRatio} artikel terbit</p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0 hidden lg:block group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          {/* Card 2: Sky Blue — Galeri & Unduhan */}
          <button
            type="button"
            onClick={() => onNavigateTab('gallery')}
            className="col-span-1 text-left rounded-[22px] p-3.5 sm:p-5 text-white mw-grad-sky hover:brightness-[1.03] active:scale-[0.99] transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-3 group"
          >
            <div className="flex items-center justify-between lg:justify-start gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0 lg:hidden" />
              <div className="hidden lg:block min-w-0">
                <p className="text-xs font-medium text-sky-100 truncate">Galeri &amp; Unduhan</p>
                <p className="text-2xl font-heading font-bold tabular-nums leading-tight mt-0.5">
                  {galleryCount}
                  <span className="text-sm font-medium text-sky-100/85 ml-1">
                    Foto &bull; {downloadsCount} File
                  </span>
                </p>
                <p className="text-[11px] text-sky-100/85 mt-0.5">
                  {totalDownloadsCount.toLocaleString('id-ID')} total unduhan
                </p>
              </div>
            </div>
            <div className="lg:hidden min-w-0">
              <p className="text-[11px] font-medium text-sky-100">Galeri &amp; File</p>
              <p className="text-xl font-heading font-bold tabular-nums leading-tight mt-0.5">
                {galleryCount}
                <span className="text-xs font-medium text-sky-100/85 ml-1">• {downloadsCount} File</span>
              </p>
              <p className="text-[10px] text-sky-100/90 mt-0.5">
                {totalDownloadsCount.toLocaleString('id-ID')} unduhan
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0 hidden lg:block group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          {/* Card 3: Soft Peach-Orange — Pesan Kontak */}
          <button
            type="button"
            onClick={() => onNavigateTab('contacts')}
            className="col-span-1 min-[340px]:col-span-2 lg:col-span-1 text-left rounded-[22px] p-4 sm:p-5 text-white mw-grad-peach hover:brightness-[1.03] active:scale-[0.99] transition-all flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-orange-50 truncate">
                  Pesan Belum Dibaca
                </p>
                <p className="text-xl sm:text-2xl font-heading font-bold tabular-nums leading-tight mt-0.5">
                  {unreadContacts}
                  <span className="text-xs sm:text-sm font-medium text-orange-50/90 ml-1.5">
                    Pesan Baru
                  </span>
                </p>
                <p className="text-[10px] sm:text-[11px] text-orange-50/90 mt-0.5">
                  {totalContacts} total pesan &bull; {announcementsCount} popup aktif
                </p>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/85 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* Main Frosted Glass Spline Chart Card */}
        <div className="lg:col-span-8 lg:order-1 mw-glass-card rounded-[26px] p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900">
                Tren Aktivitas &amp; Publikasi {trendRange} Hari
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Gabungan publikasi berita dan log pembaruan admin harian
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-full bg-slate-100/90 border border-slate-200/70 shrink-0">
              {([7, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setTrendRange(days)}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                    trendRange === days
                      ? 'bg-white text-violet-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {days} Hari
                </button>
              ))}
            </div>
          </div>

          <SplineTrendChart points={trendPoints} loading={metricsLoading} />
        </div>
      </div>

      {/* 3. MIDDLE BENTO ROW: DONUT COMPOSITION + WEEKLY CAPSULE BARS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 mw-glass-card rounded-[26px] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900">
                Komposisi Konten Website
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Distribusi modul aktif di CMS mandiri
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 text-[11px] font-bold shrink-0">
              {totalCmsItems} Total Item
            </span>
          </div>

          <CompositionDonutChart
            slices={donutSlices}
            centerLabel={String(totalCmsItems)}
            centerSublabel="Konten Aktif"
            onSelectTab={onNavigateTab}
          />
        </div>

        <div className="lg:col-span-6 mw-glass-card rounded-[26px] p-4 sm:p-6 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900">
                Aktivitas Mingguan
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500">
                Frekuensi pembaruan konten &amp; log per hari
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
              Update / Hari
            </span>
          </div>

          <CapsuleActivityBars items={weeklyBarItems} />
        </div>
      </div>

      {/* 4. QUICK SHORTCUTS & PUBLIC STATS STRIP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 mw-glass-card rounded-[26px] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-600 shrink-0" />
              Akses Cepat Modul Website
            </h3>
            <span className="text-[11px] text-slate-400 shrink-0">13 Modul CMS</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {quickShortcuts.map((sc) => {
              const Icon = sc.icon;
              return (
                <button
                  key={sc.tab}
                  type="button"
                  onClick={() => onNavigateTab(sc.tab)}
                  className="min-h-[72px] p-2.5 rounded-2xl bg-white/90 hover:bg-white border border-indigo-50 hover:border-violet-200 flex flex-col items-center justify-center text-center gap-1 transition-all active:scale-95 shadow-sm"
                >
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${sc.chipCls}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-bold text-slate-800 leading-tight truncate max-w-full">
                    {sc.label}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate max-w-full">{sc.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 mw-glass-card rounded-[26px] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2 min-w-0">
              <Users className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="truncate">Statistik Beranda Publik</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="text-[11px] font-semibold text-violet-600 hover:underline shrink-0"
            >
              Ubah Angka
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
            {[
              { label: 'Peserta Didik', val: publicStats?.totalSiswa ?? '-', cls: 'bg-sky-50/80 text-sky-700' },
              { label: 'Guru & GTK', val: publicStats?.totalGTK ?? '-', cls: 'bg-violet-50/80 text-violet-700' },
              { label: 'Rombel Aktif', val: publicStats?.totalRombel ?? '-', cls: 'bg-emerald-50/80 text-emerald-700' },
              { label: 'Berita Publik', val: publicStats?.totalBerita ?? newsPublishedCount, cls: 'bg-orange-50/80 text-orange-700' },
            ].map((st) => (
              <div
                key={st.label}
                className={`px-3 py-2.5 rounded-2xl border border-white/80 ${st.cls}`}
              >
                <p className="text-[10px] font-semibold opacity-80 truncate">{st.label}</p>
                <p className="text-base sm:text-lg font-heading font-bold tabular-nums mt-0.5">
                  {typeof st.val === 'number' ? st.val.toLocaleString('id-ID') : st.val}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. BOTTOM BENTO ROW: SECURITY POSTURE + RECENT LOGS + LEGACY SYNC CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 mw-glass-card rounded-[26px] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Postur Keamanan Website</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono text-slate-500 shrink-0">
              PHP {security.phpVersion || '-'}
            </span>
          </div>

          <div className="space-y-2">
            {securityChecks.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-white/80 border border-indigo-50/80"
              >
                <span className="text-xs font-medium text-slate-700 truncate">{item.label}</span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
                    item.ok ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {item.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  {item.note}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-indigo-100/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              {counts.admins ?? 1} Admin aktif
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('security')}
              className="text-violet-700 font-semibold hover:underline shrink-0"
            >
              Kelola Keamanan &rarr;
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="mw-glass-card rounded-[26px] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2 min-w-0">
                <Activity className="w-4 h-4 text-violet-600 shrink-0" />
                <span className="truncate">Aktivitas Admin Terbaru</span>
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('security')}
                className="text-xs text-violet-700 font-semibold hover:underline shrink-0"
              >
                Semua Log
              </button>
            </div>

            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                Belum ada aktivitas admin tercatat.
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {recentLogs.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="px-3 py-2 rounded-2xl bg-white/85 border border-indigo-50/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{log.action}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {log.adminUsername || 'sistem'} &bull; {log.ipAddress}
                        {log.details ? ` — ${log.details}` : ''}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                      {new Date(log.createdAt).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {onSyncLegacy && (
            <div className="rounded-[24px] p-4 sm:p-5 bg-gradient-to-r from-[#0a523f] via-[#0e6f56] to-[#138366] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-heading font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-200 shrink-0" />
                  Sinkronisasi Data &amp; Aset Lokal
                </h3>
                <p className="text-[11px] text-emerald-100/90 mt-0.5 leading-relaxed">
                  Tarik berita, galeri, menu, dan pengaturan publik ke SQLite mandiri atau lokalkan aset gambar.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => setConfirmSyncOpen(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 text-white text-[11px] font-semibold disabled:opacity-55 transition-colors"
                >
                  Sinkronkan Penuh
                </button>
                {onLocalizeMedia && (
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={onLocalizeMedia}
                    className="min-h-[36px] px-3 py-1.5 rounded-full bg-white text-emerald-900 hover:bg-emerald-50 text-[11px] font-bold shadow-sm disabled:opacity-55 transition-colors"
                  >
                    Lokal-kan Aset Media
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <AdminConfirmDialog
        isOpen={confirmSyncOpen}
        onClose={() => setConfirmSyncOpen(false)}
        onConfirm={() => {
          setConfirmSyncOpen(false);
          onSyncLegacy?.(true);
        }}
        title="Sinkronisasi Penuh Data Website"
        message="Tindakan ini akan menimpa seluruh salinan data CMS mandiri (berita, galeri, halaman, menu, unduhan, popup, pengaturan) dengan data terbaru dari API publik (/api/*). Lanjutkan?"
        confirmLabel="Ya, Sinkronkan Penuh"
        tone="primary"
        loading={syncing}
      />
    </div>
  );
};
