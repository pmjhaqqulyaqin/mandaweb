# Rencana Pengembangan Halaman Alumni — Website Publik MAN 2 Lombok Timur

Tanggal Penyusunan: 17 Desember 2026  
Proyek: `e:\Aantigravity\mandaweb` (`https://mandualotim.sch.id/`)  
Standar Desain: **Modern Institutional Website + Editorial Design + Organic Modern + Authentic Photography**

---

## 1. Ringkasan Hasil Audit Website Publik Saat Ini (`mandaweb`)

- **Stack Teknologi:** React 18 + TypeScript + Vite, React Router DOM v6, TanStack React Query, Tailwind CSS, `lucide-react`, `react-helmet-async`, `sonner`, dan standalone backend PHP 8 + SQLite (`/admin-api`).
- **Sistem Desain Eksisting:**
  - Palet warna: Primary `#145C3B`, Secondary `#26764F`, Light Green `#E8F1EA`, Surface Off-white `#F6F7F2`, White `#FFFFFF`, Charcoal `#26352D`, Muted `#68736C`.
  - Tipografi: `Plus Jakarta Sans` (heading) & `Inter` (body).
  - Komponen reusable terverifikasi: `HeaderWithSettings`, `FooterWithSettings`, `PageHero`, `PageBreadcrumb`, `EditorialEmptyState`, `SEO`, `SafeHtml`, `DigitalServicesShowcase`.
- **Kondisi Menu Alumni Saat Ini:**
  - Menu `"Alumni"` (ID `51fe3443-d9be-4b30-bdbe-36fdc048c9cd`) di tabel `site_menus` saat ini masih diarahkan ke `/news?kategori=Kegiatan` (dan `public/admin-api/lib/handlers_sync_ppdb.php:254-256` memetakan `/alumni-public` ke `/news?kategori=Kegiatan`).
  - Belum ada route khusus `/alumni` di `src/App.tsx`, dan `/alumni` belum terdaftar di `public/sitemap.xml`.
  - Layanan alumni administratif (Legalisir Online & Surat Keterangan) sudah tercakup di `LayananPage.tsx` (`/page/layanan`) di bawah kelompok *Siswa & Alumni*.
- **Aset Visual Tersedia:** Foto kampus autentik MAN 2 Lombok Timur (`/hero-building.webp`, `/hero-bg.png`), serta dukungan media dinamis CMS via `site_news` dan `site_gallery`. Belum ada foto reuni khusus alumni statis di `public/`.

---

## 2. Ringkasan Hasil Audit MandaApp (`E:\Aantigravity\mandaapp`)

(Selengkapnya terdokumentasi di `docs/alumni-mandaapp-audit.md`)

- Modul UI Alumni di MandaApp (`AlumniOverview.tsx`, `AlumniDirectory.tsx`, `TracerStudy.tsx`, `AlumniSettings.tsx`) sebagian besar berisi simulasi (`Math.random()`, hashing UUID `charCodeAt`, array `mockQuestionnaires`, state lokal).
- API publik MandaApp `GET /api/students/public-alumni` mengekspos NIS/NISN tanpa persetujuan opt-in, sementara `POST /api/students/public-verify-nisn` memiliki bug referensi kolom dan tanpa rate limiting publik.
- Karena itu, website publik `mandualotim.sch.id` **tidak menarik endpoint mentah MandaApp secara langsung**, melainkan menerapkan halaman editorial mandiri berbasis PHP/SQLite CMS dengan standar privasi tinggi.

---

## 3. Analisis 4 Referensi Website Alumni Berkualitas

