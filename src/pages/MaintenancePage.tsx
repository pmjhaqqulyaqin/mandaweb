import { useSiteSettings } from '../hooks/api/useSettings';
import { Link } from 'react-router-dom';
import { Wrench, Clock, ArrowRight } from 'lucide-react';
import { resolveAssetUrl } from '../lib/api';

export const MaintenancePage = () => {
  const { get } = useSiteSettings();

  const schoolName = get('school_name') || 'MAN 2 LOMBOK TIMUR';
  const logoRaw = get('logo_url');
  const logoUrl = logoRaw ? resolveAssetUrl(logoRaw) : undefined;
  const title = get('maintenance_title') || 'Pemeliharaan Sistem Website';
  const message =
    get('maintenance_message') ||
    'Kami sedang melakukan pembaruan untuk meningkatkan layanan informasi publik dan performa portal madrasah. Terima kasih atas kesabaran Anda.';
  const estimate = get('maintenance_estimate') || '± 30 menit';
  const contactText = get('maintenance_contact_text') || 'Hubungi Pengelola';
  const contactUrl = get('maintenance_contact_url') || '/';

  return (
    <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans">
      <div className="max-w-lg w-full rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-7 sm:p-10 text-center shadow-lg relative z-10">
        {logoUrl && (
          <div className="flex items-center justify-center gap-2.5 mb-6">
            <img src={logoUrl} alt={`Logo ${schoolName}`} className="w-9 h-9 object-contain" />
            <span className="font-heading font-bold text-sm text-[#145C3B] dark:text-[#6EE7B7]">
              {schoolName}
            </span>
          </div>
        )}

        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#6EE7B7] flex items-center justify-center mb-5">
          <Wrench className="w-7 h-7" aria-hidden="true" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary tracking-tight mb-3">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-text-secondary dark:text-text-darkSecondary leading-relaxed mb-6">
          {message}
        </p>

        {estimate && estimate.trim() !== '' && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark text-xs font-semibold text-text-primary dark:text-text-darkPrimary mb-6">
            <Clock className="w-3.5 h-3.5 text-[#145C3B] dark:text-[#6EE7B7]" aria-hidden="true" />
            <span>Estimasi selesai: {estimate}</span>
          </div>
        )}

        {contactText && contactUrl && (
          <div>
            {contactUrl.startsWith('http') ? (
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-heading font-bold rounded-xl text-sm transition-colors shadow-sm"
              >
                <span>{contactText}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <Link
                to={contactUrl}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-heading font-bold rounded-xl text-sm transition-colors shadow-sm"
              >
                <span>{contactText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
