import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu as MenuIcon,
  Search,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS, AdminTabId } from './adminNavConfig';
import { AdminUser } from '../../../../lib/adminApi';

interface DashboardHeaderProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  schoolName: string;
  logoUrl: string;
  user: AdminUser | null;
  onLogout: () => void;
  unreadContacts: number;
  maintenanceMode: boolean;
  recentLogs: any[];
  onOpenMobileMenu: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  activeTab,
  onSelectTab,
  schoolName,
  logoUrl,
  user,
  onLogout,
  unreadContacts,
  maintenanceMode,
  recentLogs,
  onOpenMobileMenu,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const activeNav = ADMIN_NAV_ITEMS.find((n) => n.id === activeTab) || ADMIN_NAV_ITEMS[0];
  const isEmbeddedInApp = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ADMIN_NAV_ITEMS.slice(0, 6);
    return ADMIN_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [searchQuery]);

  const initials = (user?.fullName || user?.username || 'A')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-30 pt-2 pb-2 lg:pt-0 lg:pb-0">
      <div className="mw-glass-card rounded-[22px] px-3 sm:px-4 h-14 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Mobile Drawer Trigger + Brand/Title OR Desktop Search */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka semua menu dashboard"
            className="lg:hidden w-9 h-9 rounded-xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shrink-0 shadow-sm"
          >
            <MenuIcon className="w-4 h-4" />
          </button>

          <div className="lg:hidden flex items-center gap-2 min-w-0">
            <img
              src={logoUrl}
              alt={schoolName}
              className="hidden min-[360px]:block w-7 h-7 rounded-lg object-contain bg-white border border-indigo-50 p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-[13px] sm:text-sm font-heading font-bold text-slate-900 truncate leading-tight">
                {activeNav.label}
              </h1>
              <p className="text-[10px] text-slate-500 truncate hidden sm:block">
                {schoolName}
              </p>
            </div>
          </div>

          {/* Desktop Frosted Search Pill */}
          <div ref={searchRef} className="hidden lg:block relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Cari menu CMS, berita, galeri, PPDB, atau pengaturan..."
              className="w-full h-10 pl-10 pr-8 rounded-full bg-white/95 border border-indigo-100/90 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400/40 focus:border-violet-300 shadow-sm transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="w-7 h-7 rounded-full flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white/95 backdrop-blur-xl border border-indigo-100 shadow-xl p-2 z-50 max-h-80 overflow-y-auto">
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {searchQuery ? `Hasil Pencarian (${searchResults.length})` : 'Navigasi Cepat Menu'}
                </p>
                {searchResults.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-slate-400 text-center">
                    Menu tidak ditemukan untuk "{searchQuery}".
                  </p>
                ) : (
                  searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-violet-50/80 text-left transition-colors"
                      >
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.tintBg}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-800 truncate">{item.label}</p>
                          <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Cari menu dashboard"
            className="lg:hidden w-9 h-9 rounded-full bg-white border border-indigo-100 text-slate-600 flex items-center justify-center"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Status Website Pill */}
          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            title="Status publik website (klik untuk ubah di Pengaturan)"
            className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
              maintenanceMode
                ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                : 'bg-emerald-50/90 border-emerald-200/80 text-emerald-700 hover:bg-emerald-100/80'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                maintenanceMode ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            {maintenanceMode ? 'Mode Maintenance' : 'Website Normal'}
          </button>

          {/* View Public Site Pill */}
          <Link
            to="/"
            target={isEmbeddedInApp ? undefined : '_blank'}
            rel={isEmbeddedInApp ? undefined : 'noopener noreferrer'}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-indigo-100 hover:border-violet-300 text-xs font-semibold text-slate-700 transition-colors"
          >
            <span>Lihat Website</span>
            <ExternalLink className="w-3.5 h-3.5 text-violet-600" />
          </Link>

          {/* Notifications Bell */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((p) => !p);
                setProfileOpen(false);
              }}
              aria-label="Notifikasi kotak masuk dan aktivitas"
              className="relative w-9 h-9 rounded-full bg-white border border-indigo-100 hover:border-violet-300 text-slate-600 flex items-center justify-center transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadContacts > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center shadow">
                  {unreadContacts > 9 ? '9+' : unreadContacts}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white/95 backdrop-blur-xl border border-indigo-100 shadow-2xl p-3 z-50 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-bold text-slate-900">
                    Notifikasi &amp; Aktivitas
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onSelectTab('contacts');
                    }}
                    className="text-[11px] font-semibold text-violet-600 hover:underline"
                  >
                    Buka Kotak Masuk
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onSelectTab('contacts');
                  }}
                  className="w-full p-2.5 rounded-xl bg-orange-50/80 border border-orange-100 text-left flex items-center justify-between gap-2 hover:bg-orange-100/70 transition-colors"
                >
                  <span className="text-xs font-medium text-orange-900">
                    Pesan kontak belum dibaca
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[11px] font-bold tabular-nums">
                    {unreadContacts}
                  </span>
                </button>

                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {(recentLogs || []).slice(0, 4).map((log) => (
                    <div
                      key={log.id}
                      className="px-2.5 py-2 rounded-xl bg-slate-50/80 border border-slate-100 text-[11px]"
                    >
                      <p className="font-semibold text-slate-800 truncate">{log.action}</p>
                      <p className="text-slate-400 truncate">
                        {log.adminUsername || 'sistem'} &bull;{' '}
                        {new Date(log.createdAt).toLocaleString('id-ID')}
                      </p>
                    </div>
                  ))}
                  {(!recentLogs || recentLogs.length === 0) && (
                    <p className="text-[11px] text-slate-400 text-center py-3">
                      Belum ada aktivitas admin terbaru.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Pill */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((p) => !p);
                setNotifOpen(false);
              }}
              aria-label="Menu akun admin"
              className="flex items-center gap-2 pl-1.5 pr-2 sm:pr-3 py-1 rounded-full bg-white border border-indigo-100 hover:border-violet-300 transition-colors"
            >
              <span className="w-7 h-7 rounded-full mw-grad-lavender text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <div className="hidden lg:block text-left min-w-0 max-w-[135px]">
                <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                  {user?.fullName || 'Administrator'}
                </p>
                <p className="text-[10px] text-slate-400 truncate capitalize">
                  {user?.role || 'admin'}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white/95 backdrop-blur-xl border border-indigo-100 shadow-2xl p-2 z-50 space-y-1 text-xs">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900 truncate">{user?.fullName}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email || `@${user?.username}`}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSelectTab('settings');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-violet-50 text-slate-700 font-medium"
                >
                  <Settings className="w-3.5 h-3.5 text-violet-600" />
                  Pengaturan Website
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSelectTab('security');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-violet-50 text-slate-700 font-medium"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Admin &amp; Keamanan
                </button>
                <Link
                  to="/"
                  target={isEmbeddedInApp ? undefined : '_blank'}
                  rel={isEmbeddedInApp ? undefined : 'noopener noreferrer'}
                  onClick={() => setProfileOpen(false)}
                  className="sm:hidden w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-violet-50 text-slate-700 font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-sky-600" />
                  Lihat Website Publik
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-semibold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar (Logout)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search Panel */}
      {mobileSearchOpen && (
        <div className="lg:hidden mt-2 mw-glass-card rounded-2xl p-2.5 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari menu CMS (mis. PPDB, Berita, Pesan)..."
              className="w-full h-10 pl-9 pr-8 rounded-xl bg-white border border-indigo-100 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-400/40"
            />
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setMobileSearchOpen(false);
              }}
              aria-label="Tutup pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {searchResults.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setSearchQuery('');
                  setMobileSearchOpen(false);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-violet-50 text-violet-700 text-[11px] font-semibold"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
