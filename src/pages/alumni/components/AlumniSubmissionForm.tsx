import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HeartHandshake,
  LockKeyhole,
  PenLine,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  alumniService,
  type AlumniSubmissionType,
} from '../../../lib/services/alumni';

export interface AlumniSubmissionFormProps {
  mode: AlumniSubmissionType;
  selectedInterest: string;
  triggerSeq: number;
  onModeChange: (mode: AlumniSubmissionType) => void;
}

const PROGRAM_OPTIONS = [
  'IPA (Ilmu Pengetahuan Alam)',
  'IPS (Ilmu Pengetahuan Sosial)',
  'Keagamaan / MAK',
  'Bahasa & Budaya',
  'Kurikulum Merdeka',
  'Lainnya',
];

const ACTIVITY_OPTIONS = [
  'Mahasiswa / Studi Lanjut (S1/S2/S3)',
  'Bekerja / Profesional',
  'Pendidik / Peneliti / Akademisi',
  'Wirausaha / Pemilik Usaha',
  'ASN / TNI / Polri / Lembaga Publik',
  'Pengabdian Masyarakat / Dakwah',
  'Lainnya',
];

const CONTRIBUTION_OPTIONS = [
  'Narasumber Inspirasi & Kuliah Tamu',
  'Info Studi Lanjut & Beasiswa',
  'Bimbingan Karier & Pengalaman Profesi',
  'Kegiatan Sosial & Kepanitiaan Alumni',
  'Koordinasi Reuni & Temu Alumni',
];

const CURRENT_YEAR = new Date().getFullYear();

