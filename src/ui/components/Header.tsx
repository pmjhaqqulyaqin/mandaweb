import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Search,
  ChevronDown,
  Menu,
  X,
  LogIn,
  ShieldCheck,
  Home as HomeIcon,
  User,
  Grid,
  Newspaper,
  GraduationCap,
} from 'lucide-react';
import { resolveAssetUrl } from '@/lib/api';

export interface HeaderProps {
  schoolName?: string;
  schoolSubtitle?: string;
  accreditation?: string;
  logoUrl?: string;
  /** School address to display in the top info bar */
  address?: string;
  /** Phone number to display in the top info bar */
  phone?: string;
  /** Email to display in the top info bar */
  email?: string;
  /** Called when the user submits a search query */
  onSearch?: (query: string) => void;
  /** Array of nested dynamic menus fetched from the API */
  dynamicMenus?: any[];
  /** URL to open when the address is clicked */
  mapUrl?: string;
  /** Whether the header content is loading */
  isLoading?: boolean;
  /** Custom destination for the Login button */
  loginUrl?: string;
  /** Custom label for the Login button */
  loginLabel?: string;
  /** Optional URL resolver for CMS menu links */
  resolveMenuUrl?: (url: string) => string;
}

const isExternalHref = (url: string) => /^(https?:\/\/|mailto:|tel:)/i.test(url);

const resolveUrl = (url: string) => resolveAssetUrl(url);

