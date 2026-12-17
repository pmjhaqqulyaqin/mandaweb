import { Link } from 'react-router-dom';
import { Trophy, Images, Newspaper, GraduationCap, ArrowUpRight, Users, UserCheck, Building2, FileText } from 'lucide-react';
import type { StatItem } from './StatsSection';

const links = [
  {
    id: 1,
    name: 'Kejuaraan & Prestasi',
    description: 'Etalase capaian peserta didik tingkat daerah hingga nasional',
    href: '/prestasi',
    icon: Trophy,
  },
  {
    id: 2,
    name: 'Galeri Kegiatan',
    description: 'Dokumentasi resmi agenda & aktivitas warga madrasah',
    href: '/gallery',
    icon: Images,
  },
  {
    id: 3,
    name: 'Arsip Berita',
    description: 'Liputan pengumuman, agenda, dan kabar terverifikasi',
    href: '/news',
    icon: Newspaper,
  },
  {
    id: 4,
    name: 'Info SIMPMB / PPDB',
    description: 'Jadwal jalur masuk, syarat, kuota, dan panitia resmi',
    href: '/ppdb',
    icon: GraduationCap,
  },
];

const defaultStats: StatItem[] = [
  { id: 1, name: 'Peserta Didik Aktif', value: '—' },
  { id: 2, name: 'Guru & Tenaga Kependidikan', value: '—' },
  { id: 3, name: 'Rombongan Belajar', value: '—' },
  { id: 4, name: 'Berita Terbit', value: '—' },
];

const statIcons = [Users, UserCheck, Building2, FileText];

export interface QuickLinksSectionProps {
  stats?: StatItem[];
  onNavigate?: (path: string) => void;
}

export const QuickLinksSection = ({ stats, onNavigate }: QuickLinksSectionProps) => {
  const displayStats = stats && stats.length > 0 ? stats : defaultStats;

  return (
    <section
      className="relative bg-white dark:bg-background-dark-elevated py-12 sm:py-16 lg:py-20 border-b border-border-light dark:border-border-dark overflow-hidden"
      aria-labelledby="quicklinks-stats-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
              Akses Cepat & Data Madrasah
            </p>
            <h2
              id="quicklinks-stats-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-text-primary dark:text-text-darkPrimary"
            >
              Kanal Informasi & Statistik Nyata
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary dark:text-text-darkSecondary max-w-md">
            Navigasi langsung ke informasi utama sekaligus ringkasan data kelembagaan dari sistem informasi madrasah.
          </p>
        </div>

        {/* 4 Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {links.map((link) => {
            const IconComponent = link.icon;
            return (
              <Link
                key={link.id}
                to={link.href}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(link.href);
                  }
                }}
                className="group text-left rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-5 transition-all duration-200 hover:bg-[#E8F1EA]/80 hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between min-h-[140px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C3B]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark flex items-center justify-center text-[#145C3B] dark:text-[#6EE7B7] shadow-sm group-hover:bg-primary group-hover:text-white transition-colors">
                    <IconComponent className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-text-secondary group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <span className="block text-base font-heading font-bold text-text-primary dark:text-text-darkPrimary group-hover:text-primary dark:group-hover:text-[#6EE7B7] transition-colors">
                    {link.name}
                  </span>
                  <span className="mt-1 block text-xs text-text-secondary dark:text-text-darkSecondary leading-relaxed">
                    {link.description}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Institutional Stats Bento Strip */}
        <dl className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {displayStats.map((stat, idx) => {
            const StatIcon = statIcons[idx % statIcons.length];
            return (
              <div
                key={stat.id ?? idx}
                className="rounded-2xl bg-[#145C3B] text-white p-5 sm:p-6 shadow-sm flex flex-col justify-between relative overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs sm:text-[13px] font-medium text-[#D5E6DA] leading-snug">
                    {stat.name}
                  </dt>
                  <StatIcon className="w-4 h-4 text-[#A7F3D0] shrink-0 opacity-85" aria-hidden="true" />
                </div>
                <dd className="mt-3 text-3xl sm:text-4xl font-heading font-extrabold tracking-tight text-white tabular-nums">
                  {stat.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
};