| Referensi | Kekuatan Utama yang Relevan untuk MAN 2 Lombok Timur | Adaptasi di Halaman `/alumni` |
|---|---|---|
| **UC Riverside Alumni** (`alumni.ucr.edu`, pemenang *CASE Circle of Excellence Silver*) | Storytelling alumni yang personal & terstruktur; informasi ringkas sehingga mudah dipindai (*engagement* meningkat); jalur keterlibatan jelas (chapter/mentoring seperti *Dinner with Alumni*). | Gaya naratif editorial pada blok *Cerita Alumni* & jalur *Alumni Berbagi* yang lugas dan langsung terhubung ke aksi nyata. |
| **ISKL Alumni** (`iskl.edu.my`) | Keseimbangan antara nostalgia (galeri lintas angkatan), reuni, kabar alumni, peluang berbagi/mentoring karier, serta tautan bermakna bagi adik kelas. | Integrasi seksi *Kabar Alumni*, *Jejak Angkatan & Galeri*, serta peran narasumber inspirasi & informasi studi lanjut. |
| **Oxford Alumni** (`ox.ac.uk/alumni`) | Pemisahan tegas antara etalase komunitas publik dengan ruang anggota privat; tata kelola pelindungan data pribadi (consent, kerahasiaan, penghapusan data) sangat eksplisit. | Tidak mempublikasikan direktori mentah siswa; persetujuan eksplisit UU PDP pada formulir pembaruan data; tanpa pengumpulan NISN di web publik. |
| **Fielding Alumni** (`alumni.fielding.edu`) | Mekanisme *Share Your Accomplishments* yang mengundang alumni mengirimkan pencapaian/kabar untuk dikurasi sebelum tayang sebagai publikasi resmi. | Pilihan mode pada formulir (*Pembaruan Data Lulusan* & *Kirim Cerita/Kontribusi Alumni*) yang masuk antrean verifikasi Humas madrasah. |

---

## 4. Tujuan Halaman Alumni Website Publik

1. Menjadi rumah digital resmi **Keluarga Besar Alumni MAN 2 Lombok Timur** yang kredibel, hangat, dan mencerminkan mutu pendidikan madrasah.
2. Menghadirkan storytelling editorial mengenai kiprah, perjalanan studi, dan kontribusi alumni lintas angkatan yang dikelola resmi melalui CMS (tanpa konten fiktif).
3. Menyediakan jalur terstruktur bagi alumni untuk **memperbarui data jejak lulusan**, **mengirim cerita inspiratif**, atau **berpartisipasi dalam program Alumni Berbagi** bagi siswa aktif.
4. Mengarahkan layanan administratif lulusan (seperti *Legalisir Online*) secara mulus ke portal SALAM MANDA (`/page/layanan`) tanpa mengacaukan hierarki halaman alumni.

---

## 5. Target Pengguna & Kebutuhan Informasi

| Segmen Pengguna | Kebutuhan Informasi & Aksi Utama |
|---|---|
| **Alumni Lintas Angkatan** | Memperbarui data studi/karier, mengikuti kabar & agenda temu alumni, melihat galeri lintas angkatan, mendaftar menjadi narasumber/mentor, serta mengakses informasi legalisir. |
| **Calon Siswa & Orang Tua/Wali** | Melihat keteladanan lulusan dan komitmen jejaring pembinaan pasca-kelulusan MAN 2 Lombok Timur sebagai tolok ukur kepercayaan institusi. |
| **Siswa Aktif & Mitra Pendidikan** | Mengetahui peluang bimbingan studi lanjut/beasiswa, kuliah tamu alumni, dan jejaring kolaborasi sosial-pendidikan. |
| **Admin / Tim Humas Madrasah** | Mengelola cerita alumni, agenda, kabar, dan foto kegiatan lewat menu CMS yang sudah ada (`/dashboard/pages`, `/dashboard/news`, `/dashboard/gallery`), serta menindaklanjuti data alumni masuk lewat `/dashboard/contacts`. |

---

## 6. Sitemap & Strategi URL

- **URL Utama Halaman Alumni:** `/alumni`
- **Fallback Alias Kompatibel:** `/page/alumni` (diarahkan atau dirender konsisten ke komponen `AlumniPage` agar tautan lama berbasis slug halaman tidak 404).
- **Integrasi Navigasi:**
  - Menu navbar `"Alumni"` (`site_menus` ID `51fe3443-d9be-4b30-bdbe-36fdc048c9cd`) dimigrasi otomatis dari `/news?kategori=Kegiatan` ke `/alumni`.
  - Remapping impor data lama di `public/admin-api/lib/handlers_sync_ppdb.php` diubah dari `/alumni-public` -> `/news?kategori=Kegiatan` menjadi `/alumni-public` -> `/alumni`.
  - `Footer` (`src/ui/components/Footer.tsx`) menambahkan tautan `"Keluarga Besar Alumni"` -> `/alumni`.
  - `public/sitemap.xml` menambahkan `<url><loc>https://mandualotim.sch.id/alumni</loc></url>`.
