import React, { Suspense, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { HeroSection } from '@/ui/components/HeroSection';
import { InstitutionalIntroSection } from '@/ui/components/InstitutionalIntroSection';
import { DigitalServicesShowcase } from '@/ui/components/DigitalServicesShowcase';
import type { NewsItem as UINewsItem } from '@/ui/components/NewsSection';
import { newsService } from '../lib/services/news';
import { fetchPublicHybrid, resolveAssetUrl } from '../lib/api';
import { useSiteSettings } from '../hooks/api/useSettings';
import { usePages } from '../hooks/api/usePages';
import { contactsService } from '../lib/services/contacts';
import { FooterWithSettings } from '../components/FooterWithSettings';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { SEO } from '../components/SEO';
import { PPDBPopupModal } from './ppdb/components/PPDBPopupModal';
import { AnnouncementPopup } from '../components/AnnouncementPopup';

// Lazy loading below-the-fold sections for optimal performance
const NewsSection = React.lazy(() =>
  import('@/ui/components/NewsSection').then((m) => ({ default: m.NewsSection }))
);
const GallerySection = React.lazy(() =>
  import('@/ui/components/GallerySection').then((m) => ({ default: m.GallerySection }))
);
const ContactSection = React.lazy(() =>
  import('@/ui/components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const QuickLinksSection = React.lazy(() =>
  import('@/ui/components/QuickLinksSection').then((m) => ({ default: m.QuickLinksSection }))
);

function stripHtmlSummary(html?: string | null, maxLength = 240): string | undefined {
  if (!html) return undefined;
  const plain = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain || plain.startsWith('[')) return undefined;
  if (plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength).replace(/\s+\S*$/, '') + '…';
}

export const LandingPage = () => {
  const navigate = useNavigate();
  const { get, getRelatedWebsites } = useSiteSettings();

  // Data Hooks
  const { data: newsSummary = [] } = useQuery({
    queryKey: ['news', 'summary'],
    queryFn: () => newsService.getSummary(6),
  });

  const { data: galleryData = [] } = useQuery({
    queryKey: ['gallery', 'landing'],
    queryFn: () => fetchPublicHybrid<any[]>('/gallery?limit=6', '/gallery?limit=6'),
  });

  const { data: publicStats } = useQuery({
    queryKey: ['analytics', 'public-stats'],
    queryFn: () =>
      fetchPublicHybrid<{ totalSiswa: number; totalGTK: number; totalBerita: number; totalRombel: number }>(
        '/stats',
        '/analytics/public-stats'
      ),
  });

  const { data: ppdbConfig } = useQuery({
    queryKey: ['ppdb', 'landing-check'],
    queryFn: () => fetchPublicHybrid<any>('/ppdb', '/ppdb/config'),
  });

  const { queryBySlug } = usePages();
  const visiPageQuery = queryBySlug('visi-misi');

  const statsItems = publicStats
    ? [
        { id: 1, name: 'Peserta Didik Aktif', value: String(publicStats.totalSiswa) },
        { id: 2, name: 'Guru & Tenaga Kependidikan', value: String(publicStats.totalGTK) },
        { id: 3, name: 'Rombongan Belajar', value: String(publicStats.totalRombel) },
        { id: 4, name: 'Berita Terbit', value: String(publicStats.totalBerita) },
      ]
    : undefined;

  const newsItems: UINewsItem[] = newsSummary.map((n: any) => ({
    id: n.id,
    title: n.title,
    excerpt: n.excerpt || '',
    imageUrl: n.imageUrl || '',
    category: n.category,
    publishDate: n.publishDate,
  }));

  const galleryItems = galleryData.map((g: any) => ({
    id: g.id,
    imageUrl: g.url,
    title: g.title,
    description: g.description || '',
    category: g.category || 'Umum',
    achievement: g.achievement || undefined,
  }));

  const visiExcerpt = useMemo(() => {
    const raw = visiPageQuery.data?.content;
    if (!raw) return undefined;
    const match = raw.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
    if (match) {
      const cleaned = stripHtmlSummary(match[1], 190);
      return cleaned ? cleaned.replace(/^["“”'']+|["“”'']+$/g, '').trim() : undefined;
    }
    return undefined;
  }, [visiPageQuery.data?.content]);

  const fullAddress = [get('address'), get('district_city')].filter(Boolean).join(', ') || undefined;
  const resolvedLogo = resolveAssetUrl(get('logo_url')) || undefined;
  const schoolName = get('school_name') || 'MAN 2 LOMBOK TIMUR';
  const schoolSubtitle = get('school_subtitle') || 'Madrasah Hebat Berprestasi';

  const socialLinks = {
    facebook: get('facebook_url'),
    instagram: get('instagram_url'),
    twitter: get('twitter_url'),
    youtube: get('youtube_url'),
    tiktok: get('tiktok_url'),
  };

  // Hero Settings
  const heroMode = get('hero_animation_enabled') === 'false' ? 'slider' : 'animation';
  const heroSliderDuration = parseInt(get('hero_slider_duration') || '8', 10);
  const rawHeroImages = [
    get('hero_image_1'),
    get('hero_image_2'),
    get('hero_image_3'),
    get('hero_image_4'),
  ].filter(Boolean) as string[];
  const resolvedHeroImages = rawHeroImages.map((img) => resolveAssetUrl(img));

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F2] dark:bg-background-dark">
      <SEO />
      <HeaderWithSettings />
      <main className="flex-1">
        <AnnouncementPopup />
        <PPDBPopupModal />

        <HeroSection
          logoUrl={resolvedLogo}
          schoolName={schoolName}
          subtitle={schoolSubtitle}
          description="Madrasah Aliyah Negeri di Kecamatan Wanasaba, Kabupaten Lombok Timur yang membina generasi berilmu, berakhlakul karimah, dan siap berprestasi."
          accreditation={get('accreditation') || 'A'}
          ppdbActive={ppdbConfig ? Boolean(ppdbConfig.isActive) : true}
          mode={heroMode}
          sliderDuration={heroSliderDuration}
          sliderImages={resolvedHeroImages}
        />

        <InstitutionalIntroSection
          schoolName={schoolName}
          yearEstablished={get('year_established') || '2003'}
          accreditation={get('accreditation') || 'A'}
          npsn={get('npsn') || '50222603'}
          visiExcerpt={visiExcerpt}
        />

        <Suspense
          fallback={
            <div className="h-[360px] flex items-center justify-center bg-[#F6F7F2] dark:bg-background-dark">
              <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
          }
        >
          <NewsSection items={newsItems} onReadMore={(id) => navigate(`/news/${id}`)} />

          <QuickLinksSection stats={statsItems} onNavigate={(path) => navigate(path)} />

          <GallerySection items={galleryItems} showViewAll socialLinks={socialLinks} />

          <DigitalServicesShowcase
            relatedWebsites={getRelatedWebsites()}
            ppdbActive={ppdbConfig ? Boolean(ppdbConfig.isActive) : true}
            ppdbTitle={ppdbConfig?.namaSistem || 'SIMPMB'}
          />

          <ContactSection
            onSubmit={(data) => contactsService.submit(data)}
            schoolName={schoolName}
            address={fullAddress}
            phone={get('phone') || undefined}
            email={get('email') || undefined}
            mapEmbedUrl={get('map_embed_url') || undefined}
            logoUrl={resolvedLogo}
          />
        </Suspense>
      </main>
      <FooterWithSettings />
    </div>
  );
};
