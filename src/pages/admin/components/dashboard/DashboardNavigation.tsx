import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Grid,
  LogOut,
  X,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS, AdminTabId } from './adminNavConfig';
import { AdminUser } from '../../../../lib/adminApi';

interface DesktopSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  schoolName: string;
  logoUrl: string;
  unreadContacts: number;
  pendingAlumni?: number;
  user: AdminUser | null;
  onLogout: () => void;
}

export const DashboardSidebar: React.FC<DesktopSidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  schoolName,
  logoUrl,
  unreadContacts,
  pendingAlumni = 0,
  user,
  onLogout,
}) => {
  return (
    <aside
      aria-label="Navigasi Dashboard Desktop"
      className={`hidden lg:flex flex-col shrink-0 transition-all duration-300 sticky top-4 h-[calc(100vh-2rem)] rounded-[26px] mw-glass-rail p-3 ${
        collapsed ? 'w-[82px] items-center' : 'w-[236px]'
      }`}
    >
      {/* Top Brand Emblem + Collapse Toggle */}
      <div
        className={`flex items-center gap-2.5 pb-3 mb-2 border-b border-indigo-100/80 ${
          collapsed ? 'flex-col justify-center w-full' : 'justify-between px-1'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl mw-grad-lavender p-2 shrink-0 flex items-center justify-center shadow-md">
            <img
              src={logoUrl}
              alt={schoolName}
              className="w-full h-full object-contain rounded-lg bg-white/95 p-0.5"
            />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600">
                CMS Admin
              </p>
              <p className="text-xs font-heading font-bold text-slate-900 truncate">
                {schoolName}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          title={collapsed ? 'Tampilkan label menu' : 'Mode rel ikon ringkas'}
          className="w-7 h-7 rounded-xl bg-white/90 hover:bg-violet-50 border border-indigo-100 text-slate-500 hover:text-violet-700 flex items-center justify-center transition-colors shrink-0 shadow-sm"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links (All 11 existing modules) */}
      <nav
        className={`flex-1 overflow-y-auto no-scrollbar py-1 space-y-1 ${
          collapsed ? 'w-full flex flex-col items-center' : 'w-full'
        }`}
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badgeCount =
            item.id === 'contacts'
              ? unreadContacts
              : item.id === 'alumni'
                ? pendingAlumni
                : 0;
          const showBadge = badgeCount > 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`relative group flex items-center gap-3 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                collapsed
                  ? 'w-11 h-11 justify-center rounded-2xl'
                  : 'w-full px-3 py-2.5 rounded-2xl text-left'
              } ${
                isActive
                  ? 'mw-pill-active text-white font-semibold'
                  : 'text-slate-600 hover:bg-white/90 hover:text-violet-700 font-medium'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 transition-transform ${
                  isActive ? 'text-white' : 'text-slate-500 group-hover:text-violet-600'
                }`}
              />
              {!collapsed && <span className="text-xs truncate flex-1">{item.label}</span>}
              {showBadge && (
                <span
                  className={`${
                    collapsed ? 'absolute -top-1 -right-1 px-1 min-w-[16px] h-4' : 'px-1.5 py-0.5'
                  } rounded-full text-[10px] font-bold flex items-center justify-center ${
                    isActive
                      ? 'bg-white text-violet-700'
                      : 'bg-orange-500 text-white shadow-sm'
                  }`}
                >
                  {badgeCount > 99 ? '99+' : badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom User Pill & Logout */}
      <div className="pt-2.5 mt-2 border-t border-indigo-100/80 w-full space-y-1.5">
        {!collapsed && user && (
          <div className="px-3 py-2 rounded-2xl bg-white/75 border border-white text-xs">
            <p className="font-bold text-slate-800 truncate">{user.fullName}</p>
            <p className="text-[11px] text-violet-600 font-medium truncate">
              @{user.username} &bull; {user.role}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? 'Keluar (Logout)' : undefined}
          className={`flex items-center justify-center gap-2 rounded-2xl bg-rose-50/90 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors ${
            collapsed ? 'w-11 h-11 mx-auto' : 'w-full px-3 py-2.5'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </aside>
  );
};

interface MobileBottomNavProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  unreadContacts: number;
  menuSheetOpen: boolean;
  onOpenMenuSheet: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  unreadContacts,
  menuSheetOpen,
  onOpenMenuSheet,
}) => {
  const primaryTabs: Array<{ id: AdminTabId; label: string }> = [
    { id: 'overview', label: 'Beranda' },
    { id: 'news', label: 'Berita' },
    { id: 'contacts', label: 'Pesan' },
    { id: 'settings', label: 'Setting' },
  ];

  const isMoreActive = menuSheetOpen || !primaryTabs.some((t) => t.id === activeTab);

  return (
    <nav
      aria-label="Navigasi Mobile Dashboard"
      data-mobile-bottom-nav="true"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-md mx-auto rounded-[22px] bg-white/90 backdrop-blur-xl border border-white shadow-[0_-8px_30px_rgba(99,102,241,0.16)] px-1.5 py-1.5 grid grid-cols-5 gap-1">
        {primaryTabs.map((t) => {
          const item = ADMIN_NAV_ITEMS.find((n) => n.id === t.id)!;
          const Icon = item.icon;
          const isActive = !menuSheetOpen && activeTab === t.id;
          const showBadge = t.id === 'contacts' && unreadContacts > 0;

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 transition-all active:scale-95 ${
                isActive
                  ? 'mw-pill-active text-white'
                  : 'text-slate-500 hover:bg-violet-50/70 hover:text-violet-700'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-semibold leading-none">{t.label}</span>
              {showBadge && (
                <span
                  className={`absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center ${
                    isActive ? 'bg-white text-violet-700' : 'bg-orange-500 text-white'
                  }`}
                >
                  {unreadContacts > 99 ? '99+' : unreadContacts}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenMenuSheet}
          aria-expanded={menuSheetOpen}
          className={`min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 transition-all active:scale-95 ${
            isMoreActive
              ? 'bg-violet-100 text-violet-700 font-bold'
              : 'text-slate-500 hover:bg-violet-50/70 hover:text-violet-700'
          }`}
        >
          <Grid className="w-[18px] h-[18px]" />
          <span className="text-[10px] font-semibold leading-none">Menu</span>
        </button>
      </div>
    </nav>
  );
};

interface MobileMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  schoolName: string;
  logoUrl: string;
  unreadContacts: number;
  pendingAlumni?: number;
  user: AdminUser | null;
  onLogout: () => void;
}

export const MobileMenuSheet: React.FC<MobileMenuSheetProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  schoolName,
  logoUrl,
  unreadContacts,
  pendingAlumni = 0,
  user,
  onLogout,
}) => {
  const isEmbeddedInApp = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex items-end justify-center"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Semua Menu Dashboard"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-lg max-h-[86vh] flex flex-col rounded-t-[28px] bg-[#F8F8FE]/95 backdrop-blur-2xl border-t border-white shadow-2xl overflow-hidden"
      >
        <div className="pt-2.5 pb-1 flex justify-center">
          <div className="h-1.5 w-11 rounded-full bg-slate-300" />
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-indigo-100/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl mw-grad-lavender p-1.5 shrink-0 flex items-center justify-center">
              <img
                src={logoUrl}
                alt={schoolName}
                className="w-full h-full object-contain rounded bg-white p-0.5"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-heading font-bold text-slate-900 truncate">
                {user?.fullName || 'Administrator'}
              </p>
              <p className="text-[11px] text-violet-600 truncate">
                @{user?.username || 'admin'} &bull; {schoolName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-slate-500 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-2 min-[380px]:grid-cols-3 gap-2.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === 'contacts'
                ? unreadContacts
                : item.id === 'alumni'
                  ? pendingAlumni
                  : 0;
            const showBadge = badgeCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`relative min-h-[76px] p-3 rounded-2xl border text-left flex flex-col justify-between gap-2 transition-all active:scale-95 ${
                  isActive
                    ? 'mw-pill-active text-white border-transparent'
                    : 'bg-white/90 border-white text-slate-700 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isActive ? 'bg-white/20 text-white' : item.tintBg
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  {showBadge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold">
                      {badgeCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold leading-tight line-clamp-2">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-4 pt-2 border-t border-indigo-100/80 grid grid-cols-2 gap-2.5 bg-white/70">
          <Link
            to="/"
            target={isEmbeddedInApp ? undefined : '_blank'}
            rel={isEmbeddedInApp ? undefined : 'noopener noreferrer'}
            onClick={onClose}
            className="min-h-[44px] rounded-2xl bg-white border border-indigo-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-violet-600" />
            Lihat Website
          </Link>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="min-h-[44px] rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
};
