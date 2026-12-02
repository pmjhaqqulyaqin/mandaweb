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
  deleteGallery: (id: string) => adminFetch<any>(`/dashboard/gallery/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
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
  toggleAnnouncement: (id: string, isActive: boolean) =>
    adminFetch<any>(`/dashboard/announcements/${encodeURIComponent(id)}`, { method: 'PATCH', data: { isActive } }),
  deleteAnnouncement: (id: string) =>
    adminFetch<any>(`/dashboard/announcements/${encodeURIComponent(id)}`, { method: 'DELETE', data: {} }),
  // Downloads
  listDownloads: () => adminFetch<any[]>('/dashboard/downloads'),
  createDownload: (data: any) => adminFetch<any>('/dashboard/downloads', { method: 'POST', data }),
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
  // Legacy public API sync
  syncLegacyPublicData: async (overwrite = false) => {
    const safeFetchJson = async (path: string, fallback: any) => {
      try {
        const r = await fetch(`${API_BASE_URL}${path}`);
        if (!r.ok) return fallback;
        return await r.json();
      } catch {
        return fallback;
      }
    };
    const [settings, menus, news, gallery, downloads, announcements, stats, ppdb] = await Promise.all([
      safeFetchJson('/settings/public', []),
      safeFetchJson('/menus', []),
      safeFetchJson('/news', []),
      safeFetchJson('/gallery', []),
      safeFetchJson('/downloads', []),
      safeFetchJson('/announcements/active', []),
      safeFetchJson('/analytics/public-stats', null),
      safeFetchJson('/ppdb/config', null),
    ]);

    return adminFetch<{ message: string; imported: Record<string, number> }>('/dashboard/import-legacy', {
      method: 'POST',
      data: {
        overwrite,
        settings,
        menus,
        news,
        gallery,
        downloads,
        announcements,
        stats,
        ppdb,
      },
    });
  },
  // Admins & Audit Logs
  listAdmins: () => adminFetch<AdminUser[]>('/dashboard/admins'),
  createAdmin: (data: { username: string; email: string; fullName: string; role: 'admin' | 'superadmin'; password: string }) =>
    adminFetch<any>('/dashboard/admins', { method: 'POST', data }),
  toggleAdminStatus: (id: string, isActive: boolean) =>
    adminFetch<any>(`/dashboard/admins/${encodeURIComponent(id)}`, { method: 'PATCH', data: { isActive } }),
  listAuditLogs: () => adminFetch<any[]>('/dashboard/audit-logs'),
};
