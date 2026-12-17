import React, { useState } from 'react';
import { MapPin, Phone, Mail, Send, CheckCircle2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface ContactSectionProps {
  onSubmit?: (data: { name: string; email: string; subject: string; message: string }) => Promise<unknown> | void;
  schoolName?: string;
  address?: string;
  phone?: string;
  email?: string;
  mapEmbedUrl?: string;
  logoUrl?: string;
}

const DEFAULT_MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3945.742098942424!2d116.53158837332647!3d-8.52440099151815!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dcc366636862795%3A0x149fbab782d3e96d!2sMAN%202%20Lombok%20Timur!5e0!3m2!1sen!2sid!4v1775134981680!5m2!1sen!2sid';

function getSafeMapUrl(url?: string): string {
  if (!url) return DEFAULT_MAP_URL;
  const trimmed = url.trim();
  const embedMatch = trimmed.match(/https:\/\/(?:www\.)?google\.com\/maps\/embed[^\s"'<>]+/i);
  const candidate = embedMatch ? embedMatch[0] : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    // fallback below
  }
  return DEFAULT_MAP_URL;
}

export const ContactSection = ({
  onSubmit,
  schoolName = 'MAN 2 LOMBOK TIMUR',
  address = 'Jl. Desa Beririjarak Kec. Wanasaba, Lombok Timur',
  phone = '081805241858',
  email = 'man2lotim@gmai.com',
  mapEmbedUrl = DEFAULT_MAP_URL,
  logoUrl,
}: ContactSectionProps) => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const safeMapUrl = getSafeMapUrl(mapEmbedUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();
    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      toast.error('Harap isi nama lengkap, alamat email, dan pesan Anda.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error('Format email tidak valid.');
      return;
    }
    if (!onSubmit) return;

    setStatus('sending');
    try {
      await onSubmit({
        name: trimmedName,
        email: trimmedEmail,
        subject: formData.subject.trim() || 'Pesan dari Website',
        message: trimmedMessage,
      });
      setStatus('sent');
      setFormData({ name: '', email: '', subject: '', message: '' });
      toast.success('Pesan Anda berhasil dikirim.');
      setTimeout(() => setStatus('idle'), 3500);
    } catch {
      setStatus('error');
      toast.error('Gagal mengirim pesan. Silakan coba beberapa saat lagi.');
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  const mapsDirectUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${schoolName} ${address}`
  )}`;

  return (
    <section
      id="contact"
      className="relative bg-[#F6F7F2] dark:bg-background-dark py-12 sm:py-16 lg:py-20 overflow-hidden"
      aria-labelledby="contact-heading"
    >
      {/* Subtle School Pattern Backdrop */}
      <div
        className="absolute inset-0 opacity-[0.07] dark:opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "url('/school_doodle_bg.webp')",
          backgroundSize: '380px',
          backgroundRepeat: 'repeat',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 sm:mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#26764F] dark:text-[#6EE7B7]">
            Kontak &amp; Lokasi Madrasah
          </p>
          <h2
            id="contact-heading"
            className="mt-1.5 text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-text-primary dark:text-text-darkPrimary"
          >
            Hubungi Kami atau Kunjungi Kampus
          </h2>
          <p className="mt-2 text-sm text-text-secondary dark:text-text-darkSecondary">
            Sampaikan pertanyaan, permohonan informasi, kritik, maupun saran secara langsung kepada pengelola {schoolName}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column: Contact Form Card */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg sm:text-xl font-heading font-bold text-text-primary dark:text-text-darkPrimary">
              Kirim Pesan atau Saran
            </h3>
            <p className="mt-1 text-xs text-text-secondary dark:text-text-darkSecondary">
              Anda tidak perlu login untuk mengirim pesan, kritik, maupun saran.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-text-primary dark:text-text-darkPrimary mb-1.5"
                  >
                    Nama Lengkap <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Masukkan nama Anda"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-sm text-text-primary dark:text-text-darkPrimary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-text-primary dark:text-text-darkPrimary mb-1.5"
                  >
                    Alamat Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-sm text-text-primary dark:text-text-darkPrimary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-text-primary dark:text-text-darkPrimary mb-1.5"
                >
                  Subjek / Keperluan
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="Contoh: Informasi SIMPMB, Surat Keterangan, atau Saran"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-sm text-text-primary dark:text-text-darkPrimary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-text-primary dark:text-text-darkPrimary mb-1.5"
                >
                  Isi Pesan <span className="text-error">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  placeholder="Tuliskan pesan, pertanyaan, atau saran Anda di sini..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full p-3.5 rounded-xl border border-border-light dark:border-border-dark bg-[#F6F7F2] dark:bg-background-dark text-sm text-text-primary dark:text-text-darkPrimary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-y min-h-[110px]"
                />
              </div>

              <div className="pt-2">
                {status === 'sent' ? (
                  <div className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#E8F1EA] border border-[#145C3B]/25 text-[#145C3B] font-bold text-sm flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Pesan Berhasil Terkirim</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-heading font-bold text-sm shadow-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{status === 'sending' ? 'Mengirim Pesan...' : 'Kirim Pesan'}</span>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Info & Map Card */}
          <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-background-dark-elevated border border-border-light dark:border-border-dark p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                {logoUrl && (
                  <div className="w-12 h-12 rounded-2xl bg-[#E8F1EA] p-1.5 flex items-center justify-center shrink-0">
                    <img src={logoUrl} alt={`Logo ${schoolName}`} className="w-full h-full object-contain" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-heading font-bold text-text-primary dark:text-text-darkPrimary">
                    {schoolName}
                  </h3>
                  <p className="text-xs text-text-secondary dark:text-text-darkSecondary">
                    Sekretariat &amp; Layanan Tata Usaha
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-3.5 flex items-start gap-2.5 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-xs sm:text-sm text-text-primary dark:text-text-darkPrimary leading-snug">
                    {address}
                  </span>
                </div>

                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-3.5 flex items-center gap-2.5 hover:border-primary/40 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0" aria-hidden="true" />
                  <span className="text-xs sm:text-sm font-medium text-text-primary dark:text-text-darkPrimary truncate">
                    {phone}
                  </span>
                </a>

                <a
                  href={`mailto:${email}`}
                  className="rounded-2xl bg-[#F6F7F2] dark:bg-background-dark border border-border-light dark:border-border-dark p-3.5 flex items-center gap-2.5 hover:border-primary/40 transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#145C3B] dark:text-[#6EE7B7] shrink-0" aria-hidden="true" />
                  <span className="text-xs sm:text-sm font-medium text-text-primary dark:text-text-darkPrimary truncate">
                    {email}
                  </span>
                </a>
              </div>
            </div>

            <div className="space-y-2.5 flex-1 flex flex-col">
              <div className="relative w-full flex-1 min-h-[260px] sm:min-h-[300px] rounded-2xl overflow-hidden border border-border-light dark:border-border-dark bg-[#E8F1EA]">
                <iframe
                  src={safeMapUrl}
                  className="absolute inset-0 w-full h-full"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`Peta Lokasi ${schoolName}`}
                />
              </div>

              <div className="flex justify-end">
                <a
                  href={mapsDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#145C3B] dark:text-[#6EE7B7] hover:underline"
                >
                  <span>Buka Petunjuk Arah di Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
