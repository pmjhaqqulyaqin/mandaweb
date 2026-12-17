import { useMemo, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Calendar,
  Clock,
  ArrowLeft,
  Share2,
  Tag,
  Newspaper,
  Sparkles,
  Link2,
  GraduationCap,
  Trophy,
  BookOpen,
  ClipboardList,
  ZoomIn,
} from 'lucide-react';
import { Badge, PageBreadcrumb, EditorialEmptyState } from '@/ui';
import { useNews } from '../hooks/api/useNews';
import { useAchievementByNewsId } from '../hooks/api/useAchievements';
import { collectAchievementDocumentation } from '../lib/services/achievements';
import {
  AchievementDocumentationGallery,
  AchievementInfoCard,
  AchievementLightboxModal,
  RelatedAchievementsSection,
} from '../components/achievements/AchievementShowcaseBlocks';
import { resolveAssetUrl } from '../lib/api';
import { FooterWithSettings } from '../components/FooterWithSettings';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { SEO } from '../components/SEO';
import SafeHtml from '../components/SafeHtml';
import { isSafeHttpUrl } from '../lib/config';

const CATEGORY_LABEL: Record<string, string> = {
  Academic: 'Akademik',
  Event: 'Kegiatan',
  Alert: 'Pengumuman',
  General: 'Umum',
};

