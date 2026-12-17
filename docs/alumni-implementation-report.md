# Laporan Implementasi Halaman Alumni — Website Publik MAN 2 Lombok Timur

Tanggal Implementasi: 17 Desember 2026  
Proyek: `e:\Aantigravity\mandaweb` (`https://mandualotim.sch.id/`)  
Standar Desain: **Modern Institutional Website + Editorial Design + Organic Modern + Authentic Photography**

---

## 1. Ringkasan Eksekusi

Pengembangan Halaman **Alumni MAN 2 Lombok Timur** telah diselesaikan mengikuti audit dua sistem (`mandaweb` dan `E:\Aantigravity\mandaapp`), riset 4 referensi website alumni pendidikan, serta dokumen perencanaan `docs/alumni-page-plan.md` dan `docs/alumni-mandaapp-audit.md`.

Fokus utama implementasi adalah menghadirkan pengalaman editorial yang hangat, jujur (bebas konten atau angka fiktif), menghormati privasi data pribadi (sesuai prinsip UU No. 27 Tahun 2022), serta terintegrasi langsung dengan CMS eksisting PHP/SQLite `/admin-api` tanpa membangun dashboard admin duplikat maupun mengimpor endpoint internal MandaApp yang belum aman privasinya.

---

## 2. Inventaris Perubahan File & Komponen

