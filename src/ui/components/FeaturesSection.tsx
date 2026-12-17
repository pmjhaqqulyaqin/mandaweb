import { Newspaper, FileCheck, QrCode, MessagesSquare, Award, ShieldCheck } from 'lucide-react';

const features = [
  {
    title: 'Publikasi Berita & Pengumuman Resmi',
    description:
      'Penyampaian agenda akademik, informasi prestasi, dan pengumuman resmi madrasah secara terstruktur.',
    icon: <Newspaper className="w-5 h-5" />,
  },
  {
    title: 'Layanan Administrasi Terpadu (SALAM MANDA)',
    description:
      'Kemudahan akses permohonan surat keterangan, legalisir ijazah, izin penelitian, magang, hingga buku tamu.',
    icon: <FileCheck className="w-5 h-5" />,
  },
  {
    title: 'Dukungan Identitas & Kartu Pelajar Digital',
    description:
      'Informasi layanan verifikasi dan pemanfaatan identitas digital peserta didik yang tertib dan aman.',
    icon: <QrCode className="w-5 h-5" />,
  },
  {
    title: 'Kanal Pengaduan & Aspirasi Publik',
    description:
      'Sarana komunikasi terbuka bagi orang tua, peserta didik, alumni, dan masyarakat umum.',
    icon: <MessagesSquare className="w-5 h-5" />,
  },
  {
    title: 'Dokumentasi Galeri & Prestasi',
    description:
      'Arsip visual autentik berbagai kegiatan keagamaan, ekstrakurikuler, dan prestasi peserta didik.',
    icon: <Award className="w-5 h-5" />,
  },
  {
    title: 'Pusat Unduhan & Pengelolaan Aman',
    description:
      'Penyediaan berkas resmi madrasah yang siap diunduh dengan kontrol akses administrasi berbasis peran.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
];

export const FeaturesSection = () => {
  return (
    <section
      id="features"
      className="py-16 sm:py-20 bg-[#F6F7F2] dark:bg-background-dark border-y border-border-light dark:border-border-dark relative overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl sm:mx-auto sm:text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
            Layanan Portal Madrasah
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-text-primary dark:text-text-darkPrimary">
            Informasi Terpadu dalam Satu Portal Resmi
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-text-secondary dark:text-text-darkSecondary">
            MAN 2 Lombok Timur menyediakan layanan informasi publik, berita madrasah, galeri kegiatan, dan dokumentasi resmi secara terpadu.
          </p>
        </div>

        <div className="mt-10 sm:mt-14">
          <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex flex-col bg-white dark:bg-background-dark-elevated p-6 sm:p-7 shadow-sm border border-border-light dark:border-border-dark rounded-2xl hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <dt className="flex items-center gap-3.5 text-base font-heading font-bold text-text-primary dark:text-text-darkPrimary">
                  <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-[#E8F1EA] dark:bg-[#145C3B]/35 text-[#145C3B] dark:text-[#6EE7B7] shrink-0">
                    {feature.icon}
                  </div>
                  <span>{feature.title}</span>
                </dt>
                <dd className="mt-3.5 text-sm leading-relaxed text-text-secondary dark:text-text-darkSecondary">
                  {feature.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};
