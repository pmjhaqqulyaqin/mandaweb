import { Link } from 'react-router-dom';
import {
  Sparkles,
  FileDown,
  GraduationCap,
  ExternalLink,
  ArrowRight,
  Globe,
  ClipboardCheck,
  BookOpen,
} from 'lucide-react';

export interface DigitalServicesShowcaseProps {
  relatedWebsites?: { label: string; url: string }[];
  ppdbActive?: boolean;
  ppdbTitle?: string;
}

export const DigitalServicesShowcase = ({
  relatedWebsites = [],
  ppdbActive = true,
  ppdbTitle = 'SIMPMB',
}: DigitalServicesShowcaseProps) => {
  const defaultPortals = [
    { label: 'Perpustakaan Manda', url: 'https://perpus.mandualotim.sch.id/' },
    { label: 'Elearning', url: 'https://elearning.mandualotim.sch.id/' },
    { label: 'Raport Digital', url: 'https://rdm.mandualotim.sch.id/' },
    { label: 'Laporan Kinerja Harian', url: 'https://lapkin.mandualotim.sch.id/login' },
  ];

  const portals = relatedWebsites.length > 0 ? relatedWebsites : defaultPortals;

  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark"
      aria-labelledby="digital-services-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Primary Feature Card: SALAM MANDA & SIMPMB */}
          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#1D6B46] text-white p-6 sm:p-8 flex flex-col justify-between shadow-lg relative overflow-hidden">
            <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[#A7F3D0] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Layanan Publik &amp; Administrasi
              </span>

              <h2
                id="digital-services-heading"
                className="mt-4 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight leading-tight"
              >
                SALAM MANDA &amp; Layanan Madrasah Terpadu
              </h2>

              <p className="mt-3 text-sm sm:text-[15px] text-[#E8F1EA]/90 leading-relaxed max-w-xl">
                Akses informasi persyaratan surat keterangan siswa, legalisir online alumni, izin penelitian, magang, buku tamu, pengaduan masyarakat, hingga unduhan dokumen resmi.
              </p>
            </div>

            <div className="relative z-10 mt-6 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Link
                to="/page/layanan"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] text-xs sm:text-sm font-bold transition-colors shadow-sm"
              >
                <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Buka Layanan</span>
              </Link>
              <Link
                to="/page/unduhan"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pusat Unduhan</span>
              </Link>
              <Link
                to="/ppdb"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#26764F] hover:bg-[#1E6140] border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <GraduationCap className="w-4 h-4 shrink-0 text-[#A7F3D0]" aria-hidden="true" />
                <span>{ppdbActive ? ppdbTitle : 'Info PPDB'}</span>
              </Link>
            </div>
          </div>

          {/* Right Panel: Related Portals Grid */}
          <div className="lg:col-span-6 rounded-3xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                    Ekosistem Digital Madrasah
                  </p>
                  <h3 className="mt-1 text-xl font-heading font-bold text-text-primary dark:text-text-darkPrimary">
                    Portal Aplikasi &amp; Sumber Belajar
                  </h3>
                </div>
                <Globe className="w-6 h-6 text-[#145C3B]/70 dark:text-[#6EE7B7]/70 shrink-0" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {portals.map((site, i) => {
                  const hasValidUrl = Boolean(site.url && site.url !== '#');
                  return hasValidUrl ? (
                    <a
                      key={`${site.label}-${i}`}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-4 flex items-center justify-between gap-3 hover:border-primary/40 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#6EE7B7] flex items-center justify-center shrink-0">
                          <BookOpen className="w-4.5 h-4.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-heading font-bold text-text-primary dark:text-text-darkPrimary truncate group-hover:text-primary dark:group-hover:text-[#6EE7B7]">
                            {site.label}
                          </p>
                          <p className="text-[11px] text-text-secondary dark:text-text-darkSecondary">
                            Buka portal eksternal
                          </p>
                        </div>
                      </div>
                      <ExternalLink
                        className="w-4 h-4 text-text-secondary group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : null;
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border-light dark:border-border-dark flex items-center justify-between text-xs text-text-secondary dark:text-text-darkSecondary">
              <span>Layanan digital terintegrasi untuk civitas akademika</span>
              <Link
                to="/page/tim-pengembang"
                className="inline-flex items-center gap-1 font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline shrink-0"
              >
                <span>Tim Pengembang</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
