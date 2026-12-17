import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, MessageCircle, Share2, X, ChevronLeft, ChevronRight, ArrowRight, Images, Copy, Check, Trophy, ZoomIn } from 'lucide-react';
import { toast } from 'sonner';
import { resolveAssetUrl } from '@/lib/api';
import { EditorialEmptyState } from './EditorialEmptyState';

const resolveUrl = (url: string) => resolveAssetUrl(url);

const formatCategoryLabel = (category: string) => {
  if (category === 'All') return 'Semua';
  if (category.toLowerCase() === 'general') return 'Umum';
  if (category.toLowerCase() === 'academic') return 'Akademik';
  if (category.toLowerCase() === 'event') return 'Kegiatan';
  return category;
};

interface GalleryAchievementMeta {
  id: string;
  slug: string;
  title: string;
  rankAward?: string;
  level?: string;
  year?: number;
  targetUrl: string;
  hasActiveNews?: boolean;
}

interface GallerySectionItem {
  id: string | number;
  imageUrl: string;
  title: string;
  category?: string;
  description?: string;
  achievement?: GalleryAchievementMeta;
}

interface GallerySectionProps {
  items?: GallerySectionItem[];
  showViewAll?: boolean;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };
}

export const GallerySection = ({ items = [], showViewAll = false, socialLinks }: GallerySectionProps) => {
  const [canShare, setCanShare] = useState(false);
  const [openShareId, setOpenShareId] = useState<string | number | null>(null);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && !!navigator.share);
  }, []);

  const toggleShare = useCallback((e: React.MouseEvent, id: string | number) => {
    e.stopPropagation();
    setOpenShareId((prev) => (prev === id ? null : id));
  }, []);

  useEffect(() => {
    const handleClickOutside = () => setOpenShareId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const allItems = items;
  const [filter, setFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const uniqueCategories = Array.from(new Set(allItems.map((item) => item.category || 'Umum')));
  const categories = ['All', ...uniqueCategories];
  const showCategoryTabs = uniqueCategories.length > 1;

  const filteredItems =
    filter === 'All'
      ? allItems
      : allItems.filter((item) => (item.category || 'Umum') === filter);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const goToPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return prev === 0 ? filteredItems.length - 1 : prev - 1;
    });
  }, [filteredItems.length]);

  const goToNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return prev === filteredItems.length - 1 ? 0 : prev + 1;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
    };
    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIndex, closeLightbox, goToPrev, goToNext]);

  const currentItem = lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  const handleCopyLink = async (id: string | number, imageUrl: string) => {
    const absoluteImageUrl = resolveUrl(imageUrl);
    try {
      await navigator.clipboard.writeText(absoluteImageUrl);
      setCopiedId(id);
      toast.success('Tautan dokumentasi berhasil disalin.');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.error('Tidak dapat menyalin tautan.');
    }
    setOpenShareId(null);
  };

  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark transition-colors duration-300"
      aria-labelledby="gallery-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
              Kehidupan &amp; Prestasi Madrasah
            </p>
            <h2
              id="gallery-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-text-primary dark:text-text-darkPrimary"
            >
              Galeri <span className="text-[#145C3B] dark:text-[#6EE7B7]">MAN 2 Lombok Timur</span>
            </h2>
            <p className="mt-2 text-sm text-text-secondary dark:text-text-darkSecondary">
              Dokumentasi resmi kegiatan belajar, keagamaan, ekstrakurikuler, dan prestasi peserta didik.
            </p>
          </div>

          {showViewAll && (
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:bg-[#E8F1EA] transition-colors shadow-sm shrink-0"
            >
              <span>Jelajahi Galeri Lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Category Tabs (Only shown if CMS has multiple distinct categories) */}
        {showCategoryTabs && (
          <div className="flex flex-wrap gap-2 mb-7">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  filter === category
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white dark:bg-background-dark-elevated text-text-secondary dark:text-text-darkSecondary hover:bg-[#E8F1EA] hover:text-primary border border-border-light dark:border-border-dark'
                }`}
              >
                {formatCategoryLabel(category)}
              </button>
            ))}
          </div>
        )}

        {/* Gallery Grid OR Clean Empty State */}
        {filteredItems.length === 0 ? (
          <EditorialEmptyState
            title="Belum Ada Foto Galeri"
            description="Dokumentasi kegiatan dan prestasi madrasah akan tampil di sini setelah diunggah melalui portal pengelola."
            icon={<Images className="w-6 h-6" />}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredItems.map((item, index) => {
              const cardMedia = (
                <>
                  <img
                    src={resolveUrl(item.imageUrl)}
                    alt={item.title}
                    className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/hero-building.webp';
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#092417]/95 via-[#092417]/35 to-transparent flex flex-col justify-end p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      {item.category && (
                        <span className="inline-block px-2.5 py-0.5 bg-[#145C3B]/90 backdrop-blur-sm border border-white/15 text-[#E8F1EA] text-[10px] font-bold uppercase tracking-wider rounded-md w-fit">
                          {formatCategoryLabel(item.category)}
                        </span>
                      )}
                      {item.achievement?.rankAward && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-400/95 text-amber-950 text-[10px] font-extrabold rounded-md w-fit">
                          <Trophy className="w-3 h-3" aria-hidden="true" />
                          {item.achievement.rankAward}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-heading font-bold text-white leading-snug line-clamp-2 pr-8">
                      {item.title}
                    </h3>
                    {item.achievement ? (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#A7F3D0]">
                        <span>{item.achievement.hasActiveNews ? 'Baca Liputan Berita' : 'Lihat Detail Prestasi'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      </p>
                    ) : (
                      item.description && (
                        <p className="mt-1 text-xs text-white/80 line-clamp-1">{item.description}</p>
                      )
                    )}
                  </div>
                </>
              );

              return (
              <div
                key={item.id}
                className="group relative rounded-2xl aspect-[4/3] bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm hover:shadow-lg transition-all duration-300"
              >
                {/* Clickable Image & Caption: Linked directly to achievement story/news when present, else Lightbox */}
                {item.achievement ? (
                  <Link
                    to={item.achievement.targetUrl}
                    aria-label={`${item.title} — ${item.achievement.hasActiveNews ? 'Baca liputan berita' : 'Lihat detail prestasi'}`}
                    className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary block"
                  >
                    {cardMedia}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openLightbox(index)}
                    aria-label={`Lihat dokumentasi ${item.title}`}
                    className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {cardMedia}
                  </button>
                )}

                {/* Touch-Accessible Action Controls (Top Right, No Hover Required) */}
                <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                  {item.achievement && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLightbox(index);
                      }}
                      className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white backdrop-blur-md text-[#145C3B] flex items-center justify-center shadow-md transition-transform active:scale-95 border border-black/5"
                      title="Perbesar foto"
                      aria-label={`Perbesar foto ${item.title}`}
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  )}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => toggleShare(e, item.id)}
                      className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white backdrop-blur-md text-[#145C3B] flex items-center justify-center shadow-md transition-transform active:scale-95 border border-black/5"
                      title="Bagikan foto"
                      aria-label={`Bagikan ${item.title}`}
                      aria-expanded={openShareId === item.id}
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    {openShareId === item.id && (
                      <div
                        className="absolute right-0 top-full mt-2 bg-white dark:bg-background-dark-elevated rounded-xl shadow-2xl border border-border-light dark:border-border-dark p-1.5 min-w-[185px] z-40"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              const absoluteImageUrl = resolveUrl(item.imageUrl);
                              const text = `Lihat dokumentasi "${item.title}" di MAN 2 Lombok Timur: ${absoluteImageUrl}`;
                              window.open(
                                `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
                                '_blank',
                                'noopener,noreferrer'
                              );
                              setOpenShareId(null);
                            }}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface rounded-lg transition-colors text-left w-full"
                          >
                            <MessageCircle className="w-4 h-4 text-[#16A34A]" />
                            WhatsApp
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const absoluteImageUrl = resolveUrl(item.imageUrl);
                              window.open(
                                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absoluteImageUrl)}`,
                                '_blank',
                                'noopener,noreferrer'
                              );
                              setOpenShareId(null);
                            }}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface rounded-lg transition-colors text-left w-full"
                          >
                            <Facebook className="w-4 h-4 text-[#1877F2]" />
                            Facebook
                          </button>

                          {socialLinks?.instagram && socialLinks.instagram !== '#' && (
                            <a
                              href={socialLinks.instagram}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface rounded-lg transition-colors"
                            >
                              <Instagram className="w-4 h-4 text-[#E4405F]" />
                              Instagram Resmi
                            </a>
                          )}

                          {canShare && (
                            <button
                              type="button"
                              onClick={async () => {
                                const absoluteImageUrl = resolveUrl(item.imageUrl);
                                try {
                                  await navigator.share({
                                    title: item.title,
                                    text: `Dokumentasi "${item.title}" — MAN 2 Lombok Timur`,
                                    url: absoluteImageUrl,
                                  });
                                } catch {
                                  // Cancelled
                                }
                                setOpenShareId(null);
                              }}
                              className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#145C3B] hover:bg-[#E8F1EA]/70 rounded-lg transition-colors text-left w-full"
                            >
                              <Share2 className="w-4 h-4" />
                              Bagikan Via Perangkat
                            </button>
                          )}

                          <div className="h-px bg-border-light dark:bg-border-dark my-1" />

                          <button
                            type="button"
                            onClick={() => handleCopyLink(item.id, item.imageUrl)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text-primary dark:text-text-darkPrimary hover:bg-[#F6F7F2] dark:hover:bg-background-dark-surface rounded-lg transition-colors text-left w-full"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-4 h-4 text-[#16A34A]" />
                            ) : (
                              <Copy className="w-4 h-4 text-text-secondary" />
                            )}
                            Salin Tautan Foto
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Accessible Lightbox Modal */}
      {currentItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
        >
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" />

          <div
            className="relative z-10 flex flex-col items-center w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-medium text-white/75">
                {(lightboxIndex ?? 0) + 1} / {filteredItems.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                aria-label="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl bg-[#07150E] border border-white/10">
              <img
                src={resolveUrl(currentItem.imageUrl)}
                alt={currentItem.title}
                className="w-full max-h-[72vh] object-contain mx-auto"
              />

              <div className="bg-gradient-to-t from-black/95 via-black/80 to-black/50 p-4 sm:p-6 border-t border-white/10">
                {currentItem.category && (
                  <span className="inline-block px-2.5 py-0.5 bg-[#145C3B] text-[#E8F1EA] text-xs font-bold rounded-md mb-2">
                    {formatCategoryLabel(currentItem.category)}
                  </span>
                )}
                <h3 className="text-base sm:text-xl font-heading font-bold text-white leading-snug">
                  {currentItem.title}
                </h3>
                {currentItem.description && (
                  <p className="mt-1.5 text-xs sm:text-sm text-gray-200 max-w-3xl whitespace-pre-line leading-relaxed">
                    {currentItem.description}
                  </p>
                )}
                {currentItem.achievement && (
                  <div className="mt-4">
                    <Link
                      to={currentItem.achievement.targetUrl}
                      onClick={closeLightbox}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#26764F] hover:bg-[#145C3B] text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      <Trophy className="w-4 h-4 text-amber-300" aria-hidden="true" />
                      <span>
                        {currentItem.achievement.hasActiveNews
                          ? 'Baca Liputan Berita Lengkap'
                          : 'Buka Detail Prestasi'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToPrev();
                    }}
                    className="absolute left-2 sm:left-4 top-[38%] -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full bg-black/50 hover:bg-[#145C3B] text-white transition-colors backdrop-blur-sm border border-white/20"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToNext();
                    }}
                    className="absolute right-2 sm:right-4 top-[38%] -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-full bg-black/50 hover:bg-[#145C3B] text-white transition-colors backdrop-blur-sm border border-white/20"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
