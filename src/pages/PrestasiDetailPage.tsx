import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Link2,
  Newspaper,
  Share2,
  Tag,
  Trophy,
  ZoomIn,
} from 'lucide-react';
import { Badge, EditorialEmptyState, PageBreadcrumb } from '@/ui';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { FooterWithSettings } from '../components/FooterWithSettings';
import SafeHtml from '../components/SafeHtml';
import { SEO } from '../components/SEO';
import {
  AchievementDocumentationGallery,
  AchievementInfoCard,
  AchievementLightboxModal,
  RelatedAchievementsSection,
  formatAchievementDate,
  getLevelBadgeStyle,
} from '../components/achievements/AchievementShowcaseBlocks';
import { useAchievementDetail } from '../hooks/api/useAchievements';
import {
  ACHIEVEMENT_CATEGORIES,
  collectAchievementDocumentation,
  resolveAchievementCover,
} from '../lib/services/achievements';

export const PrestasiDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: detailRes, isLoading } = useAchievementDetail(slug);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const item = detailRes?.data ?? null;
  const relatedItems = detailRes?.related ?? [];

  const coverUrl = item ? resolveAchievementCover(item) : '';
  const docs = useMemo(() => (item ? collectAchievementDocumentation(item) : []), [item]);

  const handleShare = async (platform: 'whatsapp' | 'facebook' | 'copy' | 'native') => {
    const url = window.location.href;
    const text = item ? `${item.title} — ${item.rankAward} | MAN 2 Lombok Timur` : 'Prestasi MAN 2 Lombok Timur';

    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    if (platform === 'native' && navigator.share) {
      try {
        await navigator.share({ title: text, text, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url).catch(() => {});
    toast.success('Tautan prestasi berhasil disalin.');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F2] dark:bg-background-dark transition-colors duration-300">
      <SEO
        title={item ? `${item.title} — Kejuaraan & Prestasi` : 'Detail Prestasi'}
        description={item?.summary || item?.competitionName || 'Dokumentasi prestasi peserta didik MAN 2 Lombok Timur.'}
        imageUrl={coverUrl || undefined}
      />
      <HeaderWithSettings />

      <main className="flex-1 w-full">
        {/* Hero Detail Header */}
        <section className="relative w-full bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#1D6B46] text-white overflow-hidden border-b border-white/10">
          {coverUrl && (
            <img
              src={coverUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-105 pointer-events-none"
            />
          )}
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
            <PageBreadcrumb
              items={[
                { label: 'Kejuaraan & Prestasi', to: '/prestasi' },
                ...(item?.category
                  ? [{ label: item.category, to: `/prestasi?kategori=${encodeURIComponent(item.category)}` }]
                  : []),
                { label: item ? item.title : 'Detail Prestasi' },
              ]}
              variant="dark"
              className="mb-4"
            />

            {item && (
              <div className="flex flex-wrap items-center gap-2 mb-3.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-amber-950 text-xs font-extrabold shadow-sm">
                  <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{item.rankAward}</span>
                </span>
                {item.level && (
                  <Badge className="bg-white/15 text-white border border-white/25 backdrop-blur-sm">
                    Tingkat {item.level}
                  </Badge>
                )}
                <Badge className="bg-white/15 text-[#E8F1EA] border border-white/25 backdrop-blur-sm">
                  Tahun {item.year}
                </Badge>
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold text-white leading-tight max-w-4xl">
              {item ? item.title : isLoading ? 'Memuat Detail Prestasi...' : 'Prestasi Tidak Ditemukan'}
            </h1>

            {item && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#E8F1EA]/95 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#FDE68A]" aria-hidden="true" />
                  {item.competitionName}
                </span>
                {item.eventDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#A7F3D0]" aria-hidden="true" />
                    {formatAchievementDate(item.eventDate)}
                  </span>
                )}
                {item.participantName && (
                  <span>
                    Peraih: <strong className="text-white">{item.participantName}</strong>
                  </span>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
          {/* Quick Return Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/prestasi"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Semua Prestasi</span>
            </Link>

            {item?.category && (
              <Link
                to={`/prestasi?kategori=${encodeURIComponent(item.category)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-xs font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:bg-[#E8F1EA] transition-colors"
              >
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kategori: {item.category}</span>
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 space-y-4 animate-pulse bg-white rounded-3xl p-8 border border-border-light">
                <div className="h-80 bg-[#E8F1EA] rounded-2xl" />
                <div className="h-8 bg-[#F6F7F2] rounded w-2/3" />
                <div className="h-44 bg-[#F6F7F2] rounded-2xl" />
              </div>
              <div className="hidden lg:block w-80 space-y-4 animate-pulse">
                <div className="h-44 bg-white rounded-2xl border border-border-light" />
                <div className="h-60 bg-white rounded-2xl border border-border-light" />
              </div>
            </div>
          ) : !item ? (
            <EditorialEmptyState
              title="Data Prestasi Tidak Ditemukan"
              description="Dokumentasi prestasi yang Anda cari tidak tersedia atau sedang dalam peninjauan redaksi."
              icon={<Trophy className="w-6 h-6" />}
              action={
                <Link
                  to="/prestasi"
                  className="px-6 py-2.5 bg-[#145C3B] hover:bg-[#0E442B] text-white font-bold rounded-xl text-sm transition-colors"
                >
                  Kembali ke Semua Prestasi
                </Link>
              }
            />
          ) : (
            <>
              <div className="flex flex-col lg:flex-row gap-8 items-start">
                {/* Main Story & Metadata */}
                <article className="flex-1 min-w-0 bg-white dark:bg-background-dark-elevated rounded-3xl p-5 sm:p-8 lg:p-10 shadow-sm border border-border-light dark:border-border-dark w-full space-y-8">
                  {/* Main Photo (Clickable to open Lightbox) */}
                  {coverUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(0)}
                      aria-label={`Perbesar foto utama: ${item.title}`}
                      className="group relative block w-full overflow-hidden rounded-2xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-slate-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B]"
                    >
                      <img
                        src={coverUrl}
                        alt={`${item.title} — ${item.competitionName}`}
                        className="w-full h-auto max-h-[540px] object-contain mx-auto group-hover:scale-[1.01] transition-transform duration-300"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 text-white text-xs font-semibold backdrop-blur-sm">
                        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                        Perbesar Foto
                      </span>
                    </button>
                  )}

                  {/* Optional Link if an Active News Article Exists */}
                  {item.hasActiveNews && item.newsId && (
                    <div className="rounded-2xl bg-[#E8F1EA] dark:bg-[#145C3B]/30 border border-[#26764F]/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#145C3B] text-white flex items-center justify-center shrink-0">
                          <Newspaper className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#145C3B] dark:text-[#A7F3D0]">
                            Liputan Berita Resmi
                          </p>
                          <p className="text-sm font-bold text-text-primary dark:text-text-darkPrimary mt-0.5">
                            {item.linkedNewsTitle || 'Baca liputan berita lengkap pencapaian ini'}
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/news/${item.newsId}`}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-xs sm:text-sm font-bold transition-colors shrink-0"
                      >
                        <span>Buka Liputan Berita</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  )}

                  {/* B. Informasi Prestasi */}
                  <AchievementInfoCard item={item} />

                  {/* C. Cerita Pencapaian */}
                  <section aria-label="Cerita pencapaian" className="space-y-3">
                    <h2 className="font-heading font-extrabold text-lg sm:text-xl text-text-primary dark:text-text-darkPrimary">
                      Cerita & Ringkasan Pencapaian
                    </h2>
                    {item.storyContent && item.storyContent.trim() !== '' ? (
                      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-headings:font-heading prose-headings:font-bold prose-a:text-primary prose-img:rounded-2xl text-text-primary dark:text-text-darkPrimary leading-relaxed">
                        <SafeHtml content={item.storyContent} />
                      </div>
                    ) : item.summary ? (
                      <p className="text-sm sm:text-base text-text-primary dark:text-text-darkPrimary leading-relaxed">
                        {item.summary}
                      </p>
                    ) : (
                      <p className="text-sm text-text-secondary dark:text-text-darkSecondary italic">
                        Dokumentasi resmi capaian peserta didik MAN 2 Lombok Timur pada ajang {item.competitionName}.
                      </p>
                    )}
                  </section>

                  {/* D. Dokumentasi Foto */}
                  {docs.length > 0 && (
                    <AchievementDocumentationGallery images={docs} onOpenLightbox={(idx) => setLightboxIndex(idx)} />
                  )}
                </article>

                {/* Editorial Sidebar */}
                <aside className="w-full lg:w-[330px] lg:shrink-0 space-y-5 lg:sticky lg:top-24">
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#145C3B] flex items-center justify-center text-white text-sm font-heading font-bold shadow-sm">
                        M2
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-base">
                          Prestasi Madrasah
                        </h3>
                        <p className="text-xs text-text-secondary">MAN 2 Lombok Timur</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {item.level && (
                        <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold ${getLevelBadgeStyle(item.level)}`}>
                          {item.level}
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark text-xs font-semibold text-text-secondary">
                        {item.year}
                      </span>
                    </div>
                  </div>

                  {/* Share Card */}
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                    <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm mb-3 flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-[#145C3B]" aria-hidden="true" />
                      <span>Bagikan Prestasi</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleShare('whatsapp')}
                        className="h-10 flex items-center justify-center rounded-xl bg-[#25D366]/10 text-[#15803D] hover:bg-[#25D366]/20 transition-colors text-xs font-semibold"
                      >
                        WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare('facebook')}
                        className="h-10 flex items-center justify-center rounded-xl bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/20 transition-colors text-xs font-semibold"
                      >
                        Facebook
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare('native')}
                        className="h-10 flex items-center justify-center rounded-xl bg-[#E8F1EA] text-[#145C3B] hover:bg-[#D5E6DA] transition-colors text-xs font-semibold"
                      >
                        Bagikan...
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare('copy')}
                        className="h-10 flex items-center justify-center gap-1 rounded-xl bg-[#F6F7F2] dark:bg-background-dark text-text-primary dark:text-text-darkPrimary hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-xs font-semibold"
                      >
                        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Salin Link
                      </button>
                    </div>
                  </div>

                  {/* Quick Category Navigation */}
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                    <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm mb-3 flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#145C3B]" aria-hidden="true" />
                      <span>Jelajahi Kategori</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to="/prestasi"
                        className="px-3 py-1.5 rounded-xl bg-[#E8F1EA] text-[#145C3B] text-xs font-bold hover:bg-[#D5E6DA] transition-colors"
                      >
                        Semua Prestasi
                      </Link>
                      {ACHIEVEMENT_CATEGORIES.filter((c) => c !== 'Lainnya').map((cat) => (
                        <Link
                          key={cat}
                          to={`/prestasi?kategori=${encodeURIComponent(cat)}`}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                            item.category === cat
                              ? 'bg-[#145C3B] text-white'
                              : 'bg-[#F6F7F2] dark:bg-background-dark text-text-secondary hover:bg-[#E8F1EA] hover:text-[#145C3B]'
                          }`}
                        >
                          {cat}
                        </Link>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>

              {/* E. Prestasi Terkait */}
              <RelatedAchievementsSection items={relatedItems} />
            </>
          )}
        </div>
      </main>

      <FooterWithSettings />

      <AchievementLightboxModal
        images={docs}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
