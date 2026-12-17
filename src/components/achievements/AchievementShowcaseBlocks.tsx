import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Images,
  MapPin,
  Newspaper,
  Sparkles,
  Tag,
  Trophy,
  User,
  UserCheck,
  X,
  ArrowRight,
  ZoomIn,
} from 'lucide-react';
import {
  type AchievementGalleryImage,
  type AchievementItem,
  resolveAchievementCover,
  resolveAchievementHref,
} from '../../lib/services/achievements';
import { resolveAssetUrl } from '../../lib/api';

export function formatAchievementDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function getLevelBadgeStyle(level?: string): string {
  const lower = (level || '').toLowerCase();
  if (lower.includes('internasional')) {
    return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-700/60';
  }
  if (lower.includes('nasional')) {
    return 'bg-emerald-100 text-[#0E442B] border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700/60';
  }
  if (lower.includes('provinsi')) {
    return 'bg-[#E8F1EA] text-[#145C3B] border-[#26764F]/30 dark:bg-[#145C3B]/40 dark:text-[#A7F3D0] dark:border-emerald-700/50';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
}

/* ── Accessible Achievement Documentation Lightbox Modal ─────────────────────── */

interface AchievementLightboxModalProps {
  images: AchievementGalleryImage[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const AchievementLightboxModal: React.FC<AchievementLightboxModalProps> = ({
  images,
  index,
  onClose,
  onChangeIndex,
}) => {
  const total = images.length;
  const active = index !== null && index >= 0 && index < total ? images[index] : null;

  const goPrev = useCallback(() => {
    if (index === null || total <= 1) return;
    onChangeIndex(index === 0 ? total - 1 : index - 1);
  }, [index, total, onChangeIndex]);

  const goNext = useCallback(() => {
    if (index === null || total <= 1) return;
    onChangeIndex(index === total - 1 ? 0 : index + 1);
  }, [index, total, onChangeIndex]);

  useEffect(() => {
    if (index === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, onClose, goPrev, goNext]);

  if (!active || index === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri dokumentasi prestasi"
      onClick={onClose}
    >
      <div className="flex items-center justify-between text-white max-w-6xl w-full mx-auto">
        <span className="text-xs sm:text-sm font-semibold px-3 py-1 rounded-full bg-white/15 border border-white/20">
          Foto {index + 1} / {total}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau foto"
          className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-3 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {total > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Foto sebelumnya"
            className="hidden sm:flex w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white items-center justify-center mr-3 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div className="relative max-h-[75vh] max-w-full flex items-center justify-center">
          <img
            src={resolveAssetUrl(active.url)}
            alt={active.caption || `Dokumentasi prestasi ke-${index + 1}`}
            className="max-h-[74vh] max-w-full w-auto object-contain rounded-2xl shadow-2xl"
          />
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Foto berikutnya"
            className="hidden sm:flex w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white items-center justify-center ml-3 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      <div
        className="max-w-3xl w-full mx-auto text-center space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {active.caption && (
          <p className="text-sm sm:text-base text-white/95 font-medium leading-relaxed px-2">
            {active.caption}
          </p>
        )}
        {total > 1 && (
          <div className="flex sm:hidden items-center justify-center gap-4">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto sebelumnya"
              className="px-4 py-2.5 rounded-xl bg-white/15 text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Sebelumnya
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Foto berikutnya"
              className="px-4 py-2.5 rounded-xl bg-white/15 text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              Berikutnya <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Structured Metadata Box ("Informasi Prestasi") ────────────────────────── */

export const AchievementInfoCard: React.FC<{ item: AchievementItem; title?: string }> = ({
  item,
  title = 'Informasi Capaian & Kompetisi',
}) => {
  const dateDisplay = formatAchievementDate(item.eventDate);
  const rows: { label: string; value: string; icon: React.ReactNode }[] = [
    item.rankAward
      ? { label: 'Peringkat / Penghargaan', value: item.rankAward, icon: <Trophy className="w-4 h-4" /> }
      : null,
    item.competitionName
      ? { label: 'Nama Kompetisi', value: item.competitionName, icon: <Award className="w-4 h-4" /> }
      : null,
    item.level
      ? { label: 'Tingkat Kompetisi', value: item.level, icon: <Sparkles className="w-4 h-4" /> }
      : null,
    item.year
      ? { label: 'Tahun Pelaksanaan', value: String(item.year), icon: <Calendar className="w-4 h-4" /> }
      : null,
    item.participantName
      ? { label: 'Peserta / Tim', value: item.participantName, icon: <User className="w-4 h-4" /> }
      : null,
    item.participantClass
      ? { label: 'Kelas / Angkatan', value: item.participantClass, icon: <GraduationCap className="w-4 h-4" /> }
      : null,
    item.category
      ? { label: 'Kategori Lomba', value: item.category, icon: <Tag className="w-4 h-4" /> }
      : null,
    item.coachName
      ? { label: 'Guru Pembimbing', value: item.coachName, icon: <UserCheck className="w-4 h-4" /> }
      : null,
    item.organizer
      ? { label: 'Penyelenggara', value: item.organizer, icon: <Building2 className="w-4 h-4" /> }
      : null,
    dateDisplay || item.location
      ? {
          label: 'Tanggal & Lokasi',
          value: [dateDisplay, item.location].filter(Boolean).join(' • '),
          icon: <MapPin className="w-4 h-4" />,
        }
      : null,
  ].filter(Boolean) as { label: string; value: string; icon: React.ReactNode }[];

  if (rows.length === 0) return null;

  return (
    <section
      aria-label={title}
      className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-[#145C3B]/15 dark:border-border-dark p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-border-light dark:border-border-dark">
        <div className="w-8 h-8 rounded-xl bg-[#145C3B] text-white flex items-center justify-center shrink-0">
          <Trophy className="w-4 h-4" aria-hidden="true" />
        </div>
        <h2 className="font-heading font-extrabold text-sm sm:text-base text-text-primary dark:text-text-darkPrimary">
          {title}
        </h2>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark"
          >
            <span className="mt-0.5 text-[#145C3B] dark:text-[#6EE7B7] shrink-0" aria-hidden="true">
              {row.icon}
            </span>
            <div className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary dark:text-text-darkSecondary">
                {row.label}
              </dt>
              <dd className="text-sm font-bold text-text-primary dark:text-text-darkPrimary mt-0.5 break-words">
                {row.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
};

/* ── Achievement Documentation Gallery Section ─────────────────────────────── */

export const AchievementDocumentationGallery: React.FC<{
  images: AchievementGalleryImage[];
  onOpenLightbox: (index: number) => void;
  title?: string;
}> = ({ images, onOpenLightbox, title = 'Dokumentasi Prestasi' }) => {
  if (!images || images.length === 0) return null;

  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading font-extrabold text-lg sm:text-xl text-text-primary dark:text-text-darkPrimary flex items-center gap-2.5">
          <Images className="w-5 h-5 text-[#145C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <span className="text-xs font-semibold text-text-secondary dark:text-text-darkSecondary">
          {images.length} foto • Klik untuk perbesar
        </span>
      </div>

      <div
        className={`grid gap-4 ${
          images.length === 1
            ? 'grid-cols-1 max-w-2xl'
            : images.length === 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {images.map((img, idx) => (
          <button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => onOpenLightbox(idx)}
            aria-label={`Perbesar foto dokumentasi ${idx + 1}${img.caption ? `: ${img.caption}` : ''}`}
            className="group relative text-left rounded-2xl overflow-hidden bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm hover:shadow-md hover:border-[#26764F]/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B]"
          >
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#E8F1EA] dark:bg-slate-900">
              <img
                src={resolveAssetUrl(img.url)}
                alt={img.caption || `Dokumentasi prestasi ke-${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
              />
              <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold backdrop-blur-sm">
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                Perbesar
              </span>
            </div>
            {img.caption && (
              <div className="p-3">
                <p className="text-xs sm:text-sm font-medium text-text-primary dark:text-text-darkPrimary line-clamp-2 leading-snug">
                  {img.caption}
                </p>
              </div>
            )}
          </button>
        ))}
      </div>
    </section>
  );
};

/* ── Editorial Clickable Achievement Showcase Card (Single Target URL) ─────── */

export const AchievementShowcaseCard: React.FC<{
  item: AchievementItem;
  variant?: 'featured' | 'horizontal' | 'grid';
}> = ({ item, variant = 'grid' }) => {
  const href = resolveAchievementHref(item);
  const cover = resolveAchievementCover(item);
  const ctaLabel = item.hasActiveNews ? 'Baca Liputan Berita' : 'Baca Selengkapnya';
  const ariaLabel = `${item.title} — ${item.rankAward} (${item.competitionName}, ${item.year}). ${ctaLabel}`;

  const badges = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-700/60">
        <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{item.rankAward}</span>
      </span>
      {item.level && (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold ${getLevelBadgeStyle(item.level)}`}>
          {item.level}
        </span>
      )}
      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-800 border border-border-light dark:border-border-dark text-xs font-semibold text-text-secondary dark:text-text-darkSecondary">
        {item.year}
      </span>
    </div>
  );

  const imageFrame = (aspectClass: string) => (
    <div className={`relative ${aspectClass} overflow-hidden bg-[#E8F1EA] dark:bg-slate-900 shrink-0`}>
      {cover ? (
        <img
          src={cover}
          alt={`${item.title} — ${item.competitionName}`}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0E442B] to-[#26764F] text-white/90 p-6">
          <Trophy className="w-12 h-12 text-amber-200 mb-2" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
            {item.category}
          </span>
        </div>
      )}
      {item.hasActiveNews && (
        <span className="hidden sm:inline-flex items-center gap-1 absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#145C3B]/90 text-white text-[11px] font-semibold backdrop-blur-sm shadow-sm">
          <Newspaper className="w-3 h-3" aria-hidden="true" />
          Berita Terhubung
        </span>
      )}
    </div>
  );

  if (variant === 'featured') {
    return (
      <Link
        to={href}
        aria-label={ariaLabel}
        className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm hover:shadow-xl hover:border-[#26764F]/40 hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B] focus-visible:ring-offset-2"
      >
        <div className="lg:col-span-7">{imageFrame('aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px]')}</div>
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                Sorotan Prestasi • {item.category}
              </span>
            </div>
            {badges}
            <h2 className="text-xl sm:text-2xl lg:text-[1.7rem] font-heading font-extrabold text-text-primary dark:text-text-darkPrimary group-hover:text-[#145C3B] dark:group-hover:text-[#6EE7B7] transition-colors leading-snug">
              {item.title}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#145C3B] dark:text-[#A7F3D0]">
              {item.competitionName}
              {item.participantName ? ` • ${item.participantName}${item.participantClass ? ` (${item.participantClass})` : ''}` : ''}
            </p>
            {item.summary && (
              <p className="text-sm text-text-secondary dark:text-text-darkSecondary leading-relaxed line-clamp-3">
                {item.summary}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-border-light dark:border-border-dark flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7]">
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link
        to={href}
        aria-label={ariaLabel}
        className="group flex flex-col sm:flex-row rounded-2xl overflow-hidden bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm hover:shadow-lg hover:border-[#26764F]/40 hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B] focus-visible:ring-offset-2"
      >
        <div className="sm:w-52 md:w-56 shrink-0">{imageFrame('aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[195px]')}</div>
        <div className="flex-1 p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            {badges}
            <h3 className="text-base sm:text-lg font-heading font-extrabold text-text-primary dark:text-text-darkPrimary group-hover:text-[#145C3B] dark:group-hover:text-[#6EE7B7] transition-colors leading-snug line-clamp-2">
              {item.title}
            </h3>
            <p className="text-xs font-semibold text-text-secondary dark:text-text-darkSecondary line-clamp-1">
              {item.competitionName}
              {item.participantName ? ` • ${item.participantName}` : ''}
            </p>
            {item.summary && (
              <p className="text-xs sm:text-sm text-text-secondary dark:text-text-darkSecondary line-clamp-2 leading-relaxed">
                {item.summary}
              </p>
            )}
          </div>
          <div className="pt-2 flex items-center justify-between text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7]">
            <span className="inline-flex items-center gap-1.5">
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={href}
      aria-label={ariaLabel}
      className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm hover:shadow-lg hover:border-[#26764F]/40 hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B] focus-visible:ring-offset-2 h-full"
    >
      {imageFrame('aspect-[16/10] w-full')}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {badges}
          <h3 className="text-base sm:text-lg font-heading font-extrabold text-text-primary dark:text-text-darkPrimary group-hover:text-[#145C3B] dark:group-hover:text-[#6EE7B7] transition-colors leading-snug line-clamp-2">
            {item.title}
          </h3>
          <p className="text-xs font-semibold text-[#26764F] dark:text-[#A7F3D0] line-clamp-1">
            {item.competitionName}
          </p>
          {item.participantName && (
            <p className="text-xs text-text-secondary dark:text-text-darkSecondary line-clamp-1">
              Peserta: {item.participantName}
              {item.participantClass ? ` (${item.participantClass})` : ''}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-border-light dark:border-border-dark flex items-center justify-between text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7]">
          <span>{item.category}</span>
          <span className="inline-flex items-center gap-1.5">
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};

/* ── Related Achievements Section ──────────────────────────────────────────── */

export const RelatedAchievementsSection: React.FC<{
  items: AchievementItem[];
  heading?: string;
}> = ({ items, heading = 'Prestasi Terkait Lainnya' }) => {
  if (!items || items.length === 0) return null;

  return (
    <section aria-labelledby="related-achievements-heading" className="pt-8 border-t border-border-light dark:border-border-dark space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2
          id="related-achievements-heading"
          className="text-xl sm:text-2xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary flex items-center gap-2.5"
        >
          <Trophy className="w-5 h-5 text-[#145C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
          <span>{heading}</span>
        </h2>
        <Link
          to="/prestasi"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline self-start sm:self-auto"
        >
          <span>Lihat Semua Prestasi</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.slice(0, 3).map((rel) => (
          <AchievementShowcaseCard key={rel.id} item={rel} variant="grid" />
        ))}
      </div>
    </section>
  );
};
