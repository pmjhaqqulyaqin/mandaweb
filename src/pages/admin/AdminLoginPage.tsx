import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowLeft, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { SEO } from '../../components/SEO';
import { adminAuthApi, AdminApiError } from '../../lib/adminApi';
import { useAdminAuth } from './AdminAuthContext';
import { useSiteSettings } from '../../hooks/api/useSettings';
import { resolveAssetUrl } from '../../lib/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loading, backendReachable, initialized, authenticated, refreshStatus } = useAdminAuth();
  const { get } = useSiteSettings();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const schoolName = get('school_name') || 'MAN 2 Lombok Timur';
  const resolvedLogo = resolveAssetUrl(get('logo_url')) || '/pwa-icon-192x192.png';

  useEffect(() => {
    if (!loading && backendReachable) {
      if (!initialized) {
        navigate('/setup-admin', { replace: true });
      } else if (authenticated) {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [loading, backendReachable, initialized, authenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanId = identifier.trim();
    if (!cleanId || !password) {
      setErrorMsg('Username/email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await adminAuthApi.login({ identifier: cleanId, password });
      await refreshStatus();
      toast.success('Login berhasil. Selamat datang di Dashboard Website.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg =
        err instanceof AdminApiError
          ? err.message
          : 'Gagal terhubung ke server autentikasi PHP.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen mw-admin-canvas flex flex-col justify-center items-center p-4 sm:p-6 text-slate-900">
      <SEO title="Login Admin Website" noIndex={true} />

      <div className="w-full max-w-md space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2 px-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-indigo-100 text-xs font-semibold text-slate-700 hover:text-violet-700 shadow-sm transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Website
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-700 bg-violet-100/80 border border-violet-200/70 px-3 py-1 rounded-full shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-violet-600" />
            Portal Mandiri
          </span>
        </div>

        <div className="mw-glass-shell rounded-[30px] p-2 sm:p-2.5">
          <div className="mw-glass-card rounded-[24px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-[22px] mw-grad-lavender p-2.5 mb-3.5 flex items-center justify-center shadow-lg">
                <img
                  src={resolvedLogo}
                  alt={schoolName}
                  className="w-full h-full object-contain rounded-xl bg-white/95 p-1"
                />
              </div>
              <h1 className="text-xl sm:text-2xl font-heading font-bold text-slate-900 tracking-tight">
                Login Admin Website
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {schoolName} &bull; Panel Pengelola Website Publik
              </p>
            </div>

            {!loading && !backendReachable && (
              <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Backend PHP Admin API belum aktif pada host ini.</p>
                  <p className="mt-0.5 text-amber-800/90">
                    Pastikan layanan PHP-FPM / Apache aktif untuk path <code>/admin-api/</code> sebelum masuk.
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-rose-50/95 border border-rose-200 text-rose-700 text-xs font-medium"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
              <div>
                <label htmlFor="admin-identifier" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username atau Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin"
                    className="mw-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="mw-input pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="w-8 h-8 rounded-xl text-slate-400 hover:text-violet-700 hover:bg-violet-50 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || loading || !backendReachable}
                className="w-full min-h-[46px] py-2.5 px-4 rounded-2xl mw-grad-cta hover:brightness-105 text-white font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  'Masuk ke Dashboard'
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-indigo-100/80 text-center">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Sistem login mandiri website publik &bull; Dilindungi sesi HttpOnly, CSRF, &amp; pembatasan percobaan login.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