export const NewsDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { queryAll } = useNews();
  const newsList: any[] = queryAll.data || [];
  const article = newsList.find((n: any) => n.id === id);
  const { data: achievementRes } = useAchievementByNewsId(article?.id);
  const linkedAchievement = achievementRes?.data ?? null;
  const relatedAchievements = achievementRes?.related ?? [];
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const achievementDocs = useMemo(() => {
    if (!linkedAchievement) return [];
    const primaryCover = article?.imageUrl || linkedAchievement.coverImage || '';
    const baseDocs = collectAchievementDocumentation({
      title: linkedAchievement.title,
      coverImage: primaryCover,
      galleryImages: [
        ...(linkedAchievement.coverImage && linkedAchievement.coverImage !== primaryCover
          ? [{ url: linkedAchievement.coverImage, caption: linkedAchievement.title }]
          : []),
        ...(linkedAchievement.galleryImages || []),
      ],
    });
    const seen = new Set(baseDocs.map((d) => resolveAssetUrl(d.url)));
    if (article?.content) {
      const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
      let match: RegExpExecArray | null;
      while ((match = imgRegex.exec(article.content)) !== null) {
        const src = match[1];
        const abs = resolveAssetUrl(src);
        if (abs && !seen.has(abs)) {
          seen.add(abs);
          baseDocs.push({ url: src, caption: article.title });
        }
      }
    }
    return baseDocs;
  }, [linkedAchievement, article?.imageUrl, article?.content, article?.title]);

  const getCategoryBadgeVariant = (category: string) => {
    switch (category) {
      case 'Academic':
        return 'primary';
      case 'Event':
        return 'success';
      case 'Alert':
        return 'warning';
      default:
        return 'default';
    }
  };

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

  const imageUrl = useMemo(() => {
    if (article?.imageUrl) return resolveAssetUrl(article.imageUrl);
    if (!article?.content) return null;
    const imgMatch = article.content.match(/<img[^>]+src=["']([^"']+)["']/);
    return imgMatch ? resolveAssetUrl(imgMatch[1]) : null;
  }, [article?.imageUrl, article?.content]);

  const readingTime = useMemo(() => {
    if (!article?.content) return 1;
    const text = article.content.replace(/<[^>]*>?/gm, '');
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }, [article?.content]);

  const categories = useMemo(() => {
    const cats: Record<string, number> = {};
    newsList.forEach((n) => {
      if (n?.category) cats[n.category] = (cats[n.category] || 0) + 1;
    });
    return Object.entries(cats).map(([name, count]) => ({ name, count }));
  }, [newsList]);

  const recentNews = useMemo(() => {
    return newsList.filter((n) => n.id !== id).slice(0, 3);
  }, [newsList, id]);

  // Deterministic selection for sidebar curated news (avoids impure Math.random in useMemo)
  const featuredOtherNews = useMemo(() => {
    const others = newsList.filter((n) => n.id !== id);
    if (others.length <= 3) return others;
    const seed = (id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const start = (seed % Math.max(others.length - 3, 1)) + (others.length > 4 ? 1 : 0);
    return others.slice(start, start + 3);
  }, [newsList, id]);

  const handleShare = async (platform: string) => {
    const url = window.location.href;
    const text = article?.title || 'Berita Terkini MAN 2 Lombok Timur';
    switch (platform) {
      case 'facebook':
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
          '_blank',
          'noopener,noreferrer'
        );
        break;
      case 'twitter':
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
          '_blank',
          'noopener,noreferrer'
        );
        break;
      case 'linkedin':
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          '_blank',
          'noopener,noreferrer'
        );
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank', 'noopener,noreferrer');
        break;
      case 'email':
        window.location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent('Simak berita ini: ' + url)}`;
        break;
      case 'instagram':
        if (navigator.share) {
          try {
            await navigator.share({
              title: text,
              text: 'Simak berita dari MAN 2 Lombok Timur!',
              url,
            });
          } catch {
            // Cancelled
          }
        } else {
          await navigator.clipboard.writeText(url).catch(() => {});
          toast.success('Tautan disalin! Silakan bagikan di aplikasi media sosial Anda.');
        }
        break;
      case 'copy':
        await navigator.clipboard.writeText(url).catch(() => {});
        toast.success('Tautan berita berhasil disalin.');
        break;
    }
  };

  // Preserve .m-pdf-v2 embedded PDF reader initialization
  useEffect(() => {
    const processContainer = async (container: Element) => {
      if (container.getAttribute('data-processed')) return;

      let url = container.getAttribute('data-pdf-url');
      if (url && url.includes('mandalotim.sch.id')) {
        url = url.replace('mandalotim.sch.id', 'mandualotim.sch.id');
      }

      const iframe = container.querySelector('iframe');
      const overlay = container.querySelector('.pdf-loading-overlay') as HTMLElement;

      if (!url || !iframe || !isSafeHttpUrl(url)) return;
      container.setAttribute('data-processed', 'true');

      try {
        const parsedUrl = new URL(url, window.location.origin);
        const safeUrl = parsedUrl.toString();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const response = await fetch(safeUrl, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const blob = await response.blob();
        if (blob.size < 100) throw new Error('Blob too small');

        const blobUrl = URL.createObjectURL(blob);
        const bodyViewer = container.querySelector('.pdf-body-viewer');
        if (bodyViewer) {
          bodyViewer.innerHTML = '';
          const obj = document.createElement('object');
          obj.setAttribute('data', blobUrl);
          obj.setAttribute('type', 'application/pdf');
          obj.setAttribute('width', '100%');
          obj.setAttribute('height', '700px');
          obj.style.display = 'block';
          obj.style.border = 'none';

          const embed = document.createElement('embed');
          embed.setAttribute('src', blobUrl);
          embed.setAttribute('type', 'application/pdf');
          embed.setAttribute('width', '100%');
          embed.setAttribute('height', '700px');
          obj.appendChild(embed);

          const fallback = document.createElement('div');
          fallback.style.padding = '40px';
          fallback.style.textAlign = 'center';
          const p = document.createElement('p');
          p.textContent = 'Pratinjau tidak didukung di browser ini.';
          const a = document.createElement('a');
          a.setAttribute('href', safeUrl);
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener noreferrer');
          a.style.color = '#145C3B';
          a.style.textDecoration = 'underline';
          a.textContent = 'Unduh File PDF';
          fallback.appendChild(p);
          fallback.appendChild(a);
          obj.appendChild(fallback);
          bodyViewer.appendChild(obj);
        }
      } catch (error) {
        console.error('PDF Loading Error:', error);
        if (overlay) {
          overlay.textContent = 'Gagal memuat pratinjau otomatis. Silakan klik tombol Unduh atau buka di tab baru.';
          overlay.style.color = '#dc2626';
          overlay.style.fontSize = '13px';
          setTimeout(() => {
            overlay.style.opacity = '0';
            setTimeout(() => (overlay.style.display = 'none'), 500);
          }, 3000);
        }
      } finally {
        if (overlay) {
          overlay.style.opacity = '0';
          setTimeout(() => (overlay.style.display = 'none'), 500);
        }
      }
    };

    const init = () => {
      const containers = document.querySelectorAll('.m-pdf-v2');
      containers.forEach(processContainer);
    };

    const observer = new MutationObserver(() => {
      const containers = document.querySelectorAll('.m-pdf-v2');
      if (containers.length > 0) init();
    });

    observer.observe(document.body, { childList: true, subtree: true });
    const timer = setTimeout(init, 500);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [article?.content]);

  const categoryLabel = article ? CATEGORY_LABEL[article.category] || article.category : 'Berita';
  const authorDisplay = article?.author || 'Tim Humas MAN 2';

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F2] dark:bg-background-dark transition-colors duration-300">
      <SEO
        title={article ? article.title : 'Memuat Berita...'}
        description={article?.excerpt || article?.title || 'Berita terbaru dari MAN 2 Lombok Timur'}
        imageUrl={imageUrl || undefined}
        isArticle={true}
        authorName={authorDisplay}
        publishedTime={article?.publishDate}
      />
      <HeaderWithSettings />

      <main className="flex-1 w-full relative">
        {/* Institutional Article Header */}
        <section className="relative w-full bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#1D6B46] text-white overflow-hidden border-b border-white/10">
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-105 pointer-events-none"
            />
          )}
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
            <PageBreadcrumb
              items={
                linkedAchievement
                  ? [
                      { label: 'Kejuaraan & Prestasi', to: '/prestasi' },
                      {
                        label: linkedAchievement.category,
                        to: `/prestasi?kategori=${encodeURIComponent(linkedAchievement.category)}`,
                      },
                      { label: 'Berita Resmi', to: '/news' },
                    ]
                  : [
                      { label: 'Berita & Pengumuman', to: '/news' },
                      { label: article ? categoryLabel : 'Detail Berita' },
                    ]
              }
              variant="dark"
              className="mb-4"
            />

            {article && (
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge
                  variant={getCategoryBadgeVariant(article.category) as any}
                  className="bg-white/15 text-[#E8F1EA] border border-white/25 backdrop-blur-sm"
                >
                  {categoryLabel}
                </Badge>
                {linkedAchievement && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-amber-950 text-xs font-extrabold shadow-sm">
                    <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {linkedAchievement.rankAward}
                      {linkedAchievement.level ? ` • ${linkedAchievement.level}` : ''}
                    </span>
                  </span>
                )}
              </div>
            )}

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold text-white leading-tight max-w-4xl">
              {article ? article.title : 'Memuat Berita...'}
            </h1>

            {article && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#E8F1EA]/90 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#A7F3D0]" aria-hidden="true" />
                  {formatDate(article.publishDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#A7F3D0]" aria-hidden="true" />
                  {readingTime} menit baca
                </span>
                <span className="inline-flex items-center gap-1.5">
                  Oleh <strong className="text-white">{authorDisplay}</strong>
                </span>
              </div>
            )}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-4">
              {linkedAchievement && (
                <Link
                  to="/prestasi"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline"
                >
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali ke Semua Prestasi</span>
                </Link>
              )}
              <Link
                to="/news"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar Berita</span>
              </Link>
            </div>
            {linkedAchievement?.category && (
              <Link
                to={`/prestasi?kategori=${encodeURIComponent(linkedAchievement.category)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-xs font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:bg-[#E8F1EA] transition-colors"
              >
                <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kategori: {linkedAchievement.category}</span>
              </Link>
            )}
          </div>

          {queryAll.isLoading ? (
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 space-y-4 animate-pulse bg-white rounded-3xl p-8 border border-border-light">
                <div className="h-8 bg-[#E8F1EA] rounded w-3/4" />
                <div className="h-4 bg-[#E8F1EA] rounded w-1/3" />
                <div className="h-80 bg-[#F6F7F2] rounded-2xl mt-6" />
              </div>
              <div className="hidden lg:block w-80 space-y-4 animate-pulse">
                <div className="h-40 bg-white rounded-2xl border border-border-light" />
                <div className="h-64 bg-white rounded-2xl border border-border-light" />
              </div>
            </div>
          ) : !article ? (
            <EditorialEmptyState
              title="Berita Tidak Ditemukan"
              description="Artikel yang Anda cari tidak tersedia atau telah dihapus dari portal publikasi."
              icon={<Newspaper className="w-6 h-6" />}
              action={
                <Link
                  to="/news"
                  className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl text-sm transition-colors"
                >
                  Lihat Semua Berita
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              {/* Article Main Content Card */}
              <article className="flex-1 min-w-0 bg-white dark:bg-background-dark-elevated rounded-3xl overflow-hidden shadow-sm border border-border-light dark:border-border-dark">
                {article.imageUrl && (
                  achievementDocs.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(0)}
                      aria-label={`Perbesar gambar berita: ${article.title}`}
                      className="group relative w-full max-h-[520px] bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark overflow-hidden flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B]"
                    >
                      <img
                        src={resolveAssetUrl(article.imageUrl)}
                        alt={article.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full max-h-[520px] object-contain group-hover:scale-[1.01] transition-transform duration-300"
                      />
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 text-white text-xs font-semibold backdrop-blur-sm">
                        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                        Perbesar Foto
                      </span>
                    </button>
                  ) : (
                    <div className="w-full max-h-[520px] bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark overflow-hidden flex items-center justify-center">
                      <img
                        src={resolveAssetUrl(article.imageUrl)}
                        alt={article.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full max-h-[520px] object-contain"
                      />
                    </div>
                  )
                )}

                {linkedAchievement && (
                  <div className="px-6 sm:px-8 lg:px-10 pt-6 sm:pt-8">
                    <AchievementInfoCard item={linkedAchievement} />
                  </div>
                )}

                <div className="p-6 sm:p-8 lg:p-10 manda-prose prose max-w-none">
                  <style>{`
                    .manda-prose .pdf-container {
                      max-width: 100%;
                      overflow: hidden;
                    }
                    @media (max-width: 640px) {
                      .manda-prose .pdf-header {
                        flex-direction: column;
                        align-items: flex-start !important;
                        gap: 16px !important;
                      }
                      .manda-prose .pdf-header div:last-child {
                        width: 100%;
                      }
                      .manda-prose .pdf-header a {
                        display: block !important;
                        text-align: center;
                      }
                      .manda-prose .pdf-body object, 
                      .manda-prose .pdf-body iframe {
                        height: 500px !important;
                      }
                    }
                    .dark .manda-prose .pdf-container {
                      background: #17261E !important;
                      border-color: #25382E !important;
                    }
                    .dark .manda-prose .pdf-header {
                      background: #111C16 !important;
                      border-color: #25382E !important;
                    }
                    .dark .manda-prose .pdf-header div div:first-child {
                      color: #f1f5f9 !important;
                    }
                    .dark .manda-prose .pdf-header div div:last-child {
                      color: #94a3b8 !important;
                    }
                  `}</style>
                  <SafeHtml content={article.content} />
                </div>

                {linkedAchievement && achievementDocs.length > 0 && (
                  <div className="px-6 sm:px-8 lg:px-10 pb-8 sm:pb-10">
                    <AchievementDocumentationGallery
                      images={achievementDocs}
                      onOpenLightbox={setLightboxIndex}
                    />
                  </div>
                )}
              </article>

              {/* Editorial Sidebar */}
              <aside className="w-full lg:w-[330px] lg:shrink-0 space-y-5 lg:sticky lg:top-24">
                <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-[#145C3B] flex items-center justify-center text-white text-sm font-heading font-bold shadow-sm">
                      M2
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-base">
                        {authorDisplay}
                      </h3>
                      <p className="text-xs text-text-secondary">Redaksi Publikasi Madrasah</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-text-secondary dark:text-text-darkSecondary leading-relaxed">
                    Bagian Humas dan Publikasi MAN 2 Lombok Timur menyajikan informasi resmi, prestasi peserta didik, dan agenda madrasah.
                  </p>
                </div>

                {/* Share Card */}
                <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                  <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm mb-3 flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#145C3B]" />
                    <span>Bagikan Berita</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleShare('whatsapp')}
                      className="h-9 flex items-center justify-center rounded-xl bg-[#25D366]/10 text-[#15803D] hover:bg-[#25D366]/20 transition-colors text-xs font-semibold"
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare('facebook')}
                      className="h-9 flex items-center justify-center rounded-xl bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/20 transition-colors text-xs font-semibold"
                    >
                      Facebook
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare('twitter')}
                      className="h-9 flex items-center justify-center rounded-xl bg-[#1DA1F2]/10 text-[#0284C7] hover:bg-[#1DA1F2]/20 transition-colors text-xs font-semibold"
                    >
                      Twitter (X)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare('instagram')}
                      className="h-9 flex items-center justify-center rounded-xl bg-[#E1306C]/10 text-[#BE185D] hover:bg-[#E1306C]/20 transition-colors text-xs font-semibold"
                    >
                      Bagikan Lainnya
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleShare('copy')}
                    className="mt-2 w-full h-9 flex items-center justify-center gap-1.5 bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#A7F3D0] hover:bg-primary hover:text-white rounded-xl transition-colors text-xs font-bold"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Salin Tautan Artikel</span>
                  </button>
                </div>

                {/* Categories */}
                {categories.length > 0 && (
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                    <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm mb-3 flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#145C3B]" />
                      <span>Kategori Berita</span>
                    </h3>
                    <ul className="space-y-1.5">
                      {categories.map((cat) => {
                        const label = CATEGORY_LABEL[cat.name] || cat.name;
                        return (
                          <li key={cat.name}>
                            <Link
                              to={`/news?kategori=${encodeURIComponent(label)}`}
                              className="flex items-center justify-between group py-1"
                            >
                              <span className="text-xs sm:text-sm text-text-secondary group-hover:text-primary transition-colors">
                                {label}
                              </span>
                              <span className="bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#A7F3D0] text-[11px] font-bold px-2 py-0.5 rounded-full">
                                {cat.count}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Recent News */}
                {recentNews.length > 0 && (
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                    <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm mb-3 flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-[#145C3B]" />
                      <span>Berita Terbaru</span>
                    </h3>
                    <div className="space-y-3">
                      {recentNews.map((n) => {
                        const imgMatch = (n.content || '').match(/<img[^>]+src=["']([^"']+)["']/);
                        const rawNImg = n.imageUrl || (imgMatch ? imgMatch[1] : null);
                        const nImg = rawNImg ? resolveAssetUrl(rawNImg) : null;
                        return (
                          <Link key={n.id} to={`/news/${n.id}`} className="flex gap-3 group items-center">
                            {nImg && (
                              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#E8F1EA]">
                                <img
                                  src={nImg}
                                  alt={n.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-heading font-semibold text-text-primary dark:text-text-darkPrimary text-[13px] line-clamp-2 group-hover:text-primary transition-colors leading-snug">
                                {n.title}
                              </h4>
                              <span className="text-[11px] text-text-secondary mt-0.5 block">
                                {formatDate(n.publishDate)}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {featuredOtherNews.length > 0 && (
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl p-5 shadow-sm border border-border-light dark:border-border-dark">
                    <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#145C3B]" />
                      <span>Berita Lainnya</span>
                    </h3>
                    <div className="space-y-3">
                      {featuredOtherNews.map((n) => {
                        const imgMatch = (n.content || '').match(/<img[^>]+src=["']([^"']+)["']/);
                        const rawNImg = n.imageUrl || (imgMatch ? imgMatch[1] : null);
                        const nImg = rawNImg ? resolveAssetUrl(rawNImg) : null;
                        return (
                          <Link key={n.id} to={`/news/${n.id}`} className="flex gap-3 group items-center">
                            {nImg && (
                              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#E8F1EA]">
                                <img
                                  src={nImg}
                                  alt={n.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-heading font-semibold text-text-primary dark:text-text-darkPrimary text-[13px] line-clamp-2 group-hover:text-primary transition-colors leading-snug">
                                {n.title}
                              </h4>
                              <span className="text-[11px] text-text-secondary mt-0.5 block">
                                {formatDate(n.publishDate)}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Related Quick Links */}
                <div className="bg-[#E8F1EA]/75 dark:bg-[#145C3B]/25 rounded-2xl p-5 border border-[#145C3B]/15">
                  <h3 className="font-heading font-bold text-[#145C3B] dark:text-[#6EE7B7] text-sm mb-3">
                    Tautan Penting
                  </h3>
                  <ul className="space-y-2">
                    <li>
                      <Link
                        to="/page/layanan"
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-background-dark-elevated hover:border-primary/40 border border-transparent transition-colors shadow-sm text-xs font-semibold text-text-primary dark:text-text-darkPrimary"
                      >
                        <GraduationCap className="w-4 h-4 text-[#145C3B] shrink-0" />
                        <span>Layanan Publik (SALAM MANDA)</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/ppdb"
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-background-dark-elevated hover:border-primary/40 border border-transparent transition-colors shadow-sm text-xs font-semibold text-text-primary dark:text-text-darkPrimary"
                      >
                        <ClipboardList className="w-4 h-4 text-[#145C3B] shrink-0" />
                        <span>Info SIMPMB / PPDB</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/prestasi"
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-background-dark-elevated hover:border-primary/40 border border-transparent transition-colors shadow-sm text-xs font-semibold text-text-primary dark:text-text-darkPrimary"
                      >
                        <Trophy className="w-4 h-4 text-[#145C3B] shrink-0" />
                        <span>Prestasi Peserta Didik</span>
                      </Link>
                    </li>
                    <li>
                      <a
                        href="https://perpus.mandualotim.sch.id"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-background-dark-elevated hover:border-primary/40 border border-transparent transition-colors shadow-sm text-xs font-semibold text-text-primary dark:text-text-darkPrimary"
                      >
                        <BookOpen className="w-4 h-4 text-[#145C3B] shrink-0" />
                        <span>Perpustakaan Digital</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </aside>
            </div>
          )}

          {relatedAchievements.length > 0 && (
            <div className="mt-10">
              <RelatedAchievementsSection items={relatedAchievements} />
            </div>
          )}
        </div>
      </main>

      <FooterWithSettings />

      <AchievementLightboxModal
        images={achievementDocs}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
