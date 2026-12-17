import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  ExternalLink,
  Award,
  ArrowUpRight,
} from 'lucide-react';

export interface FooterProps {
  schoolName?: string;
  schoolSubtitle?: string;
  address?: string;
  districtCity?: string;
  province?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  npsn?: string;
  nsm?: string;
  accreditation?: string;
  logoUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  relatedWebsites?: { label: string; url: string }[];
  footerCreditText?: string;
}

export const Footer = ({
  schoolName = 'MAN 2 LOMBOK TIMUR',
  schoolSubtitle = 'Madrasah Hebat Berprestasi',
  address = 'Jl. Desa Beririjarak Kec. Wanasaba',
  districtCity = 'Lombok Timur',
  province = 'Nusa Tenggara Barat',
  postalCode = '83651',
  phone,
  email,
  npsn,
  nsm,
  accreditation,
  logoUrl,
  facebookUrl,
  instagramUrl,
  youtubeUrl,
  tiktokUrl,
  relatedWebsites,
  footerCreditText = 'Humas MAN 2 Lombok Timur',
}: FooterProps) => {
  const defaultRelated = [
    { label: 'Perpustakaan Manda', url: 'https://perpus.mandualotim.sch.id/' },
    { label: 'Elearning', url: 'https://elearning.mandualotim.sch.id/' },
    { label: 'Raport Digital', url: 'https://rdm.mandualotim.sch.id/' },
    { label: 'Laporan Kinerja Harian', url: 'https://lapkin.mandualotim.sch.id/login' },
  ];

  const websites = relatedWebsites && relatedWebsites.length > 0 ? relatedWebsites : defaultRelated;
  const fullLocation = [address, districtCity, province, postalCode].filter(Boolean).join(', ');

  const profileLinks = [
    { label: 'Sambutan Kepala Madrasah', to: '/page/sambutan-kepala-madrasah' },
    { label: 'Visi & Misi Madrasah', to: '/page/visi-misi' },
    { label: 'Sejarah Singkat', to: '/page/sejarah' },
    { label: 'Berita & Pengumuman', to: '/news' },
    { label: 'Kejuaraan & Prestasi', to: '/prestasi' },
    { label: 'Galeri Kegiatan', to: '/gallery' },
    { label: 'Keluarga Besar Alumni', to: '/alumni' },
    { label: 'Tim Pengembang Website', to: '/page/tim-pengembang' },
  ];

  const serviceLinks = [
    { label: 'SALAM MANDA (Layanan Publik)', to: '/page/layanan' },
    { label: 'Pusat Unduhan Dokumen', to: '/page/unduhan' },
    { label: 'Info SIMPMB / Penerimaan', to: '/ppdb' },
    { label: 'Layanan Pengaduan & Tamu', to: '/page/buku-tamu' },
  ];

  const socialItems = [
    facebookUrl && facebookUrl !== '#'
      ? {
          name: 'Facebook',
          url: facebookUrl,
          icon: <Facebook className="w-4 h-4" aria-hidden="true" />,
        }
      : null,
    instagramUrl && instagramUrl !== '#'
      ? {
          name: 'Instagram',
          url: instagramUrl,
          icon: <Instagram className="w-4 h-4" aria-hidden="true" />,
        }
      : null,
    youtubeUrl && youtubeUrl !== '#'
      ? {
          name: 'YouTube',
          url: youtubeUrl,
          icon: <Youtube className="w-4 h-4" aria-hidden="true" />,
        }
      : null,
    tiktokUrl && tiktokUrl !== '#'
      ? {
          name: 'TikTok',
          url: tiktokUrl,
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
            </svg>
          ),
        }
      : null,
  ].filter(Boolean) as { name: string; url: string; icon: JSX.Element }[];

  return (
    <footer className="bg-[#0E442B] text-white border-t border-white/10" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Informasi Kaki Halaman {schoolName}
      </h2>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 sm:pt-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand & Official Credentials */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              {logoUrl && (
                <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow-sm flex items-center justify-center shrink-0">
                  <img src={logoUrl} alt={`Logo ${schoolName}`} className="w-full h-full object-contain" />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="font-heading font-extrabold text-base sm:text-lg tracking-tight text-white leading-tight">
                  {schoolName}
                </h3>
                <p className="text-xs font-medium text-[#A7F3D0] mt-0.5">{schoolSubtitle}</p>
              </div>
            </div>

            <p className="text-sm text-[#D5E6DA] leading-relaxed">
              Madrasah Aliyah Negeri di bawah naungan Kementerian Agama Kabupaten Lombok Timur yang berdedikasi membina generasi berilmu, berakhlak mulia, dan berdaya saing.
            </p>

            {/* Institutional Badges */}
            {(accreditation || npsn || nsm) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {accreditation && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-semibold text-[#E8F1EA]">
                    <Award className="w-3.5 h-3.5 text-[#FDE68A]" aria-hidden="true" />
                    Akreditasi {accreditation}
                  </span>
                )}
                {npsn && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-medium text-[#E8F1EA]">
                    NPSN: {npsn}
                  </span>
                )}
                {nsm && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-medium text-[#E8F1EA]">
                    NSM: {nsm}
                  </span>
                )}
              </div>
            )}

            {/* Social Links */}
            {socialItems.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                {socialItems.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white hover:text-[#145C3B] transition-colors"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Col 2: Tentang & Informasi */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#A7F3D0]">
              Profil & Publikasi
            </h3>
            <ul className="space-y-2.5">
              {profileLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-sm text-[#E8F1EA]/90 hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Layanan & Website Terkait */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#A7F3D0]">
              Layanan & Portal
            </h3>
            <ul className="space-y-2.5">
              {serviceLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-sm text-[#E8F1EA]/90 hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>

            {websites.length > 0 && (
              <div className="pt-3 border-t border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A7F3D0] mb-2">
                  Website Terkait
                </p>
                <ul className="space-y-2">
                  {websites.map((site, i) => {
                    const hasUrl = Boolean(site.url && site.url !== '#');
                    return hasUrl ? (
                      <li key={`${site.label}-${i}`}>
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#D5E6DA] hover:text-white transition-colors"
                        >
                          <span>{site.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-75 shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Col 4: Kontak & Lokasi */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#A7F3D0]">
              Kontak & Lokasi
            </h3>
            <div className="space-y-3 text-sm text-[#E8F1EA]/90">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#A7F3D0] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{fullLocation}</span>
              </div>
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#A7F3D0] shrink-0" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#A7F3D0] shrink-0" aria-hidden="true" />
                  <span>{email}</span>
                </a>
              )}
            </div>

            <div className="pt-2">
              <Link
                to="/page/layanan"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] text-xs font-bold shadow-sm transition-colors"
              >
                <span>Ajukan Layanan Madrasah</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright Bottom Strip */}
        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#C7DCD0] text-center sm:text-left">
          <p>
            &copy; 2026{new Date().getFullYear() > 2026 ? `–${new Date().getFullYear()}` : ''} Sistem Informasi Manajemen{' '}
            <span className="font-semibold text-white">{schoolName}</span>
          </p>
          <p>
            Dikelola oleh <span className="font-semibold text-white">{footerCreditText}</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
