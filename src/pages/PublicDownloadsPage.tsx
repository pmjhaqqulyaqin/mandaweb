import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileText,
  FileSpreadsheet,
  Presentation,
  FileArchive,
  Image as ImageIcon,
  Smartphone,
  File as FileIcon,
  Search,
  Download,
  Link2,
  FolderOpen,
  History,
  ArrowRight,
  FolderDown,
} from 'lucide-react';
import { PageHero, EditorialEmptyState } from '@/ui';
import { useDownloads, DownloadItem } from '../hooks/api/useDownloads';
import { ADMIN_API_BASE_URL, resolveAssetUrl } from '../lib/api';

function getFileIcon(fileType: string) {
  switch (fileType) {
    case 'pdf':
      return { Icon: FileText, bgClass: 'bg-red-50', textClass: 'text-red-600' };
    case 'docx':
      return { Icon: FileText, bgClass: 'bg-[#E8F1EA]', textClass: 'text-[#145C3B]' };
    case 'xlsx':
      return { Icon: FileSpreadsheet, bgClass: 'bg-emerald-50', textClass: 'text-emerald-700' };
    case 'pptx':
      return { Icon: Presentation, bgClass: 'bg-amber-50', textClass: 'text-amber-700' };
    case 'zip':
      return { Icon: FileArchive, bgClass: 'bg-stone-100', textClass: 'text-stone-700' };
    case 'img':
      return { Icon: ImageIcon, bgClass: 'bg-[#E8F1EA]', textClass: 'text-[#26764F]' };
    case 'apk':
      return { Icon: Smartphone, bgClass: 'bg-emerald-50', textClass: 'text-emerald-700' };
    default:
      return { Icon: FileIcon, bgClass: 'bg-gray-100', textClass: 'text-gray-600' };
  }
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

type CategoryFilter = 'all' | 'pdf_documents' | 'project_assets' | 'archive';

export const PublicDownloadsPage = () => {
  const { queryPublic } = useDownloads();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const items = queryPublic.data || [];

  const categoryCounts = useMemo(
    () => ({
      all: items.length,
      pdf_documents: items.filter((i) => i.category === 'pdf_documents').length,
      project_assets: items.filter((i) => i.category === 'project_assets').length,
      archive: items.filter((i) => i.category === 'archive').length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    let filtered = items;
    if (activeCategory !== 'all') {
      filtered = filtered.filter((i) => i.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.fileName.toLowerCase().includes(q) ||
          (i.description && i.description.toLowerCase().includes(q))
      );
    }
    return filtered;
  }, [items, activeCategory, searchQuery]);

  const handleDownload = (item: DownloadItem) => {
    const url = item.filePath?.startsWith('/admin-api/')
      ? `${ADMIN_API_BASE_URL}/public/downloads/${encodeURIComponent(item.id)}/file`
      : resolveAssetUrl(item.filePath);
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = item.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async (item: DownloadItem) => {
    const resolved = resolveAssetUrl(item.filePath);
    const url = resolved.startsWith('/') ? `${window.location.origin}${resolved}` : resolved;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Tautan unduhan berhasil disalin.');
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      toast.success('Tautan unduhan berhasil disalin.');
    }
  };

  const categories: { key: CategoryFilter; label: string }[] = [
    { key: 'all', label: 'Semua Berkas' },
    { key: 'pdf_documents', label: 'Dokumen PDF' },
    { key: 'project_assets', label: 'Aset & Formulir' },
    { key: 'archive', label: 'Arsip (ZIP)' },
  ];

  return (
    <main className="flex-1 w-full bg-[#F6F7F2] dark:bg-background-dark">
      <PageHero
        eyebrow="Dokumen Resmi Madrasah"
        title="Pusat Unduhan & Arsip Publik"
        subtitle="Akses berkas resmi, formulir layanan, pedoman akademik, serta lampiran publikasi MAN 2 Lombok Timur."
        icon={<FolderDown className="w-3.5 h-3.5" />}
        breadcrumbs={[
          { label: 'Layanan', to: '/page/layanan' },
          { label: 'Pusat Unduhan' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {queryPublic.isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-text-secondary text-sm font-medium">Memuat daftar dokumen...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Sidebar Category Filter + SALAM MANDA Shortcut */}
            <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
              <div className="bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-5 rounded-2xl shadow-sm">
                <h2 className="text-xs font-bold text-[#145C3B] dark:text-[#6EE7B7] mb-3 uppercase tracking-wider">
                  Kategori Berkas
                </h2>
                <nav className="grid grid-cols-2 lg:grid-cols-1 gap-1.5" aria-label="Filter kategori dokumen">
                  {categories.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setActiveCategory(cat.key)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        activeCategory === cat.key
                          ? 'bg-[#E8F1EA] text-[#145C3B] dark:bg-[#145C3B]/35 dark:text-[#A7F3D0]'
                          : 'text-text-secondary dark:text-text-darkSecondary hover:bg-[#F6F7F2] dark:hover:bg-background-dark'
                      }`}
                    >
                      <span className="truncate">{cat.label}</span>
                      <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-background-dark text-[11px] font-bold">
                        {categoryCounts[cat.key]}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="bg-[#145C3B] text-white p-5 sm:p-6 rounded-2xl shadow-sm relative overflow-hidden">
                <FolderOpen className="w-14 h-14 text-white/10 absolute -right-2 -bottom-2 pointer-events-none" />
                <h3 className="text-base font-heading font-bold mb-1.5">Layanan Persuratan PTSP</h3>
                <p className="text-[#E8F1EA]/90 text-xs sm:text-sm mb-4 leading-relaxed">
                  Memerlukan surat keterangan, legalisir ijazah, atau izin penelitian? Kunjungi kanal SALAM MANDA.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/page/layanan"
                    className="inline-flex items-center gap-1.5 bg-white text-[#145C3B] hover:bg-[#E8F1EA] px-3.5 py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>Lihat Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/page/layanan#tracking-section"
                    className="inline-flex items-center border border-white/25 text-white hover:bg-white/10 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors"
                  >
                    Cek Status
                  </Link>
                </div>
              </div>
            </aside>

            {/* Document Browser Area */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-5">
              {/* Search Bar */}
              <div className="bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-3.5 sm:p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 sm:max-w-md">
                  <Search
                    className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Cari nama dokumen"
                    className="w-full h-10 pl-10 pr-3.5 bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl text-sm text-text-primary dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    placeholder="Cari nama dokumen atau formulir..."
                  />
                </div>
                <span className="text-xs font-semibold text-text-secondary dark:text-text-darkSecondary">
                  Menampilkan {filteredItems.length} berkas
                </span>
              </div>

              {filteredItems.length === 0 ? (
                <EditorialEmptyState
                  title="Belum Ada Dokumen Ditemukan"
                  description="Berkas resmi atau hasil pencarian yang sesuai belum tersedia saat ini."
                  icon={<FolderOpen className="w-6 h-6" />}
                />
              ) : (
                <div className="bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark rounded-2xl overflow-hidden shadow-sm">
                  {/* Desktop Table Header (Hidden on < md) */}
                  <div className="hidden md:grid px-5 py-3.5 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark grid-cols-12 gap-4 text-xs font-bold text-text-secondary dark:text-text-darkSecondary uppercase tracking-wider">
                    <div className="col-span-6">Nama Dokumen</div>
                    <div className="col-span-1 text-center">Tipe</div>
                    <div className="col-span-2 text-center">Ukuran</div>
                    <div className="col-span-3 text-right">Aksi</div>
                  </div>

                  {/* Mobile-First Cards + Clean Desktop Rows */}
                  <div className="divide-y divide-border-light dark:divide-border-dark">
                    {filteredItems.map((item) => {
                      const iconInfo = getFileIcon(item.fileType);
                      const FileTypeIcon = iconInfo.Icon;
                      return (
                        <div
                          key={item.id}
                          className="p-4 sm:px-5 sm:py-4 flex flex-col md:grid md:grid-cols-12 gap-3.5 md:gap-4 md:items-center hover:bg-[#F6F7F2]/70 dark:hover:bg-background-dark/60 transition-colors"
                        >
                          <div className="md:col-span-6 flex items-start sm:items-center gap-3.5 min-w-0">
                            <div
                              className={`w-11 h-11 rounded-xl ${iconInfo.bgClass} flex items-center justify-center shrink-0`}
                            >
                              <FileTypeIcon className={`w-5 h-5 ${iconInfo.textClass}`} aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-heading font-bold text-text-primary dark:text-text-darkPrimary leading-snug break-words">
                                {item.title}
                              </p>
                              {item.description && (
                                <p className="text-xs text-text-secondary dark:text-text-darkSecondary mt-0.5 line-clamp-2">
                                  {item.description}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-text-secondary dark:text-text-darkSecondary">
                                <span>Diperbarui {formatDate(item.updatedAt || item.createdAt)}</span>
                                <span className="md:hidden">•</span>
                                <span className="md:hidden uppercase font-bold text-[#145C3B]">
                                  {item.fileType}
                                </span>
                                <span className="md:hidden">•</span>
                                <span className="md:hidden font-medium">{formatFileSize(item.fileSize)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="hidden md:flex md:col-span-1 justify-center">
                            <span className="bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#A7F3D0] px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase">
                              {item.fileType}
                            </span>
                          </div>

                          <div className="hidden md:flex md:col-span-2 justify-center text-xs font-semibold text-text-secondary dark:text-text-darkSecondary tabular-nums">
                            {formatFileSize(item.fileSize)}
                          </div>

                          <div className="md:col-span-3 flex items-center justify-end gap-2 pt-1 md:pt-0">
                            <button
                              type="button"
                              onClick={() => handleCopyLink(item)}
                              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border border-border-light dark:border-border-dark text-text-secondary dark:text-text-darkSecondary hover:text-primary hover:border-primary/40 transition-colors text-xs font-semibold"
                              title="Salin tautan"
                            >
                              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Salin</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white transition-colors text-xs font-bold shadow-sm"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Unduh</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="py-8 px-6 rounded-2xl bg-white dark:bg-background-dark-elevated border border-dashed border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#E8F1EA] text-[#145C3B] flex items-center justify-center shrink-0">
                    <History className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-heading font-bold text-text-primary dark:text-text-darkPrimary">
                      Butuh Arsip Fisik / Dokumen Lama?
                    </p>
                    <p className="text-xs text-text-secondary dark:text-text-darkSecondary mt-0.5">
                      Silakan menghubungi petugas Tata Usaha MAN 2 Lombok Timur secara langsung pada jam kerja.
                    </p>
                  </div>
                </div>
                <Link
                  to="/page/layanan"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-primary/30 text-[#145C3B] dark:text-[#6EE7B7] text-xs font-bold hover:bg-[#E8F1EA] transition-colors shrink-0"
                >
                  <span>Panduan Layanan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
