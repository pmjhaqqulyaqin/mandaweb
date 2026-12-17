import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  ShieldCheck,
  User,
  Mail,
  Lock,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';
import { SEO } from '../../components/SEO';
import { adminAuthApi, AdminApiError } from '../../lib/adminApi';
import { useAdminAuth } from './AdminAuthContext';

export const AdminSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { loading, backendReachable, initialized, authenticated, refreshStatus } = useAdminAuth();

  const [setupToken, setSetupToken] = useState('');
  const [fullName, setFullName] = useState('Administrator MAN 2 Lombok Timur');
  const [username, setUsername] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!loading && backendReachable) {
      if (authenticated) {
        navigate('/dashboard', { replace: true });
      } else if (initialized) {
        navigate('/login', { replace: true });
      }
    }
  }, [loading, backendReachable, initialized, authenticated, navigate]);

  const rules = useMemo(
    () => [
      { label: 'Minimal 10 karakter', ok: password.length >= 10 },
      { label: 'Huruf besar (A-Z)', ok: /[A-Z]/.test(password) },
      { label: 'Huruf kecil (a-z)', ok: /[a-z]/.test(password) },
      { label: 'Angka (0-9)', ok: /[0-9]/.test(password) },
      { label: 'Simbol (!@#$...)', ok: /[^a-zA-Z0-9]/.test(password) },
    ],
    [password]
  );

  const allRulesOk = rules.every((r) => r.ok) && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!allRulesOk) {
      setErrorMsg('Pastikan kata sandi memenuhi semua kriteria keamanan dan konfirmasi cocok.');
      return;
    }

    setSubmitting(true);
    try {
      await adminAuthApi.setupFirstAdmin({
        setupToken: setupToken.trim(),
        fullName: fullName.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password,
      });
      await refreshStatus();
      toast.success('Akun administrator pertama berhasil dibuat!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err instanceof AdminApiError ? err.message : 'Gagal menyelesaikan setup admin.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen mw-admin-canvas flex flex-col justify-center items-center p-4 sm:p-6 text-slate-900">
      <SEO title="Setup Admin Pertama" noIndex={true} />

      <div className="w-full max-w-lg space-y-4">
        <div className="px-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-indigo-100 text-xs font-semibold text-slate-700 hover:text-violet-700 shadow-sm transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Beranda
          </Link>
        </div>

        <div className="mw-glass-shell rounded-[30px] p-2 sm:p-2.5">
          <div className="mw-glass-card rounded-[24px] p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl mw-grad-lavender flex items-center justify-center text-white shadow-md shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-heading font-bold text-slate-900 leading-tight">
                  Setup Akun Admin Pertama
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Inisialisasi satu kali untuk panel admin mandiri website publik
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-violet-50/85 border border-violet-100 text-xs text-violet-950 leading-relaxed">
              Demi mencegah pengambilalihan akun saat deployment awal, masukkan{' '}
              <strong>Token Setup</strong> dari variabel lingkungan <code>MANDAWEB_SETUP_TOKEN</code> atau berkas{' '}
              <code>SETUP_TOKEN.txt</code> pada direktori data server. Setelah admin dibuat, halaman ini otomatis terkunci.
            </div>

            {errorMsg && (
              <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="setup-token" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Token Setup Server
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-token"
                    type="password"
                    required
                    value={setupToken}
                    onChange={(e) => setSetupToken(e.target.value)}
                    placeholder="Tempel token dari SETUP_TOKEN.txt"
                    className="mw-input pl-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="setup-fullname" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    id="setup-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mw-input"
                  />
                </div>
                <div>
                  <label htmlFor="setup-username" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="setup-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className="mw-input pl-10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="setup-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Resmi
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="setup-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@mandualotim.sch.id"
                    className="mw-input pl-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="setup-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="setup-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 10 karakter"
                      className="mw-input pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                      className="w-8 h-8 rounded-xl text-slate-400 hover:text-violet-700 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="setup-confirm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Konfirmasi Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="setup-confirm"
                      type={showConfirm ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      className="mw-input pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? 'Sembunyikan konfirmasi sandi' : 'Lihat konfirmasi sandi'}
                      className="w-8 h-8 rounded-xl text-slate-400 hover:text-violet-700 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mw-subcard p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {rules.map((r) => (
                  <div
                    key={r.label}
                    className={`flex items-center gap-1.5 text-[11px] ${
                      r.ok ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {r.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{r.label}</span>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={submitting || !backendReachable || !allRulesOk}
                className="w-full min-h-[46px] py-2.5 px-4 rounded-2xl mw-grad-cta hover:brightness-105 text-white font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Membuat Akun...' : 'Buat Akun Superadmin & Masuk'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
