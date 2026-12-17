import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Mic2,
} from 'lucide-react';

export interface AlumniGiveBackSectionProps {
  onSelectContribution: (topic: string) => void;
}

const CONTRIBUTION_TRACKS = [
  {
    icon: Mic2,
    topic: 'Narasumber Inspirasi & Kuliah Tamu',
    tag: 'Berbagi Pengalaman',
    description:
      'Hadir dalam forum siswa, seminar motivasi, atau sesi pengenalan dunia kampus dan karier bersama peserta didik.',
    cta: 'Daftar Sebagai Narasumber',
  },
  {
    icon: GraduationCap,
    topic: 'Info Studi Lanjut & Beasiswa',
    tag: 'Jalur Akademik',
    description:
      'Bagikan informasi seleksi perguruan tinggi, jurusan kuliah, dan peluang beasiswa pendidikan kepada siswa kelas XII.',
    cta: 'Bagikan Info Beasiswa / Studi',
  },
  {
    icon: Briefcase,
    topic: 'Bimbingan Karier & Pengalaman Profesi',
    tag: 'Pendampingan Karier',
    description:
      'Dampingi adik kelas mengenal dunia profesi, riset, kewirausahaan, serta kesiapan keterampilan abad ke-21.',
    cta: 'Ikut Bimbingan Karier',
  },
  {
    icon: HeartHandshake,
    topic: 'Kegiatan Sosial & Kepanitiaan Alumni',
    tag: 'Kolaborasi Komunitas',
    description:
      'Bersinergi dengan madrasah dan koordinator angkatan untuk program bakti sosial, keagamaan, maupun reuni resmi.',
    cta: 'Gabung Kegiatan Sosial',
  },
];

export const AlumniGiveBackSection = ({
  onSelectContribution,
}: AlumniGiveBackSectionProps) => {
  return (
    <section
      id="alumni-berbagi"
      className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark"
      aria-labelledby="give-back-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            Alumni Berbagi &amp; Kontribusi
          </span>
          <h2
            id="give-back-heading"
            className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary tracking-tight leading-tight"
          >
            Jadilah Bagian dari Perjalanan Generasi Berikutnya
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
            Kontribusi alumni tidak terbatas pada jarak atau profesi. Pilih jalur keterlibatan yang
            paling sesuai dengan kesediaan waktu dan keahlian Anda untuk menginspirasi siswa MAN 2
            Lombok Timur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {CONTRIBUTION_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <article
                key={track.topic}
                className="rounded-3xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-6 sm:p-7 flex flex-col justify-between shadow-sm hover:border-[#145C3B]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#A7F3D0] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-[11px] font-bold uppercase tracking-wider text-[#26764F] dark:text-[#6EE7B7]">
                      {track.tag}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                    {track.topic}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] text-[#404F47] dark:text-text-darkSecondary leading-relaxed">
                    {track.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border-light dark:border-border-dark">
                  <button
                    type="button"
                    onClick={() => onSelectContribution(track.topic)}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-background-dark-elevated hover:bg-[#145C3B] text-[#145C3B] hover:text-white border border-[#145C3B]/25 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>{track.cta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Service reminder for administrative graduate requests */}
        <div className="mt-7 rounded-2xl bg-[#E8F1EA]/70 dark:bg-[#145C3B]/20 border border-[#145C3B]/15 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#145C3B] text-white flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                Butuh Legalisir Ijazah, Transkrip, atau Surat Keterangan Alumni?
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm text-[#404F47] dark:text-text-darkSecondary">
                Seluruh pengajuan layanan administrasi alumni diproses terpadu melalui portal resmi SALAM MANDA.
              </p>
            </div>
          </div>
          <Link
            to="/page/layanan"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>Buka Portal Layanan</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
