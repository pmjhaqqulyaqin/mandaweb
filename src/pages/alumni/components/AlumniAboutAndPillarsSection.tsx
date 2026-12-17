import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  FileCheck2,
  Quote,
  Users,
} from 'lucide-react';
import SafeHtml from '../../../components/SafeHtml';
import type { VerifiedAlumniMetric } from '../alumniContentParser';

export interface AlumniAboutAndPillarsSectionProps {
  schoolName?: string;
  aboutHtml: string;
  hasCustomAbout: boolean;
  metrics: VerifiedAlumniMetric[];
  onGoToSubmission: () => void;
}

const PILLARS = [
  {
    number: '01',
    icon: Users,
    title: 'Silaturahmi Lintas Angkatan',
    description:
      'Menghubungkan alumni dari angkatan terdahulu hingga lulusan terbaru dalam satu komunikasi resmi bersama almamater.',
  },
  {
    number: '02',
    icon: Compass,
    title: 'Jejak Studi & Pengabdian',
    description:
      'Mendokumentasikan perjalanan lulusan di perguruan tinggi, dunia kerja, wirausaha, dan pengabdian sosial secara terverifikasi.',
  },
  {
    number: '03',
    icon: Award,
    title: 'Keteladanan untuk Adik Kelas',
    description:
      'Membuka ruang berbagi pengalaman, informasi beasiswa, serta orientasi kampus bagi peserta didik aktif madrasah.',
  },
  {
    number: '04',
    icon: BookOpen,
    title: 'Rekam Sejarah Madrasah',
    description:
      'Merawat arsip kebersamaan, kisah inspiratif, dan dokumentasi kegiatan yang dikurasi melalui portal resmi madrasah.',
  },
];

