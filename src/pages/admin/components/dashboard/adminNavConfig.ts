import {
  LayoutDashboard,
  Newspaper,
  Trophy,
  Image as ImageIcon,
  FileText,
  Menu as MenuIcon,
  Megaphone,
  Download,
  GraduationCap,
  Users,
  Mail,
  Settings,
  ShieldCheck,
  LucideIcon,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  {
    id: 'overview',
    label: 'Ringkasan',
    shortLabel: 'Beranda',
    subtitle: 'Statistik, grafik aktivitas & keamanan website',
    keywords: 'dashboard beranda ringkasan statistik overview grafik sinkronisasi',
    icon: LayoutDashboard,
    tintBg: 'bg-violet-100/80 text-violet-700',
  },
  {
    id: 'news',
    label: 'Berita & Artikel',
    shortLabel: 'Berita',
    subtitle: 'Publikasi berita, prestasi & artikel',
    keywords: 'berita artikel tulis publikasi post prestasi pengumuman',
    icon: Newspaper,
    tintBg: 'bg-sky-100/80 text-sky-700',
  },
  {
    id: 'achievements',
    label: 'Kejuaraan & Prestasi',
    shortLabel: 'Prestasi',
    subtitle: 'Etalase capaian siswa & tautan liputan berita',
    keywords: 'kejuaraan prestasi juara lomba olimpiade piala medali snbp',
    icon: Trophy,
    tintBg: 'bg-amber-100/80 text-amber-700',
  },
  {
    id: 'gallery',
    label: 'Galeri Kegiatan',
    shortLabel: 'Galeri',
    subtitle: 'Album dokumentasi foto kegiatan madrasah',
    keywords: 'galeri foto gambar dokumentasi album',
    icon: ImageIcon,
    tintBg: 'bg-indigo-100/80 text-indigo-700',
  },
  {
    id: 'pages',
    label: 'Halaman Dinamis',
    shortLabel: 'Halaman',
    subtitle: 'Profil madrasah, visi misi, sejarah (/page)',
    keywords: 'halaman dinamis profil visi misi sejarah sambutan slug cms',
    icon: FileText,
    tintBg: 'bg-purple-100/80 text-purple-700',
  },
  {
    id: 'menus',
    label: 'Menu Navigasi',
    shortLabel: 'Menu',
    subtitle: 'Struktur tautan & dropdown header website',
    keywords: 'menu navigasi header tautan link dropdown',
    icon: MenuIcon,
    tintBg: 'bg-cyan-100/80 text-cyan-700',
  },
  {
    id: 'announcements',
    label: 'Pengumuman Popup',
    shortLabel: 'Popup',
    subtitle: 'Banner & modal info pembuka halaman utama',
    keywords: 'pengumuman popup modal banner info beranda',
    icon: Megaphone,
    tintBg: 'bg-pink-100/80 text-pink-700',
  },
  {
    id: 'downloads',
    label: 'Pusat Unduhan',
    shortLabel: 'Unduhan',
    subtitle: 'Arsip PDF, formulir & dokumen publik',
    keywords: 'pusat unduhan file dokumen pdf brosur upload arsip',
    icon: Download,
    tintBg: 'bg-teal-100/80 text-teal-700',
  },
  {
    id: 'ppdb',
    label: 'Info PPDB / PMB',
    shortLabel: 'PPDB',
    subtitle: 'Jalur penerimaan, jadwal & panitia PMB',
    keywords: 'ppdb pmb pendaftaran murid baru jalur kuota brosur sk',
    icon: GraduationCap,
    tintBg: 'bg-emerald-100/80 text-emerald-700',
  },
  {
    id: 'alumni',
    label: 'Keluarga Alumni',
    shortLabel: 'Alumni',
    subtitle: 'Pengajuan data lulusan, kisah inspiratif & agenda alumni',
    keywords: 'alumni lulusan ikama reuni tracer kisah berbagi angkatan',
    icon: Users,
    tintBg: 'bg-teal-100/80 text-teal-700',
  },
  {
    id: 'contacts',
    label: 'Pesan Kontak',
    shortLabel: 'Pesan',
    subtitle: 'Kotak masuk pesan & saran pengunjung',
    keywords: 'pesan kontak inbox saran kritik email pengunjung',
    icon: Mail,
    tintBg: 'bg-amber-100/80 text-amber-700',
  },
  {
    id: 'settings',
    label: 'Pengaturan Website',
    shortLabel: 'Setting',
    subtitle: 'Identitas madrasah, logo, hero slider & maintenance',
    keywords: 'pengaturan website setting logo favicon peta maps hero slider maintenance',
    icon: Settings,
    tintBg: 'bg-orange-100/80 text-orange-700',
  },
  {
    id: 'security',
    label: 'Admin & Keamanan',
    shortLabel: 'Keamanan',
    subtitle: 'Kelola akun admin, sandi & log audit',
    keywords: 'admin keamanan security password user superadmin audit log',
    icon: ShieldCheck,
    tintBg: 'bg-rose-100/80 text-rose-700',
  },
] as const;

export type AdminTabId = (typeof ADMIN_NAV_ITEMS)[number]['id'];

export interface AdminNavItem {
  id: AdminTabId;
  label: string;
  shortLabel: string;
  subtitle: string;
  keywords: string;
  icon: LucideIcon;
  tintBg: string;
}

export function isValidAdminTab(tab?: string | null): tab is AdminTabId {
  return ADMIN_NAV_ITEMS.some((item) => item.id === tab);
}
