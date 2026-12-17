import { useState, useEffect, useCallback } from 'react';

/**
 * A scroll-to-top button that appears at the bottom-right corner when the user scrolls down.
 * - Slides up into view with animation when the page is scrolled past a threshold.
 * - Smoothly scrolls to the top of the page when clicked.
 */
export function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHiddenByModal, setIsHiddenByModal] = useState(false);
  const [isHiddenByAdminRoute, setIsHiddenByAdminRoute] = useState(false);

  useEffect(() => {
    const checkPath = () => {
      const p = window.location.pathname;
      setIsHiddenByAdminRoute(
        p.startsWith('/dashboard') || p.startsWith('/login') || p.startsWith('/setup-admin')
      );
    };
    checkPath();
    window.addEventListener('popstate', checkPath);
    const interval = setInterval(checkPath, 400);
    return () => {
      window.removeEventListener('popstate', checkPath);
      clearInterval(interval);
    };
  }, []);

  // Show button when user scrolls down past 300px
  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    // Check initial scroll position
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Listen for fab-visibility custom events to hide when modals are active
  useEffect(() => {
    const handleFabVisibility = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setIsHiddenByModal(!!detail?.hidden);
    };
    window.addEventListener('fab-visibility', handleFabVisibility);
    return () => window.removeEventListener('fab-visibility', handleFabVisibility);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Don't render when modal/popup or admin route is active
  if (isHiddenByModal || isHiddenByAdminRoute) return null;

  return (
    <button
      className="print:hidden"
      onClick={scrollToTop}
      aria-label="Kembali ke atas"
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9990,
        width: '44px',
        height: '44px',
        borderRadius: '14px',
        border: '1px solid rgba(255,255,255,0.2)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0E442B 0%, #145C3B 55%, #26764F 100%)',
        boxShadow: '0 8px 20px rgba(20, 92, 59, 0.35)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(60px)',
        transition: 'opacity 400ms cubic-bezier(0.4, 0, 0.2, 1), transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease',
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 10px 24px rgba(20, 92, 59, 0.45)';
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 20px rgba(20, 92, 59, 0.35)';
        (e.currentTarget as HTMLButtonElement).style.transform = isVisible ? 'translateY(0)' : 'translateY(60px)';
      }}
    >
      {/* Chevron Up Icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="18 15 12 9 6 15" />
      </svg>
    </button>
  );
}
