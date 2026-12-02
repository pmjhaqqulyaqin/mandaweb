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
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 flex flex-col justify-center items-center p-4 sm:p-6">
      <SEO title="Login Admin Website" noIndex={true} />

      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-between items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-emerald-100/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Website Publik
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200 bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            Portal Mandiri
          </span>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-emerald-500/20 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400" />

          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center p-2 mb-3 shadow-sm">
                <img
                  src={resolvedLogo}
                  alt={schoolName}
                  className="w-full h-full object-contain"
                />
              </div>
              <h1 className="text-xl font-heading font-bold text-gray-900 dark:text-white">
                Login Admin Website
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {schoolName} — Panel Pengelola Website Publik
              </p>
            </div>

            {!loading && !backendReachable && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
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
                className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
              <div>
                <label htmlFor="admin-identifier" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Username atau Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || loading || !backendReachable}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0f7b5f] to-[#0a523f] hover:from-[#0c6a51] hover:to-[#084434] text-white font-semibold text-sm shadow-lg shadow-emerald-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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

            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Sistem login mandiri website publik • Dilindungi sesi HttpOnly, CSRF, & pembatasan percobaan login.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
