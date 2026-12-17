import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, User, ArrowRight, Search as SearchIcon, ChevronRight, Newspaper } from 'lucide-react';
import { PageHero, EditorialEmptyState } from '@/ui';
import { useNews } from '../hooks/api/useNews';
import { resolveAssetUrl } from '../lib/api';
import { FooterWithSettings } from '../components/FooterWithSettings';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { SEO } from '../components/SEO';

const formatDate = (dateStr: string) => {
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

const stripHtml = (html: string) => {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

const getImageUrl = (html: string) => {
  const imgMatch = html?.match(/<img[^>]+src=["']([^"']+)["']/);
  return imgMatch ? imgMatch[1] : null;
};

type Category = 'Academic' | 'Event' | 'Alert' | 'General';

const CATEGORY_MAP: Record<Category, { label: string; pillClass: string }> = {
  Academic: { label: 'Akademik', pillClass: 'bg-[#145C3B] text-white' },
  Event: { label: 'Kegiatan', pillClass: 'bg-[#26764F] text-white' },
  Alert: { label: 'Pengumuman', pillClass: 'bg-amber-600 text-white' },
  General: { label: 'Umum', pillClass: 'bg-[#26352D] text-white' },
};

const getInitials = (name?: string) => {
  const trimmed = (name || 'Admin MAN 2').trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
};

const getArticleImageUrl = (article: any) => {
  const raw = article?.imageUrl || getImageUrl(article?.content || '');
  return raw ? resolveAssetUrl(raw) : '';
};

const FilterButton = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
      active
        ? 'bg-primary text-white shadow-sm'
        : 'bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-text-secondary dark:text-text-darkSecondary hover:bg-[#E8F1EA] hover:text-primary'
    }`}
  >
    {label}
  </button>
);

const FeaturedCard = ({ article, isLarge = false }: { article: any; isLarge?: boolean }) => {
  const imgUrl = getArticleImageUrl(article);
  const plainText = stripHtml(article.content);
  const catMode = CATEGORY_MAP[article.category as Category] || CATEGORY_MAP.General;

  return (
    <Link
      to={`/news/${article.id}`}
      className={`relative group overflow-hidden rounded-2xl sm:rounded-3xl border border-border-light/30 bg-[#0E442B] ${
        isLarge ? 'min-h-[320px] sm:min-h-[390px] lg:h-full lg:min-h-[450px]' : 'min-h-[210px] lg:h-[215px]'
      } flex flex-col justify-end p-5 sm:p-7 hover:shadow-xl transition-all duration-300`}
    >
      <div className="absolute inset-0">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={article.title}
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackApplied) {
                img.dataset.fallbackApplied = '1';
                img.src = '/hero-building.webp';
              }
            }}
            className="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#26764F]" />
        )}
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#072013]/95 via-[#072013]/55 to-transparent pointer-events-none" />

      <div className="relative z-10">
        <span
          className={`${catMode.pillClass} text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block shadow-sm`}
        >
          {catMode.label}
        </span>

        <h2
          className={`${
            isLarge ? 'text-xl sm:text-2xl lg:text-3xl' : 'text-lg lg:text-xl'
          } font-heading font-extrabold text-white leading-snug tracking-tight mb-2 group-hover:text-[#A7F3D0] transition-colors line-clamp-3`}
        >
          {article.title}
        </h2>

        {isLarge && plainText && (
          <p className="text-[#E8F1EA]/90 text-xs sm:text-sm line-clamp-2 mb-4 max-w-xl leading-relaxed">
            {plainText.substring(0, 220)}
            {plainText.length > 220 ? '…' : ''}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#D5E6DA] font-medium">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#A7F3D0]" aria-hidden="true" />
            <span>{formatDate(article.publishDate)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#A7F3D0]" aria-hidden="true" />
            <span>{article.author || 'Tim Humas'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

const NewsCard = ({ article }: { article: any }) => {
  const imgUrl = getArticleImageUrl(article);
  const plainText = stripHtml(article.content);
  const catMode = CATEGORY_MAP[article.category as Category] || CATEGORY_MAP.General;
  const authorName = article.author || 'Tim Humas';

  return (
    <Link
      to={`/news/${article.id}`}
      className="group bg-white dark:bg-background-dark-elevated rounded-2xl border border-border-light dark:border-border-dark overflow-hidden h-full flex flex-col shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/35 transition-all duration-300"
    >
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#E8F1EA] dark:bg-background-dark-surface shrink-0">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={article.title}
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackApplied) {
                img.dataset.fallbackApplied = '1';
                img.src = '/hero-building.webp';
              }
            }}
            className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <img
            src="/hero-building.webp"
            alt={article.title}
            loading="lazy"
            className="w-full h-full object-cover opacity-80"
          />
        )}

        <div className="absolute top-3 left-3 z-10">
          <span
            className={`${catMode.pillClass} text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm`}
          >
            {catMode.label}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-base sm:text-lg font-heading font-bold text-text-primary dark:text-text-darkPrimary leading-snug mb-2.5 group-hover:text-primary dark:group-hover:text-[#6EE7B7] transition-colors line-clamp-2">
          {article.title}
        </h3>

        <p className="text-xs sm:text-sm text-text-secondary dark:text-text-darkSecondary line-clamp-3 mb-5 flex-1 leading-relaxed">
          {plainText
            ? `${plainText.substring(0, 150)}${plainText.length > 150 ? '…' : ''}`
            : 'Baca liputan lengkap dan informasi resmi dari MAN 2 Lombok Timur.'}
        </p>

        <div className="flex items-center justify-between pt-4 mt-auto border-t border-border-light dark:border-border-dark gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-[#E8F1EA] dark:bg-[#145C3B]/40 text-[#145C3B] dark:text-[#A7F3D0] flex items-center justify-center text-[11px] font-bold shrink-0">
              {getInitials(authorName)}
            </div>
            <span className="text-xs font-semibold text-text-primary dark:text-text-darkPrimary truncate">
              {authorName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-medium text-text-secondary dark:text-text-darkSecondary">
              {formatDate(article.publishDate)}
            </span>
            <div className="w-7 h-7 rounded-full bg-[#F6F7F2] dark:bg-background-dark group-hover:bg-primary group-hover:text-white flex items-center justify-center text-text-secondary transition-colors">
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export const NewsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('kategori') || 'Semua';
  const initialSearch = searchParams.get('q') || searchParams.get('search') || '';
  const isArchiveMode = searchParams.get('arsip') === 'true';

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [visibleCount, setVisibleCount] = useState(isArchiveMode ? 100 : 9);

  useEffect(() => {
    const kat = searchParams.get('kategori');
    const q = searchParams.get('q') || searchParams.get('search');
    const arsip = searchParams.get('arsip') === 'true';
    if (kat) setActiveCategory(kat);
    if (q !== null) setSearchQuery(q);
    if (arsip) {
      setActiveCategory('Semua');
      setVisibleCount(200);
    }
  }, [searchParams]);

  const { queryAll } = useNews();
  const allNews: any[] = queryAll.data || [];

  const publishedNews = allNews.filter((news: any) => news.status === 'Published');
  const filteredByCategory =
    activeCategory === 'Semua'
      ? publishedNews
      : publishedNews.filter((news: any) => CATEGORY_MAP[news?.category as Category]?.label === activeCategory);

  const displayNews = filteredByCategory.filter((news: any) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const titleMatch = news?.title ? String(news.title).toLowerCase().includes(q) : false;
    const contentMatch = news?.content ? stripHtml(news.content).toLowerCase().includes(q) : false;
    return titleMatch || contentMatch;
  });

  const isDefaultView = activeCategory === 'Semua' && searchQuery.trim() === '' && !isArchiveMode;
  const featuredNews = isDefaultView ? displayNews.slice(0, 3) : [];
  const gridNews = isDefaultView ? displayNews.slice(3) : displayNews;

  const handleCategoryChange = useCallback(
    (category: string) => {
      setActiveCategory(category);
      setVisibleCount(9);
      const next = new URLSearchParams(searchParams);
      if (category === 'Semua') next.delete('kategori');
      else next.set('kategori', category);
      next.delete('arsip');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F2] dark:bg-background-dark">
      <SEO
        title="Berita & Pengumuman"
        description="Berita terkini, informasi prestasi, pengumuman, dan kegiatan MAN 2 Lombok Timur."
      />
      <HeaderWithSettings />

      <main className="flex-1 pb-16 sm:pb-20">
        <PageHero
          eyebrow="Publikasi Resmi"
          title={isArchiveMode ? 'Arsip Berita Madrasah' : 'Berita & Pengumuman'}
          subtitle="Liputan kegiatan pembelajaran, pengumuman akademik, agenda kesiswaan, serta rekam jejak prestasi warga MAN 2 Lombok Timur."
          icon={<Newspaper className="w-3.5 h-3.5" />}
          breadcrumbs={[{ label: isArchiveMode ? 'Arsip Berita' : 'Berita & Pengumuman' }]}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
          {queryAll.isLoading ? (
            <div className="space-y-8 animate-pulse">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-[380px] bg-white border border-border-light rounded-3xl" />
                <div className="flex flex-col gap-5">
                  <div className="h-[180px] bg-white border border-border-light rounded-3xl" />
                  <div className="h-[180px] bg-white border border-border-light rounded-3xl" />
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Filter Bar & Search */}
              <div className="rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-4 sm:p-5 shadow-sm mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
                  {(['Semua', 'Akademik', 'Kegiatan', 'Pengumuman', 'Umum'] as const).map((cat) => (
                    <FilterButton
                      key={cat}
                      label={cat}
                      active={activeCategory === cat}
                      onClick={() => handleCategoryChange(cat)}
                    />
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                  <div className="relative flex-1 sm:w-64">
                    <SearchIcon
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      placeholder="Cari judul atau isi berita..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Cari berita"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-border-light dark:border-border-dark text-sm font-medium text-text-primary dark:text-text-darkPrimary bg-[#F6F7F2] dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                  </div>
                  <Link
                    to="/news?arsip=true"
                    className="inline-flex items-center justify-center sm:justify-start gap-1 text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline whitespace-nowrap px-2 py-1"
                  >
                    <span>Arsip Lengkap</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Featured Editorial Trio */}
              {featuredNews.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 md:gap-6 mb-9">
                  <div className="lg:col-span-2">
                    <FeaturedCard article={featuredNews[0]} isLarge={true} />
                  </div>
                  <div className="flex flex-col gap-5">
                    {featuredNews[1] && <FeaturedCard article={featuredNews[1]} />}
                    {featuredNews[2] && <FeaturedCard article={featuredNews[2]} />}
                  </div>
                </div>
              )}

              {/* Grid Listing or Empty State */}
              {gridNews.length === 0 && featuredNews.length === 0 ? (
                <EditorialEmptyState
                  title="Berita Tidak Ditemukan"
                  description="Belum ada artikel yang cocok dengan kata kunci atau kategori yang dipilih."
                  icon={<SearchIcon className="w-6 h-6" />}
                  action={
                    (activeCategory !== 'Semua' || searchQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          handleCategoryChange('Semua');
                        }}
                        className="px-4 py-2 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold hover:bg-primary-hover transition-colors"
                      >
                        Reset Filter
                      </button>
                    )
                  }
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridNews
                      .slice(0, Math.max(visibleCount - featuredNews.length, isDefaultView ? 6 : visibleCount))
                      .map((article: any) => (
                        <NewsCard key={article.id} article={article} />
                      ))}
                  </div>

                  {visibleCount < displayNews.length && (
                    <div className="mt-12 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 9)}
                        className="inline-flex items-center justify-center gap-2 bg-white dark:bg-background-dark-elevated border border-primary/30 text-[#145C3B] dark:text-[#6EE7B7] hover:bg-primary hover:text-white px-7 py-3 rounded-xl font-heading font-bold text-sm transition-colors shadow-sm"
                      >
                        <span>Muat Berita Lebih Banyak</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>

      <FooterWithSettings />
    </div>
  );
};
