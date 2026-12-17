import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Trophy,
  ClipboardList,
  ChevronDown,
  ArrowRight,
  Users,
  Calendar,
  Target,
  CheckCircle2,
  Clock,
  X,
  Phone,
  ZoomIn,
  HelpCircle,
  FileImage,
} from 'lucide-react';
import { PageHero, EditorialEmptyState } from '@/ui';
import { HeaderWithSettings } from '../../components/HeaderWithSettings';
import { FooterWithSettings } from '../../components/FooterWithSettings';
import { SEO } from '../../components/SEO';
import { fetchPublicHybrid, resolveAssetUrl } from '../../lib/api';

const FAQ_ITEMS = [
  {
    q: 'Kapan pendaftaran dibuka?',
    a: 'Jadwal pendaftaran disesuaikan oleh panitia PMB. Silakan cek halaman ini secara berkala atau hubungi Tata Usaha MAN 2 Lombok Timur.',
  },
  {
    q: 'Apa perbedaan jalur Prestasi dan Reguler?',
    a: 'Jalur Prestasi mensyaratkan sertifikat prestasi minimal tingkat kabupaten dan nilai rata-rata ≥ 80. Jalur Reguler mensyaratkan nilai rata-rata ≥ 70 dan berdomisili dalam zonasi sekolah.',
  },
  {
    q: 'Dokumen apa saja yang perlu disiapkan?',
    a: 'SKL/Ijazah, Kartu Keluarga, Akta Kelahiran, Pas Foto 3x4, dan Sertifikat Prestasi (khusus jalur Prestasi).',
  },
  {
    q: 'Bagaimana cara mengecek status pendaftaran?',
    a: 'Untuk informasi verifikasi berkas atau status pendaftaran, silakan hubungi kontak Panitia PMB yang tercantum atau bagian Tata Usaha madrasah.',
  },
  {
    q: 'Apakah bisa mendaftar lebih dari satu jalur?',
    a: 'Tidak. Setiap calon murid hanya dapat mendaftar pada satu jalur pendaftaran.',
  },
  {
    q: 'Bagaimana jika data yang diisi salah?',
    a: 'Hubungi panitia PMB melalui kontak resmi di bawah ini untuk melakukan perbaikan data.',
  },
];

