/**
 * Sanitize navigation URLs for internal website routing and safe external links.
 * Blocks dangerous URI schemes (javascript:, data:, vbscript:) and keeps public paths on this domain.
 */
export function sanitizePublicUrl(url: string): string {
  if (!url) return '/';
  const trimmed = url.trim();
  if (!trimmed) return '/';

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return '/';
  }

  // Block accidental legacy links pointing to app.mandualotim.sch.id
  if (/^https?:\/\/app\.mandualotim\.sch\.id(\/|$)/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.pathname === '/ppdb' || parsed.pathname.startsWith('/ppdb/')) {
        return '/ppdb';
      }
      if (parsed.pathname.startsWith('/services')) {
        return '/page/layanan';
      }
      if (parsed.pathname === '/login') {
        return '/login';
      }
      if (parsed.pathname.startsWith('/dashboard')) {
        return '/dashboard';
      }
      return '/';
    } catch {
      return '/';
    }
  }

  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(trimmed)) {
    return trimmed;
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim(), 'https://mandualotim.sch.id');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
