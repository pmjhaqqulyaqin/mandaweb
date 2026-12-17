import { useParams as useRouterParams, Navigate as RouterNavigate, Link } from 'react-router-dom';
import { BookOpen, ArrowLeft, ArrowRight, FileText, ChevronRight } from 'lucide-react';
import { usePages } from '../hooks/api/usePages';
import {
  HeroSection,
  FeaturesSection,
  GallerySection,
  NewsSection,
  StatsSection,
  QuickLinksSection,
  ContactSection,
  PageHero,
} from '@/ui';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { FooterWithSettings } from '../components/FooterWithSettings';
import { SEO } from '../components/SEO';
import { useNews } from '../hooks/api/useNews';
import { useGallery } from '../hooks/api/useGallery';
import { useSiteSettings } from '../hooks/api/useSettings';
import { contactsService } from '../lib/services/contacts';
import { resolveAssetUrl } from '../lib/api';
import { PublicDownloadsPage } from './PublicDownloadsPage';
import { LayananPage } from './layanan/LayananPage';
import SafeHtml from '../components/SafeHtml';
import { isSafeHttpUrl } from '../lib/config';

interface LayoutSection {
  type: 'Hero' | 'Features' | 'Gallery' | 'News' | 'Stats' | 'QuickLinks' | 'Contact' | 'HTML';
  props?: any;
}

const SERVICE_SUB_SLUGS = new Set([
  'cetak-kartu-pelajar',
  'izin-pembuatan-surat-keterangan',
  'izin-legalisir-online',
  'legalisir-online',
  'permohonan-izin-siswa',
  'izin-siswa',
  'izin-penelitian',
  'izin-sosialisasi',
  'izin-magang',
  'buku-tamu',
  'layanan-pengaduan-masyarakat',
  'layanan-pengaduan',
]);

const PROFILE_LINKS = [
  { slug: 'sambutan-kepala-madrasah', label: 'Sambutan Kepala Madrasah' },
  { slug: 'visi-misi', label: 'Visi & Misi Madrasah' },
  { slug: 'sejarah', label: 'Sejarah Singkat' },
  { slug: 'tim-pengembang', label: 'Tim Pengembang Website' },
];

const PROFILE_SLUG_SET = new Set(PROFILE_LINKS.map((p) => p.slug));

