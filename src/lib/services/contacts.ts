import { ADMIN_API_BASE_URL } from '../api';

export const contactsService = {
  submit: async (data: { name: string; email: string; subject: string; message: string }) => {
    const res = await fetch(`${ADMIN_API_BASE_URL}/public/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const ct = res.headers.get('content-type') || '';
    const payload = ct.includes('application/json') ? await res.json().catch(() => null) : null;

    if (!res.ok) {
      throw new Error(payload?.message || 'Gagal mengirim pesan');
    }
    return payload;
  },
};
