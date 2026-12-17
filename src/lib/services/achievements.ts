import { ADMIN_API_BASE_URL, resolveAssetUrl } from '../api';

export interface AchievementGalleryImage {
  url: string;
  caption?: string;
}

export interface AchievementItem {
  id: string;
  slug: string;
  title: string;
  competitionName: string;
  category: string;
  level: string;
  year: number;
  rankAward: string;
  participantName: string;
  participantClass: string;
  organizer: string;
  coachName: string;
  eventDate: string;
  location: string;
  summary: string;
  storyContent: string;
  coverImage: string;
  galleryImages: AchievementGalleryImage[];
  newsId: string | null;
  linkedNewsTitle: string;
  linkedNewsStatus: string;
  linkedNewsPublishDate: string;
  linkedNewsCategory: string;
  hasActiveNews: boolean;
  detailPath: string;
  targetUrl: string;
  isFeatured: boolean;
  status: 'Published' | 'Draft';
  createdAt: string;
  updatedAt: string;
}

export interface AchievementDetailResponse {
  data: AchievementItem | null;
  related: AchievementItem[];
}

export const ACHIEVEMENT_CATEGORIES = [
  'Akademik & Sains',
  'Keagamaan',
  'Olahraga',
  'Seni & Bahasa',
  'Riset & Inovasi',
  'Kelulusan PTN',
  'Lainnya',
] as const;

export const ACHIEVEMENT_LEVELS = [
  'Internasional',
  'Nasional',
  'Provinsi',
  'Kabupaten/Kota',
  'Sekolah/Madrasah',
] as const;

/**
 * Single consistent navigation target for any achievement item:
 * - Points directly to `/news/:newsId` ONLY when the linked news exists & is Published
 * - Falls back automatically to `/prestasi/:slug` when no news exists or news was deleted/drafted
 */
export function resolveAchievementHref(item: Pick<AchievementItem, 'slug' | 'newsId' | 'hasActiveNews' | 'targetUrl' | 'detailPath'>): string {
  if (item.hasActiveNews && item.newsId) {
    return `/news/${item.newsId}`;
  }
  if (item.slug) {
    return `/prestasi/${item.slug}`;
  }
  return item.targetUrl || item.detailPath || '/prestasi';
}

export function resolveAchievementCover(item: Pick<AchievementItem, 'coverImage' | 'galleryImages'>): string {
  const raw = item.coverImage || item.galleryImages?.[0]?.url || '';
  return resolveAssetUrl(raw);
}

export function collectAchievementDocumentation(item: Pick<AchievementItem, 'coverImage' | 'galleryImages' | 'title'>): AchievementGalleryImage[] {
  const docs: AchievementGalleryImage[] = [];
  const seen = new Set<string>();

  if (item.coverImage) {
    const clean = resolveAssetUrl(item.coverImage);
    if (clean) {
      seen.add(clean);
      docs.push({ url: item.coverImage, caption: item.title });
    }
  }
  for (const img of item.galleryImages || []) {
    if (!img?.url) continue;
    const clean = resolveAssetUrl(img.url);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    docs.push(img);
  }
  return docs;
}

async function fetchStandaloneJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${ADMIN_API_BASE_URL}/public${path}`, {
      credentials: 'same-origin',
    });
    if (!res.ok) return fallback;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const achievementsService = {
  getAll: async (): Promise<AchievementItem[]> => {
    const res = await fetchStandaloneJson<{ data?: AchievementItem[] }>('/achievements', { data: [] });
    return Array.isArray(res?.data) ? res.data : [];
  },

  getBySlugOrId: async (slugOrId: string): Promise<AchievementDetailResponse> => {
    const res = await fetchStandaloneJson<AchievementDetailResponse>(
      `/achievements/${encodeURIComponent(slugOrId)}`,
      { data: null, related: [] }
    );
    return {
      data: res?.data ?? null,
      related: Array.isArray(res?.related) ? res.related : [],
    };
  },

  getByNewsId: async (newsId: string): Promise<AchievementDetailResponse> => {
    if (!newsId) return { data: null, related: [] };
    const res = await fetchStandaloneJson<AchievementDetailResponse>(
      `/achievements/by-news/${encodeURIComponent(newsId)}`,
      { data: null, related: [] }
    );
    return {
      data: res?.data ?? null,
      related: Array.isArray(res?.related) ? res.related : [],
    };
  },
};
