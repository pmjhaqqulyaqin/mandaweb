import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Camera,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { resolveAssetUrl } from '../../../lib/api';
import type { AlumniAgendaItem, AlumniGalleryItem } from '../alumniContentParser';

export interface AlumniGalleryAgendaSectionProps {
  galleryItems: AlumniGalleryItem[];
  years: string[];
  agendas: AlumniAgendaItem[];
  isLoadingGallery: boolean;
  onCoordinateReunion: () => void;
}

export const AlumniGalleryAgendaSection = ({
  galleryItems,
  years,
  agendas,
  isLoadingGallery,
  onCoordinateReunion,
}: AlumniGalleryAgendaSectionProps) => {
  const [selectedYear, setSelectedYear] = useState<string>('SEMUA');
  const [lightboxItem, setLightboxItem] = useState<AlumniGalleryItem | null>(null);

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxItem]);

  const filteredGallery =
    selectedYear === 'SEMUA'
      ? galleryItems
      : galleryItems.filter((item) => item.angkatanYear === selectedYear);

  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark"
      aria-labelledby="alumni-gallery-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 lg:space-y-16">
        {/* Section 6: Jejak Angkatan & Dokumentasi Reuni */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                Jejak Angkatan &amp; Dokumentasi Reuni
              </span>
              <h2
                id="alumni-gallery-heading"
                className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary tracking-tight"
              >
                Arsip Kenangan &amp; Kebersamaan Alumni
              </h2>
            </div>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#145C3B] dark:text-[#6EE7B7] hover:underline self-start md:self-auto"
            >
              <span>Buka Galeri Madrasah Lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {years.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter tahun angkatan">
              <button
                type="button"
                onClick={() => setSelectedYear('SEMUA')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold min-h-[40px] transition-colors cursor-pointer ${
                  selectedYear === 'SEMUA'
                    ? 'bg-[#145C3B] text-white'
                    : 'bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-[#404F47] dark:text-text-darkSecondary hover:bg-[#E8F1EA]'
                }`}
              >
                Semua Dokumentasi
              </button>
              {years.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold min-h-[40px] transition-colors cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-[#145C3B] text-white'
                      : 'bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-[#404F47] dark:text-text-darkSecondary hover:bg-[#E8F1EA]'
                  }`}
                >
                  Tahun {yr}
                </button>
              ))}
            </div>
          )}

          {isLoadingGallery ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/3] rounded-2xl bg-white dark:bg-background-dark-elevated animate-pulse border border-border-light dark:border-border-dark"
                />
              ))}
            </div>
          ) : filteredGallery.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredGallery.slice(0, 6).map((item) => {
                const resolvedImg = resolveAssetUrl(item.imageUrl);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group text-left rounded-2xl overflow-hidden bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#E8F1EA]">
                      <img
                        src={resolvedImg}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <span className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-black/50 text-white flex items-center justify-center opacity-90 group-hover:bg-[#145C3B] transition-colors">
                        <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="p-4 sm:p-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#26764F] dark:text-[#6EE7B7]">
                        {item.angkatanYear ? `Dokumentasi ${item.angkatanYear}` : item.category}
                      </span>
                      <h3 className="mt-1 text-base font-heading font-bold text-[#26352D] dark:text-text-darkPrimary line-clamp-1">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-1 text-xs sm:text-sm text-[#68736C] dark:text-text-darkSecondary line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Authentic campus architectural archive when reunion albums have not yet been uploaded in CMS */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-3xl overflow-hidden bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 h-full">
                  <div className="aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#0E442B]">
                    <img
                      src="/hero-building.webp"
                      alt="Bangunan kampus MAN 2 Lombok Timur"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#0E442B]">
                    <img
                      src="/hero-bg.png"
                      alt="Suasana halaman lingkungan MAN 2 Lombok Timur"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-7 flex flex-col justify-between shadow-sm">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#A7F3D0] text-xs font-bold uppercase tracking-wider">
                    Arsip Kampus &amp; Reuni
                  </span>
                  <h3 className="mt-3 text-lg sm:text-xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                    Dokumentasi Reuni Angkatan Dapat Ditambahkan Melalui CMS
                  </h3>
                  <p className="mt-2.5 text-sm text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                    Saat ini belum ada foto kegiatan reuni/pelepasan berlabel alumni di Galeri CMS.
                    Foto lingkungan kampus asli MAN 2 Lombok Timur ditampilkan sebagai ruang arsip
                    hingga koordinator angkatan atau Humas mengunggah dokumentasi reuni resmi.
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-border-light dark:border-border-dark flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onCoordinateReunion}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>Ajukan Koordinasi Reuni</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <Link
                    to="/gallery"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary hover:bg-[#E8F1EA] transition-colors"
                  >
                    Lihat Galeri Sekolah
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Section 8: Agenda & Temu Alumni */}
        <div>
          <div className="mb-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
              <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
              Agenda &amp; Temu Alumni
            </span>
            <h3 className="mt-2 text-xl sm:text-2xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary">
              Jadwal Pertemuan &amp; Koordinasi Silaturahmi
            </h3>
          </div>

          {agendas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {agendas.map((agenda) => (
                <article
                  key={agenda.id}
                  className="rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-3 py-1 rounded-lg bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#A7F3D0] text-xs font-bold">
                      {agenda.dateText}
                    </span>
                    <h4 className="mt-3 text-lg font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                      {agenda.title}
                    </h4>
                    {agenda.location && (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#68736C] dark:text-text-darkSecondary">
                        <MapPin className="w-3.5 h-3.5 text-[#26764F]" aria-hidden="true" />
                        <span>{agenda.location}</span>
                      </p>
                    )}
                    <p className="mt-2.5 text-sm text-[#404F47] dark:text-text-darkSecondary leading-relaxed">
                      {agenda.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
              <div className="max-w-2xl">
                <h4 className="text-lg sm:text-xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                  Belum Ada Jadwal Temu Alumni Terbuka dalam Waktu Dekat
                </h4>
                <p className="mt-2 text-sm sm:text-[15px] text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                  Apabila angkatan Anda berencana menyelenggarakan temu kangen, bakti sosial di
                  madrasah, atau kunjungan berbagi motivasi bersama siswa, silakan kirimkan
                  usulan jadwal melalui formulir di bawah ini agar dapat dikoordinasikan bersama
                  Tim Humas.
                </p>
              </div>
              <button
                type="button"
                onClick={onCoordinateReunion}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-semibold transition-colors shrink-0 cursor-pointer"
              >
                <span>Koordinasikan Agenda Reuni</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-white dark:bg-background-dark-elevated shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={resolveAssetUrl(lightboxItem.imageUrl)}
                alt={lightboxItem.title}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#26764F] dark:text-[#6EE7B7]">
                {lightboxItem.angkatanYear
                  ? `Dokumentasi ${lightboxItem.angkatanYear}`
                  : lightboxItem.category}
              </p>
              <h4 className="mt-1 text-lg font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                {lightboxItem.title}
              </h4>
              {lightboxItem.description && (
                <p className="mt-1.5 text-sm text-[#68736C] dark:text-text-darkSecondary">
                  {lightboxItem.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
