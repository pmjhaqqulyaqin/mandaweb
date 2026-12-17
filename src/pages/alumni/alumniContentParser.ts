export interface VerifiedAlumniMetric {
  value: string;
  label: string;
  note?: string;
}

export interface CuratedAlumniStory {
  id: string;
  name: string;
  gradYear: string;
  program?: string;
  roleOrAchievement: string;
  quoteOrSummary: string;
  imageUrl?: string;
}

export interface AlumniAgendaItem {
  id: string;
  title: string;
  dateText: string;
  location?: string;
  description: string;
}

export interface ParsedAlumniCmsContent {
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

const ALUMNI_KEYWORDS = [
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

function containsAlumniKeyword(text?: string | null): boolean {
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
 * Parses CMS `site_pages` (`slug = 'alumni-profil'`) strictly without fabricating metrics or profiles.
 * Admins can edit prose directly in the CMS Rich Text editor or optionally include verified
 * structured blocks inside `<script type="application/json" data-alumni-metrics|stories|agendas>`.
 */
export function parseAlumniCmsPage(page: any | null | undefined): ParsedAlumniCmsContent {
  if (!page || typeof page.content !== 'string' || !page.content.trim()) {
    return {
      aboutHtml: '',
      hasCustomAbout: false,
      metrics: [],
      stories: [],
      agendas: [],
      updatedAt: page?.updatedAt,
    };
  }

  let rawContent = page.content.trim();
  let metrics: VerifiedAlumniMetric[] = [];
  let stories: CuratedAlumniStory[] = [];
  let agendas: AlumniAgendaItem[] = [];

  // Extract optional structured CMS blocks if Humas has verified & published them
  const metricsMatch = rawContent.match(
    /<script[^>]*data-alumni-metrics[^>]*>([\s\S]*?)<\/script>/i
  );
  if (metricsMatch?.[1]) {
    metrics = safeParseJsonArray<VerifiedAlumniMetric>(metricsMatch[1]).filter(
      (m) => Boolean(m?.value && m?.label)
    );
  }

  const storiesMatch = rawContent.match(
    /<script[^>]*data-alumni-stories[^>]*>([\s\S]*?)<\/script>/i
  );
  if (storiesMatch?.[1]) {
    stories = safeParseJsonArray<CuratedAlumniStory>(storiesMatch[1]).filter(
      (s) => Boolean(s?.name && s?.quoteOrSummary)
    );
  }

  const agendasMatch = rawContent.match(
    /<script[^>]*data-alumni-agendas[^>]*>([\s\S]*?)<\/script>/i
  );
  if (agendasMatch?.[1]) {
    agendas = safeParseJsonArray<AlumniAgendaItem>(agendasMatch[1]).filter(
      (a) => Boolean(a?.title && a?.dateText)
    );
  }

  // Strip JSON script blocks and editorial redaksi boxes from display HTML
  rawContent = rawContent
    .replace(/<script[^>]*data-alumni-[a-z-]+[^>]*>[\s\S]*?<\/script>/gi, '')
    .trim();
  const cleanHtml = stripRedaksiBox(rawContent);
  const plainCheck = extractPlainSummary(cleanHtml);

  // Guard against legacy JSON array page layouts accidentally falling through
  const isJsonLayout = plainCheck.startsWith('[{') || plainCheck.startsWith('{"');

  return {
    aboutHtml: isJsonLayout ? '' : cleanHtml,
    hasCustomAbout: !isJsonLayout && plainCheck.length > 20,
    metrics,
    stories,
    agendas,
    updatedAt: page.updatedAt,
  };
}

export function filterAlumniNews(articles: any[] = []) {
  const published = articles.filter(
    (a) => !a?.status || String(a.status).toLowerCase() === 'published'
  );
  const matched = published.filter((a) =>
    containsAlumniKeyword(`${a?.title || ''} ${a?.excerpt || ''} ${a?.category || ''}`)
  );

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

export function filterAlumniGallery(items: any[] = []): {
  matched: AlumniGalleryItem[];
  years: string[];
} {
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

  const matched = normalized.filter((item) =>
    containsAlumniKeyword(`${item.title} ${item.description} ${item.category}`)
  );

  const years = Array.from(
    new Set(matched.map((m) => m.angkatanYear).filter((y): y is string => Boolean(y)))
  ).sort((a, b) => Number(b) - Number(a));

  return { matched, years };
}
