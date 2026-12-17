import { ADMIN_API_BASE_URL } from '../api';

export type AlumniSubmissionType = 'update' | 'contribution' | 'story';
export type AlumniSubmissionStatus = 'pending' | 'reviewed' | 'approved' | 'archived';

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

export interface AlumniSubmissionRecord {
  id: string;
  submissionType: AlumniSubmissionType;
  fullName: string;
  gradYear: string;
  entryYear: string;
  program: string;
  city: string;
  activityStatus: string;
  institutionOrCompany: string;
  email: string;
  phone: string;
  contributionInterest: string;
  message: string;
  consentGiven: boolean;
  allowStoryContact: boolean;
  status: AlumniSubmissionStatus;
  adminNotes: string;
  reviewedAt: string;
  reviewedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface VerifiedAlumniMetric {
  id?: string;
  value: string;
  label: string;
  note?: string;
  isActive?: boolean;
}

export interface CuratedAlumniStory {
  id: string;
  name: string;
  gradYear: string;
  program?: string;
  roleOrAchievement: string;
  quoteOrSummary: string;
  imageUrl?: string;
  sourceSubmissionId?: string;
  status?: 'Published' | 'Draft';
}

export interface AlumniAgendaItem {
  id: string;
  title: string;
  dateText: string;
  location?: string;
  description: string;
  isActive?: boolean;
}

export interface AlumniShowcaseConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  aboutHtml: string;
  metrics: VerifiedAlumniMetric[];
  stories: CuratedAlumniStory[];
  agendas: AlumniAgendaItem[];
  includedNewsIds: string[];
  excludedNewsIds: string[];
  includedGalleryIds: string[];
  excludedGalleryIds: string[];
  updatedAt?: string;
}

export const EMPTY_ALUMNI_SHOWCASE: AlumniShowcaseConfig = {
  heroTitle: '',
  heroSubtitle: '',
  heroImageUrl: '',
  aboutHtml: '',
  metrics: [],
  stories: [],
  agendas: [],
  includedNewsIds: [],
  excludedNewsIds: [],
  includedGalleryIds: [],
  excludedGalleryIds: [],
  updatedAt: '',
};

export const alumniService = {
  getShowcase: async (): Promise<AlumniShowcaseConfig> => {
    try {
      const res = await fetch(`${ADMIN_API_BASE_URL}/public/alumni/showcase`, {
        credentials: 'same-origin',
      });
      if (!res.ok) return EMPTY_ALUMNI_SHOWCASE;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return EMPTY_ALUMNI_SHOWCASE;
      const json = await res.json();
      if (json && json.data && typeof json.data === 'object') {
        return { ...EMPTY_ALUMNI_SHOWCASE, ...json.data };
      }
      return EMPTY_ALUMNI_SHOWCASE;
    } catch {
      return EMPTY_ALUMNI_SHOWCASE;
    }
  },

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
