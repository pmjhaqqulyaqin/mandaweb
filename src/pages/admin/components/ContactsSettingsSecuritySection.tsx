import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Archive,
  BarChart3,
  Building2,
  CheckCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Lock,
  Mail,
  MailOpen,
  MapPin,
  Plus,
  Save,
  Settings,
  Shield,
  ShieldAlert,
  Trash2,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminAuthApi, adminDashboardApi } from '../../../lib/adminApi';
import { useAdminAuth } from '../AdminAuthContext';
import {
  AdminBadge,
  AdminButton,
  AdminConfirmDialog,
  AdminEmptyState,
  AdminErrorCard,
  AdminField,
  AdminFilterBar,
  AdminGlassCard,
  AdminIconButton,
  AdminMediaField,
  AdminModal,
  AdminPageHeader,
  AdminPagination,
  AdminSkeleton,
} from './dashboard/AdminPrimitives';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 9: PESAN KONTAK
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export const ContactsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [detailItem, setDetailItem] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listContacts();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat pesan kontak.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: 'unread' | 'read' | 'archived') => {
    try {
      await adminDashboardApi.updateContactStatus(id, status);
      toast.success(
        status === 'read'
          ? 'Pesan ditandai sudah dibaca.'
          : status === 'unread'
          ? 'Pesan ditandai belum dibaca.'
          : 'Pesan diarsipkan.'
      );
      if (detailItem?.id === id) {
        setDetailItem((prev: any) => (prev ? { ...prev, status } : null));
      }
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal memperbarui status pesan.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteContact(deleteTarget.id);
      toast.success('Pesan berhasil dihapus.');
      if (detailItem?.id === deleteTarget.id) setDetailItem(null);
      setDeleteTarget(null);
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menghapus pesan.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.subject || '').toLowerCase().includes(q) ||
        String(c.message || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  const unreadCount = items.filter((c) => c.status === 'unread').length;
  const readCount = items.filter((c) => c.status === 'read').length;
  const archivedCount = items.filter((c) => c.status === 'archived').length;

  const statusTone = (st: string) =>
    st === 'unread' ? 'amber' : st === 'read' ? 'emerald' : 'slate';
  const statusLabel = (st: string) =>
    st === 'unread' ? 'Belum Dibaca' : st === 'read' ? 'Dibaca' : 'Diarsipkan';

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Pesan Masuk & Kritik Saran"
        description="Kotak masuk pesan pengunjung yang dikirim melalui formulir kontak website publik."
        icon={Mail}
        tintBg="bg-amber-100/80 text-amber-700"
        badge={
          <AdminBadge tone={unreadCount > 0 ? 'amber' : 'emerald'}>
            {unreadCount} Belum Dibaca
          </AdminBadge>
        }
      />

      <AdminFilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Cari pengirim, email, subjek, atau isi pesan..."
        activeFilter={statusFilter}
        onFilterChange={(id) => {
          setStatusFilter(id);
          setPage(1);
        }}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'unread', label: 'Belum Dibaca', count: unreadCount },
          { id: 'read', label: 'Dibaca', count: readCount },
          { id: 'archived', label: 'Diarsipkan', count: archivedCount },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={Mail}
          title={items.length === 0 ? 'Kotak Masuk Kosong' : 'Pesan Tidak Ditemukan'}
          description={
            items.length === 0
              ? 'Belum ada pesan pengunjung yang masuk melalui formulir kontak.'
              : 'Tidak ada pesan yang sesuai dengan kata kunci atau filter status.'
          }
        />
      ) : (
        <AdminGlassCard className="space-y-3">
          <div className="space-y-2.5">
            {paginatedItems.map((c) => {
              const dateStr = c.createdAt
                ? new Date(c.createdAt).toLocaleString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '-';

              return (
                <div
                  key={c.id}
                  className={`mw-subcard p-3.5 space-y-2 transition-colors ${
                    c.status === 'unread' ? 'border-amber-200 bg-amber-50/35' : 'hover:border-violet-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge tone={statusTone(c.status)}>{statusLabel(c.status)}</AdminBadge>
                        <span className="text-sm font-heading font-bold text-slate-900 truncate">
                          {c.name}
                        </span>
                        <span className="text-[11px] text-slate-400 truncate">({c.email})</span>
                      </div>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{dateStr}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                      <AdminIconButton
                        type="button"
                        tone="violet"
                        onClick={() => {
                          setDetailItem(c);
                          if (c.status === 'unread') {
                            setStatus(c.id, 'read');
                          }
                        }}
                        aria-label="Lihat detail pesan"
                        title="Baca Lengkap"
                      >
                        <Eye className="w-4 h-4" />
                      </AdminIconButton>
                      {c.status === 'unread' ? (
                        <AdminIconButton
                          type="button"
                          tone="emerald"
                          onClick={() => setStatus(c.id, 'read')}
                          aria-label="Tandai sudah dibaca"
                          title="Tandai Dibaca"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </AdminIconButton>
                      ) : (
                        <AdminIconButton
                          type="button"
                          tone="neutral"
                          onClick={() => setStatus(c.id, 'unread')}
                          aria-label="Tandai belum dibaca"
                          title="Tandai Belum Dibaca"
                        >
                          <MailOpen className="w-4 h-4" />
                        </AdminIconButton>
                      )}
                      {c.status !== 'archived' && (
                        <AdminIconButton
                          type="button"
                          tone="neutral"
                          onClick={() => setStatus(c.id, 'archived')}
                          aria-label="Arsipkan pesan"
                          title="Arsipkan"
                        >
                          <Archive className="w-4 h-4" />
                        </AdminIconButton>
                      )}
                      <AdminIconButton
                        type="button"
                        tone="danger"
                        onClick={() => setDeleteTarget(c)}
                        aria-label="Hapus pesan"
                        title="Hapus Pesan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </AdminIconButton>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-slate-800">{c.subject}</p>
                  <p className="text-xs text-slate-600 line-clamp-2 whitespace-pre-line">{c.message}</p>
                </div>
              );
            })}
          </div>
          <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </AdminGlassCard>
      )}

      <AdminModal
        isOpen={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.subject || 'Detail Pesan Kontak'}
        subtitle={detailItem ? `${detailItem.name} • ${detailItem.email}` : undefined}
        maxWidthClass="sm:max-w-lg"
        footer={
          detailItem && (
            <>
              <a
                href={`mailto:${encodeURIComponent(detailItem.email || '')}?subject=${encodeURIComponent(`Re: ${detailItem.subject || 'Pesan Website MAN 2 Lombok Timur'}`)}`}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-2xl mw-grad-cta text-white text-xs font-semibold"
              >
                <Mail className="w-3.5 h-3.5" />
                Balas via Email
                <ExternalLink className="w-3 h-3" />
              </a>
              <AdminButton
                type="button"
                variant="secondary"
                onClick={() => setStatus(detailItem.id, detailItem.status === 'archived' ? 'read' : 'archived')}
              >
                <Archive className="w-3.5 h-3.5" />
                {detailItem.status === 'archived' ? 'Keluarkan dari Arsip' : 'Arsipkan'}
              </AdminButton>
            </>
          )
        }
      >
        {detailItem && (
          <div className="space-y-4">
            <div className="mw-subcard p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div>
                <span className="text-slate-400 block">Waktu Kirim</span>
                <strong className="text-slate-800">
                  {detailItem.createdAt
                    ? new Date(detailItem.createdAt).toLocaleString('id-ID')
                    : '-'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Status &amp; Alamat IP</span>
                <strong className="text-slate-800">
                  {statusLabel(detailItem.status)}
                  {detailItem.ipAddress ? ` • ${detailItem.ipAddress}` : ''}
                </strong>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-indigo-100 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {detailItem.message}
            </div>
          </div>
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Pesan Kontak?"
        message={`Pesan dari "${deleteTarget?.name || ''}" akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Pesan"
        loading={deleting}
      />
    </div>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 10: PENGATURAN WEBSITE (5 SUB-TAB TERSTRUKTUR + 0 OVERFLOW 320px)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

type SettingsSubTab = 'identity' | 'hero' | 'map_social' | 'links' | 'system';

const SETTINGS_TABS: Array<{ id: SettingsSubTab; label: string; icon: React.FC<any> }> = [
  { id: 'identity', label: 'Identitas & Logo', icon: Building2 },
  { id: 'hero', label: 'Hero Beranda', icon: ImageIcon },
  { id: 'map_social', label: 'Peta & Medsos', icon: MapPin },
  { id: 'links', label: 'Tautan Footer', icon: Link2 },
  { id: 'system', label: 'Statistik & Sistem', icon: BarChart3 },
];

export const SettingsSectionAdmin: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [relatedSites, setRelatedSites] = useState<{ label: string; url: string }[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<SettingsSubTab>('identity');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    adminDashboardApi
      .getSettings()
      .then((rows) => {
        const map: Record<string, string> = {};
        (Array.isArray(rows) ? rows : []).forEach((r) => {
          if (r.value !== null && r.value !== undefined) map[r.key] = String(r.value);
        });
        setSettings(map);
        try {
          const parsed = map.related_websites ? JSON.parse(map.related_websites) : [];
          setRelatedSites(Array.isArray(parsed) ? parsed : []);
        } catch {
          setRelatedSites([]);
        }
        setDirty(false);
      })
      .catch((e) => {
        const msg = e?.message || 'Gagal memuat pengaturan.';
        setLoadError(msg);
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateField = (key: string, value: string) => {
    setDirty(true);
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = {
        ...settings,
        related_websites: JSON.stringify(relatedSites.filter((s) => s.label.trim() && s.url.trim())),
      };
      await adminDashboardApi.saveSettings(payload);
      setDirty(false);
      toast.success('Pengaturan website berhasil disimpan.');
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminSkeleton rows={6} />;
  if (loadError) return <AdminErrorCard message={loadError} onRetry={load} />;

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <AdminPageHeader
        title="Pengaturan Website"
        description="Identitas madrasah, logo & favicon, hero slider, peta lokasi, medsos, statistik, dan mode pemeliharaan."
        icon={Settings}
        tintBg="bg-orange-100/80 text-orange-700"
        badge={
          dirty ? (
            <AdminBadge tone="amber">Ada perubahan belum disimpan</AdminBadge>
          ) : (
            <AdminBadge tone="emerald">Tersimpan</AdminBadge>
          )
        }
        action={
          <AdminButton type="submit" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </AdminButton>
        }
      />

      {/* 5 Segmented Bento Navigation Pills */}
      <AdminGlassCard className="p-2 sm:p-2.5">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori Pengaturan">
          {SETTINGS_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                  active
                    ? 'mw-pill-active text-white'
                    : 'bg-white/85 hover:bg-violet-50 text-slate-600 border border-indigo-100/80'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </AdminGlassCard>

      {/* Segmen 1: Identitas Madrasah, Kontak & Logo */}
      {activeSubTab === 'identity' && (
        <AdminGlassCard className="space-y-5">
          <div className="pb-2.5 border-b border-indigo-100/80">
            <h3 className="text-sm font-heading font-bold text-slate-900">
              Identitas, Kontak &amp; Logo Madrasah
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              ['school_name', 'Nama Madrasah', 'MAN 2 LOMBOK TIMUR'],
              ['school_subtitle', 'Slogan / Subtitle', 'Madrasah Hebat Berprestasi'],
              ['email', 'Email Resmi', 'info@mandualotim.sch.id'],
              ['phone', 'Telepon', '081805241858'],
              ['whatsapp_number', 'Nomor WhatsApp', '081805241858'],
              ['address', 'Alamat Jalan / Desa', 'Jl. Desa Beririjarak Kec. Wanasaba'],
              ['district_city', 'Kabupaten / Kota', 'Lombok Timur'],
              ['province', 'Provinsi', 'Nusa Tenggara Barat'],
              ['postal_code', 'Kode Pos', '83651'],
              ['npsn', 'NPSN', '50222603'],
              ['nsm', 'NSM', '13031137982364'],
              ['accreditation', 'Akreditasi', 'A'],
              ['year_established', 'Tahun Berdiri', '2003'],
              ['footer_credit_text', 'Teks Kredit Footer', 'Humas Mandualotim'],
              ['meta_keywords', 'SEO Meta Keywords', 'MAN 2 Lombok Timur, MAN 2 Lotim'],
            ].map(([key, label, ph]) => (
              <AdminField key={key} label={label} htmlFor={`set-${key}`}>
                <input
                  id={`set-${key}`}
                  type="text"
                  value={settings[key] || ''}
                  placeholder={ph}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="mw-input"
                />
              </AdminField>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-indigo-100/80">
            <AdminMediaField
              label="Logo Madrasah (URL, Base64, atau Upload)"
              value={settings['logo_url'] || ''}
              onChange={(val) => updateField('logo_url', val)}
              placeholder="/admin-api/public/media/... atau data:image/..."
              onPreviewClick={(src) => setPreviewImg(src)}
            />
            <AdminMediaField
              label="Favicon Browser (URL, Base64, atau Upload)"
              value={settings['favicon_url'] || ''}
              onChange={(val) => updateField('favicon_url', val)}
              placeholder="/admin-api/public/media/... atau data:image/..."
              onPreviewClick={(src) => setPreviewImg(src)}
            />
          </div>
        </AdminGlassCard>
      )}

      {/* Segmen 2: Tampilan Hero Beranda */}
      {activeSubTab === 'hero' && (
        <AdminGlassCard className="space-y-4">
          <div className="pb-2.5 border-b border-indigo-100/80">
            <h3 className="text-sm font-heading font-bold text-slate-900">
              Tampilan Hero Beranda &amp; Slider Foto
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Mode Hero" htmlFor="set-hero-mode">
              <select
                id="set-hero-mode"
                value={settings['hero_animation_enabled'] || 'true'}
                onChange={(e) => updateField('hero_animation_enabled', e.target.value)}
                className="mw-input"
              >
                <option value="true">Animasi Langit &amp; Gedung Madrasah</option>
                <option value="false">Slider Foto (Hero Images 1–4)</option>
              </select>
            </AdminField>

            <AdminField label="Durasi Pergantian Slider (detik)" htmlFor="set-hero-duration">
              <input
                id="set-hero-duration"
                type="number"
                value={settings['hero_slider_duration'] || '8'}
                onChange={(e) => updateField('hero_slider_duration', e.target.value)}
                className="mw-input"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {['hero_image_1', 'hero_image_2', 'hero_image_3', 'hero_image_4'].map((key, idx) => (
              <AdminMediaField
                key={key}
                label={`Foto Slider #${idx + 1}`}
                value={settings[key] || ''}
                onChange={(val) => updateField(key, val)}
                onPreviewClick={(src) => setPreviewImg(src)}
              />
            ))}
          </div>
        </AdminGlassCard>
      )}

      {/* Segmen 3: Peta Lokasi & Media Sosial */}
      {activeSubTab === 'map_social' && (
        <AdminGlassCard className="space-y-4">
          <div className="pb-2.5 border-b border-indigo-100/80">
            <h3 className="text-sm font-heading font-bold text-slate-900">
              Peta Lokasi &amp; Tautan Media Sosial
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AdminField label="Latitude" htmlFor="set-lat">
              <input
                id="set-lat"
                type="text"
                value={settings['latitude'] || ''}
                onChange={(e) => updateField('latitude', e.target.value)}
                className="mw-input font-mono text-xs"
              />
            </AdminField>
            <AdminField label="Longitude" htmlFor="set-lng">
              <input
                id="set-lng"
                type="text"
                value={settings['longitude'] || ''}
                onChange={(e) => updateField('longitude', e.target.value)}
                className="mw-input font-mono text-xs"
              />
            </AdminField>
            <AdminField label="Facebook URL" htmlFor="set-fb">
              <input
                id="set-fb"
                type="text"
                value={settings['facebook_url'] || ''}
                onChange={(e) => updateField('facebook_url', e.target.value)}
                className="mw-input"
              />
            </AdminField>
            <AdminField label="Instagram URL" htmlFor="set-ig">
              <input
                id="set-ig"
                type="text"
                value={settings['instagram_url'] || ''}
                onChange={(e) => updateField('instagram_url', e.target.value)}
                className="mw-input"
              />
            </AdminField>
            <AdminField label="Twitter / X URL" htmlFor="set-tw">
              <input
                id="set-tw"
                type="text"
                value={settings['twitter_url'] || ''}
                placeholder="https://x.com/..."
                onChange={(e) => updateField('twitter_url', e.target.value)}
                className="mw-input"
              />
            </AdminField>
            <AdminField label="YouTube URL" htmlFor="set-yt">
              <input
                id="set-yt"
                type="text"
                value={settings['youtube_url'] || ''}
                onChange={(e) => updateField('youtube_url', e.target.value)}
                className="mw-input"
              />
            </AdminField>
            <AdminField label="TikTok URL" htmlFor="set-tt">
              <input
                id="set-tt"
                type="text"
                value={settings['tiktok_url'] || ''}
                onChange={(e) => updateField('tiktok_url', e.target.value)}
                className="mw-input"
              />
            </AdminField>
            <AdminField label="Telegram (URL / @username / No. HP)" htmlFor="set-tg">
              <input
                id="set-tg"
                type="text"
                value={settings['telegram_url'] || ''}
                onChange={(e) => updateField('telegram_url', e.target.value)}
                className="mw-input"
              />
            </AdminField>
          </div>

          <AdminField label="URL Embed Google Maps" htmlFor="set-map-embed">
            <input
              id="set-map-embed"
              type="text"
              value={settings['map_embed_url'] || ''}
              onChange={(e) => updateField('map_embed_url', e.target.value)}
              placeholder="https://www.google.com/maps/embed?..."
              className="mw-input font-mono text-xs"
            />
          </AdminField>
        </AdminGlassCard>
      )}

      {/* Segmen 4: Website Terkait Footer */}
      {activeSubTab === 'links' && (
        <AdminGlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-100/80">
            <div>
              <h3 className="text-sm font-heading font-bold text-slate-900">
                Website Terkait (Footer)
              </h3>
              <p className="text-[11px] text-slate-500">
                Daftar tautan layanan eksternal/mitra madrasah yang tampil pada footer publik.
              </p>
            </div>
            <AdminButton
              type="button"
              variant="ghost"
              onClick={() => {
                setDirty(true);
                setRelatedSites((p) => [...p, { label: '', url: 'https://' }]);
              }}
            >
              <Plus className="w-4 h-4" />
              Tambah Tautan
            </AdminButton>
          </div>

          {relatedSites.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              Belum ada tautan website terkait yang ditambahkan.
            </p>
          ) : (
            <div className="space-y-3">
              {relatedSites.map((s, idx) => (
                <div
                  key={idx}
                  className="mw-subcard p-3 flex flex-col sm:flex-row sm:items-end gap-2.5"
                >
                  <AdminField label={`Label Tautan #${idx + 1}`} className="min-w-0 flex-1">
                    <input
                      type="text"
                      placeholder="Mis. Perpustakaan Digital Manda"
                      value={s.label}
                      onChange={(e) => {
                        setDirty(true);
                        setRelatedSites((p) =>
                          p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                        );
                      }}
                      className="mw-input"
                    />
                  </AdminField>

                  <AdminField label="Alamat URL" className="min-w-0 flex-1">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={s.url}
                      onChange={(e) => {
                        setDirty(true);
                        setRelatedSites((p) =>
                          p.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x))
                        );
                      }}
                      className="mw-input font-mono text-xs"
                    />
                  </AdminField>

                  <AdminIconButton
                    type="button"
                    tone="danger"
                    onClick={() => {
                      setDirty(true);
                      setRelatedSites((p) => p.filter((_, i) => i !== idx));
                    }}
                    aria-label="Hapus tautan"
                    title="Hapus Tautan"
                    className="self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </AdminIconButton>
                </div>
              ))}
            </div>
          )}
        </AdminGlassCard>
      )}

      {/* Segmen 5: Statistik Beranda & Mode Maintenance */}
      {activeSubTab === 'system' && (
        <div className="space-y-4">
          <AdminGlassCard className="space-y-4">
            <div className="pb-2.5 border-b border-indigo-100/80">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                Statistik Angka Beranda Publik
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                ['stat_total_siswa', 'Peserta Didik Aktif'],
                ['stat_total_gtk', 'Guru & GTK'],
                ['stat_total_rombel', 'Rombongan Belajar'],
                ['stat_total_berita', 'Berita Terbit'],
              ].map(([key, label]) => (
                <AdminField key={key} label={label} htmlFor={`set-${key}`}>
                  <input
                    id={`set-${key}`}
                    type="number"
                    value={settings[key] || ''}
                    onChange={(e) => updateField(key, e.target.value)}
                    className="mw-input tabular-nums font-semibold"
                  />
                </AdminField>
              ))}
            </div>
          </AdminGlassCard>

          <AdminGlassCard className="space-y-4">
            <div className="pb-2.5 border-b border-indigo-100/80 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                Mode Pemeliharaan (Maintenance)
              </h3>
              <AdminBadge tone={settings['maintenance_mode'] === 'true' ? 'amber' : 'emerald'}>
                {settings['maintenance_mode'] === 'true' ? 'Mode Maintenance Aktif' : 'Website Online Normal'}
              </AdminBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField label="Status Pemeliharaan" htmlFor="set-maint-mode">
                <select
                  id="set-maint-mode"
                  value={settings['maintenance_mode'] || 'false'}
                  onChange={(e) => updateField('maintenance_mode', e.target.value)}
                  className="mw-input"
                >
                  <option value="false">Nonaktif (Website Publik Online)</option>
                  <option value="true">Aktif (Tampilkan Halaman Maintenance)</option>
                </select>
              </AdminField>

              <AdminField label="Estimasi Pemeliharaan" htmlFor="set-maint-est">
                <input
                  id="set-maint-est"
                  type="text"
                  value={settings['maintenance_estimate'] || ''}
                  placeholder="± 30 menit"
                  onChange={(e) => updateField('maintenance_estimate', e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Judul Maintenance" htmlFor="set-maint-title">
                <input
                  id="set-maint-title"
                  type="text"
                  value={settings['maintenance_title'] || ''}
                  placeholder="SITUS SEDANG DALAM PEMELIHARAAN"
                  onChange={(e) => updateField('maintenance_title', e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Pesan Maintenance" htmlFor="set-maint-msg">
                <input
                  id="set-maint-msg"
                  type="text"
                  value={settings['maintenance_message'] || ''}
                  onChange={(e) => updateField('maintenance_message', e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField
                label="Teks Tombol Kontak Saat Maintenance"
                htmlFor="set-maint-ctext"
                helperText="Tampil sebagai tombol di halaman /maintenance."
              >
                <input
                  id="set-maint-ctext"
                  type="text"
                  value={settings['maintenance_contact_text'] || ''}
                  placeholder="HUBUNGI KAMI"
                  onChange={(e) => updateField('maintenance_contact_text', e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField
                label="URL Tombol Kontak Saat Maintenance"
                htmlFor="set-maint-curl"
                helperText="Contoh: https://wa.me/62818... atau mailto:..."
              >
                <input
                  id="set-maint-curl"
                  type="text"
                  value={settings['maintenance_contact_url'] || ''}
                  placeholder="https://wa.me/..."
                  onChange={(e) => updateField('maintenance_contact_url', e.target.value)}
                  className="mw-input font-mono text-xs"
                />
              </AdminField>
            </div>
          </AdminGlassCard>
        </div>
      )}

      {/* Bottom Sticky Save Bar */}
      <AdminGlassCard className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Globe className="w-4 h-4 text-violet-600 shrink-0" />
          <span>
            {dirty
              ? 'Anda memiliki perubahan yang belum disimpan.'
              : 'Semua pengaturan selaras dengan basis data.'}
          </span>
        </div>
        <AdminButton type="submit" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </AdminButton>
      </AdminGlassCard>

      <AdminModal
        isOpen={Boolean(previewImg)}
        onClose={() => setPreviewImg(null)}
        title="Pratinjau Gambar Pengaturan"
        maxWidthClass="sm:max-w-lg"
      >
        {previewImg && (
          <img
            src={previewImg}
            alt="Pratinjau Pengaturan"
            className="w-full max-h-[60vh] object-contain rounded-2xl bg-slate-50"
          />
        )}
      </AdminModal>
    </form>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 11: ADMIN & KEAMANAN
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export const SecuritySectionAdmin: React.FC = () => {
  const { user } = useAdminAuth();
  const [admins, setAdmins] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [showNewAdminPw, setShowNewAdminPw] = useState(false);
  const [newRole, setNewRole] = useState<'admin' | 'superadmin'>('admin');
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const [logSearch, setLogSearch] = useState('');
  const [logPage, setLogPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);
  const [toggleTarget, setToggleTarget] = useState<any | null>(null);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [a, l] = await Promise.all([
        adminDashboardApi.listAdmins(),
        adminDashboardApi.listAuditLogs(),
      ]);
      setAdmins(Array.isArray(a) ? a : []);
      setLogs(Array.isArray(l) ? l : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat data keamanan.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pwRules = useMemo(
    () => [
      { label: 'Min. 10 karakter', ok: newPassword.length >= 10 },
      { label: 'Huruf besar', ok: /[A-Z]/.test(newPassword) },
      { label: 'Huruf kecil', ok: /[a-z]/.test(newPassword) },
      { label: 'Angka', ok: /[0-9]/.test(newPassword) },
      { label: 'Simbol', ok: /[^a-zA-Z0-9]/.test(newPassword) },
    ],
    [newPassword]
  );

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await adminAuthApi.changePassword({ currentPassword, newPassword });
      toast.success('Kata sandi akun berhasil diperbarui.');
      setCurrentPassword('');
      setNewPassword('');
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSavingPw(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      await adminDashboardApi.createAdmin({
        username: newUsername,
        email: newEmail,
        fullName: newFullName,
        role: newRole,
        password: newAdminPassword,
      });
      toast.success('Akun admin baru berhasil dibuat.');
      setNewUsername('');
      setNewEmail('');
      setNewFullName('');
      setNewAdminPassword('');
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal menambahkan admin.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const confirmToggleAdmin = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      await adminDashboardApi.toggleAdminStatus(toggleTarget.id, !toggleTarget.isActive);
      toast.success(
        toggleTarget.isActive ? 'Akun admin dinonaktifkan.' : 'Akun admin diaktifkan kembali.'
      );
      setToggleTarget(null);
      load();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal mengubah status akun admin.');
    } finally {
      setToggling(false);
    }
  };

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        String(l.action || '').toLowerCase().includes(q) ||
        String(l.adminUsername || '').toLowerCase().includes(q) ||
        String(l.ipAddress || '').toLowerCase().includes(q) ||
        String(l.details || '').toLowerCase().includes(q)
    );
  }, [logs, logSearch]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(logPage, totalPages);
  const paginatedLogs = filteredLogs.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Admin & Keamanan Sistem"
        description="Kelola kata sandi akun, otorisasi administrator website, dan pantau log audit aktivitas."
        icon={ShieldAlert}
        tintBg="bg-rose-100/80 text-rose-700"
        badge={<AdminBadge tone="violet">{admins.length} Akun</AdminBadge>}
      />

      {loading ? (
        <AdminSkeleton rows={5} />
      ) : loadError && admins.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {/* Ubah Kata Sandi */}
            <AdminGlassCard>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="pb-2.5 border-b border-indigo-100/80">
                  <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-violet-600" />
                    Ubah Kata Sandi Akun Saya
                  </h3>
                </div>

                <AdminField label="Kata Sandi Saat Ini" htmlFor="sec-cur-pw" required>
                  <div className="relative">
                    <input
                      id="sec-cur-pw"
                      type={showCurrentPw ? 'text' : 'password'}
                      required
                      placeholder="Masukkan kata sandi saat ini"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mw-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw((v) => !v)}
                      aria-label={showCurrentPw ? 'Sembunyikan sandi' : 'Lihat sandi'}
                      className="w-8 h-8 rounded-xl text-slate-400 hover:text-violet-700 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
                    >
                      {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </AdminField>

                <AdminField label="Kata Sandi Baru" htmlFor="sec-new-pw" required>
                  <div className="relative">
                    <input
                      id="sec-new-pw"
                      type={showNewPw ? 'text' : 'password'}
                      required
                      placeholder="Minimal 10 karakter kombinasi kuat"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mw-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((v) => !v)}
                      aria-label={showNewPw ? 'Sembunyikan sandi baru' : 'Lihat sandi baru'}
                      className="w-8 h-8 rounded-xl text-slate-400 hover:text-violet-700 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
                    >
                      {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </AdminField>

                <div className="mw-subcard p-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {pwRules.map((r) => (
                    <div
                      key={r.label}
                      className={`flex items-center gap-1 text-[11px] ${
                        r.ok ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {r.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{r.label}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <AdminButton type="submit" disabled={savingPw}>
                    <KeyRound className="w-4 h-4" />
                    {savingPw ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
                  </AdminButton>
                </div>
              </form>
            </AdminGlassCard>

            {/* Tambah Admin Baru (Hanya Superadmin) */}
            {user?.role === 'superadmin' && (
              <AdminGlassCard>
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div className="pb-2.5 border-b border-indigo-100/80 flex items-center justify-between">
                    <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-sky-600" />
                      Tambah Admin Website Baru
                    </h3>
                    <AdminBadge tone="violet">Superadmin Only</AdminBadge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <AdminField label="Username" htmlFor="sec-new-user" required>
                      <input
                        id="sec-new-user"
                        type="text"
                        required
                        placeholder="humas"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        className="mw-input"
                      />
                    </AdminField>

                    <AdminField label="Peran / Role" htmlFor="sec-new-role">
                      <select
                        id="sec-new-role"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as any)}
                        className="mw-input"
                      >
                        <option value="admin">Admin Konten</option>
                        <option value="superadmin">Superadmin</option>
                      </select>
                    </AdminField>
                  </div>

                  <AdminField label="Nama Lengkap" htmlFor="sec-new-fullname" required>
                    <input
                      id="sec-new-fullname"
                      type="text"
                      required
                      placeholder="Nama Operator / Staf Humas"
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      className="mw-input"
                    />
                  </AdminField>

                  <AdminField label="Alamat Email" htmlFor="sec-new-email" required>
                    <input
                      id="sec-new-email"
                      type="email"
                      required
                      placeholder="humas@mandualotim.sch.id"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="mw-input"
                    />
                  </AdminField>

                  <AdminField
                    label="Kata Sandi Awal"
                    htmlFor="sec-new-admin-pw"
                    required
                    helperText="Min. 10 karakter dengan huruf besar, huruf kecil, angka, dan simbol."
                  >
                    <div className="relative">
                      <input
                        id="sec-new-admin-pw"
                        type={showNewAdminPw ? 'text' : 'password'}
                        required
                        placeholder="Kata sandi kuat"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className="mw-input pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewAdminPw((v) => !v)}
                        aria-label={showNewAdminPw ? 'Sembunyikan sandi' : 'Lihat sandi'}
                        className="w-8 h-8 rounded-xl text-slate-400 hover:text-violet-700 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
                      >
                        {showNewAdminPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </AdminField>

                  <div className="flex justify-end">
                    <AdminButton type="submit" disabled={creatingAdmin}>
                      <UserPlus className="w-4 h-4" />
                      {creatingAdmin ? 'Menambahkan...' : 'Tambah Admin'}
                    </AdminButton>
                  </div>
                </form>
              </AdminGlassCard>
            )}
          </div>

          {/* Daftar Akun Admin Terdaftar */}
          <AdminGlassCard className="space-y-3">
            <div className="pb-2.5 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                Daftar Akun Admin Terdaftar
              </h3>
              <span className="text-[11px] text-slate-400">{admins.length} akun</span>
            </div>

            <div className="space-y-2.5">
              {admins.map((a) => {
                const lastLogin = a.lastLoginAt
                  ? new Date(a.lastLoginAt).toLocaleString('id-ID')
                  : 'Belum pernah masuk';
                return (
                  <div
                    key={a.id}
                    className="mw-subcard p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xs sm:text-sm font-heading font-bold text-slate-900">
                          {a.fullName}
                        </p>
                        <AdminBadge tone={a.role === 'superadmin' ? 'violet' : 'sky'}>
                          {a.role}
                        </AdminBadge>
                        {a.id === user?.id && <AdminBadge tone="slate">Anda</AdminBadge>}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        @{a.username} &bull; {a.email}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>Login terakhir: {lastLogin}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-end shrink-0">
                      {user?.role === 'superadmin' && a.id !== user.id ? (
                        <AdminButton
                          type="button"
                          variant={a.isActive ? 'secondary' : 'danger'}
                          onClick={() => setToggleTarget(a)}
                          className="min-h-[38px]"
                        >
                          {a.isActive ? 'Aktif (Klik Nonaktifkan)' : 'Nonaktif (Klik Aktifkan)'}
                        </AdminButton>
                      ) : (
                        <AdminBadge tone={a.isActive ? 'emerald' : 'rose'}>
                          {a.isActive ? 'Aktif' : 'Nonaktif'}
                        </AdminBadge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </AdminGlassCard>

          {/* Log Audit Keamanan */}
          <AdminFilterBar
            search={logSearch}
            onSearchChange={(v) => {
              setLogSearch(v);
              setLogPage(1);
            }}
            searchPlaceholder="Filter log audit berdasarkan aksi, username, IP, atau rincian..."
            totalShowing={filteredLogs.length}
          />

          <AdminGlassCard className="space-y-3">
            <div className="pb-2.5 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-violet-600" />
                Log Audit Keamanan &amp; Aktivitas (100 Terbaru)
              </h3>
            </div>

            {filteredLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Tidak ada log aktivitas yang cocok.
              </p>
            ) : (
              <div className="space-y-2">
                {paginatedLogs.map((l) => (
                  <div
                    key={l.id}
                    className="mw-subcard p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-lg">
                          {l.action}
                        </span>
                        <span className="text-slate-500">
                          {l.adminUsername || 'sistem'} &bull; {l.ipAddress}
                        </span>
                      </div>
                      {l.details && (
                        <p className="text-[11px] text-slate-500 truncate">{l.details}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {new Date(l.createdAt).toLocaleString('id-ID')}
                      </span>
                      <AdminIconButton
                        type="button"
                        tone="neutral"
                        onClick={() => setSelectedLog(l)}
                        aria-label="Detail log audit"
                        title="Lihat Detail Log"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </AdminIconButton>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setLogPage} />
          </AdminGlassCard>
        </>
      )}

      <AdminModal
        isOpen={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={selectedLog?.action || 'Detail Log Audit'}
        subtitle={
          selectedLog ? new Date(selectedLog.createdAt).toLocaleString('id-ID') : undefined
        }
        maxWidthClass="sm:max-w-md"
      >
        {selectedLog && (
          <div className="space-y-3 text-xs">
            <div className="mw-subcard p-3 space-y-1.5">
              <p>
                <span className="text-slate-400">Admin:</span>{' '}
                <strong className="text-slate-800">{selectedLog.adminUsername || 'sistem'}</strong>
              </p>
              <p>
                <span className="text-slate-400">Alamat IP:</span>{' '}
                <strong className="font-mono text-slate-800">{selectedLog.ipAddress}</strong>
              </p>
              {selectedLog.targetType && (
                <p>
                  <span className="text-slate-400">Target:</span>{' '}
                  <strong className="font-mono text-slate-800">
                    {selectedLog.targetType} ({selectedLog.targetId || '-'})
                  </strong>
                </p>
              )}
            </div>
            {selectedLog.details && (
              <div className="p-3 rounded-2xl bg-white border border-indigo-100 text-slate-700 leading-relaxed break-words">
                {selectedLog.details}
              </div>
            )}
          </div>
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggleAdmin}
        title={toggleTarget?.isActive ? 'Nonaktifkan Akun Admin?' : 'Aktifkan Akun Admin?'}
        message={`Akun "${toggleTarget?.fullName || ''}" (@${toggleTarget?.username || ''}) akan ${
          toggleTarget?.isActive ? 'dinonaktifkan sehingga tidak bisa masuk ke dashboard' : 'diaktifkan kembali'
        }.`}
        confirmLabel={toggleTarget?.isActive ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'}
        tone={toggleTarget?.isActive ? 'danger' : 'primary'}
        loading={toggling}
      />
    </div>
  );
};
