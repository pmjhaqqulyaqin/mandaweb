import React, { useState, useEffect, useCallback } from 'react';
import { Trash2, CheckCircle, Archive, Save, KeyRound, UserPlus, Shield, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { adminAuthApi, adminDashboardApi } from '../../../lib/adminApi';
import { useAdminAuth } from '../AdminAuthContext';

export const ContactsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminDashboardApi.listContacts());
    } catch (e: any) {
      toast.error(e.message || 'Gagal memuat pesan kontak');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: 'unread' | 'read' | 'archived') => {
    try {
      await adminDashboardApi.updateContactStatus(id, status);
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus pesan ini?')) return;
    try {
      await adminDashboardApi.deleteContact(id);
      toast.success('Pesan dihapus');
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-heading font-bold text-gray-900">Pesan Masuk & Kritik Saran</h2>
        <p className="text-xs text-gray-500">Pesan pengunjung yang dikirim melalui formulir kontak website publik.</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-center text-xs text-gray-400">Memuat pesan...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-400">Belum ada pesan masuk.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((c) => (
              <div key={c.id} className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold mr-2 ${c.status === 'unread' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'}`}>
                      {c.status}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">{c.name}</span>
                    <span className="text-xs text-gray-400 ml-2">({c.email})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {c.status === 'unread' && (
                      <button type="button" onClick={() => setStatus(c.id, 'read')} className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50" title="Tandai dibaca">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button type="button" onClick={() => setStatus(c.id, 'archived')} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100" title="Arsipkan">
                      <Archive className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-semibold text-gray-700">{c.subject}</p>
                <p className="text-xs text-gray-600 whitespace-pre-line">{c.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SettingsSectionAdmin: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminDashboardApi
      .getSettings()
      .then((rows) => {
        const map: Record<string, string> = {};
        rows.forEach((r) => {
          if (r.value !== null && r.value !== undefined) map[r.key] = String(r.value);
        });
        setSettings(map);
      })
      .catch((e) => toast.error(e.message || 'Gagal memuat pengaturan'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminDashboardApi.saveSettings(settings);
      toast.success('Pengaturan website berhasil disimpan');
    } catch (e: any) {
      toast.error(e.message || 'Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-8 text-center text-xs text-gray-400">Memuat pengaturan website...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-heading font-bold text-gray-900">Pengaturan Identitas & Tampilan Website</h2>
          <p className="text-xs text-gray-500">Perubahan akan langsung digunakan pada website publik secara mandiri.</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-50">
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          ['school_name', 'Nama Madrasah', 'MAN 2 Lombok Timur'],
          ['email', 'Email Resmi', 'info@mandualotim.sch.id'],
          ['phone', 'Telepon', '0376-xxxxx'],
          ['address', 'Alamat', 'Wanasaba, Lombok Timur'],
          ['district_city', 'Kecamatan / Kabupaten', 'Lombok Timur, NTB'],
          ['logo_url', 'URL Logo Madrasah', '/pwa-icon-192x192.png'],
          ['facebook_url', 'URL Facebook', 'https://facebook.com/...'],
          ['instagram_url', 'URL Instagram', 'https://instagram.com/...'],
          ['youtube_url', 'URL YouTube', 'https://youtube.com/...'],
          ['footer_credit_text', 'Teks Kredit Footer', 'Humas MAN 2 Lombok Timur'],
        ].map(([key, label, ph]) => (
          <div key={key}>
            <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
            <input
              type="text"
              value={settings[key] || ''}
              placeholder={ph}
              onChange={(e) => updateField(key, e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
            />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <h3 className="text-sm font-heading font-bold text-gray-900">Statistik Beranda & Mode Maintenance</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ['stat_total_siswa', 'Peserta Didik Aktif'],
            ['stat_total_gtk', 'Guru & GTK'],
            ['stat_total_rombel', 'Rombongan Belajar'],
            ['stat_total_berita', 'Berita Terbit'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
              <input
                type="number"
                value={settings[key] || ''}
                onChange={(e) => updateField(key, e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Mode Pemeliharaan (Maintenance)</label>
            <select
              value={settings['maintenance_mode'] || 'false'}
              onChange={(e) => updateField('maintenance_mode', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white"
            >
              <option value="false">Nonaktif (Website Publik Online)</option>
              <option value="true">Aktif (Tampilkan Halaman Maintenance)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Estimasi Pemeliharaan</label>
            <input
              type="text"
              value={settings['maintenance_estimate'] || ''}
              placeholder="± 30 menit"
              onChange={(e) => updateField('maintenance_estimate', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export const SecuritySectionAdmin: React.FC = () => {
  const { user } = useAdminAuth();
  const [admins, setAdmins] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'superadmin'>('admin');

  const load = useCallback(async () => {
    try {
      const [a, l] = await Promise.all([adminDashboardApi.listAdmins(), adminDashboardApi.listAuditLogs()]);
      setAdmins(a);
      setLogs(l);
    } catch (e: any) {
      toast.error(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAuthApi.changePassword({ currentPassword, newPassword });
      toast.success('Kata sandi diperbarui');
      setCurrentPassword('');
      setNewPassword('');
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminDashboardApi.createAdmin({
        username: newUsername,
        email: newEmail,
        fullName: newFullName,
        role: newRole,
        password: newAdminPassword,
      });
      toast.success('Akun admin baru dibuat');
      setNewUsername('');
      setNewEmail('');
      setNewFullName('');
      setNewAdminPassword('');
      load();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
          <h3 className="text-sm font-heading font-bold text-gray-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-600" />
            Ubah Kata Sandi Akun Saya
          </h3>
          <input type="password" required placeholder="Kata sandi saat ini" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <input type="password" required placeholder="Kata sandi baru (min 10 karakter, huruf besar/kecil/angka/simbol)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">
            Perbarui Kata Sandi
          </button>
        </form>

        {user?.role === 'superadmin' && (
          <form onSubmit={handleCreateAdmin} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
            <h3 className="text-sm font-heading font-bold text-gray-900 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-600" />
              Tambah Admin Website Baru
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input type="text" required placeholder="Username" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} className="px-3 py-2 text-sm rounded-xl border border-gray-200" />
              <select value={newRole} onChange={(e) => setNewRole(e.target.value as any)} className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white">
                <option value="admin">Admin Konten</option>
                <option value="superadmin">Superadmin</option>
              </select>
            </div>
            <input type="text" required placeholder="Nama Lengkap" value={newFullName} onChange={(e) => setNewFullName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <input type="email" required placeholder="Email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <input type="password" required placeholder="Kata sandi kuat" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">
              Tambah Admin
            </button>
          </form>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-sm font-heading font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-600" />
          Daftar Akun Admin Terdaftar
        </h3>
        <div className="divide-y divide-gray-100">
          {admins.map((a) => (
            <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-gray-900">{a.fullName} ({a.username})</p>
                <p className="text-gray-500">{a.email} • {a.role}</p>
              </div>
              {user?.role === 'superadmin' && a.id !== user.id ? (
                <button
                  type="button"
                  onClick={async () => {
                    await adminDashboardApi.toggleAdminStatus(a.id, !a.isActive);
                    load();
                  }}
                  className={`px-3 py-1 rounded-full font-semibold ${a.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}
                >
                  {a.isActive ? 'Aktif' : 'Nonaktif'}
                </button>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
                  {a.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="text-sm font-heading font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Lock className="w-4 h-4 text-emerald-600" />
          Log Audit Keamanan & Aktivitas (100 Terbaru)
        </h3>
        <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 text-xs">
          {logs.map((l) => (
            <div key={l.id} className="py-2 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="font-mono font-semibold text-gray-800">{l.action}</span>
                <span className="text-gray-500 ml-2">({l.adminUsername || 'sistem'} • {l.ipAddress})</span>
                {l.details && <p className="text-[11px] text-gray-400 truncate">{l.details}</p>}
              </div>
              <span className="text-[11px] text-gray-400 shrink-0">
                {new Date(l.createdAt).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
