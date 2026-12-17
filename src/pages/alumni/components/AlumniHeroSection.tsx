import { ArrowDownRight, GraduationCap, HeartHandshake, Sparkles } from 'lucide-react';
import { PageBreadcrumb } from '../../../ui/components/PageBreadcrumb';
import { resolveAssetUrl } from '../../../lib/api';

export interface AlumniHeroSectionProps {
  schoolName?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  onExploreClick: () => void;
  onUpdateDataClick: () => void;
}

export const AlumniHeroSection = ({
  schoolName = 'MAN 2 Lombok Timur',
  heroTitle,
  heroSubtitle,
  heroImageUrl,
  onExploreClick,
  onUpdateDataClick,
}: AlumniHeroSectionProps) => {
  const resolvedHeroImg = heroImageUrl ? resolveAssetUrl(heroImageUrl) : '/hero-building.webp';
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#1D6B46] text-white border-b border-white/10"
      aria-labelledby="alumni-hero-title"
    >
      {/* Subtle organic architectural pattern & soft radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.85) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-[#26764F]/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-10 sm:py-14 lg:py-16">
        <div className="mb-5 sm:mb-6">
          <PageBreadcrumb items={[{ label: 'Alumni' }]} variant="dark" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-[#E8F1EA] text-xs font-semibold uppercase tracking-wider mb-4">
              <GraduationCap className="w-3.5 h-3.5 text-[#A7F3D0] shrink-0" aria-hidden="true" />
              <span>Keluarga Besar Alumni &bull; {schoolName}</span>
            </div>

            <h1
              id="alumni-hero-title"
              className="text-3xl sm:text-4xl lg:text-[3.125rem] font-heading font-extrabold tracking-tight text-white leading-[1.12]"
            >
              {heroTitle ? (
                heroTitle
              ) : (
                <>
                  Satu Almamater,
                  <span className="block text-[#A7F3D0] mt-1">Sejuta Cerita.</span>
                </>
              )}
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-base lg:text-[17px] text-[#E8F1EA]/92 leading-relaxed max-w-2xl">
              {heroSubtitle ||
                `Menyambung silaturahmi lintas angkatan lulusan ${schoolName}. Dari ruang belajar di Kecamatan Wanasaba menuju beragam pengabdian di perguruan tinggi, dunia profesi, kewirausahaan, dan pengabdian masyarakat.`}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={onUpdateDataClick}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] font-semibold text-sm sm:text-[15px] shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Perbarui Data &amp; Berbagi Kisah</span>
              </button>

              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-[15px] transition-all cursor-pointer"
              >
                <span>Kenali Jejak Alumni</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-[13px] text-[#E8F1EA]/85">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#A7F3D0]" aria-hidden="true" />
                Jejaring Resmi Berbasis Persetujuan Privasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A7F3D0]" aria-hidden="true" />
                Wadah Kolaborasi &amp; Inspirasi Generasi Madrasah
              </span>
            </div>
          </div>

          {/* Authentic Institutional Photography Frame */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-[#0B3521]">
              <div className="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/3] w-full overflow-hidden">
                <img
                  src={resolvedHeroImg}
                  alt={`Gedung utama kampus ${schoolName} di Kecamatan Wanasaba`}
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(14,68,43,0.05) 35%, rgba(14,68,43,0.88) 100%)',
                }}
              />
              <div className="relative sm:absolute sm:inset-x-0 sm:bottom-0 p-4 sm:p-5 bg-[#0E442B] sm:bg-transparent">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#A7F3D0]">
                  Titik Awal Langkah Bersama
                </p>
                <p className="mt-1 text-sm sm:text-[15px] font-heading font-semibold text-white leading-snug">
                  Kampus {schoolName}, Wanasaba &mdash; rumah kenangan dan bertumbuhnya para alumni.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
