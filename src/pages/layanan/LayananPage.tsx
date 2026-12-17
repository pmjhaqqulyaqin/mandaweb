import { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Globe,
  BookOpen,
  Search as SearchIcon,
  Users,
  Briefcase,
  BookUser,
  MessageSquareWarning,
  ClipboardCheck,
  ChevronDown,
  ArrowRight,
  X,
  Phone,
  Sparkles,
  FolderDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero, EditorialEmptyState } from '@/ui';

type AudienceGroup = 'Semua' | 'Siswa & Alumni' | 'Tamu & Instansi' | 'Pengaduan & Survei';

const SERVICE_CARDS = [
  {
    name: 'Surat Keterangan',
    description: 'Layanan pembuatan Surat Keterangan Aktif belajar, Surat Keterangan Berkelakuan Baik, dan sejenisnya.',
    icon: FileText,
    slug: 'izin-pembuatan-surat-keterangan',
    audience: 'Siswa & Alumni' as AudienceGroup,
    badge: 'Administrasi Siswa',
  },
  {
    name: 'Legalisir Online',
    description: 'Layanan verifikasi dan pengesahan legalisir Ijazah, Rapor, SKHUN/SKHUAM, dan dokumen resmi madrasah.',
    icon: Globe,
    slug: 'legalisir-online',
    audience: 'Siswa & Alumni' as AudienceGroup,
    badge: 'Alumni & Lulusan',
  },
  {
    name: 'Izin Siswa',
    description: 'Permohonan izin tidak mengikuti pembelajaran bagi peserta didik MAN 2 Lombok Timur.',
    icon: BookOpen,
    slug: 'izin-siswa',
    audience: 'Siswa & Alumni' as AudienceGroup,
    badge: 'Kesiswaan',
  },
  {
    name: 'Izin Penelitian',
    description: 'Layanan pengajuan observasi, wawancara, dan penelitian akademik di lingkungan madrasah.',
    icon: SearchIcon,
    slug: 'izin-penelitian',
    audience: 'Tamu & Instansi' as AudienceGroup,
    badge: 'Akademik & Kampus',
  },
  {
    name: 'Izin Sosialisasi',
    description: 'Layanan permohonan penyuluhan, sosialisasi program, atau kunjungan edukatif dari instansi luar.',
    icon: Users,
    slug: 'izin-sosialisasi',
    audience: 'Tamu & Instansi' as AudienceGroup,
    badge: 'Kemitraan & Instansi',
  },
  {
    name: 'Izin Magang',
    description: 'Layanan permohonan praktik lapangan (PPL/PKL/Magang) di MAN 2 Lombok Timur.',
    icon: Briefcase,
    slug: 'izin-magang',
    audience: 'Tamu & Instansi' as AudienceGroup,
    badge: 'PPL / PKL',
  },
  {
    name: 'Buku Tamu',
    description: 'Pencatatan layanan kunjungan tamu perorangan maupun delegasi instansi resmi ke madrasah.',
    icon: BookUser,
    slug: 'buku-tamu',
    audience: 'Tamu & Instansi' as AudienceGroup,
    badge: 'Penerimaan Tamu',
  },
  {
    name: 'Layanan Pengaduan',
    description: 'Kanal penyampaian saran, kritik, dan pengaduan masyarakat terkait pelayanan maupun kegiatan madrasah.',
    icon: MessageSquareWarning,
    slug: 'layanan-pengaduan',
    audience: 'Pengaduan & Survei' as AudienceGroup,
    badge: 'Aspirasi Publik',
  },
  {
    name: 'Survey Pelayanan',
    description: 'Evaluasi kepuasan masyarakat terhadap mutu pelayanan administrasi satu pintu madrasah.',
    icon: ClipboardCheck,
    slug: 'survey-layanan',
    audience: 'Pengaduan & Survei' as AudienceGroup,
    badge: 'Mutu Layanan',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Bagaimana alur umum pengajuan layanan di Tata Usaha (PTSP)?',
    a: 'Pemohon menyiapkan dokumen identitas atau surat pengantar resmi sesuai jenis layanan yang dipilih, lalu menyampaikan berkas ke loket Tata Usaha MAN 2 Lombok Timur pada jam layanan kerja.',
  },
  {
    q: 'Apa saja dokumen dasar untuk permohonan Legalisir Ijazah atau SKL?',
    a: 'Bawa dokumen asli yang akan dilegalisir beserta fotokopinya yang jelas ke loket Tata Usaha atau hubungi pengelola melalui formulir Kontak website untuk konfirmasi jadwal pengambilan.',
  },
  {
    q: 'Bagaimana prosedur permohonan Izin Penelitian atau Magang (PPL/PKL)?',
    a: 'Pemohon menyiapkan surat pengantar resmi dari perguruan tinggi atau instansi terkait beserta proposal singkat kegiatan, kemudian mengajukannya kepada bagian Tata Usaha / Humas madrasah.',
  },
  {
    q: 'Apakah orang tua atau siswa dapat menyampaikan permohonan Surat Keterangan secara langsung?',
    a: 'Ya, peserta didik aktif maupun orang tua/wali dapat langsung mengajukan permohonan Surat Keterangan Aktif atau Berkelakuan Baik melalui layanan kesiswaan dan Tata Usaha.',
  },
  {
    q: 'Bagaimana cara menyampaikan pengaduan atau saran terkait layanan?',
    a: 'Masyarakat, orang tua, dan alumni dapat menggunakan formulir Hubungi Kami di halaman Beranda atau menghubungi kontak resmi Tata Usaha MAN 2 Lombok Timur.',
  },
];

