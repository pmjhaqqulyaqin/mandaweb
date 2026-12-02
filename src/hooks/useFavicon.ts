import { useEffect } from 'react';
import { useSiteSettings } from './api/useSettings';
import { resolveAssetUrl } from '../lib/api';

export const useFavicon = () => {
  const { get, isLoading } = useSiteSettings();

  useEffect(() => {
    if (isLoading) return;

    const faviconRaw = get('favicon_url');
    const logoRaw = get('logo_url');
    const targetPath = faviconRaw || logoRaw;

    if (!targetPath) return;

    const finalUrl = resolveAssetUrl(targetPath);

    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (targetPath.startsWith('data:')) {
      const match = targetPath.match(/data:(image\/[^;]+);/);
      link.type = match ? match[1] : 'image/png';
    } else {
      link.type = targetPath.endsWith('.ico') ? 'image/x-icon' : 'image/png';
    }
    link.href = finalUrl;
  }, [get, isLoading]);
};