export const AlumniSubmissionForm = ({
  mode,
  selectedInterest,
  triggerSeq,
  onModeChange,
}: AlumniSubmissionFormProps) => {
  const [fullName, setFullName] = useState('');
  const [gradYear, setGradYear] = useState('');
  const [entryYear, setEntryYear] = useState('');
  const [program, setProgram] = useState('');
  const [city, setCity] = useState('');
  const [activityStatus, setActivityStatus] = useState('');
  const [institutionOrCompany, setInstitutionOrCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [contributionInterest, setContributionInterest] = useState(selectedInterest);
  const [message, setMessage] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [allowStoryContact, setAllowStoryContact] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedInterest) {
      setContributionInterest(selectedInterest);
    }
    if (triggerSeq > 0) {
      setSubmittedMessage(null);
      setFieldError(null);
    }
  }, [selectedInterest, triggerSeq]);

  const gradYearOptions: string[] = [];
  for (let y = CURRENT_YEAR; y >= 1985; y--) {
    gradYearOptions.push(String(y));
  }
  const entryYearOptions: string[] = [];
  for (let y = CURRENT_YEAR; y >= 1980; y--) {
    entryYearOptions.push(String(y));
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    if (!fullName.trim()) {
      setFieldError('Nama lengkap wajib diisi.');
      return;
    }
    if (!gradYear.trim()) {
      setFieldError('Tahun kelulusan wajib dipilih.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldError('Alamat email aktif yang valid wajib diisi.');
      return;
    }
    if (mode === 'story' && !message.trim()) {
      setFieldError('Tuliskan ringkasan kisah atau pencapaian alumni Anda terlebih dahulu.');
      return;
    }
    if (mode === 'contribution' && !contributionInterest.trim() && !message.trim()) {
      setFieldError('Pilih minat kontribusi atau tuliskan pesan rencana keterlibatan Anda.');
      return;
    }
    if (!consentGiven) {
      setFieldError('Centang persetujuan pelindungan data pribadi terlebih dahulu sebelum mengirim.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await alumniService.submit({
        submissionType: mode,
        fullName: fullName.trim(),
        gradYear: gradYear.trim(),
        entryYear: entryYear.trim() || undefined,
        program: program.trim() || undefined,
        city: city.trim() || undefined,
        activityStatus: activityStatus.trim() || undefined,
        institutionOrCompany: institutionOrCompany.trim() || undefined,
        email: email.trim(),
        phone: phone.trim() || undefined,
        contributionInterest: contributionInterest.trim() || undefined,
        message: message.trim() || undefined,
        consentGiven: true,
        allowStoryContact,
        website,
      });

      const okMsg =
        res.message ||
        'Terima kasih, pengajuan Anda berhasil dikirim dan akan ditinjau oleh pengelola alumni MAN 2 Lombok Timur.';
      setSubmittedMessage(okMsg);
      toast.success('Data alumni berhasil dikirim.');
      setFullName('');
      setGradYear('');
      setEntryYear('');
      setProgram('');
      setCity('');
      setActivityStatus('');
      setInstitutionOrCompany('');
      setEmail('');
      setPhone('');
      setContributionInterest('');
      setMessage('');
      setConsentGiven(false);
      setAllowStoryContact(false);
    } catch (err: any) {
      const msg = err?.message || 'Gagal mengirim data alumni. Coba beberapa saat lagi.';
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const modeTabs: { id: AlumniSubmissionType; label: string; icon: typeof UserCheck }[] = [
    { id: 'update', label: 'Pembaruan Data Lulusan', icon: UserCheck },
    { id: 'contribution', label: 'Daftar Alumni Berbagi', icon: HeartHandshake },
    { id: 'story', label: 'Kirim Kisah / Kabar', icon: PenLine },
  ];

  return (
    <section
      id="form-alumni"
      className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-background-dark-elevated border-b border-border-light dark:border-border-dark scroll-mt-20"
      aria-labelledby="alumni-form-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Context & Privacy Guarantee Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                Terhubung &amp; Mutakhirkan Jejak
              </span>
              <h2
                id="alumni-form-heading"
                className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold text-[#26352D] dark:text-text-darkPrimary tracking-tight leading-tight"
              >
                Pembaruan Data &amp; Pendaftaran Kontribusi Alumni
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#68736C] dark:text-text-darkSecondary leading-relaxed">
                Sampaikan perkembangan studi, pekerjaan, domisili, atau kesediaan Anda bergabung
                dalam agenda berbagi bersama siswa MAN 2 Lombok Timur.
              </p>
            </div>

            <div className="rounded-3xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#A7F3D0] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                    Komitmen Pelindungan Data Pribadi
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#404F47] dark:text-text-darkSecondary leading-relaxed">
                    Selaras dengan prinsip UU No. 27 Tahun 2022, formulir ini tidak meminta NISN
                    maupun tanggal lahir. Email dan nomor kontak Anda hanya diterima oleh admin
                    resmi madrasah dan <strong>tidak ditampilkan secara terbuka di web publik</strong>.
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-border-light dark:border-border-dark flex items-center gap-2 text-xs text-[#68736C] dark:text-text-darkSecondary">
                <LockKeyhole className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0" aria-hidden="true" />
                <span>Publikasi profil atau berita alumni hanya dilakukan setelah konfirmasi ulang Tim Humas.</span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-5 sm:p-8 shadow-sm">
              {/* Segmented Submission Type Selector */}
              <div
                className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark mb-6"
                role="tablist"
                aria-label="Jenis pengajuan alumni"
              >
                {modeTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        onModeChange(tab.id);
                        setSubmittedMessage(null);
                        setFieldError(null);
                      }}
                      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#145C3B] text-white shadow-sm'
                          : 'text-[#404F47] dark:text-text-darkSecondary hover:bg-[#E8F1EA]/70'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {submittedMessage ? (
                <div
                  className="rounded-2xl bg-white dark:bg-background-dark-elevated border border-[#145C3B]/25 p-6 sm:p-8 text-center"
                  role="status"
                >
                  <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#E8F1EA] text-[#145C3B] flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-heading font-bold text-[#26352D] dark:text-text-darkPrimary">
                    Pengajuan Berhasil Dikirim
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#404F47] dark:text-text-darkSecondary max-w-md mx-auto leading-relaxed">
                    {submittedMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedMessage(null)}
                    className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Kirim Pengajuan Lainnya
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Honeypot field visually hidden from human users */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="alumni-website-hp">Website</label>
                    <input
                      id="alumni-website-hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {fieldError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium"
                    >
                      {fieldError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="alumni-full-name"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Nama Lengkap <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="alumni-full-name"
                        name="fullName"
                        type="text"
                        required
                        maxLength={120}
                        placeholder="Contoh: Muhammad Fauzan, S.Pd."
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="alumni-entry-year"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Tahun Masuk <span className="text-xs font-normal text-[#68736C]">(Opsional)</span>
                      </label>
                      <select
                        id="alumni-entry-year"
                        name="entryYear"
                        value={entryYear}
                        onChange={(e) => setEntryYear(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      >
                        <option value="">Pilih Tahun Masuk (Opsional)</option>
                        {entryYearOptions.map((y) => (
                          <option key={y} value={y}>
                            Masuk {y}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="alumni-grad-year"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Tahun Lulus <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="alumni-grad-year"
                        name="gradYear"
                        required
                        value={gradYear}
                        onChange={(e) => setGradYear(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      >
                        <option value="">Pilih Tahun Lulus</option>
                        {gradYearOptions.map((y) => (
                          <option key={y} value={y}>
                            Lulusan {y}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="alumni-program"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Program / Jurusan Saat di Madrasah
                      </label>
                      <select
                        id="alumni-program"
                        name="program"
                        value={program}
                        onChange={(e) => setProgram(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      >
                        <option value="">Pilih Program (Opsional)</option>
                        {PROGRAM_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="alumni-city"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Kota / Wilayah Domisili
                      </label>
                      <input
                        id="alumni-city"
                        name="city"
                        type="text"
                        maxLength={100}
                        placeholder="Contoh: Mataram / Yogyakarta / Jakarta"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="alumni-email"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Email Aktif <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="alumni-email"
                        name="email"
                        type="email"
                        required
                        maxLength={150}
                        placeholder="nama@contoh.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="alumni-phone"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        No. WhatsApp / Telepon <span className="text-xs font-normal text-[#68736C]">(Privat)</span>
                      </label>
                      <input
                        id="alumni-phone"
                        name="phone"
                        type="tel"
                        maxLength={30}
                        placeholder="08xxxxxxxxxx (Opsional)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="alumni-activity"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Aktivitas / Status Saat Ini
                      </label>
                      <select
                        id="alumni-activity"
                        name="activityStatus"
                        value={activityStatus}
                        onChange={(e) => setActivityStatus(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      >
                        <option value="">Pilih Status Saat Ini</option>
                        {ACTIVITY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="alumni-institution"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Perguruan Tinggi / Instansi / Bidang Usaha
                      </label>
                      <input
                        id="alumni-institution"
                        name="institutionOrCompany"
                        type="text"
                        maxLength={160}
                        placeholder="Contoh: Universitas Mataram — Pendidikan Biologi / Praktisi IT"
                        value={institutionOrCompany}
                        onChange={(e) => setInstitutionOrCompany(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="alumni-contribution-interest"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        Minat Kontribusi / Topik Kolaborasi
                      </label>
                      <select
                        id="alumni-contribution-interest"
                        name="contributionInterest"
                        value={contributionInterest}
                        onChange={(e) => setContributionInterest(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      >
                        <option value="">Pilih apabila ingin berpartisipasi dalam Alumni Berbagi</option>
                        {CONTRIBUTION_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="alumni-message"
                        className="block text-sm font-semibold text-[#26352D] dark:text-text-darkPrimary mb-1.5"
                      >
                        {mode === 'story'
                          ? 'Kisah Inspiratif / Pencapaian / Pesan untuk Siswa *'
                          : 'Catatan Tambahan / Pesan untuk Almamater'}
                      </label>
                      <textarea
                        id="alumni-message"
                        name="message"
                        rows={4}
                        maxLength={2500}
                        placeholder={
                          mode === 'story'
                            ? 'Ceritakan perjalanan studi, karier, atau pesan inspirasi yang ingin Anda bagikan untuk siswa MAN 2 Lombok Timur...'
                            : 'Tuliskan pesan, usulan agenda angkatan, atau keterangan tambahan...'
                        }
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark text-sm text-[#26352D] dark:text-text-darkPrimary focus:outline-none focus:ring-2 focus:ring-[#145C3B]"
                      />
                    </div>
                  </div>

                  {/* Consent & Opt-in Checkboxes */}
                  <div className="pt-2 space-y-3">
                    <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark">
                      <input
                        id="alumni-consent-required"
                        type="checkbox"
                        checked={consentGiven}
                        onChange={(e) => setConsentGiven(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-[#145C3B] rounded shrink-0"
                      />
                      <span className="text-xs sm:text-[13px] text-[#26352D] dark:text-text-darkPrimary leading-relaxed">
                        <strong>Wajib:</strong> Saya menyetujui data yang dikirimkan dikelola secara
                        rahasia oleh pengelola resmi MAN 2 Lombok Timur untuk pemutakhiran data
                        alumni dan komunikasi kegiatan almamater.
                      </span>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-white/70 dark:bg-background-dark-elevated border border-border-light dark:border-border-dark">
                      <input
                        id="alumni-consent-story"
                        type="checkbox"
                        checked={allowStoryContact}
                        onChange={(e) => setAllowStoryContact(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-[#145C3B] rounded shrink-0"
                      />
                      <span className="text-xs sm:text-[13px] text-[#404F47] dark:text-text-darkSecondary leading-relaxed">
                        Opsional: Saya bersedia dihubungi oleh Tim Humas untuk kurasi profil/kisah
                        alumni apabila disetujui bersama untuk publikasi resmi website madrasah.
                      </span>
                    </label>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#145C3B] hover:bg-[#0E442B] disabled:opacity-60 text-white text-sm sm:text-[15px] font-semibold shadow-sm transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{submitting ? 'Mengirim Data...' : 'Kirim Data Alumni'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