const SLUG_ALIASES: Record<string, string> = {
  'izin-legalisir-online': 'legalisir-online',
  'permohonan-izin-siswa': 'izin-siswa',
  'layanan-pengaduan-masyarakat': 'layanan-pengaduan',
};

const FAQItem = ({ item }: { item: (typeof FAQ_ITEMS)[0] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-border-light dark:border-border-dark last:border-b-0">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 sm:py-5 text-left group hover:text-primary transition-colors"
      >
        <span className="text-sm sm:text-[15px] font-semibold text-text-primary dark:text-text-darkPrimary group-hover:text-primary pr-4">
          {item.q}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-text-secondary shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        />
      </button>
      {isOpen && (
        <p className="pb-4 sm:pb-5 text-xs sm:text-sm text-text-secondary dark:text-text-darkSecondary leading-relaxed">
          {item.a}
        </p>
      )}
    </div>
  );
};

export const LayananPage = ({ initialServiceSlug }: { initialServiceSlug?: string }) => {
  const [activeGroup, setActiveGroup] = useState<AudienceGroup>('Semua');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedService, setSelectedService] = useState<(typeof SERVICE_CARDS)[0] | null>(() => {
    if (!initialServiceSlug) return null;
    const normalized = SLUG_ALIASES[initialServiceSlug] || initialServiceSlug;
    return SERVICE_CARDS.find((c) => c.slug === normalized) || null;
  });

  useEffect(() => {
    if (!initialServiceSlug) return;
    const normalized = SLUG_ALIASES[initialServiceSlug] || initialServiceSlug;
    const matched = SERVICE_CARDS.find((c) => c.slug === normalized) || null;
    if (matched) setSelectedService(matched);
  }, [initialServiceSlug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredServices = useMemo(() => {
    return SERVICE_CARDS.filter((item) => {
      const groupMatch = activeGroup === 'Semua' || item.audience === activeGroup;
      const q = searchTerm.trim().toLowerCase();
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q);
      return groupMatch && textMatch;
    });
  }, [activeGroup, searchTerm]);

  const groups: AudienceGroup[] = ['Semua', 'Siswa & Alumni', 'Tamu & Instansi', 'Pengaduan & Survei'];

  return (
    <main className="flex-1 bg-[#F6F7F2] dark:bg-background-dark">
      <PageHero
        eyebrow="Pelayanan Terpadu Satu Pintu (PTSP)"
        title="SALAM MANDA"
        subtitle="Sistem Aplikasi Layanan Administrasi MAN 2 Lombok Timur bagi peserta didik, orang tua, alumni, dan masyarakat."
        icon={<Sparkles className="w-3.5 h-3.5" />}
        breadcrumbs={[{ label: 'Layanan Publik (SALAM MANDA)' }]}
        rightSlot={
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => scrollTo('services-section')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] font-heading font-bold text-xs sm:text-sm shadow-sm transition-colors"
            >
              Jelajahi Jenis Layanan
            </button>
            <Link
              to="/page/unduhan"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-heading font-semibold text-xs sm:text-sm transition-colors"
            >
              <FolderDown className="w-4 h-4" />
              <span>Pusat Unduhan</span>
            </Link>
          </div>
        }
      />

      {/* Services Section */}
      <section id="services-section" className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                Direktori Layanan Resmi
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary">
                Pilih Jenis Layanan Madrasah
              </h2>
              <p className="mt-2 text-sm text-text-secondary dark:text-text-darkSecondary">
                Ketuk kartu layanan untuk melihat prosedur pengajuan dan dokumen persyaratan yang perlu disiapkan.
              </p>
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <SearchIcon
                className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari layanan..."
                aria-label="Cari jenis layanan"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-sm text-text-primary dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-7">
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setActiveGroup(grp)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  activeGroup === grp
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-[#F6F7F2] dark:bg-background-dark text-text-secondary hover:bg-[#E8F1EA] hover:text-primary border border-border-light dark:border-border-dark'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          {filteredServices.length === 0 ? (
            <EditorialEmptyState
              title="Layanan Tidak Ditemukan"
              description="Coba ubah kata kunci pencarian atau pilih kategori semua layanan."
              icon={<SearchIcon className="w-6 h-6" />}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredServices.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.slug}
                    type="button"
                    onClick={() => setSelectedService(card)}
                    className="group text-left bg-[#F6F7F2] dark:bg-background-dark rounded-2xl border border-border-light dark:border-border-dark p-6 hover:bg-white dark:hover:bg-background-dark-elevated hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#A7F3D0] flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-[11px] font-semibold text-text-secondary">
                          {card.badge}
                        </span>
                      </div>

                      <h3 className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-base sm:text-lg mb-2 group-hover:text-primary transition-colors">
                        {card.name}
                      </h3>

                      <p className="text-xs sm:text-sm text-text-secondary dark:text-text-darkSecondary leading-relaxed">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-border-light dark:border-border-dark flex items-center justify-between text-xs font-bold text-[#145C3B] dark:text-[#6EE7B7]">
                      <span>Lihat Prosedur</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F6F7F2] dark:bg-background-dark border-b border-border-light dark:border-border-dark">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
              Pusat Bantuan Layanan
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-2 text-sm text-text-secondary dark:text-text-darkSecondary">
              Panduan standar pengajuan layanan administrasi madrasah.
            </p>
          </div>

          <div className="bg-white dark:bg-background-dark-elevated rounded-2xl shadow-sm border border-border-light dark:border-border-dark px-5 sm:px-7">
            {FAQ_ITEMS.map((item, index) => (
              <FAQItem key={index} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Tracking / Direct Counter Notice Section */}
      <section id="tracking-section" className="py-12 sm:py-16 bg-white dark:bg-background-dark-elevated">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="bg-[#F6F7F2] dark:bg-background-dark rounded-3xl border border-border-light dark:border-border-dark p-6 sm:p-8 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold uppercase tracking-wider">
              Pelacakan Daring PTSP Dinonaktifkan Sementara
            </span>
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary">
              Status Permohonan Layanan (PTSP)
            </h2>
            <p className="text-text-secondary dark:text-text-darkSecondary text-xs sm:text-sm leading-relaxed">
              Selama pemisahan sistem layanan terpadu madrasah, seluruh pengajuan berkas maupun konfirmasi status dilayani langsung melalui loket Tata Usaha MAN 2 Lombok Timur atau formulir Kontak website.
            </p>
            <div className="pt-2">
              <Link
                to="/#contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold transition-colors shadow-sm"
              >
                <Phone className="w-4 h-4" />
                <span>Hubungi Tata Usaha</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Service Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
          onClick={() => setSelectedService(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            className="relative w-full max-w-md bg-white dark:bg-background-dark-elevated rounded-3xl shadow-2xl p-6 sm:p-7 border border-border-light dark:border-border-dark"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Tutup detail layanan"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F6F7F2] hover:bg-[#E8F1EA] flex items-center justify-center text-text-secondary"
            >
              <X size={16} />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-[#E8F1EA] text-[#145C3B] flex items-center justify-center mb-4">
              <selectedService.icon className="w-6 h-6" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#26764F] mb-1">
              {selectedService.badge}
            </p>
            <h3
              id="service-modal-title"
              className="text-xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary mb-2"
            >
              {selectedService.name}
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
              {selectedService.description}
            </p>
            <div className="bg-[#E8F1EA]/80 border border-[#145C3B]/15 rounded-2xl p-4 text-xs sm:text-[13px] text-[#145C3B] space-y-2 mb-5">
              <p className="font-bold">Prosedur Pengajuan Layanan (PTSP):</p>
              <p>1. Siapkan dokumen pendukung (identitas pemohon / surat pengantar / berkas terkait).</p>
              <p>2. Ajukan permohonan melalui loket Tata Usaha MAN 2 Lombok Timur pada jam kerja atau sampaikan via formulir Kontak.</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-4 py-2.5 rounded-xl border border-border-light text-xs font-bold text-text-primary hover:bg-[#F6F7F2]"
              >
                Tutup
              </button>
              <Link
                to="/#contact"
                onClick={() => setSelectedService(null)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                <Phone size={14} />
                <span>Hubungi Tata Usaha</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
