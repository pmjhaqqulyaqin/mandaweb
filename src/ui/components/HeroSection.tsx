import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Award, GraduationCap, BookOpen } from 'lucide-react';

export interface HeroSectionProps {
  logoUrl?: string;
  schoolName?: string;
  subtitle?: string;
  description?: string;
  accreditation?: string;
  ppdbActive?: boolean;
  mode?: 'animation' | 'slider';
  sliderImages?: string[];
  sliderDuration?: number;
}

export const HeroSection = ({
  logoUrl,
  schoolName = 'MAN 2 LOMBOK TIMUR',
  subtitle = 'Madrasah Hebat Berprestasi',
  description = 'Madrasah Aliyah Negeri di Kecamatan Wanasaba, Kabupaten Lombok Timur yang menanamkan keunggulan akademik, akhlakul karimah, dan kesiapan masa depan peserta didik.',
  accreditation = 'A',
  ppdbActive = true,
  mode = 'animation',
  sliderImages = [],
  sliderDuration = 8,
}: HeroSectionProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    const timeTimer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timeTimer);
  }, []);

  useEffect(() => {
    if (mode === 'slider' && sliderImages.length > 1) {
      const slideTimer = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % sliderImages.length);
      }, sliderDuration * 1000);
      return () => clearInterval(slideTimer);
    }
  }, [mode, sliderImages.length, sliderDuration]);

  // Deterministic star coordinates (avoids impure Math.random on every render)
  const stars = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        size: ((i * 7) % 3) + 1,
        top: ((i * 37) % 92) + 3,
        left: ((i * 53) % 96) + 2,
        delay: (i % 5) * 0.9,
        duration: 2.5 + (i % 4),
      })),
    []
  );

  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  const sunriseMinutes = 6 * 60;
  const sunsetMinutes = 18 * 60;
  const totalDaylightMinutes = sunsetMinutes - sunriseMinutes;
  const isDaytime = timeInMinutes >= sunriseMinutes && timeInMinutes < sunsetMinutes;

  let sunLeft = '50%';
  let sunTop = '100%';
  if (isDaytime) {
    const dayProgress = (timeInMinutes - sunriseMinutes) / totalDaylightMinutes;
    sunLeft = `${5 + dayProgress * 90}%`;
    const normalizedX = (dayProgress - 0.5) * 2;
    sunTop = `${normalizedX * normalizedX * 85 + 15}%`;
  }

  let moonLeft = '50%';
  let moonTop = '100%';
  if (!isDaytime) {
    const nightTimeMinutes =
      hours >= 18 ? timeInMinutes - sunsetMinutes : timeInMinutes + (24 * 60 - sunsetMinutes);
    const nightProgress = nightTimeMinutes / (1440 - totalDaylightMinutes);
    moonLeft = `${5 + nightProgress * 90}%`;
    const normalizedNX = (nightProgress - 0.5) * 2;
    moonTop = `${normalizedNX * normalizedNX * 85 + 15}%`;
  }

  const getHijriDay = (date: Date): number => {
    try {
      const formatter = new Intl.DateTimeFormat('en-US-u-ca-islamic', { day: 'numeric' });
      return parseInt(formatter.format(date), 10) || 15;
    } catch {
      return date.getDate() % 30 || 15;
    }
  };

  const hijriDay = getHijriDay(currentTime);
  let moonShadow = '';
  let dropShadowFilter = 'drop-shadow(0 0 25px rgba(255,255,255,0.4))';
  if (!isDaytime) {
    const moonBaseSize = 50;
    let rawOffset =
      hijriDay <= 15
        ? -Math.pow((hijriDay - 1) / 14, 1.5) * moonBaseSize
        : Math.pow((30 - hijriDay) / 15, 1.5) * moonBaseSize;
    if (hijriDay === 14 || hijriDay === 15) {
      rawOffset = hijriDay === 14 ? -moonBaseSize : moonBaseSize;
    }
    moonShadow = `inset ${rawOffset}px 0px 2px 0px #E6E8E3, inset ${rawOffset * 1.05}px 0px 6px -2px #FFF`;
    const exposure = Math.abs(rawOffset / moonBaseSize);
    dropShadowFilter = `drop-shadow(0 0 ${8 + exposure * 25}px rgba(210, 230, 255, ${0.2 + exposure * 0.4}))`;
  }

  const getSkyGradient = () => {
    if (isDaytime) {
      if (hours < 9) return 'from-orange-200 via-sky-300 to-sky-400';
      if (hours > 15) return 'from-sky-400 via-orange-300 to-orange-400';
      return 'from-sky-300 via-sky-400 to-emerald-500';
    }
    return 'from-[#071D12] via-[#0B2C1B] to-[#113D27]';
  };

  const isAnimation = mode === 'animation' || sliderImages.length === 0;
  const activeSlides = sliderImages.length > 0 ? sliderImages : ['/hero-building.webp'];

  const goPrevSlide = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const goNextSlide = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % activeSlides.length);
  };

  return (
    <section
      className="relative overflow-hidden w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] flex items-end bg-[#092819]"
      aria-label="Sorotan Utama Madrasah"
    >
      {/* Background Layer: Authentic Slider Photography or Animated Madrasah Building */}
      {!isAnimation ? (
        <div className="absolute inset-0 z-[1] bg-[#092819]">
          {activeSlides.map((img, idx) => (
            <img
              key={`${img}-${idx}`}
              src={img}
              alt={`${schoolName} — Dokumentasi ${idx + 1}`}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out"
              style={{ opacity: currentSlideIndex === idx ? 1 : 0 }}
            />
          ))}
          {/* Multi-layered Institutional Scrim for WCAG AA Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#072013]/95 via-[#0B2E1C]/65 to-[#072013]/25 z-[2] pointer-events-none" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#072013]/88 via-[#0B2E1C]/48 to-transparent z-[2] pointer-events-none" />
        </div>
      ) : (
        <>
          <div className={`absolute top-0 left-0 w-full h-[55%] z-[1] bg-gradient-to-b ${getSkyGradient()} transition-colors duration-1000`} />
          <div className="absolute top-0 left-0 w-full h-[45%] z-[2] overflow-hidden pointer-events-none">
            {!isDaytime && (
              <div className="absolute inset-0 z-[1] opacity-70">
                {stars.map((s) => (
                  <div
                    key={s.id}
                    className="absolute bg-white rounded-full animate-pulse blur-[0.5px]"
                    style={{
                      width: `${s.size}px`,
                      height: `${s.size}px`,
                      top: `${s.top}%`,
                      left: `${s.left}%`,
                      animationDelay: `${s.delay}s`,
                      animationDuration: `${s.duration}s`,
                    }}
                  />
                ))}
              </div>
            )}
            <div
              className="absolute z-[2] pointer-events-none transition-all duration-[2000ms] ease-out flex items-center justify-center -translate-x-1/2"
              style={{
                top: isDaytime ? sunTop : moonTop,
                left: isDaytime ? sunLeft : moonLeft,
                opacity: isDaytime ? (sunTop.includes('100%') ? 0 : 1) : moonTop.includes('100%') ? 0 : 1,
              }}
            >
              {isDaytime ? (
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#FFD966] shadow-[0_0_32px_rgba(255,217,102,0.85)]" />
              ) : (
                <div
                  className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-transparent overflow-hidden"
                  style={{ boxShadow: moonShadow, filter: dropShadowFilter }}
                />
              )}
            </div>
          </div>
          <div className="absolute top-0 left-0 w-full h-[55%] z-[3] pointer-events-none overflow-hidden">
            <div
              className="absolute inset-0 bg-no-repeat opacity-60 mix-blend-overlay bg-[length:auto_100%] md:bg-cover bg-bottom animate-pan-slow md:animate-none"
              style={{ backgroundImage: "url('/Gambar Langit manda.webp')" }}
            />
          </div>
          <div
            className={`absolute inset-0 bg-no-repeat z-[5] transition-opacity duration-1000 ${
              isDaytime ? 'opacity-100' : 'opacity-65 brightness-75'
            } bg-[length:auto_100%] md:bg-cover bg-bottom animate-pan-slow md:animate-none`}
            style={{ backgroundImage: "url('/hero-building.webp')" }}
          />
          <div className="absolute inset-0 z-[6] bg-gradient-to-t from-[#072013]/95 via-[#0B2E1C]/62 to-transparent pointer-events-none" />
          <div className="hidden lg:block absolute inset-0 z-[6] bg-gradient-to-r from-[#072013]/85 via-[#0B2E1C]/45 to-transparent pointer-events-none" />
        </>
      )}

      {/* Foreground Institutional Hero Content */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 sm:pb-14 lg:pb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            {/* Institutional Trust Eyebrow Badge */}
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold text-[#E8F1EA] mb-4 sm:mb-5">
              <Award className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" aria-hidden="true" />
              <span>Kementerian Agama RI</span>
              {accreditation && (
                <>
                  <span className="text-white/40">•</span>
                  <span className="text-[#A7F3D0] font-bold">Terakreditasi {accreditation}</span>
                </>
              )}
            </div>

            {/* Identity Lockup */}
            <div className="flex items-center gap-3.5 sm:gap-4 mb-3">
              {logoUrl && (
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/95 p-1.5 shadow-lg shrink-0 flex items-center justify-center">
                  <img src={logoUrl} alt={`Logo ${schoolName}`} className="w-full h-full object-contain" />
                </div>
              )}
              <div>
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#A7F3D0]">
                  {subtitle}
                </p>
                <h1 className="font-heading font-extrabold text-2xl sm:text-4xl lg:text-[2.85rem] text-white tracking-tight leading-[1.12] mt-0.5">
                  {schoolName}
                </h1>
              </div>
            </div>

            <p className="mt-3 sm:mt-4 text-sm sm:text-base lg:text-[17px] text-[#E8F1EA]/90 leading-relaxed max-w-xl">
              {description}
            </p>

            {/* Primary Institutional CTAs */}
            <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:items-center gap-3">
              <Link
                to="/page/sambutan-kepala-madrasah"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] font-heading font-bold text-sm shadow-lg transition-all hover:-translate-y-0.5"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Profil Madrasah</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                to={ppdbActive ? '/ppdb' : '/page/layanan'}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-xl bg-[#145C3B]/85 hover:bg-[#26764F] backdrop-blur-md border border-white/25 text-white font-heading font-bold text-sm shadow-lg transition-all hover:-translate-y-0.5"
              >
                <GraduationCap className="w-4 h-4 shrink-0 text-[#A7F3D0]" aria-hidden="true" />
                <span>{ppdbActive ? 'Info SIMPMB / PPDB' : 'Layanan SALAM MANDA'}</span>
              </Link>
            </div>
          </div>

          {/* Subtle Slider Controls (only when slider mode has multiple real images) */}
          {!isAnimation && activeSlides.length > 1 && (
            <div className="flex items-center gap-3 self-start lg:self-end bg-black/30 backdrop-blur-md border border-white/15 rounded-2xl px-3 py-2">
              <button
                type="button"
                onClick={goPrevSlide}
                aria-label="Foto latar sebelumnya"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/90 hover:bg-white/15 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih foto latar">
                {activeSlides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Foto ${idx + 1}`}
                    aria-selected={currentSlideIndex === idx}
                    onClick={() => setCurrentSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentSlideIndex === idx ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goNextSlide}
                aria-label="Foto latar berikutnya"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/90 hover:bg-white/15 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
