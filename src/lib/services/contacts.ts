import { ADMIN_API_BASE_URL, apiClient } from '../api';

export const contactsService = {
  submit: async (data: { name: string; email: string; subject: string; message: string }) => {
    try {
      const res = await fetch(`${ADMIN_API_BASE_URL}/public/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          return await res.json();
        }
      }
      if (res.status >= 400 && res.status < 500 && res.status !== 404) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || 'Gagal mengirim pesan');
      }
    } catch (err) {
      if (err instanceof Error && err.message !== 'Failed to fetch') {
        throw err;
      }
    }
    return apiClient<any>('/contacts', { data });
  },
};
