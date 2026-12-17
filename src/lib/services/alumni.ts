import { ADMIN_API_BASE_URL } from '../api';

export type AlumniSubmissionType = 'update' | 'contribution' | 'story';

export interface AlumniSubmissionPayload {
  submissionType: AlumniSubmissionType;
  fullName: string;
  gradYear: string;
  entryYear?: string;
  program?: string;
  city?: string;
  activityStatus?: string;
  institutionOrCompany?: string;
  email: string;
  phone?: string;
  contributionInterest?: string;
  message?: string;
  consentGiven: boolean;
  allowStoryContact?: boolean;
  website?: string; // Honeypot field
}

export interface AlumniSubmissionResponse {
  id?: string;
  submissionType?: AlumniSubmissionType;
  message: string;
}

export const alumniService = {
  submit: async (data: AlumniSubmissionPayload): Promise<AlumniSubmissionResponse> => {
    const res = await fetch(`${ADMIN_API_BASE_URL}/public/alumni-submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const ct = res.headers.get('content-type') || '';
    const payload = ct.includes('application/json') ? await res.json().catch(() => null) : null;

    if (!res.ok) {
      throw new Error(payload?.message || 'Gagal mengirim data alumni. Silakan periksa kembali isian Anda.');
    }
    return payload || { message: 'Data alumni berhasil dikirim.' };
  },
};