export const DynamicPage = () => {
  const { slug } = useRouterParams<{ slug: string }>();
  const { queryBySlug } = usePages();
  const { queryAll: newsQuery } = useNews();
  const { queryAll: galleryQuery } = useGallery();
  const { get } = useSiteSettings();

  if (!slug) return <RouterNavigate to="/" replace />;

  if (slug === 'alumni') {
    return <RouterNavigate to="/alumni" replace />;
  }

  if (slug === 'unduhan') {
    return (
      <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex flex-col">
        <SEO
          title="Pusat Unduhan"
          description="Akses dokumen resmi, formulir, pedoman akademik, dan berkas publikasi resmi MAN 2 Lombok Timur."
        />
        <HeaderWithSettings />
        <PublicDownloadsPage />
        <FooterWithSettings />
      </div>
    );
  }

  if (slug === 'layanan' || SERVICE_SUB_SLUGS.has(slug)) {
    return (
      <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex flex-col">
        <SEO
          title="Layanan Publik (SALAM MANDA)"
          description="Sistem Aplikasi Layanan Satu Pintu MAN 2 Lombok Timur."
        />
        <HeaderWithSettings />
        <LayananPage initialServiceSlug={slug === 'layanan' ? undefined : slug} />
        <FooterWithSettings />
      </div>
    );
  }

  const { data: page, isLoading, error } = queryBySlug(slug);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex flex-col">
        <SEO title="Memuat Halaman" />
        <HeaderWithSettings />
        <main className="flex-1 flex flex-col items-center justify-center py-24">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin mb-3" />
          <p className="text-sm font-medium text-text-secondary">Memuat halaman...</p>
        </main>
        <FooterWithSettings />
      </div>
    );
  }

  if (error || !page || page.status !== 'Published') {
    return (
      <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex flex-col">
        <SEO title="Halaman Tidak Ditemukan" />
        <HeaderWithSettings />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
          <div className="w-16 h-16 rounded-2xl bg-[#E8F1EA] text-[#145C3B] flex items-center justify-center font-heading font-extrabold text-2xl mb-5">
            404
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary mb-2">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm sm:text-base text-text-secondary dark:text-text-darkSecondary mb-7 max-w-md">
            Halaman yang Anda cari tidak tersedia atau belum dipublikasikan oleh pengelola website.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-heading font-bold text-sm rounded-xl transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </main>
        <FooterWithSettings />
      </div>
    );
  }

  let layout: LayoutSection[] = [];
  try {
    if (page.layout) {
      layout = JSON.parse(page.layout);
    }
  } catch (e) {
    console.error('Failed to parse page layout JSON:', e);
  }

  const safeCoverImage =
    page.coverImage && (page.coverImage.startsWith('/') || isSafeHttpUrl(page.coverImage))
      ? resolveAssetUrl(page.coverImage)
      : '';

  const isProfilePage = PROFILE_SLUG_SET.has(slug);
  const breadcrumbs = isProfilePage
    ? [{ label: 'Profil Madrasah', to: '/page/sambutan-kepala-madrasah' }, { label: page.title }]
    : [{ label: page.title }];

  const mappedGalleryItems = (galleryQuery.data || []).map((g: any) => ({
    id: g.id,
    imageUrl: g.url || g.imageUrl,
    title: g.title,
    description: g.description || '',
    category: g.category || 'Umum',
  }));

  const mappedNewsItems = (newsQuery.data || []).map((n: any) => ({
    id: n.id,
    title: n.title,
    excerpt: n.excerpt || '',
    imageUrl: n.imageUrl || '',
    category: n.category,
    publishDate: n.publishDate,
  }));

  const renderDefaultContent = () => (
    <main className="flex-1 w-full bg-[#F6F7F2] dark:bg-background-dark">
      <PageHero
        eyebrow={isProfilePage ? 'Profil Madrasah' : 'Informasi Resmi'}
        title={page.title}
        subtitle={page.metaDescription || undefined}
        icon={isProfilePage ? <BookOpen className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className={`grid grid-cols-1 ${isProfilePage ? 'lg:grid-cols-12' : ''} gap-8 items-start`}>
          {/* Main Editorial Article */}
          <div className={isProfilePage ? 'lg:col-span-8' : 'max-w-4xl mx-auto w-full'}>
            <div className="rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm overflow-hidden">
              {safeCoverImage && (
                <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full bg-[#E8F1EA] overflow-hidden border-b border-border-light dark:border-border-dark">
                  <img
                    src={safeCoverImage}
                    alt={page.title}
                    className="w-full h-full object-cover object-center"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 lg:p-10">
                <SafeHtml content={page.content} as="article" className="manda-prose max-w-none" />
              </div>
            </div>
          </div>

          {/* Profile Navigation Sidebar (only on profile pages) */}
          {isProfilePage && (
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-5 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#145C3B] dark:text-[#6EE7B7] mb-3.5">
                  Menu Profil Madrasah
                </h2>
                <nav aria-label="Navigasi Profil" className="space-y-1.5">
                  {PROFILE_LINKS.map((item) => {
                    const active = item.slug === slug;
                    return (
                      <Link
                        key={item.slug}
                        to={`/page/${item.slug}`}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          active
                            ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                            : 'text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-4 h-4 shrink-0 opacity-70" />
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-2xl bg-[#145C3B] text-white p-6 shadow-sm">
                <h3 className="text-base font-heading font-bold">Butuh Layanan Administrasi?</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#E8F1EA]/90 leading-relaxed">
                  Kunjungi SALAM MANDA untuk persyaratan surat keterangan, legalisir, dan layanan tamu madrasah.
                </p>
                <Link
                  to="/page/layanan"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#145C3B] text-xs font-bold hover:bg-[#E8F1EA] transition-colors"
                >
                  <span>Buka SALAM MANDA</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>
    </main>
  );

  const renderLayout = () => (
    <main className="flex-1 w-full bg-[#F6F7F2] dark:bg-background-dark">
      {layout.map((section, idx) => {
        const { type, props } = section;
        switch (type) {
          case 'Hero':
            return <HeroSection key={idx} {...props} />;
          case 'Features':
            return <FeaturesSection key={idx} {...props} />;
          case 'Gallery':
            return <GallerySection key={idx} items={mappedGalleryItems} {...props} />;
          case 'News':
            return <NewsSection key={idx} items={mappedNewsItems} {...props} />;
          case 'Stats':
            return <StatsSection key={idx} {...props} />;
          case 'QuickLinks':
            return <QuickLinksSection key={idx} {...props} />;
          case 'Contact':
            return (
              <ContactSection
                key={idx}
                onSubmit={(data) => contactsService.submit(data)}
                schoolName={get('school_name') || undefined}
                phone={get('phone') || undefined}
                email={get('email') || undefined}
                {...props}
              />
            );
          case 'HTML':
            return (
              <div key={idx} className="w-full max-w-4xl mx-auto px-4 py-12">
                <div className="rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-10 shadow-sm">
                  <SafeHtml content={props?.content || ''} className="manda-prose max-w-none" />
                </div>
              </div>
            );
          default:
            return null;
        }
      })}
    </main>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex flex-col">
      <SEO
        title={page.title}
        description={page.metaDescription || undefined}
        imageUrl={safeCoverImage || undefined}
      />
      <HeaderWithSettings />
      {layout.length > 0 ? renderLayout() : renderDefaultContent()}
      <FooterWithSettings />
    </div>
  );
};