- **URL Eksisting Tetap Utuh:** `/`, `/news`, `/news/:id`, `/gallery`, `/ppdb`, `/page/:slug`, `/login`, `/setup-admin`, `/dashboard/*` tidak diubah sama sekali.

---

## 7. Prioritas Fitur (P1 / P2 / P3)

### Prioritas 1 (Wajib Tersedia Saat Peluncuran — Diimplementasikan Sekarang)
1. **Navigasi & Routing Resmi `/alumni`** + pembaruan link menu `"Alumni"` dan Footer + SEO & `sitemap.xml`.
2. **Hero Editorial & Identitas (`AlumniHeroSection`)**: `"SATU ALMAMATER, SEJUTA CERITA"` + 2 CTA berfungsi ke blok narasi & formulir, didukung foto asli MAN 2 Lombok Timur (`hero-building.webp`).
3. **Tentang Alumni & Pemetaan Peran Lulusan** (berbasis konten CMS `site_pages` slug `alumni-profil` atau narasi resmi madrasah yang bebas data fiktif).
4. **Cerita Alumni Terkurasi + Kabar & Kegiatan Alumni**: Mengambil data riil dari CMS `site_pages` (`alumni-profil` bila sudah diisi pengelola) & `site_news` (artikel terkait alumni/reuni), dilengkapi *empty state* editorial yang jujur dan mengajak kontribusi bila belum ada cerita terverifikasi yang diterbitkan admin.
5. **Jejak Angkatan & Galeri Dokumentasi**: Terhubung ke `site_gallery` (memfilter dokumentasi terkait alumni/reuni + foto aktivitas madrasah) dengan *Lightbox* ramah mobile & tombol lihat galeri penuh (`/gallery`).
6. **Alumni Berbagi & Agenda Temu Alumni**: Kartu kontribusi interaktif (*Narasumber Inspirasi*, *Berbagi Info Studi Lanjut & Beasiswa*, *Bimbingan Karier & Profesi*, *Kegiatan Sosial & Kepanitiaan*) yang langsung mengisi topik pada formulir pendaftaran saat diklik; serta blok Agenda yang terhubung CMS / ajakan koordinasi reuni resmi.
7. **Formulir Pembaruan Data & Kontribusi Alumni Berpersetujuan (`POST /admin-api/public/alumni-submissions`)**: Disimpan di SQLite `alumni_submissions` **dan** otomatis tercatat ringkasannya ke kotak masuk `contact_messages` agar admin langsung menerimanya di dashboard eksisting.
8. **Hubungi Pengelola Alumni & CTA Penutup Editorial**: Memakai data kontak resmi `useSiteSettings()`.

### Prioritas 2 (Pengembangan Lanjutan via CMS / Konten Humas)
1. Pengisian berkala profil alumni inspiratif terverifikasi beserta foto oleh Tim Humas melalui CMS halaman `alumni-profil`.
2. Publikasi angka *Angkatan / Jejak Lulusan Terverifikasi* pada Seksi 3 (`Angka dan Jejak Alumni`) **hanya ketika** admin mengisi angka valid terverifikasi melalui CMS — saat belum terisi, blok statistik angka disembunyikan/diganti pilar kualitatif agar nol angka palsu.
3. Kategori/tag khusus `"Alumni"` saat Tim Humas menerbitkan berita & album reuni baru.

### Prioritas 3 (Integrasi Masa Depan / Roadmap)
1. Sinkronisasi terjadwal *opt-in* (terautentikasi token server-to-server) antara pengajuan alumni terverifikasi di `mandaweb` dan modul Tracer Study MandaApp bila database tracer & consent di MandaApp sudah siap produksi.

---

## 8. Matriks Perbandingan Fitur MandaApp vs Website Publik

