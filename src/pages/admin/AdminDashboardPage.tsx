import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SEO } from '../../components/SEO';
import { useAdminAuth } from './AdminAuthContext';
import { adminDashboardApi } from '../../lib/adminApi';
import { useSiteSettings } from '../../hooks/api/useSettings';
import { resolveAssetUrl } from '../../lib/api';
import {
  ADMIN_NAV_ITEMS,
  AdminTabId,
  isValidAdminTab,
} from './components/dashboard/adminNavConfig';
import {
  DashboardSidebar,
  MobileBottomNav,
  MobileMenuSheet,
} from './components/dashboard/DashboardNavigation';
import { DashboardHeader } from './components/dashboard/DashboardHeader';
import { OverviewSection } from './components/OverviewSection';
import { NewsSectionAdmin } from './components/NewsSectionAdmin';
import { AchievementsSectionAdmin } from './components/AchievementsSectionAdmin';
import { GallerySectionAdmin, PagesSectionAdmin } from './components/GalleryPagesSection';
import {
  MenusSectionAdmin,
  AnnouncementsSectionAdmin,
  DownloadsSectionAdmin,
} from './components/MenusAnnouncementsDownloadsSection';
import { PpdbSectionAdmin } from './components/PpdbSectionAdmin';
import { AlumniSectionAdmin } from './components/AlumniSectionAdmin';
import {
  ContactsSectionAdmin,
  SettingsSectionAdmin,
  SecuritySectionAdmin,
} from './components/ContactsSettingsSecuritySection';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAdminAuth();
  const { get } = useSiteSettings();

  const routeSegment = location.pathname.replace(/^\/dashboard\/?/, '').split('/')[0];
  const initialTab: AdminTabId = isValidAdminTab(routeSegment) ? routeSegment : 'overview';

  const [activeTab, setActiveTabState] = useState<AdminTabId>(initialTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overviewData, setOverviewData] = useState<any>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);
  const [openCreateSignal, setOpenCreateSignal] = useState(0);
  const autoSyncedRef = useRef(false);

  const schoolName = get('school_name') || 'MAN 2 Lombok Timur';
  const resolvedLogo = resolveAssetUrl(get('logo_url')) || '/pwa-icon-192x192.png';

  // Keep state synced when user uses browser back/forward on /dashboard/:tab
  useEffect(() => {
    const seg = location.pathname.replace(/^\/dashboard\/?/, '').split('/')[0];
    if (!seg) {
      setActiveTabState('overview');
    } else if (isValidAdminTab(seg)) {
      setActiveTabState(seg);
    }
  }, [location.pathname]);

  const selectTab = useCallback(
    (nextTab: AdminTabId | string, options?: { openCreate?: boolean }) => {
      const valid: AdminTabId = isValidAdminTab(nextTab) ? nextTab : 'overview';
      setActiveTabState(valid);
      if (options?.openCreate) {
        setOpenCreateSignal((v) => v + 1);
      }
      const targetPath = valid === 'overview' ? '/dashboard' : `/dashboard/${valid}`;
      if (location.pathname !== targetPath) {
        navigate(targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [location.pathname, navigate]
  );

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const data = await adminDashboardApi.getOverview();
      setOverviewData(data);
      return data;
    } catch (e: any) {
      if (e?.status === 401) {
        navigate('/login', { replace: true });
        return null;
      }
      setOverviewError(e?.message || 'Gagal memuat data dashboard dari server.');
      return null;
    } finally {
      setOverviewLoading(false);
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

  const unreadContacts = Number(overviewData?.counts?.unreadContacts ?? 0);
  const pendingAlumni = Number(overviewData?.counts?.alumniPending ?? 0);
  const maintenanceMode = Boolean(overviewData?.security?.maintenanceMode);
  const recentLogs = overviewData?.recentLogs || [];
  const activeNavMeta = ADMIN_NAV_ITEMS.find((n) => n.id === activeTab);

  const renderSection = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewSection
            data={overviewData}
            user={user}
            schoolName={schoolName}
            loading={overviewLoading}
            error={overviewError}
            syncing={syncing}
            onRetry={loadOverview}
            onSyncLegacy={(overwrite) => handleSyncLegacy(overwrite, false)}
            onLocalizeMedia={handleLocalizeMedia}
            onNavigateTab={selectTab}
          />
        );
      case 'news':
        return <NewsSectionAdmin openCreateSignal={openCreateSignal} />;
      case 'achievements':
        return (
          <AchievementsSectionAdmin
            onOpenNewsEditor={() => selectTab('news', { openCreate: true })}
          />
        );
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
      case 'alumni':
        return (
          <AlumniSectionAdmin
            onNavigateTab={selectTab}
            onPendingCountSync={loadOverview}
          />
        );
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

  return (
    <div className="min-h-screen mw-admin-canvas text-slate-900">
      <SEO title={`${activeNavMeta?.label || 'Dashboard'} — Admin Website`} noIndex={true} />

      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 lg:px-6 lg:py-4 flex gap-4 lg:gap-5 items-start">
        <DashboardSidebar
          activeTab={activeTab}
          onSelectTab={selectTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          schoolName={schoolName}
          logoUrl={resolvedLogo}
          unreadContacts={unreadContacts}
          pendingAlumni={pendingAlumni}
          user={user}
          onLogout={handleLogout}
        />

        <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-6">
          <div className="mw-glass-shell rounded-[26px] sm:rounded-[30px] p-2.5 sm:p-4 lg:p-5 space-y-4">
            <DashboardHeader
              activeTab={activeTab}
              onSelectTab={selectTab}
              schoolName={schoolName}
              logoUrl={resolvedLogo}
              user={user}
              onLogout={handleLogout}
              unreadContacts={unreadContacts}
              maintenanceMode={maintenanceMode}
              recentLogs={recentLogs}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            <main className="min-w-0 px-0.5 sm:px-1">
              <div key={`${activeTab}-${syncVersion}`}>{renderSection()}</div>
            </main>
          </div>
        </div>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={selectTab}
        unreadContacts={unreadContacts}
        menuSheetOpen={mobileMenuOpen}
        onOpenMenuSheet={() => setMobileMenuOpen(true)}
      />

      <MobileMenuSheet
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        activeTab={activeTab}
        onSelectTab={selectTab}
        schoolName={schoolName}
        logoUrl={resolvedLogo}
        unreadContacts={unreadContacts}
        pendingAlumni={pendingAlumni}
        user={user}
        onLogout={handleLogout}
      />
    </div>
  );
};