const JalurCard = ({
  jalur,
  onOpenGuide,
}: {
  jalur: any;
  onOpenGuide: (jalur: any) => void;
}) => {
  const isPrestasi = (jalur.namaJalur || '').toUpperCase().includes('PRESTASI');
  const Icon = isPrestasi ? Trophy : ClipboardList;

  const now = new Date();
  const isOpen =
    (!jalur.jadwalBuka || now >= new Date(jalur.jadwalBuka)) &&
    (!jalur.jadwalTutup || now <= new Date(jalur.jadwalTutup));
  const isUpcoming = jalur.jadwalBuka && now < new Date(jalur.jadwalBuka);

  const persyaratanList = jalur.persyaratan ? String(jalur.persyaratan).split(';').filter(Boolean) : [];

  return (
    <div className="bg-white dark:bg-background-dark-elevated rounded-3xl border border-border-light dark:border-border-dark shadow-sm hover:shadow-md hover:border-primary/35 transition-all duration-300 overflow-hidden flex flex-col">
      <div className={`h-2 ${isPrestasi ? 'bg-amber-500' : 'bg-[#145C3B]'}`} />

      <div className="p-6 sm:p-7 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isPrestasi
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-[#E8F1EA] text-[#145C3B] border border-[#145C3B]/15'
              }`}
            >
              <Icon className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                Jalur Penerimaan
              </p>
              <h3 className="font-heading font-extrabold text-lg sm:text-xl text-text-primary dark:text-text-darkPrimary truncate">
                {jalur.namaJalur}
              </h3>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
              isOpen
                ? 'bg-[#E8F1EA] text-[#145C3B] border border-[#145C3B]/20'
                : isUpcoming
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isOpen ? 'Dibuka' : isUpcoming ? 'Segera' : 'Ditutup'}
          </span>
        </div>

        <p className="text-sm text-text-secondary dark:text-text-darkSecondary leading-relaxed mb-5">
          {jalur.deskripsi}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-4 p-3.5 rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark">
          <div className="flex items-center gap-2 text-xs text-text-primary dark:text-text-darkPrimary">
            <Users className="w-4 h-4 text-[#145C3B] shrink-0" aria-hidden="true" />
            <span>
              Kuota: <strong>{jalur.kuota} Siswa</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-primary dark:text-text-darkPrimary">
            <Target className="w-4 h-4 text-[#145C3B] shrink-0" aria-hidden="true" />
            <span>
              Min. Nilai: <strong>{jalur.nilaiMinimum}</strong>
            </span>
          </div>
        </div>

        {(jalur.jadwalBuka || jalur.jadwalTutup) && (
          <div className="flex items-center gap-2 text-xs font-medium text-text-secondary dark:text-text-darkSecondary mb-5">
            <Calendar className="w-4 h-4 text-[#26764F] shrink-0" aria-hidden="true" />
            <span>
              {jalur.jadwalBuka
                ? new Date(jalur.jadwalBuka).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—'}
              {' – '}
              {jalur.jadwalTutup
                ? new Date(jalur.jadwalTutup).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—'}
            </span>
          </div>
        )}

        {persyaratanList.length > 0 && (
          <div className="mb-6 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-text-primary dark:text-text-darkPrimary mb-2">
              Persyaratan Utama
            </p>
            <ul className="space-y-1.5">
              {persyaratanList.map((p: string, i: number) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs text-text-secondary dark:text-text-darkSecondary leading-relaxed"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#145C3B] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{p.trim()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => onOpenGuide(jalur)}
          className={`w-full min-h-[44px] flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-heading font-bold transition-colors ${
            isOpen
              ? 'bg-primary hover:bg-primary-hover text-white shadow-sm'
              : isUpcoming
              ? 'bg-[#E8F1EA] hover:bg-[#145C3B] hover:text-white text-[#145C3B]'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {isOpen ? (
            <>
              <span>Lihat Panduan Pendaftaran</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : isUpcoming ? (
            <>
              <Clock className="w-4 h-4" />
              <span>Lihat Jadwal &amp; Syarat</span>
            </>
          ) : (
            <span>Lihat Detail Jalur</span>
          )}
        </button>
      </div>
    </div>
  );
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

export const PPDBInfoPage = () => {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedJalur, setSelectedJalur] = useState<any>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const data = await fetchPublicHybrid<any>('/ppdb', '/ppdb/config');
        setConfig(data);
      } catch (err) {
        console.error('Failed to load PPDB config:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setSelectedJalur(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Respect per-jalur isActive toggle from Admin PPDB
  const jalurList = (config?.jalur || []).filter((j: any) => j.isActive !== false);
  const systemName = config?.namaSistem || 'SIMPMB';
  const tahunAjaran = config?.tahunAjaran || '2026/2027';

  const now = new Date();
  const tglPengumuman = config?.tanggalPengumuman ? new Date(config.tanggalPengumuman) : null;
  const batasDaftarUlang = config?.batasDaftarUlang ? new Date(config.batasDaftarUlang) : null;
  const isAnnouncementPhase = Boolean(
    tglPengumuman && now >= tglPengumuman && (!batasDaftarUlang || now <= batasDaftarUlang)
  );

  return (
    <div className="min-h-screen bg-[#F6F7F2] dark:bg-background-dark flex flex-col">
      <SEO
        title={`${systemName} (${tahunAjaran})`}
        description={`Informasi resmi Penerimaan Murid Baru MAN 2 Lombok Timur Tahun Ajaran ${tahunAjaran}.`}
      />
      <HeaderWithSettings />

      <main className="flex-1">
        <PageHero
          eyebrow={`${systemName} · Tahun Ajaran ${tahunAjaran}`}
          title="Penerimaan Murid Baru"
          subtitle="Informasi resmi jalur pendaftaran, persyaratan berkas, jadwal penting, serta kontak panitia penerimaan peserta didik baru MAN 2 Lombok Timur."
          icon={<GraduationCap className="w-3.5 h-3.5" />}
          breadcrumbs={[{ label: 'Info SIMPMB / PPDB' }]}
          rightSlot={
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => scrollTo('jalur-section')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#145C3B] hover:bg-[#E8F1EA] font-heading font-bold text-xs sm:text-sm shadow-sm transition-colors"
              >
                Lihat Jalur Pendaftaran
              </button>
              <button
                type="button"
                onClick={() => scrollTo('info-section')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-heading font-semibold text-xs sm:text-sm transition-colors"
              >
                Kontak Panitia
              </button>
            </div>
          }
        />

        {/* Jalur Cards Section */}
        <section id="jalur-section" className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8 sm:mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                Jalur Pendaftaran Aktif
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary">
                Pilih Jalur Pendaftaran Anda
              </h2>
              <p className="mt-2 text-sm text-text-secondary dark:text-text-darkSecondary">
                Cermati kuota, nilai minimum, tanggal dibuka/ditutup, serta berkas persyaratan pada masing-masing jalur resmi di bawah ini.
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : jalurList.length > 0 ? (
              <div
                className={`grid gap-6 ${
                  jalurList.length === 1
                    ? 'max-w-xl grid-cols-1'
                    : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                {jalurList.map((jalur: any) => (
                  <JalurCard key={jalur.id} jalur={jalur} onOpenGuide={setSelectedJalur} />
                ))}
              </div>
            ) : (
              <EditorialEmptyState
                title="Belum Ada Jalur Pendaftaran Aktif"
                description="Informasi jadwal dan jalur penerimaan murid baru akan tampil setelah diaktifkan oleh Panitia PMB."
                icon={<GraduationCap className="w-6 h-6" />}
              />
            )}
          </div>
        </section>

        {/* Info, FAQ, Brosur, Timeline & Panitia Section */}
        <section id="info-section" className="py-12 sm:py-16 lg:py-20 bg-[#F6F7F2] dark:bg-background-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8 sm:mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                Pusat Informasi PMB
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary">
                Panduan, Timeline &amp; Kontak Panitia
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: FAQ Accordion */}
              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-sm font-heading font-bold text-[#145C3B] dark:text-[#6EE7B7] uppercase tracking-wider flex items-center gap-2">
                  <HelpCircle className="w-4 h-4" />
                  <span>Pertanyaan Umum (FAQ)</span>
                </h3>
                <div className="bg-white dark:bg-background-dark-elevated rounded-2xl shadow-sm border border-border-light dark:border-border-dark px-5 sm:px-6">
                  {FAQ_ITEMS.map((item, index) => (
                    <FAQItem key={index} item={item} />
                  ))}
                </div>
              </div>

              {/* RIGHT: Brosur, Timeline & Panitia */}
              <div className="lg:col-span-6 space-y-6">
                {config?.brosurUrl && (
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl shadow-sm border border-border-light dark:border-border-dark p-5">
                    <h3 className="text-sm font-heading font-bold text-[#145C3B] dark:text-[#6EE7B7] uppercase tracking-wider mb-3.5 flex items-center gap-2">
                      <FileImage className="w-4 h-4" />
                      <span>Brosur Resmi {systemName}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="relative w-full group overflow-hidden rounded-xl border border-border-light bg-[#F6F7F2] block"
                    >
                      <img
                        src={resolveAssetUrl(config.brosurUrl)}
                        alt={`Brosur ${systemName}`}
                        className="w-full h-auto max-h-[380px] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#145C3B] py-2">
                        <ZoomIn className="w-4 h-4" />
                        <span>Klik brosur untuk memperbesar</span>
                      </span>
                    </button>
                  </div>
                )}

                {(jalurList.length > 0 || config?.tanggalPengumuman || config?.batasDaftarUlang) && (
                  <div className="bg-white dark:bg-background-dark-elevated rounded-2xl shadow-sm border border-border-light dark:border-border-dark p-5 sm:p-6">
                    <h3 className="text-sm font-heading font-bold text-[#145C3B] dark:text-[#6EE7B7] uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Timeline Kegiatan</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {jalurList.map((j: any) => (
                        <div
                          key={j.id}
                          className="rounded-xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-3.5 space-y-2"
                        >
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E8F1EA] text-[#145C3B] text-[11px] font-bold">
                            Jalur {j.namaJalur}
                          </span>
                          <div className="text-xs space-y-1 text-text-secondary dark:text-text-darkSecondary">
                            <p>
                              <strong className="text-text-primary dark:text-text-darkPrimary">Dibuka:</strong>{' '}
                              {j.jadwalBuka
                                ? new Date(j.jadwalBuka).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  })
                                : '—'}
                            </p>
                            <p>
                              <strong className="text-text-primary dark:text-text-darkPrimary">Ditutup:</strong>{' '}
                              {j.jadwalTutup
                                ? new Date(j.jadwalTutup).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  })
                                : '—'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {(config?.tanggalPengumuman || config?.batasDaftarUlang) && (
                      <div className="mt-4 pt-4 border-t border-border-light dark:border-border-dark grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {config?.tanggalPengumuman && (
                          <div className="p-3 rounded-xl bg-[#E8F1EA]/70 border border-[#145C3B]/15">
                            <p className="font-bold text-[#145C3B]">Pengumuman Kelulusan</p>
                            <p className="text-text-primary mt-0.5">
                              {new Date(config.tanggalPengumuman).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                        )}
                        {config?.batasDaftarUlang && (
                          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70">
                            <p className="font-bold text-amber-800">Batas Daftar Ulang</p>
                            <p className="text-amber-900 mt-0.5">
                              {new Date(config.batasDaftarUlang).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Kontak Panitia */}
                <div className="bg-white dark:bg-background-dark-elevated rounded-2xl border border-border-light dark:border-border-dark p-5 sm:p-6 shadow-sm">
                  <h3 className="text-sm font-heading font-bold text-[#145C3B] dark:text-[#6EE7B7] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>Kontak Resmi Panitia</span>
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {config?.kontakPanitia?.length > 0 ? (
                      config.kontakPanitia.map((k: any, i: number) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-3 p-3 bg-[#F6F7F2] dark:bg-background-dark rounded-xl border border-border-light dark:border-border-dark"
                        >
                          <div className="min-w-0">
                            <p className="font-heading font-bold text-text-primary dark:text-text-darkPrimary text-sm truncate">
                              {k.nama}
                            </p>
                            <p className="text-xs text-text-secondary font-medium mt-0.5">{k.noHp}</p>
                          </div>
                          <a
                            href={`https://wa.me/${k.noHp.replace(/^0/, '62').replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[36px] px-3.5 py-2 bg-[#145C3B] hover:bg-[#0E442B] text-white font-bold rounded-xl transition-colors text-xs inline-flex items-center shrink-0"
                          >
                            Chat WhatsApp
                          </a>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-text-secondary">
                        Silakan hubungi sekretariat Tata Usaha MAN 2 Lombok Timur untuk informasi pendaftaran lebih lanjut.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tracking Notice Section */}
        <section id="tracking-section" className="py-12 sm:py-16 bg-white dark:bg-background-dark-elevated border-t border-border-light dark:border-border-dark">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="bg-[#F6F7F2] dark:bg-background-dark rounded-3xl border border-border-light dark:border-border-dark p-6 sm:p-8 space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold uppercase tracking-wider">
                Pelacakan Daring Sementara Dinonaktifkan
              </span>
              <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary">
                {isAnnouncementPhase ? 'Status Kelulusan PMB' : 'Status Pendaftaran PMB'}
              </h2>
              <p className="text-text-secondary dark:text-text-darkSecondary text-xs sm:text-sm leading-relaxed">
                Untuk informasi konfirmasi berkas, verifikasi pendaftaran, maupun hasil seleksi resmi, silakan hubungi Panitia PMB atau Sekretariat Tata Usaha MAN 2 Lombok Timur.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollTo('info-section')}
                  className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  Lihat Kontak Panitia &amp; Jadwal
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Brosur Lightbox */}
      {lightboxOpen && config?.brosurUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Brosur PMB"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Tutup brosur"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors z-10"
          >
            <X size={20} />
          </button>
          <img
            src={resolveAssetUrl(config.brosurUrl)}
            alt={`Brosur ${systemName}`}
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Modal Panduan Pendaftaran Jalur */}
      {selectedJalur && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
          onClick={() => setSelectedJalur(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="jalur-guide-title"
            className="relative w-full max-w-md bg-white dark:bg-background-dark-elevated rounded-3xl shadow-2xl p-6 sm:p-7 border border-border-light dark:border-border-dark"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedJalur(null)}
              aria-label="Tutup panduan"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F6F7F2] hover:bg-[#E8F1EA] flex items-center justify-center text-text-secondary"
            >
              <X size={16} />
            </button>
            <span className="inline-block px-3 py-1 rounded-full bg-[#E8F1EA] text-[#145C3B] text-xs font-bold mb-2">
              {systemName}
            </span>
            <h3 id="jalur-guide-title" className="text-xl font-heading font-extrabold text-text-primary dark:text-text-darkPrimary mb-2">
              Panduan Jalur {selectedJalur.namaJalur}
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary mb-4 leading-relaxed">
              {selectedJalur.deskripsi}
            </p>
            <div className="bg-[#E8F1EA]/80 border border-[#145C3B]/15 rounded-2xl p-4 text-xs sm:text-[13px] text-[#145C3B] space-y-2 mb-5">
              <p className="font-bold">Langkah Pendaftaran:</p>
              <p>1. Siapkan SKL/Ijazah, Kartu Keluarga, Akta Kelahiran, Pas Foto 3x4, dan dokumen pendukung lainnya.</p>
              <p>2. Serahkan atau verifikasi berkas pendaftaran melalui Panitia PMB di MAN 2 Lombok Timur sesuai jadwal jalur.</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setSelectedJalur(null)}
                className="px-4 py-2.5 rounded-xl border border-border-light text-xs font-bold text-text-primary hover:bg-[#F6F7F2]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedJalur(null);
                  scrollTo('info-section');
                }}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                Hubungi Panitia
              </button>
            </div>
          </div>
        </div>
      )}

      <FooterWithSettings />
    </div>
  );
};
