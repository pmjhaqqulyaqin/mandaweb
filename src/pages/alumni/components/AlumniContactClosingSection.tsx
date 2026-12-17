import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  Building2,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from 'lucide-react';

export interface AlumniContactClosingSectionProps {
  schoolName?: string;
  address?: string;
  districtCity?: string;
  province?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  onGoToForm: () => void;
}

export const AlumniContactClosingSection = ({
  schoolName = 'MAN 2 Lombok Timur',
  address = 'Jl. Desa Beririjarak Kec. Wanasaba',
  districtCity = 'Lombok Timur',
  province = 'Nusa Tenggara Barat',
  postalCode = '83651',
  phone,
  email,
  facebookUrl,
  instagramUrl,
  youtubeUrl,
  onGoToForm,
}: AlumniContactClosingSectionProps) => {
  const fullAddress = [address, districtCity, province, postalCode].filter(Boolean).join(', ');
  const socialChannels = [
    facebookUrl && facebookUrl !== '#' ? { label: 'Facebook', url: facebookUrl, Icon: Facebook } : null,
    instagramUrl && instagramUrl !== '#' ? { label: 'Instagram', url: instagramUrl, Icon: Instagram } : null,
    youtubeUrl && youtubeUrl !== '#' ? { label: 'YouTube', url: youtubeUrl, Icon: Youtube } : null,
  ].filter(Boolean) as { label: string; url: string; Icon: typeof Facebook }[];

  return (
    <>
      {/* Section 10: Hubungi Pengelola Alumni (Authentic Settings Data Only) */}
      <section
        className="py-12 sm:py-16 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark"
        aria-labelledby="alumni-contact-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-8 lg:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                Hubungi Pengelola Alumni
              </span>
              <h2
                id="alumni-contact-heading"
                className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary tracking-tight"
              >
                Sekretariat Humas &amp; Komunikasi Alumni
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                Koordinasi kegiatan angkatan, usulan kolaborasi sekolah, atau pertanyaan terkait
                publikasi informasi alumni dilayani melalui saluran komunikasi resmi {schoolName}.
              </p>

              {socialChannels.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {socialChannels.map(({ label, url, Icon }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#E8F1EA]/70 hover:bg-[#E8F1EA] text-[#145C3B] text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{label} Resmi</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark sm:col-span-2">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#145C3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#68736C] dark:text-text-darkSecondary">
                      Alamat Resmi Madrasah
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#26352D] dark:text-text-darkPrimary">
                      {fullAddress}
                    </p>
                  </div>
                </div>
              </div>

              {email && (
                <div className="p-4 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#68736C] dark:text-text-darkSecondary">
                        Email Resmi
                      </p>
                      <a
                        href={`mailto:${email}`}
                        className="mt-1 block text-sm font-semibold text-[#145C3B] dark:text-[#6EE7B7] hover:underline break-all"
                      >
                        {email}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {phone && (
                <div className="p-4 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark">
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#68736C] dark:text-text-darkSecondary">
                        Telepon Madrasah
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary">
                        {phone}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!email && !phone && (
                <div className="p-4 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark sm:col-span-2">
                  <p className="text-sm text-[#68736C] dark:text-text-darkSecondary">
                    Gunakan formulir di atas atau menu layanan publik{' '}
                    <Link to="/page/layanan" className="font-semibold text-[#145C3B] hover:underline">
                      SALAM MANDA
                    </Link>{' '}
                    untuk menghubungi sekretariat madrasah secara langsung.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: Editorial Institutional Closing */}
      <section
        className="relative overflow-hidden py-14 sm:py-16 lg:py-20 bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#1D6B46] text-white"
        aria-labelledby="alumni-closing-heading"
      >
        <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A7F3D0]">
            Terhubung Kembali dengan {schoolName}
          </p>
          <h2
            id="alumni-closing-heading"
            className="mt-3 text-2xl sm:text-3xl lg:text-[2.25rem] font-heading font-extrabold leading-tight tracking-tight"
          >
            Sejauh Apa Pun Melangkah, Almamater Tetap Menjadi Bagian dari Cerita.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#E8F1EA]/90 max-w-2xl mx-auto leading-relaxed">
            Mari terus jaga silaturahmi, sampaikan jejak langkah Anda, dan nyalakan inspirasi bagi
            adik-adik kelas di Kecamatan Wanasaba dan Nusantara.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGoToForm}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] font-semibold text-sm sm:text-[15px] shadow-md transition-colors cursor-pointer"
            >
              <span>Perbarui Data Alumni</span>
              <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-[15px] transition-colors"
            >
              <span>Kembali ke Beranda</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
