import { Link } from 'react-router-dom';
import { Award, BookOpen, Compass, ArrowRight, CheckCircle2 } from 'lucide-react';

export interface InstitutionalIntroProps {
  schoolName?: string;
  yearEstablished?: string;
  accreditation?: string;
  npsn?: string;
  sambutanExcerpt?: string;
  visiExcerpt?: string;
}

export const InstitutionalIntroSection = ({
  schoolName = 'MAN 2 Lombok Timur',
  yearEstablished = '2003',
  accreditation = 'A',
  npsn = '50222603',
  sambutanExcerpt,
  visiExcerpt,
}: InstitutionalIntroProps) => {
  const highlights = [
    {
      label: 'Status Akreditasi',
      value: `Peringkat ${accreditation}`,
      detail: 'Mutu kelembagaan dan pembelajaran terstandar nasional',
    },
    {
      label: 'Berdiri Sejak',
      value: `Tahun ${yearEstablished}`,
      detail: 'Mengabdi memajukan pendidikan madrasah di Wanasaba',
    },
    {
      label: 'Nomor Identitas',
      value: `NPSN ${npsn}`,
      detail: 'Naungan Kementerian Agama Kab. Lombok Timur',
    },
    {
      label: 'Kurikulum Terpadu',
      value: 'Madrasah Aliyah',
      detail: 'Keseimbangan sains, penguatan karakter, dan nilai keislaman',
    },
  ];

  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark"
      aria-labelledby="intro-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Editorial Intro Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#A7F3D0] text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Profil Kelembagaan</span>
            </div>

            <h2
              id="intro-heading"
              className="text-2xl sm:text-3xl lg:text-[2.125rem] font-heading font-extrabold text-text-primary dark:text-text-darkPrimary tracking-tight leading-tight"
            >
              Membina Generasi Berilmu, Berakhlak Mulia, & Siap Berprestasi
            </h2>

            <p className="text-sm sm:text-base text-text-secondary dark:text-text-darkSecondary leading-relaxed">
              {sambutanExcerpt ||
                `${schoolName} merupakan satuan pendidikan menengah negeri di bawah naungan Kementerian Agama Republik Indonesia yang berkomitmen menghadirkan lingkungan belajar aman, tertib, inklusif, serta relevan dengan perkembangan ilmu pengetahuan dan teknologi.`}
            </p>

            {visiExcerpt && (
              <blockquote className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark-surface border-l-4 border-[#145C3B] p-4 sm:p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#145C3B] dark:text-[#6EE7B7] mb-1">
                  Visi Madrasah
                </p>
                <p className="text-sm sm:text-[15px] font-medium text-text-primary dark:text-text-darkPrimary italic leading-relaxed">
                  &ldquo;{visiExcerpt}&rdquo;
                </p>
              </blockquote>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/page/sambutan-kepala-madrasah"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold transition-colors shadow-sm"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Sambutan Kepala</span>
              </Link>
              <Link
                to="/page/visi-misi"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-text-primary dark:text-text-darkPrimary hover:border-primary/40 hover:text-primary text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Visi &amp; Misi</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/page/sejarah"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#145C3B] dark:text-[#6EE7B7] hover:underline"
              >
                <span>Sejarah Madrasah</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Bento Credential Grid Column */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark p-5 flex flex-col justify-between transition-all hover:border-primary/35 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-text-secondary dark:text-text-darkSecondary">
                    {item.label}
                  </span>
                  {idx === 0 ? (
                    <Award className="w-5 h-5 text-[#145C3B] dark:text-[#6EE7B7] shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-[#26764F] dark:text-[#6EE7B7] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-heading font-extrabold text-[#145C3B] dark:text-[#6EE7B7] tracking-tight">
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-text-secondary dark:text-text-darkSecondary leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
