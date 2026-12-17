import React from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Calendar, ArrowRight, ArrowUpRight } from 'lucide-react';
import { resolveAssetUrl } from '@/lib/api';
import { EditorialEmptyState } from './EditorialEmptyState';

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  category?: string;
  publishDate?: string;
  categoryIcon?: React.ReactNode;
}

interface NewsSectionProps {
  items?: NewsItem[];
  onReadMore?: (id: string) => void;
}

const formatNewsCategory = (cat?: string) => {
  if (!cat) return 'Berita';
  const normalized = cat.toLowerCase();
  if (normalized === 'academic') return 'Akademik';
  if (normalized === 'event') return 'Kegiatan';
  if (normalized === 'alert') return 'Pengumuman';
  if (normalized === 'general') return 'Umum';
  return cat;
};

const formatDateShort = (dateStr?: string) => {
  if (!dateStr) return null;
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return null;
  }
};

export const NewsSection = ({ items = [], onReadMore }: NewsSectionProps) => {
  const leadNews = items[0];
  const secondaryNews = items.slice(1, 5);

  const handleOpen = (id: string) => {
    if (onReadMore) {
      onReadMore(id);
    } else {
      window.location.href = `/news/${id}`;
    }
  };

  return (
    <section
      id="news"
      className="py-12 sm:py-16 lg:py-20 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark"
      aria-labelledby="news-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
              Kabar & Publikasi Madrasah
            </p>
            <h2
              id="news-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-text-primary dark:text-text-darkPrimary"
            >
              Berita & Informasi Terkini
            </h2>
          </div>

          <Link
            to="/news"
            className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:bg-[#E8F1EA] transition-colors shadow-sm"
          >
            <span>Lihat Semua Berita</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Content: Editorial Magazine Hierarchy OR Clean Empty State (Zero Unsplash Stock) */}
        {items.length === 0 ? (
          <EditorialEmptyState
            title="Belum Ada Berita Terbaru"
            description="Publikasi berita dan pengumuman resmi madrasah akan tampil secara otomatis di halaman ini setelah diterbitkan oleh tim redaksi."
            icon={<Newspaper className="w-6 h-6" />}
            action={
              <Link
                to="/news"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
              >
                Buka Arsip Berita
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7">
            {/* Lead Editorial Featured Story */}
            {leadNews && (
              <Link
                to={`/news/${leadNews.id}`}
                onClick={(e) => {
                  if (onReadMore) {
                    e.preventDefault();
                    handleOpen(leadNews.id);
                  }
                }}
                className="lg:col-span-6 group cursor-pointer rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B]"
              >
                <div className="relative w-full aspect-[16/10] bg-[#E8F1EA] dark:bg-background-dark-surface overflow-hidden">
                  <img
                    src={leadNews.imageUrl ? resolveAssetUrl(leadNews.imageUrl) : '/hero-building.webp'}
                    alt={leadNews.title}
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/hero-building.webp';
                      }
                    }}
                    className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3.5 left-3.5">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#145C3B]/95 backdrop-blur-sm text-white text-xs font-semibold shadow-sm">
                      {formatNewsCategory(leadNews.category)}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  {leadNews.publishDate && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary dark:text-text-darkSecondary mb-2.5">
                      <Calendar className="w-3.5 h-3.5 text-[#26764F]" aria-hidden="true" />
                      <span>{formatDateShort(leadNews.publishDate)}</span>
                    </div>
                  )}

                  <h3 className="text-lg sm:text-xl font-heading font-bold text-text-primary dark:text-text-darkPrimary group-hover:text-primary dark:group-hover:text-[#6EE7B7] transition-colors leading-snug line-clamp-3">
                    {leadNews.title}
                  </h3>

                  <p className="mt-2.5 text-sm text-text-secondary dark:text-text-darkSecondary leading-relaxed line-clamp-3 flex-1">
                    {leadNews.excerpt?.trim() ||
                      'Simak selengkapnya informasi dan liputan kegiatan resmi dari lingkungan MAN 2 Lombok Timur.'}
                  </p>

                  <div className="mt-5 pt-4 border-t border-border-light dark:border-border-dark flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] group-hover:gap-2.5 transition-all">
                      Baca Selengkapnya
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Right Stack: Compact Horizontal Cards */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              {secondaryNews.map((news) => (
                <Link
                  key={news.id}
                  to={`/news/${news.id}`}
                  onClick={(e) => {
                    if (onReadMore) {
                      e.preventDefault();
                      handleOpen(news.id);
                    }
                  }}
                  className="group cursor-pointer rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-3.5 sm:p-4 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 flex items-stretch gap-3.5 sm:gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B]"
                >
                  <div className="w-24 sm:w-32 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#E8F1EA] dark:bg-background-dark-surface shrink-0">
                    <img
                      src={news.imageUrl ? resolveAssetUrl(news.imageUrl) : '/hero-building.webp'}
                      alt={news.title}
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
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#A7F3D0] text-[11px] font-semibold">
                          {formatNewsCategory(news.category)}
                        </span>
                        {news.publishDate && (
                          <span className="text-[11px] font-medium text-text-secondary dark:text-text-darkSecondary">
                            {formatDateShort(news.publishDate)}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-[15px] font-heading font-bold text-text-primary dark:text-text-darkPrimary group-hover:text-primary dark:group-hover:text-[#6EE7B7] transition-colors leading-snug line-clamp-2">
                        {news.title}
                      </h3>

                      {news.excerpt?.trim() && (
                        <p className="mt-1 text-xs text-text-secondary dark:text-text-darkSecondary line-clamp-2 hidden sm:block">
                          {news.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 flex items-center text-xs font-semibold text-[#145C3B] dark:text-[#6EE7B7]">
                      <span>Baca berita</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