### A. Dokumentasi Audit & Perencanaan
- [docs/alumni-mandaapp-audit.md](file:///e:/Aantigravity/mandaweb/docs/alumni-mandaapp-audit.md) — Laporan audit source code aktual fitur Alumni & Tracer Study di `E:\Aantigravity\mandaapp`, matriks klasifikasi 6 status, keputusan adopsi/penolakan, risiko UU PDP, serta rekomendasi teknis.
- [docs/alumni-page-plan.md](file:///e:/Aantigravity/mandaweb/docs/alumni-page-plan.md) — Rencana lengkap 17 bagian mencakup audit web publik, 4 referensi eksternal, prioritas P1–P3, arsitektur informasi `/alumni`, desain 11 seksi, komponen frontend, skema SQLite, CMS workflow, keamanan, SEO, dan uji penerimaan.

### B. Frontend — Layanan, Parser CMS, & Halaman Alumni
- [src/lib/services/alumni.ts](file:///e:/Aantigravity/mandaweb/src/lib/services/alumni.ts) — Client service `alumniService.submit()` memanggil `POST /admin-api/public/alumni-submissions`.
- [src/pages/alumni/alumniContentParser.ts](file:///e:/Aantigravity/mandaweb/src/pages/alumni/alumniContentParser.ts) — Parser aman konten CMS (`alumni-profil` via `site_pages`), pemfilter berita relevan alumni (`filterAlumniNews`), dan ekstraktor tahun angkatan galeri (`filterAlumniGallery`), sambil memblokir kotak redaksi internal dan menjamin nol angka statistik dummy.
- [src/pages/alumni/AlumniPage.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/AlumniPage.tsx) — Orkestrasi 11 seksi editorial dengan SEO `Alumni MAN 2 Lombok Timur`, smooth scroll CTA, dan koneksi interaktif antarbagian (*Give Back* / *Kisah* -> pre-fill formulir).
- [src/pages/alumni/components/AlumniHeroSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniHeroSection.tsx) — **Seksi 1 (Hero):** judul `"Satu Almamater, Sejuta Cerita."`, breadcrumb, foto autentik kampus `/hero-building.webp`, serta dua CTA fungsional.
- [src/pages/alumni/components/AlumniAboutAndPillarsSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniAboutAndPillarsSection.tsx) — **Seksi 2 (Tentang Alumni)** & **Seksi 3 (Jejak Terverifikasi / Empat Pilar):** merender narasi CMS `alumni-profil` (jika diisi) + pintasan legalisir SALAM MANDA (`/page/layanan`) + pilar kebersamaan kualitatif secara default (hanya menampilkan angka statistik bila terverifikasi melalui CMS).
- [src/pages/alumni/components/AlumniStoriesSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniStoriesSection.tsx) — **Seksi 4 (Cerita & Profil Alumni Inspiratif)** & **Seksi 5 (Kabar & Berita Alumni):** layout editorial kurasi CMS + *honest callout* pengajuan kisah nyata saat belum ada profil terbit, serta daftar artikel berita berlabel alumni/pelepasan/reuni dari `/public/news`.
- [src/pages/alumni/components/AlumniGalleryAgendaSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniGalleryAgendaSection.tsx) — **Seksi 6 (Jejak Angkatan & Dokumentasi Reuni)** & **Seksi 8 (Agenda Temu Alumni):** galeri CMS dengan filter tahun angkatan dinamis & modal *Lightbox* (atau arsip foto kampus autentik bila album reuni belum diunggah) + agenda CMS / jalur koordinasi reuni resmi.
- [src/pages/alumni/components/AlumniGiveBackSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniGiveBackSection.tsx) — **Seksi 7 (Alumni Berbagi):** empat jalur kontribusi (*Narasumber Inspirasi & Kuliah Tamu*, *Info Studi Lanjut & Beasiswa*, *Bimbingan Karier & Pengalaman Profesi*, *Kegiatan Sosial & Kepanitiaan Alumni*) yang langsung mengisi topik minat pada formulir, plus pintasan *Legalisir Online*.
- [src/pages/alumni/components/AlumniSubmissionForm.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniSubmissionForm.tsx) — **Seksi 9 (Formulir Pembaruan Data & Kontribusi):** pemilih mode 3 tab (*Pembaruan Data Lulusan*, *Daftar Alumni Berbagi*, *Kirim Kisah / Kabar*), validasi ketat, honeypot anti-bot (`website`), kotak centang persetujuan wajib UU PDP (`consentGiven`), serta persetujuan opsional untuk kurasi cerita (`allowStoryContact`).
- [src/pages/alumni/components/AlumniContactClosingSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniContactClosingSection.tsx) — **Seksi 10 (Hubungi Pengelola Alumni)** & **Seksi 11 (Penutup Editorial):** menggunakan alamat, email, telepon, dan kanal media sosial resmi dari `useSiteSettings()`.

### C. Routing, Navigasi, Fallback & SEO
- [src/App.tsx](file:///e:/Aantigravity/mandaweb/src/App.tsx) — Menambahkan route lazy `<Route path="/alumni" element={<MaintenanceGuard><AlumniPage /></MaintenanceGuard>} />`.
- [src/pages/DynamicPage.tsx](file:///e:/Aantigravity/mandaweb/src/pages/DynamicPage.tsx) — Menambahkan pengalihan bersih `/page/alumni` -> `/alumni`.
- [src/components/HeaderWithSettings.tsx](file:///e:/Aantigravity/mandaweb/src/components/HeaderWithSettings.tsx) — Normalisasi otomatis tautan menu `"Alumni"` yang masih memakai URL lama `/news?kategori=Kegiatan`, `#`, atau `/alumni-public` menuju `/alumni`.
- [src/ui/components/Header.tsx](file:///e:/Aantigravity/mandaweb/src/ui/components/Header.tsx) — Menambahkan item `Alumni` (`/alumni`) pada `fallbackNavItems` saat API menu belum dimuat/offline.
- [src/ui/components/Footer.tsx](file:///e:/Aantigravity/mandaweb/src/ui/components/Footer.tsx) — Menambahkan tautan `Keluarga Besar Alumni` (`/alumni`) pada kelompok link profil.
- [public/sitemap.xml](file:///e:/Aantigravity/mandaweb/public/sitemap.xml) — Menambahkan URL kanonis `https://mandualotim.sch.id/alumni`.

### D. Backend PHP & SQLite (`/admin-api/`)
- [public/admin-api/lib/db.php](file:///e:/Aantigravity/mandaweb/public/admin-api/lib/db.php) — Menambahkan tabel `alumni_submissions` beserta indeks `idx_alumni_submissions_status`.
- [public/admin-api/lib/handlers_public.php](file:///e:/Aantigravity/mandaweb/public/admin-api/lib/handlers_public.php) — Menambahkan endpoint `POST /public/alumni-submissions` lengkap dengan *IP rate limiting* (`public_alumni`), *honeypot*, validasi field + tahun lulus (`1975`..tahun depan) + persetujuan wajib (`consentGiven`), penyimpanan transaksional ke `alumni_submissions`, sekaligus pencatatan ringkasan ke kotak masuk `contact_messages` agar tampil langsung di menu *Pesan Kontak* Dashboard Admin (`/dashboard`).
- [public/admin-api/lib/profile_seed.php](file:///e:/Aantigravity/mandaweb/public/admin-api/lib/profile_seed.php) — Memperbaiki struktur `mw_run_one_time_migrations()` agar mendukung eksekusi independen per migrasi, dan menambahkan migrasi `2026_12_17_alumni_menu_and_cms_v1` untuk menyisipkan halaman CMS `alumni-profil` (`INSERT OR IGNORE`) serta memindahkan tautan menu `Alumni` di database menuju `/alumni`.
- [public/admin-api/lib/handlers_sync_ppdb.php](file:///e:/Aantigravity/mandaweb/public/admin-api/lib/handlers_sync_ppdb.php) — Mengubah pemetaan impor URL legacy `/alumni-public` agar mengarah ke `/alumni`.

---

## 3. Panduan Pengelolaan Konten oleh Admin / Humas

1. **Teks Profil, Cerita Terkurasi, & Agenda Alumni:** Edit halaman berslug `alumni-profil` pada **Dashboard → Halaman Dinamis**. Kotak catatan redaksi di templat awal otomatis disembunyikan di sisi publik `/alumni`.
2. **Berita Alumni:** Publikasikan berita pada **Dashboard → Berita & Artikel** dengan mencantumkan kata kunci seperti *alumni*, *reuni*, *pelepasan*, atau *purna siswa* pada judul/ringkasan agar muncul pada seksi Kabar Alumni.
3. **Dokumentasi Reuni / Angkatan:** Unggah foto pada **Dashboard → Galeri Kegiatan** dalam kategori atau judul yang menyertakan kata kunci alumni/reuni serta tahun angkatan (misal `Reuni Akbar Alumni 2020`).
4. **Menindaklanjuti Pengajuan Alumni:** Buka **Dashboard → Pesan Kontak** untuk melihat seluruh kiriman baru berawalan `[Alumni - Pembaruan Data]`, `[Alumni - Alumni Berbagi]`, atau `[Alumni - Kisah Alumni]`.