| Fitur | Kondisi di MandaApp | Keputusan Website Publik | Alasan Teknis & Privasi |
|---|---|---|---|
| Direktori massal siswa lulus | `GET /api/students/public-alumni` membuka `nis` & `nisn` tanpa consent | **Tidak Diadopsi** | Risiko kebocoran data pribadi (UU No. 27/2022 PDP) |
| Verifikasi NISN + tgl lahir | `POST /api/students/public-verify-nisn` tanpa rate limit & bug skema | **Tidak Diadopsi** | Keamanan publik & ketidakcocokan infrastruktur SQLite vs Postgres |
| Grafik & angka persentase lulusan | Hardcoded mock & `Math.random()` (`AlumniOverview.tsx`) | **Tidak Diadopsi** | Dilarang menampilkan statistik palsu di website resmi |
| Tracer study form | Membutuhkan UUID `studentProfiles.id` Postgres | **Diadaptasi (Konsep)** | Form pembaruan data & cerita di `mandaweb` berdiri mandiri di PHP/SQLite dengan persetujuan opt-in |
| Profil Alumni Inspiratif | Field `isNotable` di DB, UI disimulasi hash UUID | **Diadaptasi (Editorial)** | Dipublikasikan hanya lewat kurasi & persetujuan sadar via CMS (`alumni-profil`) |
| Pengaturan alumni internal | Placeholder state lokal | **Tidak Relevan** | Pengelolaan konten publik cukup via CMS `mandaweb` yang sudah ada |

---

## 9. User Journey Utama

1. **Alumni Lintas Angkatan Menemukan & Berkontribusi:**  
   Buka beranda / klik menu `Alumni` → `/alumni` → baca Hero & narasi *Tentang Alumni* → lihat kabar/reuni atau jelajahi kartu *Alumni Berbagi* → klik *Narasumber Inspirasi* → halaman scroll mulus ke formulir, topik kontribusi otomatis terpilih → isi biodata ringkas (nama, tahun lulus, program, domisili, aktivitas saat ini, email/WA opsional/kontak), centang persetujuan privasi → kirim → menerima notifikasi konfirmasi sukses bahwa tim Humas akan meninjau sebelum kontak/publikasi.
2. **Publik / Calon Siswa Melihat Keteladanan Alumni:**  
   Masuk ke `/alumni` → membaca pengenalan komunitas alumni, kisah lulusan terkurasi (atau panduan peran alumni), berita/dokumentasi reuni madrasah, serta akses cepat ke informasi layanan legalisir & penerimaan siswa (`/ppdb`).

---

## 10. Rancangan UI/UX Desktop & Mobile (11 Seksi Editorial)

Semua seksi menjaga palet utama `#145C3B`, `#26764F`, `#E8F1EA`, `#F6F7F2`, `#FFFFFF`, `#26352D`, `#68736C`, sudut membulat `rounded-2xl` / `rounded-3xl`, bayangan halus, komposisi editorial bermargin lega (`max-w-7xl mx-auto`), serta tipografi responsif `Plus Jakarta Sans` & `Inter`.

