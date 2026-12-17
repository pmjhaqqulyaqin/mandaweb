import { ADMIN_API_BASE_URL, API_BASE_URL } from './api';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'superadmin' | 'admin';
  isActive?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AuthStatusResponse {
  initialized: boolean;
  authenticated: boolean;
  csrfToken: string;
  user: AdminUser | null;
  setupRequiresToken: boolean;
}

let cachedCsrfToken = '';

export function getCsrfToken(): string {
  return cachedCsrfToken;
}

export function setCsrfToken(token: string): void {
  if (token) {
    cachedCsrfToken = token;
  }
}

export class AdminApiError extends Error {
  status: number;
  retryAfter?: number;

  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function ensureCsrfToken(): Promise<string> {
  if (cachedCsrfToken) return cachedCsrfToken;
  const status = await adminAuthApi.getStatus();
  return status.csrfToken;
}

export async function adminFetch<T>(
  endpoint: string,
  options: Omit<RequestInit, 'body'> & { data?: unknown } = {}
): Promise<T> {
  const { data, headers, method = data ? 'POST' : 'GET', ...rest } = options;
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase());
  const isFormData = data instanceof FormData;

  let csrf = cachedCsrfToken;
  if (isMutation && !csrf) {
    csrf = await ensureCsrfToken();
  }

  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };

  if (!isFormData && data !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
  }
  if (isMutation && csrf) {
    finalHeaders['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${ADMIN_API_BASE_URL}${endpoint}`, {
    method,
    credentials: 'include',
    headers: finalHeaders,
    body: isFormData ? (data as FormData) : data !== undefined ? JSON.stringify(data) : undefined,
    ...rest,
  });

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json().catch(() => null) : null;

  if (payload && typeof payload === 'object' && 'csrfToken' in payload && typeof payload.csrfToken === 'string') {
    setCsrfToken(payload.csrfToken);
  }

  if (!res.ok) {
    const message =
      (payload && typeof payload === 'object' && 'message' in payload && String(payload.message)) ||
      (res.status === 404
        ? 'Endpoint PHP Admin API tidak ditemukan. Pastikan server PHP menjalankan /admin-api/.'
        : `Permintaan gagal (${res.status})`);
    const retryAfter =
      payload && typeof payload === 'object' && 'retryAfter' in payload ? Number(payload.retryAfter) : undefined;
    throw new AdminApiError(message, res.status, retryAfter);
  }

  return payload as T;
}

