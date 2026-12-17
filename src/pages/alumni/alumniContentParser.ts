import type {
  AlumniAgendaItem,
  AlumniShowcaseConfig,
  CuratedAlumniStory,
  VerifiedAlumniMetric,
} from '../../lib/services/alumni';

export type { AlumniAgendaItem, CuratedAlumniStory, VerifiedAlumniMetric };

export interface ParsedAlumniCmsContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  aboutHtml: string;
  hasCustomAbout: boolean;
  metrics: VerifiedAlumniMetric[];
  stories: CuratedAlumniStory[];
  agendas: AlumniAgendaItem[];
  updatedAt?: string;
}

export interface AlumniGalleryItem {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  category: string;
  createdAt?: string;
  angkatanYear?: string;
}

export const ALUMNI_KEYWORDS = [
  'alumni',
  'reuni',
  'ikatan alumni',
  'ikama',
  'wisuda',
  'pelepasan',
  'purna siswa',
  'purnasiswa',
  'lulusan',
  'temu kangen',
  'angkatan',
];

export function containsAlumniKeyword(text?: string | null): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  return ALUMNI_KEYWORDS.some((kw) => lower.includes(kw));
}

function stripRedaksiBox(html: string): string {
  if (!html) return '';
  // Remove editorial helper notice meant only for internal CMS preview
  return html
    .replace(/<div[^>]*>\s*<strong>Catatan Redaksi:<\/strong>[\s\S]*?<\/div>/gi, '')
    .trim();
}

function extractPlainSummary(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeParseJsonArray<T>(raw?: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Merges structured `site_alumni_showcase` (primary, XSS-safe) with fallback `site_pages` (`alumni-profil`).
 */
export function resolveAlumniCmsContent(
  showcase: AlumniShowcaseConfig | null | undefined,
  page: any | null | undefined
): ParsedAlumniCmsContent {
  const rawPageHtml = typeof page?.content === 'string' ? page.content.trim() : '';

  // Legacy fallback extraction (if legacy HTML still has script blocks before admin migrates via Showcase tab)
  let fallbackMetrics: VerifiedAlumniMetric[] = [];
  let fallbackStories: CuratedAlumniStory[] = [];
  let fallbackAgendas: AlumniAgendaItem[] = [];

  if (rawPageHtml) {
    const mMatch = rawPageHtml.match(/<script[^>]*data-alumni-metrics[^>]*>([\s\S]*?)<\/script>/i);
    if (mMatch?.[1]) {
      fallbackMetrics = safeParseJsonArray<VerifiedAlumniMetric>(mMatch[1]).filter(
        (m) => Boolean(m?.value && m?.label)
      );
    }
    const sMatch = rawPageHtml.match(/<script[^>]*data-alumni-stories[^>]*>([\s\S]*?)<\/script>/i);
    if (sMatch?.[1]) {
      fallbackStories = safeParseJsonArray<CuratedAlumniStory>(sMatch[1]).filter(
        (s) => Boolean(s?.name && s?.quoteOrSummary)
      );
    }
    const aMatch = rawPageHtml.match(/<script[^>]*data-alumni-agendas[^>]*>([\s\S]*?)<\/script>/i);
    if (aMatch?.[1]) {
      fallbackAgendas = safeParseJsonArray<AlumniAgendaItem>(aMatch[1]).filter(
        (a) => Boolean(a?.title && a?.dateText)
      );
    }
  }

  const chosenAboutRaw =
    showcase?.aboutHtml && showcase.aboutHtml.trim() ? showcase.aboutHtml.trim() : rawPageHtml;
  const cleanedAbout = stripRedaksiBox(
    chosenAboutRaw.replace(/<script[^>]*data-alumni-[a-z-]+[^>]*>[\s\S]*?<\/script>/gi, '').trim()
  );
  const plainCheck = extractPlainSummary(cleanedAbout);
  const isJsonLayout = plainCheck.startsWith('[{') || plainCheck.startsWith('{"');

  const activeMetrics = (showcase?.metrics?.length ? showcase.metrics : fallbackMetrics).filter(
    (m) => Boolean(m?.value && m?.label) && m.isActive !== false
  );
  const publishedStories = (showcase?.stories?.length ? showcase.stories : fallbackStories).filter(
    (s) => Boolean(s?.name && s?.quoteOrSummary) && (!s.status || s.status === 'Published')
  );
  const activeAgendas = (showcase?.agendas?.length ? showcase.agendas : fallbackAgendas).filter(
    (a) => Boolean(a?.title && a?.dateText) && a.isActive !== false
  );

  return {
    heroTitle: showcase?.heroTitle?.trim() || '',
    heroSubtitle: showcase?.heroSubtitle?.trim() || '',
    heroImageUrl: showcase?.heroImageUrl?.trim() || '',
    aboutHtml: isJsonLayout ? '' : cleanedAbout,
    hasCustomAbout: !isJsonLayout && plainCheck.length > 20,
    metrics: activeMetrics,
    stories: publishedStories,
    agendas: activeAgendas,
    updatedAt: showcase?.updatedAt || page?.updatedAt,
  };
}

export function filterAlumniNews(
  articles: any[] = [],
  curation?: { includedIds?: string[]; excludedIds?: string[] }
) {
  const included = new Set(curation?.includedIds || []);
  const excluded = new Set(curation?.excludedIds || []);

  const published = articles.filter(
    (a) => !a?.status || String(a.status).toLowerCase() === 'published'
  );

  const matched = published.filter((a) => {
    const id = String(a?.id || '');
    if (excluded.has(id)) return false;
    if (included.has(id)) return true;
    return containsAlumniKeyword(`${a?.title || ''} ${a?.excerpt || ''} ${a?.category || ''}`);
  });

  return {
    matched,
    hasDirectMatches: matched.length > 0,
  };
}

export function extractAngkatanYear(text?: string | null): string | undefined {
  if (!text) return undefined;
  const match = text.match(/\b(19[89]\d|20[0-2]\d)\b/);
  return match ? match[1] : undefined;
}

export function filterAlumniGallery(
  items: any[] = [],
  curation?: { includedIds?: string[]; excludedIds?: string[] }
): {
  matched: AlumniGalleryItem[];
  years: string[];
} {
  const included = new Set(curation?.includedIds || []);
  const excluded = new Set(curation?.excludedIds || []);

  const normalized: AlumniGalleryItem[] = items
    .filter((g) => Boolean(g?.url))
    .map((g) => {
      const title = String(g.title || 'Dokumentasi Kegiatan');
      const description = String(g.description || '');
      const category = String(g.category || 'Umum');
      return {
        id: String(g.id),
        imageUrl: String(g.url),
        title,
        description,
        category,
        createdAt: g.createdAt,
        angkatanYear: extractAngkatanYear(`${title} ${description} ${category}`),
      };
    });

  const matched = normalized.filter((item) => {
    if (excluded.has(item.id)) return false;
    if (included.has(item.id)) return true;
    return containsAlumniKeyword(`${item.title} ${item.description} ${item.category}`);
  });

  const years = Array.from(
    new Set(matched.map((m) => m.angkatanYear).filter((y): y is string => Boolean(y)))
  ).sort((a, b) => Number(b) - Number(a));

  return { matched, years };
}
