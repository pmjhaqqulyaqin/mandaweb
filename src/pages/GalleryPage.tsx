import { Images } from 'lucide-react';
import { GallerySection, PageHero } from '@/ui';
import { useGallery } from '../hooks/api/useGallery';
import { useSiteSettings } from '../hooks/api/useSettings';
import { FooterWithSettings } from '../components/FooterWithSettings';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { SEO } from '../components/SEO';

export const GalleryPage = () => {
  const { queryAll: galleryQuery } = useGallery();
  const { get } = useSiteSettings();
  const apiGallery = galleryQuery.data || [];

  const galleryItems = apiGallery.map((g: any) => ({
    id: g.id,
    imageUrl: g.url,
    title: g.title,
    description: g.description || '',
    category: g.category || 'Umum',
    achievement: g.achievement || undefined,
  }));

  const socialLinks = {
    facebook: get('facebook_url'),
    instagram: get('instagram_url'),
    twitter: get('twitter_url'),
    youtube: get('youtube_url'),
    tiktok: get('tiktok_url'),
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F2] dark:bg-background-dark transition-colors duration-300">
      <SEO
        title="Galeri Kegiatan"
        description="Dokumentasi visual prestasi dan kegiatan siswa MAN 2 Lombok Timur."
      />
      <HeaderWithSettings />

      <main className="flex-1">
        <PageHero
          eyebrow="Dokumentasi Resmi"
          title="Galeri MAN 2 Lombok Timur"
          subtitle="Rekam jejak visual prestasi akademik, kegiatan keagamaan, olahraga, seni, dan kehidupan belajar di lingkungan madrasah."
          icon={<Images className="w-3.5 h-3.5" />}
          breadcrumbs={[{ label: 'Galeri Kegiatan' }]}
        />

        {galleryQuery.isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          <GallerySection items={galleryItems} socialLinks={socialLinks} />
        )}
      </main>

      <FooterWithSettings />
    </div>
  );
};