export const AlumniAboutAndPillarsSection = ({
  schoolName = 'MAN 2 Lombok Timur',
  aboutHtml,
  hasCustomAbout,
  metrics,
  onGoToSubmission,
}: AlumniAboutAndPillarsSectionProps) => {
  const hasVerifiedMetrics = metrics.length > 0;

  return (
    <section
      id="tentang-alumni"
      className="py-12 sm:py-16 lg:py-20 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark"
      aria-labelledby="about-alumni-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-16">
        {/* Section 2: Editorial Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
              <span className="w-6 h-0.5 bg-[#145C3B] dark:bg-[#6EE7B7]" aria-hidden="true" />
              Tentang Komunitas Alumni
            </span>

            <h2
              id="about-alumni-heading"
              className="mt-3 text-2xl sm:text-3xl lg:text-[2.125rem] font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary leading-tight tracking-tight"
            >
              Menjaga Ikatan Ilmu, Akhlak, dan Pengabdian Setelah Kelulusan
            </h2>

            {hasCustomAbout ? (
              <div className="mt-5 prose prose-sm sm:prose-base max-w-none text-[#404F47] dark:text-text-darkSecondary prose-headings:font-heading prose-headings:text-[#26352D] dark:prose-headings:text-text-darkPrimary prose-a:text-[#145C3B]">
                <SafeHtml content={aboutHtml} />
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-[15px] sm:text-base text-[#404F47] dark:text-text-darkSecondary leading-relaxed">
                <p>
                  Lulusan {schoolName} tumbuh dalam tradisi pendidikan yang memadukan
                  kedalaman ilmu pengetahuan, kedisiplinan, serta akhlakul karimah. Setelah
                  menyelesaikan masa belajar di madrasah, para alumni melangkah menuju perguruan
                  tinggi negeri maupun swasta, dunia pendidikan, kewirausahaan, sektor publik,
                  serta pengabdian di tengah masyarakat.
                </p>
                <p>
                  Halaman Alumni ini hadir bukan sebagai sekadar daftar nama, melainkan ruang
                  editorial bersama untuk merawat komunikasi antara alumni lintas generasi dengan
                  almamater, berbagi cerita inspiratif yang telah terkurasi, serta membuka jalan
                  kontribusi bagi peserta didik yang sedang belajar hari ini.
                </p>
              </div>
            )}

            <blockquote className="mt-6 pl-5 py-2 border-l-4 border-[#145C3B] dark:border-[#6EE7B7] bg-white/80 dark:bg-background-dark-elevated rounded-r-2xl pr-4">
              <div className="flex items-start gap-2.5">
                <Quote
                  className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-[15px] font-medium italic text-[#26352D] dark:text-text-darkPrimary leading-relaxed">
                  Jarak dan waktu boleh membawa langkah alumni ke berbagai daerah, tetapi nilai
                  keteladanan dari madrasah akan selalu menjadi benang merah yang menyatukan.
                </p>
              </div>
            </blockquote>
          </div>

          {/* Companion Institutional Box */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-7 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                Keterhubungan Resmi
              </p>
              <h3 className="mt-2 text-lg sm:text-xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                Dua Jalur Utama untuk Lulusan
              </h3>
              <p className="mt-2 text-sm text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                Sesuaikan kebutuhan Anda sebagai lulusan {schoolName}, baik untuk silaturahmi
                jejak karier maupun urusan administrasi dokumen kelulusan.
              </p>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={onGoToSubmission}
                  className="w-full text-left p-4 rounded-2xl bg-[#E8F1EA]/80 hover:bg-[#E8F1EA] dark:bg-[#145C3B]/20 dark:hover:bg-[#145C3B]/30 border border-[#145C3B]/15 transition-colors flex items-center justify-between gap-3 cursor-pointer min-h-[48px]"
                >
                  <div>
                    <p className="text-sm font-heading font-bold text-[#145C3B] dark:text-[#A7F3D0]">
                      Pembaruan Data &amp; Kontribusi Alumni
                    </p>
                    <p className="text-xs text-[#404F47] dark:text-text-darkSecondary mt-0.5">
                      Laporkan kabar terbaru, studi lanjut, atau kesiapan berbagi pengalaman.
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#145C3B] dark:text-[#A7F3D0] shrink-0" aria-hidden="true" />
                </button>

                <Link
                  to="/page/layanan"
                  className="w-full p-4 rounded-2xl bg-[#F6F7F2] hover:bg-[#EDF2EA] dark:bg-background-dark border border-border-light dark:border-border-dark transition-colors flex items-center justify-between gap-3 min-h-[48px]"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark flex items-center justify-center shrink-0 text-[#145C3B] dark:text-[#6EE7B7]">
                      <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                        Legalisir Ijazah &amp; Surat Keterangan
                      </p>
                      <p className="text-xs text-[#68736C] dark:text-text-darkSecondary mt-0.5">
                        Akses layanan resmi lulusan melalui portal SALAM MANDA.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#68736C] shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  to="/page/sejarah"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#145C3B] dark:text-[#6EE7B7] hover:underline pt-1"
                >
                  <span>Baca Sejarah Berdirinya {schoolName}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Verified CMS Metrics (when published) OR Four Qualitative Institutional Pillars */}
        {hasVerifiedMetrics ? (
          <div
            aria-label="Angka dan Jejak Alumni Terverifikasi"
            className="rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                  Rekam Jejak Terverifikasi
                </p>
                <h3 className="mt-1 text-xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                  Angka dan Jejak Alumni
                </h3>
              </div>
              <p className="text-xs text-[#68736C] dark:text-text-darkSecondary">
                Data dipublikasikan resmi melalui kurasi Humas Madrasah.
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {metrics.slice(0, 4).map((m, idx) => (
                <div
                  key={`${m.label}-${idx}`}
                  className="p-4 sm:p-5 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark"
                >
                  <p className="text-2xl sm:text-3xl font-heading font-extrabold text-[#145C3B] dark:text-[#6EE7B7]">
                    {m.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary">
                    {m.label}
                  </p>
                  {m.note && (
                    <p className="mt-1 text-xs text-[#68736C] dark:text-text-darkSecondary">
                      {m.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div aria-label="Pilar Peran Alumni">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                  Kerangka Pembinaan &amp; Jejaring
                </span>
                <h3 className="mt-1 text-xl sm:text-2xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                  Empat Pilar Kebersamaan Alumni
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#68736C] dark:text-text-darkSecondary max-w-md">
                Statistik kelulusan hanya ditampilkan apabila telah diverifikasi resmi; berikut
                empat fokus utama penguatan jejaring alumni.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.number}
                    className="rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-5 sm:p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#6EE7B7] flex items-center justify-center">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="text-xs font-bold tracking-widest text-[#68736C] dark:text-text-darkSecondary">
                          {pillar.number}
                        </span>
                      </div>
                      <h4 className="text-base font-heading font-bold text-[#26352D] dark:text-text-darkPrimary leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="mt-2 text-sm text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
