import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck, User, Mail, Lock, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 flex flex-col justify-center items-center p-4 sm:p-6">
      <SEO title="Setup Admin Pertama" noIndex={true} />

      <div className="w-full max-w-lg">
        <div className="mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-emerald-100/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border border-emerald-500/20 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400" />
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-heading font-bold text-gray-900">
                  Setup Akun Admin Pertama
                </h1>
                <p className="text-xs text-gray-500">
                  Inisialisasi satu kali untuk panel admin mandiri website publik
                </p>
              </div>
            </div>

            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900 leading-relaxed">
              Demi mencegah pengambilalihan akun saat deployment awal, masukkan{' '}
              <strong>Token Setup</strong> dari variabel lingkungan <code>MANDAWEB_SETUP_TOKEN</code> atau berkas{' '}
              <code>SETUP_TOKEN.txt</code> pada direktori data server. Setelah admin dibuat, halaman ini otomatis terkunci.
            </div>

            {errorMsg && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Token Setup Server</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={setupToken}
                    onChange={(e) => setSetupToken(e.target.value)}
                    placeholder="Tempel token dari SETUP_TOKEN.txt"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Username</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Resmi</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@mandualotim.sch.id"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Kata Sandi</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 10 karakter"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Konfirmasi Sandi</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {rules.map((r) => (
                  <div key={r.label} className={`flex items-center gap-1.5 text-[11px] ${r.ok ? 'text-emerald-700 font-medium' : 'text-gray-400'}`}>
                    {r.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5" />}
                    <span>{r.label}</span>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={submitting || !backendReachable || !allRulesOk}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0f7b5f] to-[#0a523f] hover:from-[#0c6a51] hover:to-[#084434] text-white font-semibold text-sm shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
