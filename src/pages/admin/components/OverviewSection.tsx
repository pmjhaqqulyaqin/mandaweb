import React from 'react';
import {
  Newspaper,
  Image as ImageIcon,
  FileText,
  Mail,
  Megaphone,
  Download,
  ShieldCheck,
  Lock,
  AlertCircle,
  CheckCircle2,
  Activity,
} from 'lucide-react';

interface OverviewProps {
  data: any;
  onNavigateTab: (tab: string) => void;
}

export const OverviewSection: React.FC<OverviewProps> = ({ data, onNavigateTab }) => {
  const counts = data?.counts || {};
  const security = data?.security || {};
  const recentLogs: any[] = data?.recentLogs || [];

  const statCards = [
    { label: 'Berita Terbit', value: counts.publishedNews ?? 0, sub: `${counts.news ?? 0} total`, icon: Newspaper, tab: 'news', color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Foto Galeri', value: counts.gallery ?? 0, sub: 'Dokumentasi', icon: ImageIcon, tab: 'gallery', color: 'bg-blue-50 text-blue-700' },
    { label: 'Halaman CMS', value: counts.pages ?? 0, sub: `${counts.menus ?? 0} menu aktif`, icon: FileText, tab: 'pages', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Pesan Belum Dibaca', value: counts.unreadContacts ?? 0, sub: `${counts.totalContacts ?? 0} total`, icon: Mail, tab: 'contacts', color: 'bg-amber-50 text-amber-700' },
    { label: 'Popup Aktif', value: counts.announcements ?? 0, sub: 'Pengumuman', icon: Megaphone, tab: 'announcements', color: 'bg-purple-50 text-purple-700' },
    { label: 'Dokumen Unduhan', value: counts.downloads ?? 0, sub: 'Arsip publik', icon: Download, tab: 'downloads', color: 'bg-teal-50 text-teal-700' },
  ];

  const securityChecks = [
    { label: 'Koneksi HTTPS', ok: Boolean(security.https), note: security.https ? 'Aktif' : 'HTTP Lokal' },
    { label: 'Setup Admin Terkunci', ok: Boolean(security.setupLocked), note: security.setupLocked ? 'Terkunci' : 'Belum terkunci' },
    { label: 'Isolasi Direktori Data', ok: Boolean(security.dataOutsideWebroot), note: security.dataOutsideWebroot ? 'Di luar webroot' : 'Storage terproteksi' },
    { label: 'Mode Maintenance', ok: !security.maintenanceMode, note: security.maintenanceMode ? 'Aktif' : 'Website Normal' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="text-left bg-white rounded-2xl border border-gray-200/80 p-5 hover:border-emerald-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">{card.label}</p>
                  <p className="text-2xl font-heading font-bold text-gray-900 mt-1">{card.value}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{card.sub}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-heading font-bold text-gray-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Postur Keamanan Website
            </h3>
            <span className="text-[11px] font-mono text-gray-400">PHP {security.phpVersion || '-'}</span>
          </div>
          <div className="space-y-2.5">
            {securityChecks.map((item) => (
              <div key={item.label} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
                <span className="text-xs font-medium text-gray-700">{item.label}</span>
                <span className={`inline-flex items-center gap-1 text-xs font-semibold ${item.ok ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {item.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {item.note}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              {counts.admins ?? 1} Admin aktif terdaftar
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('security')}
              className="text-emerald-700 font-semibold hover:underline"
            >
              Kelola Keamanan →
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-heading font-bold text-gray-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              Aktivitas Admin Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('security')}
              className="text-xs text-emerald-700 font-semibold hover:underline"
            >
              Semua Log
            </button>
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {recentLogs.map((log) => (
                <div key={log.id} className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{log.action}</p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {log.adminUsername || 'sistem'} • {log.ipAddress}
                    </p>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