1. **Seksi 1 — Hero Alumni:** Split/asymmetric institutional editorial hero dengan latar foto kampus asli `/hero-building.webp` + scrim hijau transparan elegan, breadcrumb (`Beranda / Alumni`), judul besar *"Satu Almamater, Sejuta Cerita"*, subjudul bermakna tentang jejaring alumni lintas generasi MAN 2 Lombok Timur, serta 2 CTA (*Kenali Jejak Alumni* & *Perbarui Data / Berbagi Kisah*). Di mobile: stacking rapi, teks mudah dibaca tanpa memaksa gambar bertumpuk rapat, target sentuh minimal 44px.
2. **Seksi 2 — Tentang Alumni MAN 2 Lombok Timur:** Tata letak editorial 2 kolom (7:5) dengan narasi visi alumni, nilai karakter keislaman-keilmuan madrasah, serta ringkasan tautan cepat (*Kirim Data Lulusan* & *Layanan Legalisir Online*).
3. **Seksi 3 — Angka dan Jejak Alumni (Kualitatif / Kondisional Terverifikasi):** **Aturan anti-data-palsu:** Secara default tidak menampilkan angka dummy; apabila admin menuliskan data metrik terverifikasi pada blok JSON/tabel CMS halaman `alumni-profil`, metrik tersebut tampil rapi dalam editorial *highlight strip*. Bila belum ada angka terverifikasi, seksi menampilkan **4 Pilar Peran Alumni** (*Jejaring Lintas Angkatan*, *Kiprah Studi & Profesi*, *Pendampingan Generasi Muda*, *Dokumentasi Rekam Jejak*).
4. **Seksi 4 — Cerita dan Profil Alumni Inspiratif:** Komposisi majalah (featured story utama + kisah pendamping) membaca data cerita terkurasi dari CMS `alumni-profil`. Bila belum ada profil terkurasi yang diterbitkan, menampilkan kartu undangan editorial yang elegan agar alumni/Humas dapat mengirimkan kisah nyata melalui formulir (tanpa membuat nama/profesi palsu).
5. **Seksi 5 — Kabar dan Berita Alumni:** Mengambil artikel CMS dari `/public/news` yang relevan dengan alumni, wisuda, kelulusan, prestasi purna siswa, atau kegiatan (`Alumni` / `Kegiatan` / `Event`) dalam grid editorial + pratinjau baca/tautan `/news/:id`, dengan *EditorialEmptyState* ramah apabila belum ada berita berlabel alumni.
6. **Seksi 6 — Jejak Angkatan & Dokumentasi Reuni:** Terhubung ke CMS `/public/gallery` dengan filter kategori/keyword alumni & reuni serta *Lightbox* preview foto penuh, disertai catatan bahwa album reuni baru dapat ditambahkan lewat *Galeri Kegiatan*.
7. **Seksi 7 — Alumni Berbagi / Kontribusi:** 4 jalur keterlibatan nyata (*Narasumber Inspirasi Madrasah*, *Info Studi Lanjut & Beasiswa*, *Bimbingan Karier & Profesi*, *Kolaborasi Sosial & Reuni*). Tiap kartu memiliki tombol interaktif yang otomatis memilih opsi kontribusi dan mengarahkan pengguna ke formulir di Seksi 9. Tidak ada tombol donasi fiktif.
8. **Seksi 8 — Agenda & Temu Alumni:** Menampilkan agenda temu alumni / program keterlibatan apabila tersedia di CMS, atau panggilan terstruktur untuk koordinasi reuni angkatan resmi bersama pihak madrasah.
9. **Seksi 9 — Pembaruan Data & Pendaftaran Kontribusi Alumni:** Panel formulir dua-kolom di desktop (konteks manfaat & jaminan privasi di kiri, kartu formulir di kanan; vertikal ringkas di mobile) dengan pemilih tipe pengajuan (*Pembaruan Data Lulusan* vs *Tawarkan Kontribusi / Cerita*), validasi kolom jelas, honeypot tersembunyi, perlindungan rate-limit, serta kotak centang persetujuan eksplisit UU PDP.
10. **Seksi 10 — Hubungi Pengelola Alumni:** Menampilkan alamat, email, telepon, jam layanan resmi dari `useSiteSettings()` serta shortcut ke *Legalisir Online (`/page/layanan`)* dan media sosial resmi madrasah.
11. **Seksi 11 — Penutup Editorial:** Banner ajakan hangat bernuansa hijau institusional gelap (`"Sejauh Apa Pun Melangkah, Almamater Tetap Menjadi Bagian dari Cerita."`) dengan CTA kembali ke beranda atau formulir.

---

## 11. Rancangan Frontend & Modularisasi Komponen