export const Header = ({
  schoolName = 'MAN 2 Lombok Timur',
  schoolSubtitle,
  accreditation,
  logoUrl,
  address,
  phone,
  email,
  onSearch,
  dynamicMenus = [],
  mapUrl,
  isLoading = false,
  loginUrl = '/login',
  loginLabel = 'Login Admin',
  resolveMenuUrl,
}: HeaderProps) => {
  const resolveLink = (url: string) => (resolveMenuUrl ? resolveMenuUrl(url) : url);
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [expandedMobileMenus, setExpandedMobileMenus] = useState<Record<string, boolean>>({});

  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Track scroll state cleanly
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdownId(null);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Close desktop dropdown/search on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdownId(null);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Focus search input when toggled open
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => desktopSearchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  // Prevent background page scroll and hide FAB when mobile drawer is expanded
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('fab-visibility', { detail: { hidden: mobileMenuOpen } }));
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      window.dispatchEvent(new CustomEvent('fab-visibility', { detail: { hidden: false } }));
    };
  }, [mobileMenuOpen]);

  const fallbackNavItems = [
    { label: 'Beranda', to: '/', icon: <HomeIcon className="w-4 h-4" /> },
    { label: 'Profil', to: '/page/sambutan-kepala-madrasah', icon: <User className="w-4 h-4" /> },
    { label: 'Berita', to: '/news', icon: <Newspaper className="w-4 h-4" /> },
    { label: 'Alumni', to: '/alumni', icon: <GraduationCap className="w-4 h-4" /> },
    { label: 'Layanan', to: '/page/layanan', icon: <Grid className="w-4 h-4" /> },
  ];

  const renderMenuIcon = (iconStr?: string, hideCompactDesktop = false) => {
    if (!iconStr) return null;
    if (iconStr.startsWith('http') || iconStr.startsWith('/')) {
      return (
        <img
          src={resolveUrl(iconStr)}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className={`w-4 h-4 rounded-sm object-contain shrink-0 ${hideCompactDesktop ? 'hidden xl:inline-block' : ''}`}
        />
      );
    }
    return null;
  };

  const isMenuActive = (url: string, children: any[] = []) => {
    const resolved = resolveLink(url || '/');
    const currentFull = location.pathname + location.search;
    if (resolved === '/') return location.pathname === '/';
    if (resolved && resolved !== '#' && (location.pathname === resolved || currentFull === resolved)) {
      return true;
    }
    return children.some((c) => {
      const cu = resolveLink(c.url || '');
      return cu && cu !== '#' && (location.pathname === cu || currentFull === cu);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent, fromMobile = false) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (onSearch) {
      onSearch(q);
    }
    setSearchOpen(false);
    if (fromMobile) setMobileMenuOpen(false);
  };

  const openMobileWithSearch = () => {
    setMobileMenuOpen(true);
    setTimeout(() => mobileSearchInputRef.current?.focus(), 140);
  };

  const toggleMobileAccordion = (id: string) => {
    setExpandedMobileMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full select-none">
      {/* Top Institutional Info Bar — Responsive & Never Clipped */}
      <div
        className={`bg-[#145C3B] text-white transition-all duration-300 ease-out overflow-hidden ${
          isScrolled ? 'max-h-0 opacity-0 pointer-events-none' : 'max-h-28 opacity-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-[11px] sm:text-xs font-medium text-[#E8F1EA]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 sm:gap-x-5 gap-y-1">
            {address && (
              <a
                href={mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-white/95 hover:text-white transition-colors min-w-0 max-w-full"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#A7F3D0]" aria-hidden="true" />
                <span className="truncate">{address}</span>
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 text-white/95 hover:text-white transition-colors shrink-0"
              >
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#A7F3D0]" aria-hidden="true" />
                <span>{phone}</span>
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1 text-white/95 hover:text-white transition-colors shrink-0"
              >
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#A7F3D0]" aria-hidden="true" />
                <span>{email}</span>
              </a>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0 text-[11px] text-[#D1FAE5]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#A7F3D0]" aria-hidden="true" />
            <span>
              {accreditation ? `Terakreditasi ${accreditation} · Kemenag RI` : 'Portal Resmi Madrasah · Kemenag RI'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav
        aria-label="Navigasi Utama"
        className={`relative bg-white/95 dark:bg-background-dark/95 backdrop-blur-md border-b transition-all duration-300 ${
          isScrolled
            ? 'border-border-light dark:border-border-dark shadow-[0_6px_24px_-8px_rgba(20,92,59,0.14)]'
            : 'border-border-light/80 dark:border-border-dark shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 xl:gap-4">
          {/* Logo + School Name */}
          <Link
            to="/"
            onClick={(e) => {
              if (isHomePage) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg py-1"
          >
            {isLoading ? (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E8F1EA] dark:bg-background-dark-surface animate-pulse shrink-0" />
            ) : logoUrl ? (
              <img
                src={logoUrl}
                alt={`Logo ${schoolName}`}
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
              />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E8F1EA] text-primary flex items-center justify-center font-heading font-extrabold text-sm shrink-0">
                M2
              </div>
            )}

            <div className="min-w-0 flex flex-col">
              {isLoading ? (
                <div className="h-5 w-36 bg-[#E8F1EA] dark:bg-background-dark-surface rounded animate-pulse" />
              ) : (
                <>
                  <span className="font-heading font-extrabold text-[14px] sm:text-[15.5px] xl:text-base text-[#145C3B] dark:text-[#6EE7B7] tracking-tight leading-tight truncate max-w-[190px] sm:max-w-[260px] lg:max-w-[200px] xl:max-w-none">
                    {schoolName}
                  </span>
                  {schoolSubtitle && (
                    <span className="hidden xl:block text-[11px] font-medium text-text-secondary dark:text-text-darkSecondary leading-tight mt-0.5 truncate max-w-[230px]">
                      {schoolSubtitle}
                    </span>
                  )}
                </>
              )}
            </div>
          </Link>

          {/* Desktop Navigation (>= 1024px) */}
          <div className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 min-w-0">
            {dynamicMenus && dynamicMenus.length > 0
              ? dynamicMenus.map((menuItem, idx) => {
                  const hasChildren = menuItem.children && menuItem.children.length > 0;
                  const resolvedMenuUrl = resolveLink(menuItem.url || '/');
                  const active = isMenuActive(menuItem.url, menuItem.children || []);
                  const isOpen = openDropdownId === menuItem.id;
                  const useTwoColumn = (menuItem.children?.length || 0) >= 6;
                  const alignRight = idx >= Math.max(dynamicMenus.length - 2, 2);

                  return (
                    <div
                      key={menuItem.id}
                      className="relative"
                      onMouseEnter={() => hasChildren && setOpenDropdownId(menuItem.id)}
                      onMouseLeave={() => hasChildren && setOpenDropdownId(null)}
                    >
                      {hasChildren && resolvedMenuUrl === '#' ? (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-haspopup="menu"
                          onClick={() => setOpenDropdownId(isOpen ? null : menuItem.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-[13.5px] font-semibold whitespace-nowrap transition-colors ${
                            active || isOpen
                              ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                              : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface hover:text-primary'
                          }`}
                        >
                          {renderMenuIcon(menuItem.icon, true)}
                          <span>{menuItem.label}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      ) : isExternalHref(resolvedMenuUrl) ? (
                        <a
                          href={resolvedMenuUrl}
                          className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-[13.5px] font-semibold whitespace-nowrap transition-colors ${
                            active || isOpen
                              ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                              : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface hover:text-primary'
                          }`}
                        >
                          {renderMenuIcon(menuItem.icon, true)}
                          <span>{menuItem.label}</span>
                          {hasChildren && (
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                              aria-hidden="true"
                            />
                          )}
                        </a>
                      ) : (
                        <div className="inline-flex items-center">
                          <Link
                            to={resolvedMenuUrl}
                            onClick={() => {
                              setOpenDropdownId(null);
                              if (resolvedMenuUrl === '/' && isHomePage) {
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-[13.5px] font-semibold whitespace-nowrap transition-colors ${
                              active || isOpen
                                ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                                : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface hover:text-primary'
                            }`}
                          >
                            {renderMenuIcon(menuItem.icon, true)}
                            <span>{menuItem.label}</span>
                            {hasChildren && (
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        </div>
                      )}

                      {/* Desktop Dropdown Menu */}
                      {hasChildren && isOpen && (
                        <div
                          role="menu"
                          className={`absolute top-full pt-2 z-50 ${alignRight ? 'right-0' : 'left-0'}`}
                        >
                          <div
                            className={`rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-[0_18px_40px_-14px_rgba(20,92,59,0.22)] p-2.5 ${
                              useTwoColumn ? 'w-[460px] grid grid-cols-2 gap-1' : 'w-60 flex flex-col gap-0.5'
                            }`}
                          >
                            {menuItem.children.map((child: any) => {
                              const resolvedChildUrl = resolveLink(child.url || '/');
                              const childActive = isMenuActive(child.url || '');
                              const itemCls = `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                                childActive
                                  ? 'bg-[#E8F1EA] text-[#145C3B] font-semibold dark:bg-[#145C3B]/30 dark:text-[#A7F3D0]'
                                  : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface hover:text-primary'
                              }`;

                              return isExternalHref(resolvedChildUrl) ? (
                                <a
                                  key={child.id}
                                  href={resolvedChildUrl}
                                  role="menuitem"
                                  onClick={() => setOpenDropdownId(null)}
                                  className={itemCls}
                                >
                                  {renderMenuIcon(child.icon)}
                                  <span className="leading-snug">{child.label}</span>
                                </a>
                              ) : (
                                <Link
                                  key={child.id}
                                  to={resolvedChildUrl}
                                  role="menuitem"
                                  onClick={() => setOpenDropdownId(null)}
                                  className={itemCls}
                                >
                                  {renderMenuIcon(child.icon)}
                                  <span className="leading-snug">{child.label}</span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              : fallbackNavItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13.5px] font-semibold whitespace-nowrap transition-colors ${
                      location.pathname === item.to
                        ? 'bg-[#E8F1EA] text-[#145C3B]'
                        : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] hover:text-primary'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
          </div>

          {/* Desktop Search + Portal Login Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? 'Tutup pencarian' : 'Cari berita dan informasi'}
              aria-expanded={searchOpen}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                searchOpen
                  ? 'bg-[#E8F1EA] border-[#145C3B]/30 text-[#145C3B]'
                  : 'border-border-light dark:border-border-dark text-text-primary dark:text-text-darkPrimary hover:bg-[#E8F1EA]/70 hover:text-primary'
              }`}
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            {/* Expanding Search Popover (Never Pushes Nav Off Screen) */}
            {searchOpen && (
              <div className="absolute top-full right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-[0_18px_40px_-14px_rgba(20,92,59,0.22)] p-3 z-50">
                <form onSubmit={(e) => handleSearchSubmit(e, false)} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      ref={desktopSearchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari berita atau pengumuman..."
                      aria-label="Kata kunci pencarian"
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark-surface text-sm text-text-primary dark:text-text-darkPrimary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-colors shrink-0"
                  >
                    Cari
                  </button>
                </form>
              </div>
            )}

            {isExternalHref(loginUrl) ? (
              <a
                href={loginUrl}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 xl:px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs xl:text-[13px] font-semibold whitespace-nowrap shadow-sm transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{loginLabel}</span>
              </a>
            ) : (
              <Link
                to={loginUrl}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 xl:px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs xl:text-[13px] font-semibold whitespace-nowrap shadow-sm transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{loginLabel}</span>
              </Link>
            )}
          </div>

          {/* Mobile Controls (< 1024px) */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={openMobileWithSearch}
              aria-label="Cari berita"
              className="w-11 h-11 rounded-xl border border-border-light dark:border-border-dark flex items-center justify-center text-text-primary dark:text-text-darkPrimary hover:bg-[#E8F1EA]/70 hover:text-primary transition-colors"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="w-11 h-11 rounded-xl bg-[#E8F1EA] dark:bg-[#145C3B]/40 text-[#145C3B] dark:text-[#A7F3D0] flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Panel (< 1024px) */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border-light dark:border-border-dark bg-white dark:bg-background-dark max-h-[calc(100vh-110px)] overflow-y-auto shadow-2xl">
            <div className="px-4 py-4 space-y-4">
              {/* Mobile Search Form */}
              <form onSubmit={(e) => handleSearchSubmit(e, true)} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={mobileSearchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari berita atau layanan..."
                    aria-label="Cari di website MAN 2 Lombok Timur"
                    className="w-full h-11 pl-9 pr-3 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark-surface text-sm text-text-primary dark:text-text-darkPrimary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shrink-0"
                >
                  Cari
                </button>
              </form>

              {/* Mobile Menu Items & Accordions */}
              <div className="space-y-1">
                {dynamicMenus && dynamicMenus.length > 0
                  ? dynamicMenus.map((menuItem) => {
                      const hasChildren = menuItem.children && menuItem.children.length > 0;
                      const isExpanded = !!expandedMobileMenus[menuItem.id];
                      const resolvedMenuUrl = resolveLink(menuItem.url || '/');
                      const active = isMenuActive(menuItem.url, menuItem.children || []);

                      return (
                        <div key={menuItem.id} className="rounded-xl overflow-hidden">
                          {hasChildren ? (
                            <div>
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() => toggleMobileAccordion(menuItem.id)}
                                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-left text-sm font-semibold transition-colors ${
                                  active || isExpanded
                                    ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                                    : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  {renderMenuIcon(menuItem.icon)}
                                  <span className="truncate">{menuItem.label}</span>
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>

                              {isExpanded && (
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-[#145C3B]/25 space-y-1 pb-1">
                                  {resolvedMenuUrl !== '#' && (
                                    <Link
                                      to={resolvedMenuUrl}
                                      onClick={() => setMobileMenuOpen(false)}
                                      className="flex items-center min-h-[40px] px-3 py-2 rounded-lg text-[13px] font-semibold text-primary dark:text-[#6EE7B7] hover:bg-[#E8F1EA]/60"
                                    >
                                      Lihat Semua {menuItem.label}
                                    </Link>
                                  )}
                                  {menuItem.children.map((child: any) => {
                                    const resolvedChildUrl = resolveLink(child.url || '/');
                                    const cls =
                                      'flex items-center gap-2 min-h-[40px] px-3 py-2 rounded-lg text-[13px] font-medium text-text-primary dark:text-text-darkSecondary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface hover:text-primary';

                                    return isExternalHref(resolvedChildUrl) ? (
                                      <a
                                        key={child.id}
                                        href={resolvedChildUrl}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={cls}
                                      >
                                        {renderMenuIcon(child.icon)}
                                        <span>{child.label}</span>
                                      </a>
                                    ) : (
                                      <Link
                                        key={child.id}
                                        to={resolvedChildUrl}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={cls}
                                      >
                                        {renderMenuIcon(child.icon)}
                                        <span>{child.label}</span>
                                      </Link>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          ) : isExternalHref(resolvedMenuUrl) ? (
                            <a
                              href={resolvedMenuUrl}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-sm font-semibold transition-colors ${
                                active
                                  ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                                  : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface'
                              }`}
                            >
                              {renderMenuIcon(menuItem.icon)}
                              <span>{menuItem.label}</span>
                            </a>
                          ) : (
                            <Link
                              to={resolvedMenuUrl}
                              onClick={() => {
                                setMobileMenuOpen(false);
                                if (resolvedMenuUrl === '/' && isHomePage) {
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }
                              }}
                              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-sm font-semibold transition-colors ${
                                active
                                  ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                                  : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface'
                              }`}
                            >
                              {renderMenuIcon(menuItem.icon)}
                              <span>{menuItem.label}</span>
                            </Link>
                          )}
                        </div>
                      );
                    })
                  : fallbackNavItems.map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-sm font-semibold text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2]"
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </Link>
                    ))}
              </div>

              {/* Mobile Quick Actions Footer */}
              <div className="pt-3 border-t border-border-light dark:border-border-dark grid grid-cols-2 gap-2.5">
                <Link
                  to="/ppdb"
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] rounded-xl border border-primary/25 bg-[#E8F1EA]/70 text-[#145C3B] text-sm font-semibold flex items-center justify-center px-3"
                >
                  Info SIMPMB
                </Link>
                {isExternalHref(loginUrl) ? (
                  <a
                    href={loginUrl}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold flex items-center justify-center gap-1.5 px-3"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{loginLabel}</span>
                  </a>
                ) : (
                  <Link
                    to={loginUrl}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold flex items-center justify-center gap-1.5 px-3"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{loginLabel}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