export const adminAuthApi = {
  getStatus: async (): Promise<AuthStatusResponse> => {
    const data = await adminFetch<AuthStatusResponse>('/auth/status');
    if (data?.csrfToken) setCsrfToken(data.csrfToken);
    return data;
  },
  setupFirstAdmin: (payload: {
    setupToken: string;
    username: string;
    email: string;
    fullName: string;
    password: string;
  }) => adminFetch<{ message: string; csrfToken: string; user: AdminUser }>('/auth/setup', { method: 'POST', data: payload }),
  login: (payload: { identifier: string; password: string }) =>
    adminFetch<{ message: string; csrfToken: string; user: AdminUser }>('/auth/login', { method: 'POST', data: payload }),
  logout: () => adminFetch<{ message: string; csrfToken: string }>('/auth/logout', { method: 'POST', data: {} }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    adminFetch<{ message: string; csrfToken: string }>('/auth/change-password', { method: 'POST', data: payload }),
};

export const adminDashboardApi = {
  getOverview: () => adminFetch<any>('/dashboard/overview'),
  uploadFile: (file: File, purpose: 'image' | 'document' = 'document') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('purpose', purpose);
    return adminFetch<{
      originalName: string;
      storedName: string;
      size: number;
      fileType: string;
      mimeType: string;
      publicUrl: string;
    }>('/dashboard/upload', { method: 'POST', data: formData });
  },
  // News
  listNews: () => adminFetch<any[]>('/dashboard/news'),
  createNews: (data: any) => adminFetch<any>('/dashboard/news', { method: 'POST', data }),
  updateNews: (id: string, data: any) => adminFetch<any>(`/dashboard/news/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  deleteNews: (id: string) => adminFetch<any>(`/dashboard/news/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Gallery
  listGallery: () => adminFetch<any[]>('/dashboard/gallery'),
  createGallery: (data: any) => adminFetch<any>('/dashboard/gallery', { method: 'POST', data }),
  updateGallery: (id: string, data: any) => adminFetch<any>(`/dashboard/gallery/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  deleteGallery: (id: string) => adminFetch<any>(`/dashboard/gallery/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Achievements (Kejuaraan & Prestasi)
  listAchievements: () => adminFetch<any[]>('/dashboard/achievements'),
  createAchievement: (data: any) => adminFetch<any>('/dashboard/achievements', { method: 'POST', data }),
  updateAchievement: (id: string, data: any) =>
    adminFetch<any>(`/dashboard/achievements/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  deleteAchievement: (id: string) =>
    adminFetch<any>(`/dashboard/achievements/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Pages
  listPages: () => adminFetch<any[]>('/dashboard/pages'),
  createPage: (data: any) => adminFetch<any>('/dashboard/pages', { method: 'POST', data }),
  updatePage: (id: string, data: any) => adminFetch<any>(`/dashboard/pages/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  deletePage: (id: string) => adminFetch<any>(`/dashboard/pages/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Menus
  listMenus: () => adminFetch<any[]>('/dashboard/menus'),
  createMenu: (data: any) => adminFetch<any>('/dashboard/menus', { method: 'POST', data }),
  updateMenu: (id: string, data: any) => adminFetch<any>(`/dashboard/menus/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  deleteMenu: (id: string) => adminFetch<any>(`/dashboard/menus/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Announcements
  listAnnouncements: () => adminFetch<any[]>('/dashboard/announcements'),
  createAnnouncement: (data: any) => adminFetch<any>('/dashboard/announcements', { method: 'POST', data }),
  updateAnnouncement: (id: string, data: any) => adminFetch<any>(`/dashboard/announcements/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  toggleAnnouncement: (id: string, isActive: boolean) =>
    adminFetch<any>(`/dashboard/announcements/${encodeURIComponent(id)}`, { method: 'PATCH', data: { isActive } }),
  deleteAnnouncement: (id: string) =>
    adminFetch<any>(`/dashboard/announcements/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Downloads
  listDownloads: () => adminFetch<any[]>('/dashboard/downloads'),
  createDownload: (data: any) => adminFetch<any>('/dashboard/downloads', { method: 'POST', data }),
  updateDownload: (id: string, data: any) => adminFetch<any>(`/dashboard/downloads/${encodeURIComponent(id)}`, { method: 'PUT', data }),
  deleteDownload: (id: string) => adminFetch<any>(`/dashboard/downloads/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Contacts
  listContacts: () => adminFetch<any[]>('/dashboard/contacts'),
  updateContactStatus: (id: string, status: 'unread' | 'read' | 'archived') =>
    adminFetch<any>(`/dashboard/contacts/${encodeURIComponent(id)}`, { method: 'PATCH', data: { status } }),
  deleteContact: (id: string) => adminFetch<any>(`/dashboard/contacts/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Settings
  getSettings: () => adminFetch<any[]>('/dashboard/settings'),
  saveSettings: (settings: Record<string, string>) =>
    adminFetch<any>('/dashboard/settings', { method: 'PUT', data: { settings } }),
  // PPDB / PMB
  getPpdb: () => adminFetch<any>('/dashboard/ppdb'),
  savePpdb: (data: any) => adminFetch<any>('/dashboard/ppdb', { method: 'PUT', data }),
  // Alumni Management & Showcase
  listAlumniSubmissions: () => adminFetch<any[]>('/dashboard/alumni/submissions'),
  updateAlumniSubmission: (
    id: string,
    data: { status: 'pending' | 'reviewed' | 'approved' | 'archived'; adminNotes?: string }
  ) =>
    adminFetch<any>(`/dashboard/alumni/submissions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      data,
    }),
  deleteAlumniSubmission: (id: string) =>
    adminFetch<any>(`/dashboard/alumni/submissions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      data: {},
    }),
  downloadAlumniCsv: async (params: {
    status?: string;
    type?: string;
    gradYear?: string;
    storyReady?: boolean;
    q?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params.status && params.status !== 'ALL') sp.set('status', params.status);
    if (params.type && params.type !== 'ALL') sp.set('type', params.type);
    if (params.gradYear && params.gradYear !== 'ALL') sp.set('gradYear', params.gradYear);
    if (params.storyReady) sp.set('storyReady', '1');
    if (params.q && params.q.trim()) sp.set('q', params.q.trim());

    const qs = sp.toString();
    const res = await fetch(`${ADMIN_API_BASE_URL}/dashboard/alumni/submissions/export${qs ? `?${qs}` : ''}`, {
      method: 'GET',
      credentials: 'same-origin',
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || 'Gagal mengekspor data alumni.');
    }
    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] || `rekap-data-alumni-${new Date().toISOString().slice(0, 10)}.csv`;
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(objectUrl);
  },
  getAlumniShowcase: () => adminFetch<any>('/dashboard/alumni/showcase'),
  saveAlumniShowcase: (data: any) =>
    adminFetch<any>('/dashboard/alumni/showcase', { method: 'PUT', data }),
  // Legacy public API sync (chunked to avoid oversized single JSON payloads)
  syncLegacyPublicData: async (overwrite = false) => {
    const safeFetch = async <T,>(path: string, fallback: T): Promise<{ ok: boolean; data: T }> => {
      try {
        const r = await fetch(`${API_BASE_URL}${path}`);
        if (!r.ok) return { ok: false, data: fallback };
        const json = await r.json();
        return { ok: true, data: json as T };
      } catch {
        return { ok: false, data: fallback };
      }
    };

    const chunkByBytes = <T,>(items: T[], maxBytes: number): T[][] => {
      if (!items.length) return [];
      const chunks: T[][] = [];
      let current: T[] = [];
      let currentBytes = 0;

      for (const item of items) {
        const itemBytes = JSON.stringify(item).length + 2;
        if (current.length > 0 && currentBytes + itemBytes > maxBytes) {
          chunks.push(current);
          current = [];
          currentBytes = 0;
        }
        current.push(item);
        currentBytes += itemBytes;
      }
      if (current.length > 0) {
        chunks.push(current);
      }
      return chunks;
    };

    const [
      settingsRes,
      menusRes,
      newsRes,
      galleryRes,
      pagesRes,
      downloadsRes,
      announcementsRes,
      statsRes,
      ppdbRes,
    ] = await Promise.all([
      safeFetch<any[]>('/settings/public', []),
      safeFetch<any[]>('/menus', []),
      safeFetch<any[]>('/news', []),
      safeFetch<any[]>('/gallery', []),
      safeFetch<any[]>('/pages', []),
      safeFetch<any[]>('/downloads', []),
      safeFetch<any[]>('/announcements/active', []),
      safeFetch<any>('/analytics/public-stats', null),
      safeFetch<any>('/ppdb/config', null),
    ]);

    const totals: Record<string, number> = {
      settings: 0,
      menus: 0,
      news: 0,
      gallery: 0,
      pages: 0,
      announcements: 0,
      downloads: 0,
      ppdb: 0,
    };

    const mergeImported = (imported?: Record<string, number>) => {
      if (!imported) return;
      for (const [k, v] of Object.entries(imported)) {
        totals[k] = (totals[k] || 0) + Number(v || 0);
      }
    };

    // Batch 1: Lightweight configuration, menus, pages, downloads, announcements, PPDB
    const baseClear: string[] = [];
    if (overwrite) {
      if (menusRes.ok) baseClear.push('menus');
      if (pagesRes.ok) baseClear.push('pages');
      if (downloadsRes.ok) baseClear.push('downloads');
      if (announcementsRes.ok) baseClear.push('announcements');
    }

    const baseRes = await adminFetch<{ message: string; imported: Record<string, number> }>('/dashboard/import-legacy', {
      method: 'POST',
      data: {
        overwrite,
        clearSections: baseClear,
        ...(settingsRes.ok ? { settings: settingsRes.data } : {}),
        ...(statsRes.ok && statsRes.data ? { stats: statsRes.data } : {}),
        ...(ppdbRes.ok && ppdbRes.data ? { ppdb: ppdbRes.data } : {}),
        ...(menusRes.ok ? { menus: menusRes.data } : {}),
        ...(pagesRes.ok ? { pages: pagesRes.data } : {}),
        ...(downloadsRes.ok ? { downloads: downloadsRes.data } : {}),
        ...(announcementsRes.ok ? { announcements: announcementsRes.data } : {}),
      },
    });
    mergeImported(baseRes.imported);

    // Batch 2..N: Gallery (chunked <= 1.5 MB per request)
    if (galleryRes.ok) {
      const galleryList = Array.isArray(galleryRes.data) ? galleryRes.data : [];
      if (galleryList.length === 0 && overwrite) {
        await adminFetch('/dashboard/import-legacy', {
          method: 'POST',
          data: { overwrite: true, clearSections: ['gallery'], gallery: [] },
        });
      } else {
        const galChunks = chunkByBytes(galleryList, 1_500_000);
        for (let i = 0; i < galChunks.length; i++) {
          const res = await adminFetch<{ message: string; imported: Record<string, number> }>('/dashboard/import-legacy', {
            method: 'POST',
            data: {
              overwrite,
              clearSections: overwrite && i === 0 ? ['gallery'] : [],
              gallery: galChunks[i],
            },
          });
          mergeImported(res.imported);
        }
      }
    }

    // Batch M..K: News (chunked <= 1.8 MB per request; large embedded-image articles go individually)
    if (newsRes.ok) {
      const newsList = Array.isArray(newsRes.data) ? newsRes.data : [];
      if (newsList.length === 0 && overwrite) {
        await adminFetch('/dashboard/import-legacy', {
          method: 'POST',
          data: { overwrite: true, clearSections: ['news'], news: [] },
        });
      } else {
        const newsChunks = chunkByBytes(newsList, 1_800_000);
        for (let i = 0; i < newsChunks.length; i++) {
          const res = await adminFetch<{ message: string; imported: Record<string, number> }>('/dashboard/import-legacy', {
            method: 'POST',
            data: {
              overwrite,
              clearSections: overwrite && i === 0 ? ['news'] : [],
              news: newsChunks[i],
            },
          });
          mergeImported(res.imported);
        }
      }
    }

    try {
      await adminFetch<{ message: string; localized: Record<string, number> }>('/dashboard/localize-media', {
        method: 'POST',
        data: {},
      });
    } catch {
      // Non-fatal if remote legacy media URLs are already offline
    }

    return {
      message: baseRes.message || 'Data website publik berhasil disinkronkan.',
      imported: totals,
    };
  },
  localizeMedia: () =>
    adminFetch<{ message: string; localized: Record<string, number> }>('/dashboard/localize-media', {
      method: 'POST',
      data: {},
    }),
  // Admins & Audit Logs
  listAdmins: () => adminFetch<AdminUser[]>('/dashboard/admins'),
  createAdmin: (data: { username: string; email: string; fullName: string; role: 'admin' | 'superadmin'; password: string }) =>
    adminFetch<any>('/dashboard/admins', { method: 'POST', data }),
  toggleAdminStatus: (id: string, isActive: boolean) =>
    adminFetch<any>(`/dashboard/admins/${encodeURIComponent(id)}`, { method: 'PATCH', data: { isActive } }),
  listAuditLogs: () => adminFetch<any[]>('/dashboard/audit-logs'),
};