```
src/pages/alumni/
├── AlumniPage.tsx                         # Halaman utama, orkestrasi 11 seksi, SEO, smooth scroll
├── alumniContentParser.ts                 # Parser aman konten CMS (alumni-profil JSON/HTML + filter news/gallery)
└── components/
    ├── AlumniHeroSection.tsx              # Seksi 1 Hero + Breadcrumb + 2 CTA
    ├── AlumniAboutAndPillarsSection.tsx   # Seksi 2 Tentang + Seksi 3 Statistik terverifikasi / Pilar Kualitatif
    ├── AlumniStoriesSection.tsx           # Seksi 4 Kisah Alumni CMS + Seksi 5 Kabar/Berita Alumni
    ├── AlumniGalleryAgendaSection.tsx     # Seksi 6 Dokumentasi Reuni + Lightbox + Seksi 8 Agenda
    ├── AlumniGiveBackSection.tsx          # Seksi 7 Kartu Kontribusi Interaktif
    ├── AlumniSubmissionForm.tsx           # Seksi 9 Form Pembaruan Data & Kontribusi (berpersetujuan UU PDP)
    └── AlumniContactClosingSection.tsx    # Seksi 10 Kontak Pengelola Resmi + Seksi 11 Penutup Editorial
```

Layanan API client baru: `src/lib/services/alumni.ts` (`submitAlumniForm` ke `POST /admin-api/public/alumni-submissions`).

---

## 12. Rancangan Backend, Database SQLite, & Migrasi CMS (`public/admin-api/`)

1. **`public/admin-api/lib/db.php`:** Menambahkan tabel `alumni_submissions` secara idempoten (`CREATE TABLE IF NOT EXISTS`):
   - `id`, `submission_type` (`update` | `contribution` | `story`), `full_name`, `grad_year`, `entry_year`, `program`, `city`, `activity_status`, `institution_or_company`, `email`, `phone`, `contribution_interest`, `message`, `consent_given`, `allow_story_contact`, `status` (`pending` | `reviewed` | `archived`), `ip_address`, `created_at`, `updated_at`.
2. **`public/admin-api/lib/handlers_public.php`:**
   - Menambahkan endpoint `POST /public/alumni-submissions`:
     - Cek honeypot tersembunyi (`website`).
     - Cek rate limit (`mw_rate_limit_check('public_alumni', $ip)` — maksimal 6 pengiriman per jendela waktu per IP).
     - Validasi ketat tipe data, tahun lulus wajar (`1980`..tahun berjalan + 1), format email, dan wajib `consentGiven === true`.
     - Menyimpan record terstruktur ke `alumni_submissions` **sekaligus** memasukkan ringkasan aman ke `contact_messages` (dengan subjek `[Alumni - <Tipe>] <Nama> (Lulus <Tahun>)`) agar Humas langsung melihat notifikasi pengajuan di menu **Pesan Kontak** (`/dashboard` Tab Kontak) tanpa perlu membangun dashboard admin terpisah.
   - Tidak menyediakan endpoint publik `GET /public/alumni-submissions` guna menjaga kerahasiaan data pribadi responden.
3. **`public/admin-api/lib/profile_seed.php`:**
   - Menambahkan migrasi satu-kali idempoten `'2026_12_17_alumni_menu_and_cms_v1'`:
     - Memperbarui menu navigasi `'Alumni'` yang masih mengarah ke `/news?kategori=Kegiatan` atau `#` agar mengarah ke `/alumni`.
     - Menyisipkan entri default `site_pages` dengan slug `alumni-profil` (`INSERT OR IGNORE`) berisi panduan konten editorial resmi agar pengelola madrasah dapat menyunting teks pengenalan, cerita terkurasi, atau agenda melalui menu *Halaman Dinamis* di Dashboard Admin tanpa menimpa suntingan manual jika halaman tersebut sudah dibuat sebelumnya.
4. **`public/admin-api/lib/handlers_sync_ppdb.php`:**
   - Mengubah pemetaan URL lama `/alumni-public` agar mengarah ke `/alumni`.

---

## 13. Pengelolaan Konten melalui CMS Eksisting

