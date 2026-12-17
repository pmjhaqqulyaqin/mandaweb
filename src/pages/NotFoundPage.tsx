import { Link } from 'react-router-dom';
import { ArrowLeft, Home, SearchX } from 'lucide-react';
import { HeaderWithSettings } from '../components/HeaderWithSettings';
import { FooterWithSettings } from '../components/FooterWithSettings';

export const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F2] dark:bg-background-dark">
      <HeaderWithSettings />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-7 sm:p-10 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#6EE7B7] flex items-center justify-center mb-5">
            <SearchX className="w-7 h-7" aria-hidden="true" />
          </div>

          <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7] mb-1">
            Kode 404
          </p>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary mb-2">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-text-secondary dark:text-text-darkSecondary mb-7 leading-relaxed">
            Maaf, tautan atau halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="min-h-[44px] px-5 py-2.5 bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark text-text-primary dark:text-text-darkPrimary rounded-xl text-sm font-semibold hover:border-primary/40 transition-colors inline-flex items-center justify-center gap-2"
              aria-label="Kembali ke halaman sebelumnya"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <Link
              to="/"
              className="min-h-[44px] px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              aria-label="Kembali ke beranda"
            >
              <Home className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </main>
      <FooterWithSettings />
    </div>
  );
};
