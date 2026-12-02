import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  Image as ImageIcon,
  FileText,
  Menu as MenuIcon,
  Megaphone,
  Download,
  GraduationCap,
  Mail,
  Settings,
  ShieldCheck,
  LogOut,
  ExternalLink,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { SEO } from '../../components/SEO';
import { useAdminAuth } from './AdminAuthContext';
import { adminDashboardApi } from '../../lib/adminApi';
import { useSiteSettings } from '../../hooks/api/useSettings';
import { resolveAssetUrl } from '../../lib/api';
import { OverviewSection } from './components/OverviewSection';
import { NewsSectionAdmin } from './components/NewsSectionAdmin';
import { GallerySectionAdmin, PagesSectionAdmin } from './components/GalleryPagesSection';
import {
  MenusSectionAdmin,
  AnnouncementsSectionAdmin,
  DownloadsSectionAdmin,
} from './components/MenusAnnouncementsDownloadsSection';
import { PpdbSectionAdmin } from './components/PpdbSectionAdmin';
import {
  ContactsSectionAdmin,
  SettingsSectionAdmin,
  SecuritySectionAdmin,
} from './components/ContactsSettingsSecuritySection';

const NAV_ITEMS = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'news', label: 'Berita & Artikel', icon: Newspaper },
  { id: 'gallery', label: 'Galeri Kegiatan', icon: ImageIcon },
  { id: 'pages', label: 'Halaman Dinamis', icon: FileText },
  { id: 'menus', label: 'Menu Navigasi', icon: MenuIcon },
  { id: 'announcements', label: 'Pengumuman Popup', icon: Megaphone },
  { id: 'downloads', label: 'Pusat Unduhan', icon: Download },
  { id: 'ppdb', label: 'Info PPDB / PMB', icon: GraduationCap },
  { id: 'contacts', label: 'Pesan Kontak', icon: Mail },
  { id: 'settings', label: 'Pengaturan Website', icon: Settings },
  { id: 'security', label: 'Admin & Keamanan', icon: ShieldCheck },
] as const;

type TabId = (typeof NAV_ITEMS)[number]['id'];

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAdminAuth();
  const { get } = useSiteSettings();

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overviewData, setOverviewData] = useState<any>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);
  const autoSyncedRef = useRef(false);

  const schoolName = get('school_name') || 'MAN 2 Lombok Timur';
  const resolvedLogo = resolveAssetUrl(get('logo_url')) || '/pwa-icon-192x192.png';

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminDashboardApi.getOverview();
      setOverviewData(data);
      return data;
    } catch (e: any) {
      if (e?.status === 401) {
        navigate('/login', { replace: true });
      }
      return null;
    }
  }, [navigate]);

  const handleSyncLegacy = useCallback(
    async (overwrite = false, silentEmpty = false) => {
      setSyncing(true);
      try {
        const res = await adminDashboardApi.syncLegacyPublicData(overwrite);
        const total = Object.values(res.imported || {}).reduce((acc, n) => acc + Number(n || 0), 0);
        if (!silentEmpty || total > 0) {
          toast.success(`Sinkronisasi selesai (${total} item data website dimuat ke dashboard).`);
        }
        setSyncVersion((v) => v + 1);
        await loadOverview();
      } catch (e: any) {
        toast.error(e?.message || 'Gagal menyinkronkan data publik.');
      } finally {
        setSyncing(false);
      }
    },
    [loadOverview]
  );

  const handleLocalizeMedia = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await adminDashboardApi.localizeMedia();
      const total = Object.values(res.localized || {}).reduce((acc, n) => acc + Number(n || 0), 0);
      toast.success(
        total > 0
          ? `${total} data berhasil dilokalkan ke penyimpanan mandiri.`
          : 'Seluruh aset media yang tersimpan sudah lokal.'
      );
      setSyncVersion((v) => v + 1);
      await loadOverview();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal melokalkan aset media.');
    } finally {
      setSyncing(false);
    }
  }, [loadOverview]);

  useEffect(() => {
    loadOverview().then((data) => {
      const c = data?.counts;
      if (
        !autoSyncedRef.current &&
        c &&
        c.news === 0 &&
        c.gallery === 0 &&
        c.menus === 0 &&
        (c.settings ?? 0) === 0
      ) {
        autoSyncedRef.current = true;
        handleSyncLegacy(false, true);
      }
    });
  }, [loadOverview, handleSyncLegacy]);

  useEffect(() => {
    if (activeTab === 'overview') {
      loadOverview();
    }
  }, [activeTab, loadOverview]);

  const handleLogout = async () => {
    await logout();
    toast.success('Anda telah keluar dari panel admin.');
    navigate('/login', { replace: true });
  };

  const renderSection = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewSection
            data={overviewData}
            syncing={syncing}
            onSyncLegacy={(overwrite) => handleSyncLegacy(overwrite, false)}
            onLocalizeMedia={handleLocalizeMedia}
            onNavigateTab={(tab) => setActiveTab(tab as TabId)}
          />
        );
      case 'news':
        return <NewsSectionAdmin />;
      case 'gallery':
        return <GallerySectionAdmin />;
      case 'pages':
        return <PagesSectionAdmin />;
      case 'menus':
        return <MenusSectionAdmin />;
      case 'announcements':
        return <AnnouncementsSectionAdmin />;
      case 'downloads':
        return <DownloadsSectionAdmin />;
      case 'ppdb':
        return <PpdbSectionAdmin />;
      case 'contacts':
        return <ContactsSectionAdmin />;
      case 'settings':
        return <SettingsSectionAdmin />;
      case 'security':
        return <SecuritySectionAdmin />;
      default:
        return null;
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#083d2e] text-emerald-50">
      <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white p-1.5 shrink-0 shadow">
          <img src={resolvedLogo} alt={schoolName} className="w-full h-full object-contain" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Panel Website</p>
          <p className="text-sm font-heading font-bold text-white truncate">{schoolName}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-950/30'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
          <p className="font-semibold text-white truncate">{user?.fullName}</p>
          <p className="text-[11px] text-emerald-300 truncate">@{user?.username} • {user?.role}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Keluar (Logout)
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <SEO title="Dashboard Admin Website" noIndex={true} />

      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup navigasi"
              className="absolute top-4 right-3 text-white/80 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu dashboard"
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-heading font-bold text-gray-900">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
            >
              Lihat Website
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <div key={`${activeTab}-${syncVersion}`}>{renderSection()}</div>
        </main>
      </div>
    </div>
  );
};
