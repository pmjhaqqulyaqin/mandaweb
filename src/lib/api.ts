/// <reference types="vite/client" />

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' ? `${window.location.origin}/api` : 'http://localhost:3001/api');

export const SERVER_BASE = API_BASE_URL.replace(/\/api$/, '');

export const ADMIN_API_BASE_URL =
  import.meta.env.VITE_ADMIN_API_URL || '/admin-api';

export function resolveAssetUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^(https?:\/\/|data:image\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/admin-api/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${SERVER_BASE}${trimmed}`;
  }
  return trimmed;
}

interface ApiRequestOptions extends RequestInit {
  data?: unknown;
}

export async function apiClient<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const { data, headers, ...customConfig } = options;
  const isFormData = data instanceof FormData;
  const { method = data ? 'POST' : 'GET', ...configWithoutMethod } = customConfig;

  const config: RequestInit = {
    method,
    body: isFormData ? (data as FormData) : data ? JSON.stringify(data) : undefined,
    headers: {
      ...(!isFormData && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    ...configWithoutMethod,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    let errorMessage = 'Terjadi kesalahan saat memuat data';
    try {
      const errorData = await response.json();
      errorMessage = errorData?.message || errorData?.error || response.statusText;
    } catch {
      errorMessage = response.statusText;
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return {} as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

/**
 * Fetches public content from the standalone PHP backend first when initialized,
 * seamlessly falling back to the legacy public API when empty or unavailable.
 */
export async function fetchPublicHybrid<T>(standaloneEndpoint: string, legacyEndpoint: string): Promise<T> {
  try {
    const res = await fetch(`${ADMIN_API_BASE_URL}/public${standaloneEndpoint}`, {
      credentials: 'same-origin',
    });
    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await res.json();
        if (json && json.source === 'standalone' && json.data !== undefined && json.data !== null) {
          return json.data as T;
        }
      }
    }
  } catch {
    // Fallback silently to legacy public API
  }
  return apiClient<T>(legacyEndpoint);
}
