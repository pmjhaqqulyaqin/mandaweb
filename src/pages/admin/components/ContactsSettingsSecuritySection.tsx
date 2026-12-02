import React, { useState, useEffect, useCallback } from 'react';
import { Trash2, CheckCircle, Archive, Save, KeyRound, UserPlus, Shield, Lock, Upload, Plus } from 'lucide-react';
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
  const [relatedSites, setRelatedSites] = useState<{ label: string; url: string }[]>([]);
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
        try {
          const parsed = map.related_websites ? JSON.parse(map.related_websites) : [];
          setRelatedSites(Array.isArray(parsed) ? parsed : []);
        } catch {
          setRelatedSites([]);
        }
      })
      .catch((e) => toast.error(e.message || 'Gagal memuat pengaturan'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = async (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      updateField(key, res.publicUrl);
      toast.success('Gambar berhasil diunggah');
    } catch (err: any) {
      toast.error(err.message || 'Gagal mengunggah gambar');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = {
        ...settings,
        related_websites: JSON.stringify(relatedSites.filter((s) => s.label.trim() && s.url.trim())),
      };
      await adminDashboardApi.saveSettings(payload);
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
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-heading font-bold text-gray-900">Pengaturan Identitas & Tampilan Website</h2>
          <p className="text-xs text-gray-500">Seluruh identitas, slider hero, peta, website terkait, statistik, dan maintenance mode.</p>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold disabled:opacity-50">
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>

      {/* Identitas Madrasah */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <h3 className="text-sm font-heading font-bold text-gray-900">Identitas & Kontak Madrasah</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['school_name', 'Nama Madrasah', 'MAN 2 LOMBOK TIMUR'],
            ['school_subtitle', 'Slogan / Subtitle', 'Madrasah Hebat Berprestasi'],
            ['email', 'Email Resmi', 'info@mandualotim.sch.id'],
            ['phone', 'Telepon', '081805241858'],
            ['whatsapp_number', 'Nomor WhatsApp', '081805241858'],
            ['address', 'Alamat Jalan / Desa', 'Jl. Desa Beririjarak Kec. Wanasaba'],
            ['district_city', 'Kabupaten / Kota', 'Lombok Timur'],
            ['province', 'Provinsi', 'Nusa Tenggara Barat'],
            ['postal_code', 'Kode Pos', '83651'],
            ['npsn', 'NPSN', '50222603'],
            ['nsm', 'NSM', '13031137982364'],
            ['accreditation', 'Akreditasi', 'A'],
            ['year_established', 'Tahun Berdiri', '2003'],
            ['footer_credit_text', 'Teks Kredit Footer', 'Humas Mandualotim'],
            ['meta_keywords', 'SEO Meta Keywords', 'MAN 2 Lombok Timur, MAN 2 Lotim'],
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

        {/* Logo & Favicon */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
          {[
            ['logo_url', 'Logo Madrasah (URL, Base64, atau Upload)'],
            ['favicon_url', 'Favicon Browser (URL, Base64, atau Upload)'],
          ].map(([key, label]) => (
            <div key={key} className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700">{label}</label>
              <div className="flex items-center gap-2">
                {settings[key] && (
                  <img src={settings[key]} alt={label} className="w-9 h-9 rounded-lg object-contain border border-gray-200 bg-gray-50 p-1 shrink-0" />
                )}
                <input
                  type="text"
                  value={settings[key] || ''}
                  onChange={(e) => updateField(key, e.target.value)}
                  placeholder="/admin-api/public/media/... atau data:image/..."
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 font-mono"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => handleImageUpload(key, e)} />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section & Slider Images */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <h3 className="text-sm font-heading font-bold text-gray-900">Tampilan Hero Beranda</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Mode Hero</label>
            <select
              value={settings['hero_animation_enabled'] || 'true'}
              onChange={(e) => updateField('hero_animation_enabled', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white"
            >
              <option value="true">Animasi Langit & Gedung Madrasah</option>
              <option value="false">Slider Foto (Hero Images 1–4)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Durasi Pergantian Slider (detik)</label>
            <input
              type="number"
              value={settings['hero_slider_duration'] || '8'}
              onChange={(e) => updateField('hero_slider_duration', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {['hero_image_1', 'hero_image_2', 'hero_image_3', 'hero_image_4'].map((key, idx) => (
            <div key={key} className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-700">Foto Slider #{idx + 1}</label>
              <div className="flex items-center gap-2">
                {settings[key] && (
                  <img src={settings[key]} alt={`Slider ${idx + 1}`} className="w-14 h-9 rounded-lg object-cover border border-gray-200 shrink-0" />
                )}
                <input
                  type="text"
                  value={settings[key] || ''}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 font-mono"
                />
                <label className="inline-flex items-center px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => handleImageUpload(key, e)} />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Peta & Media Sosial */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <h3 className="text-sm font-heading font-bold text-gray-900">Peta Lokasi & Media Sosial</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Latitude</label>
            <input type="text" value={settings['latitude'] || ''} onChange={(e) => updateField('latitude', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Longitude</label>
            <input type="text" value={settings['longitude'] || ''} onChange={(e) => updateField('longitude', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Facebook URL</label>
            <input type="text" value={settings['facebook_url'] || ''} onChange={(e) => updateField('facebook_url', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Instagram URL</label>
            <input type="text" value={settings['instagram_url'] || ''} onChange={(e) => updateField('instagram_url', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">YouTube URL</label>
            <input type="text" value={settings['youtube_url'] || ''} onChange={(e) => updateField('youtube_url', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">TikTok URL</label>
            <input type="text" value={settings['tiktok_url'] || ''} onChange={(e) => updateField('tiktok_url', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Telegram (URL / @username / No. HP)</label>
            <input type="text" value={settings['telegram_url'] || ''} onChange={(e) => updateField('telegram_url', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">URL Embed Google Maps</label>
          <input type="text" value={settings['map_embed_url'] || ''} onChange={(e) => updateField('map_embed_url', e.target.value)} placeholder="https://www.google.com/maps/embed?..." className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 font-mono" />
        </div>
      </div>

      {/* Website Terkait Footer */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-heading font-bold text-gray-900">Website Terkait (Footer)</h3>
          <button
            type="button"
            onClick={() => setRelatedSites((p) => [...p, { label: '', url: 'https://' }])}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Tautan
          </button>
        </div>
        {relatedSites.map((s, idx) => (
          <div key={idx} className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
            <input type="text" placeholder="Label (mis. Perpustakaan Manda)" value={s.label} onChange={(e) => setRelatedSites((p) => p.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))} className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200" />
            <input type="text" placeholder="https://..." value={s.url} onChange={(e) => setRelatedSites((p) => p.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))} className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 font-mono" />
            <button type="button" onClick={() => setRelatedSites((p) => p.filter((_, i) => i !== idx))} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Statistik & Maintenance */}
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
            <input type="text" value={settings['maintenance_estimate'] || ''} placeholder="± 30 menit" onChange={(e) => updateField('maintenance_estimate', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Judul Maintenance</label>
            <input type="text" value={settings['maintenance_title'] || ''} placeholder="SITUS SEDANG DALAM PEMELIHARAAN" onChange={(e) => updateField('maintenance_title', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Pesan Maintenance</label>
            <input type="text" value={settings['maintenance_message'] || ''} onChange={(e) => updateField('maintenance_message', e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200" />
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
