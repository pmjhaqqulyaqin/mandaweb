import { useEffect, useRef, useState } from 'react';

export interface VisualViewportState {
  isMobile: boolean;
  height: number;
  offsetTop: number;
  keyboardOpen: boolean;
}

/**
 * Hook pelacak VisualViewport & deteksi virtual keyboard lintas perangkat
 * (Android Chrome/WebView dengan `resizes-content` maupun iOS Safari `resizes-visual`).
 */
export function useVisualViewport(active: boolean): VisualViewportState {
  const [state, setState] = useState<VisualViewportState>(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, height: 800, offsetTop: 0, keyboardOpen: false };
    }
    const vv = window.visualViewport;
    return {
      isMobile: window.innerWidth < 768,
      height: vv?.height ?? window.innerHeight,
      offsetTop: vv?.offsetTop ?? 0,
      keyboardOpen: false,
    };
  });

  // Simpan tinggi layar maksimum pada orientasi/lebar tertentu untuk mendeteksi keyboard
  // bahkan saat browser mengecilkan `window.innerHeight` (interactive-widget=resizes-content).
  const baselineRef = useRef<{ width: number; maxHeight: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 390,
    maxHeight:
      typeof window !== 'undefined'
        ? Math.max(window.innerHeight, window.visualViewport?.height ?? 0)
        : 800,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const sync = () => {
      const vv = window.visualViewport;
      const width = window.innerWidth;
      const height = Math.round(vv?.height ?? window.innerHeight);
      const offsetTop = Math.round(vv?.offsetTop ?? 0);
      const isMobile = width < 768;

      if (Math.abs(width - baselineRef.current.width) > 60) {
        baselineRef.current = { width, maxHeight: height };
      } else if (height > baselineRef.current.maxHeight) {
        baselineRef.current.maxHeight = height;
      }

      const heightDrop = baselineRef.current.maxHeight - height;
      const keyboardOpen = isMobile && heightDrop > 120;

      setState((prev) => {
        if (
          prev.isMobile === isMobile &&
          prev.height === height &&
          prev.offsetTop === offsetTop &&
          prev.keyboardOpen === keyboardOpen
        ) {
          return prev;
        }
        return { isMobile, height, offsetTop, keyboardOpen };
      });
    };

    sync();

    const vv = window.visualViewport;
    window.addEventListener('resize', sync);
    vv?.addEventListener('resize', sync);
    vv?.addEventListener('scroll', sync);

    return () => {
      window.removeEventListener('resize', sync);
      vv?.removeEventListener('resize', sync);
      vv?.removeEventListener('scroll', sync);
    };
  }, [active]);

  return state;
}