Admin / Humas madrasah cukup menggunakan menu admin yang sudah tersedia:
- **Menu Navigasi (`/dashboard/menus`):** Mengatur posisi/label tautan `/alumni`.
- **Halaman Dinamis (`/dashboard/pages`):** Mengedit halaman berslug `alumni-profil` untuk memperbarui narasi khusus, profil alumni terverifikasi, atau agenda reuni.
- **Berita & Artikel (`/dashboard/news`):** Menerbitkan kabar alumni/prestasi dengan menyebutkan kata kunci alumni/reuni/lulusan agar muncul otomatis di Seksi 5.
- **Galeri Kegiatan (`/dashboard/gallery`):** Mengunggah dokumentasi kegiatan reuni/wisuda pada kategori/judul yang relevan agar tampil di Seksi 6.
- **Pesan Kontak (`/dashboard/contacts`):** Menerima dan meninjau setiap kiriman pembaruan data, kisah, atau tawaran kontribusi alumni yang masuk melalui formulir `/alumni`.

---

## 14. Aspek Keamanan & Pelindungan Data Pribadi (UU No. 27 Tahun 2022)

- **Minimalisasi Data:** Website publik tidak meminta NISN, NIK, atau tanggal lahir lengkap yang sensitif pada formulir terbuka.
- **Persetujuan Eksplisit (*Explicit Consent*):** Pengiriman formulir ditolak secara frontend maupun backend PHP apabila kotak centang persetujuan pengolahan data untuk komunikasi/konfirmasi alumni belum dicentang.
- **Tanpa Direktori PII Terbuka:** Data pendaftar tidak pernah dikembalikan pada API publik maupun ditampilkan di DOM publik secara otomatis; seluruh proses tindak lanjut melewati tinjauan admin.
- **Perlindungan Spam & Injeksi:** Honeypot field, *rate limiting* berbasis IP di SQLite, sanitasi `mw_clean_text`, PDO prepared statements, dan `SafeHtml` DOMPurify di frontend untuk konten HTML CMS.

---

## 15. Rancangan SEO (`Alumni MAN 2 Lombok Timur`)

- Title: `Alumni MAN 2 Lombok Timur - MAN 2 Lombok Timur`
- Meta description khusus merangkum profil keluarga besar alumni, cerita inspiratif, berita alumni, dan pembaruan data lulusan MAN 2 Lombok Timur.
- Keywords mencakup: `Alumni MAN 2 Lombok Timur, Ikatan Alumni MAN 2 Lotim, Tracer Alumni MAN 2 Lombok Timur, Kabar Alumni MAN 2 Lotim`.
- Canonical URL: `https://mandualotim.sch.id/alumni`
- Structured Data JSON-LD + `sitemap.xml` diperbarui dengan `/alumni`.

---

## 16. Risiko Teknis & Mitigasi

- **Lingkungan Lokal Tanpa Runtime PHP CLI:** Lingkungan dev Windows lokal tidak mengeksekusi server PHP langsung, sehingga pengujian runtime PHP live dilakukan dengan verifikasi sintaksis/logika statis yang ketat di sisi PHP serta pengujian fallback/integrasi endpoint di frontend Vite preview (dan dokumentasi jujur pada laporan akhir apabila runtime PHP baru aktif saat deploy ke host).
- **Empty State Data Alumni di Awal Peluncuran:** Karena belum ada artikel berita atau foto berlabel reuni/alumni di database produksi saat awal deploy, seluruh komponen menggunakan *fallback* dan *empty state* editorial yang rapi serta jujur (tanpa statistik/cerita palsu).

---

## 17. Kriteria Keberhasilan & Rencana Pengujian

1. Build TypeScript & Vite (`npm run build`) selesai tanpa galat tipe maupun bundling.
2. Verifikasi visual & fungsional lewat headless Chrome (CDP) pada **8 ukuran layar**: `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1366px`, `1440px` tanpa horizontal overflow (`scrollWidth <= clientWidth`).
3. Uji alur interaktif lengkap pada `/alumni` dan alias `/page/alumni`: CTA Hero, pilihan topik kontribusi (*Alumni Berbagi*), *Lightbox* galeri, validasi & pengiriman formulir alumni (termasuk cek penolakan bila checkbox consent belum dicentang), nol error console/runtime, nol gambar rusak.
4. Uji regresi pada rute eksisting (`/`, `/news`, `/gallery`, `/ppdb`, `/page/layanan`, `/login`) memastikan tidak ada fitur atau layout lama yang rusak.
