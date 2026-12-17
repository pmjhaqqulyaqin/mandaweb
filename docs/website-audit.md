# Audit Teknis & Arsitektur Website Publik MAN 2 Lombok Timur (`mandualotim.sch.id`)

**Tanggal Audit:** 17 Desember 2026  
**Objek Audit:** Website Publik [https://mandualotim.sch.id/](https://mandualotim.sch.id/) (`e:\Aantigravity\mandaweb`)  
**Cakupan:** Seluruh rute publik, aset publik, layout global, komponen UI, integrasi REST API publik, SEO, serta inspeksi langsung situs aktif via Chrome DevTools (`1366×768` desktop dan `390×844` mobile).  
**Batas Sistem:** Modul administrasi (`/dashboard*`, `/login`, `/setup-admin`, `.mw-admin-canvas*`) dan backend PHP (`/admin-api/*`, SQLite) **tidak termasuk objek redesign** dan harus tetap terisolasi serta utuh.

---

## 1. Inventarisasi Teknologi & Arsitektur (`e:\Aantigravity\mandaweb`)

| Lapisan | Teknologi / Implementasi Aktual | File Referensi |
|---|---|---|
| Frontend Framework | React `18.2.0` + TypeScript `5.2.2` + React Router DOM `6.22.3` | `package.json`, `src/App.tsx` |
| Build Tooling | Vite `5.1.6` (`cssCodeSplit: true`, manual chunks `vendor`, `icons`, `query`) | `vite.config.ts` |
| State & Data Fetching | TanStack React Query `^5.90.21` + hybrid fetcher `/admin-api/public/*` | `src/lib/api.ts`, `src/hooks/api/*` |
| Styling System | Tailwind CSS `3.4.1` + PostCSS + CSS custom classes di `src/index.css` | `tailwind.config.js`, `src/index.css` |
| Typography | `Inter` + `Space Grotesk` di `index.html`; `PublicDownloadsPage.tsx` memuat tambahan `Work Sans`, `JetBrains Mono`, & `Material Symbols Outlined` | `index.html`, `src/pages/PublicDownloadsPage.tsx` |
| Icon & Notifications | `lucide-react` `^0.344.0`, `sonner` `^2.0.7` | `package.json`, `src/App.tsx` |
| Sanitasi & SEO | `dompurify` `^3.4.14` (`SafeHtml.tsx`), `react-helmet-async` `^3.0.0` (`SEO.tsx`) | `src/components/SafeHtml.tsx`, `src/components/SEO.tsx` |
| Backend Publik | PHP standalone endpoints (`/admin-api/public/*`) + SQLite + Apache `.htaccess` | `public/admin-api/lib/handlers_public.php`, `public/.htaccess` |

---

## 2. Sitemap Aktual & Inventarisasi Endpoint Publik

### 2.1 Rute Frontend Publik (`src/App.tsx` & `public/sitemap.xml`)
1. `/` → `LandingPage` (dibungkus `MaintenanceGuard`)
2. `/news` → `NewsPage` (mendukung query `?q=...` dan `?kategori=...`)
3. `/news/:id` → `NewsDetailPage` (artikel + lampiran PDF embedded `.m-pdf-v2`)
4. `/gallery` → `GalleryPage` (galeri kegiatan & prestasi lengkap + lightbox)
5. `/ppdb` → `PPDBInfoPage` (informasi SIMPMB / PMB)
6. `/page/:slug` → `DynamicPage`:
   - Slug khusus: `unduhan` → `PublicDownloadsPage`
   - Slug khusus layanan: `layanan` serta sub-slug `SERVICE_SUB_SLUGS` (`izin-pembuatan-surat-keterangan`, `izin-legalisir-online`, `permohonan-izin-siswa`, `izin-penelitian`, `izin-sosialisasi`, `izin-magang`, `buku-tamu`, `layanan-pengaduan-masyarakat`) → `LayananPage`
   - Slug profil seeded (`profile_seed.php`): `sambutan-kepala-madrasah`, `visi-misi`, `sejarah`, `tim-pengembang`
   - Slug dinamis CMS lain (mendukung HTML maupun layout JSON `Hero|Features|Gallery|News|Stats|QuickLinks|Contact|HTML`)
7. `/maintenance` → `MaintenancePage`
8. `*` → `NotFoundPage`

### 2.2 Kontrak API Publik (`handlers_public.php` & `/admin-api/public/*` aktif)
Hasil verifikasi endpoint live pada `https://mandualotim.sch.id/` (semua merespons `HTTP 200`, `source: standalone`):
- `GET /admin-api/public/menus` → 19 item menu aktif (termasuk submenu `Profil` dan `Layanan`, plus tautan `Kartu Pelajar` ke `/page/layanan` dan `Alumni` ke `/news?kategori=Kegiatan`).
- `GET /admin-api/public/settings` → Identitas madrasah (`MAN 2 LOMBOK TIMUR`, `Madrasah Hebat Berprestasi`, NPSN `50222603`, NSM `13031137982364`, Akreditasi `A`, Berdiri `2003`, alamat `Jl. Desa Beririjarak Kec. Wanasaba`, Kab. `Lombok Timur`, NTB `83651`, telp/WA `081805241858`, email `man2lotim@gmai.com`), koordinat & `map_embed_url`, 4 foto slider hero (`/admin-api/public/media/*.webp`), 4 website terkait (`Perpustakaan Manda`, `Elearning`, `Raport Digital`, `Laporan Kinerja Harian`), statistik (`total_siswa: 367`, `total_gtk: 55`, `total_rombel: 24`, `total_berita: 13`), `hero_animation_enabled: "false"`, `maintenance_mode: "false"`.
- `GET /admin-api/public/announcements/active` → `[]` saat ini (tetap wajib didukung).
- `GET /admin-api/public/ppdb` → `isActive: true`, `tahunAjaran: "2026/2027"`, `namaSistem: "SIMPMB 2026"`, 1 jalur aktif (`REGULER`, kuota `150`), `brosurUrl`, 3 kontak panitia.
- `GET /admin-api/public/news/summary?limit=6` & `GET /admin-api/public/news` → Daftar artikel berita asli dengan kategori (`Academic`, `Event`, `Alert`, `General`), sebagian memiliki `excerpt` kosong.
- `GET /admin-api/public/gallery` → 6+ dokumentasi foto asli madrasah (`1080×1350` portrait, `904×1280` portrait, `1280×960`, `1408×733`, `1280×720`) seluruhnya berkategori `General` di CMS saat ini.
- `GET /admin-api/public/stats` → `{ totalSiswa: 367, totalGTK: 55, totalRombel: 24, totalBerita: 13 }`.
- `GET /admin-api/public/downloads` & `POST /admin-api/public/contacts` → Pusat unduhan & form kritik/saran tamu.

---

## 3. Audit Aset & Konten Publik

### 3.1 Aset Lokal (`public/`)
- `/hero-building.webp` (389 KB) & `/hero-bg.png` (546 KB) — Foto bangunan madrasah asli.
- `/Gambar Langit manda.webp` (37 KB) — Background langit mode animasi (saat ini di-preload paksa di `index.html:38` padahal `hero_animation_enabled="false"`, memicu console warning Chromium: *"preloaded using link preload but not used"*).
- `/school_doodle_bg.webp` (43 KB) — Pattern latar `#contact`.
- `/pwa-icon-*.png` (`180`, `192`, `512`).

### 3.2 Temuan Konten Tidak Konsisten / Boilerplate
1. **Fallback Stok Eksternal Unsplash:** `NewsSection.tsx` & `GallerySection.tsx` menyematkan URL gambar Unsplash statis serta judul berbahasa Inggris (`Science Fair 2025`, `Basketball Championship`) jika array kosong. Ini melanggar prinsip foto autentik dan menyebabkan risiko resource eksternal terblokir.
2. **Boilerplate SaaS Berbahasa Inggris:** `FeaturesSection.tsx` masih berisi teks template SaaS (*"Everything you need to run your school"*, *"Multi-Role Access"*, *"Secure News & Announcements"*).
3. **Fallback Footer Lama:** `Footer.tsx` memiliki fallback statis `Jln. Pendidikan No. 1, Selong`, `0376-21xxx`, `defaultLinks` dengan `url: '#'`, serta ikon `<Globe>` untuk tautan YouTube.
4. **Hardcode Kategori & Tahun:** `LandingPage.tsx` dan `GalleryPage.tsx` menimpa `category: 'General'` alih-alih membaca `g.category` dari API; `PPDBInfoPage.tsx` dan `PPDBPopupModal.tsx` menuliskan `"2026"` secara statis dan tidak menyaring `jalur[].isActive === false`.
5. **Dependensi Avatar Eksternal:** `NewsPage.tsx` memanggil `https://ui-avatars.com/api/...` untuk avatar penulis.

---

## 4. Audit Mendalam per Halaman & Komponen

### 4.1 Header & Navigasi (`src/ui/components/Header.tsx`)
- **Desktop:** Di lebar viewport `< 1280px` hingga `960px`, bar navigasi atas kanan terpotong / sesak — terlihat pada inspeksi live desktop bahwa tombol `Login Admin` di sisi kanan terpotong sebagian (`Logi...`) karena 6 item menu + tombol pencarian + login dipadatkan pada container `max-width: 1200px` berdesakan di `height: 42px`. Dropdown submenu hanya mengandalkan CSS `group-hover` tanpa kontrol keyboard ARIA yang lengkap.
- **Mobile (`390×844`):**
  - Top bar informasi memiliki `max-height: 34px; overflow: hidden;` sehingga ketika alamat panjang + telepon + email turun ke baris kedua, nomor telepon & email **terpotong hilang** di luar container (`topBarRect height: 34px`, sementara link telp/email berada di `y: 40px..54px`).
  - Drawer navigasi mobile `.header-mobile-menu` **tidak menyediakan kolom pencarian**, tidak mengunci scroll body dengan rapi, dan tombol hamburger hanya berukuran `36×36px` (di bawah standar sentuh minimum `44×44px`).

### 4.2 Halaman Beranda (`src/pages/LandingPage.tsx`)
- **Inkonsistensi Warna Berat:** Header hijau emerald (`#0f7b5f`), namun seluruh aksen isi (`BERITA TERBARU`, ikon card, `Baca Selengkapnya →`, highlight judul `Galeri MAN 2 Lombok Timur`, tombol filter aktif `All`) memakai **biru `#2563EB`** (`tailwind.config.js` `primary: '#2563EB'`).
- **Hero Section (`HeroSection.tsx`):** Dalam mode non-animasi (`hero_animation_enabled="false"`), logo kecil & `<h1>MAN 2 LOMBOK TIMUR</h1>` (`text-lg` / `text-xl`) mengambang di tengah slider foto tanpa overlay scrim yang konsisten sehingga teks bertumpuk dengan objek wajah/papan nama siswa di foto, **tanpa subjudul kelembagaan**, **tanpa deskripsi singkat**, dan **tanpa tombol CTA utama** (`Profil Madrasah` & `Info PMB / PPDB`).
- **News Section (`NewsSection.tsx`):** Card berita memakai gambar `aspect-video` dengan `object-cover` center-crop, sehingga foto prestasi vertikal (`236×354` pada berita Juara 3 OMI Fisika) memotong bagian dahi dan dagu siswa. Teks ringkasan `excerpt` yang kosong dari CMS menghasilkan celah kosong vertikal.
- **Stats & QuickLinks (`QuickLinksSection.tsx`, `StatsSection.tsx`):** 4 tautan cepat mengapung terpisah tanpa narasi pengantar madrasah; beranda **tidak memiliki** seksi Pengenalan Institusi / Sambutan & Visi-Misi ataupun Showcase Layanan Digital (`SALAM MANDA` + `Unduhan` + `PPDB`).
- **Gallery Section (`GallerySection.tsx`):** Filter menampilkan `[All]` + `[General]` meski hanya 1 kategori; poster prestasi vertikal (`1080×1350`, `904×1280`) terpotong judul atasnya oleh `aspect-video`; tombol share hanya muncul saat `:hover` sehingga **tidak dapat dijangkau** di smartphone; `Lightbox` tidak membungkus `currentItem.imageUrl` dengan `resolveAssetUrl(...)` dan memakai `window.alert()`.
- **Contact Section (`ContactSection.tsx`):** Ikon alamat di mobile sejajar kiri sedangkan teks alamat berada di tengah (`text-center`), menciptakan jarak visual janggal; tombol `Kirim` terpusat kecil tanpa indikasi field wajib yang ramah aksesibilitas.
- **Footer (`Footer.tsx`):** Berupa 3 kotak ber-border tipis emerald di atas putih sehingga tidak memberi bobot penutup institusional (anchor visual lemah), menampilkan tombol Twitter `#` mati, dan menyembunyikan informasi akreditasi/NPSN/alamat lengkap yang jelas.

### 4.3 Halaman Internal Publik
1. **`NewsPage.tsx`:** Latar `#F8FBFF`, tombol & badge biru `#2563EB`, menggunakan avatar eksternal `ui-avatars.com`, serta kurang harmonis secara tipografi dibanding halaman utama.
2. **`NewsDetailPage.tsx`:** Menggunakan `window.alert()` untuk salin tautan/Instagram, `SEO.tsx` men-hardcode `author="Admin MAN 2"` alih-alih penulis asli artikel, serta melakukan pengacakan berita terkait di dalam `useMemo` (tidak murni). Viewer PDF `.m-pdf-v2` berfungsi dan harus dipertahankan.
3. **`GalleryPage.tsx`:** Memaksa `category: 'General'` alih-alih membaca kategori dari backend; tidak memiliki breadcrumb & header editorial standar.
4. **`DynamicPage.tsx`:** Halaman profil (`/page/sambutan-kepala-madrasah`, `/page/visi-misi`, `/page/sejarah`, `/page/tim-pengembang`) tampil polos tanpa header editorial berkarakter, tanpa breadcrumb, dan tanpa sidebar/navigasi antar-halaman profil madrasah.
5. **`PublicDownloadsPage.tsx`:** Memuat 3 font Google tambahan di luar sistem (`Work Sans`, `JetBrains Mono`, `Material Symbols`), memakai palet biru slate `#131b2e`/`#F8FAFC`, dan tabel 12-kolomnya sempit pada lebar `360px`–`375px`.
6. **`LayananPage.tsx` (`SALAM MANDA`):** Memakai gradien biru-indigo mencolok (`from-blue-600 to-indigo-600`, `#dbeafe`), kelas `sm:whitespace-nowrap` pada judul hero berisiko memotong/melebar pada tablet kecil, serta teks FAQ menyebut *"akan segera tersedia"*.
7. **`PPDBInfoPage.tsx` & `PPDBPopupModal.tsx`:** Judul/eyebrow mengunci `"SIMPMB 2026"` / tahun statis, tidak menyaring `jalur.isActive === false`, dan masih memadukan kelas warna biru pada badge/gradien tertentu.
8. **`MaintenancePage.tsx` & `NotFoundPage.tsx`:** Fungsional, namun belum memakai sistem token desain hijau institusional (`Plus Jakarta Sans` + `Inter`, permukaan `#F6F7F2`).

---

## 5. Kesimpulan Status Audit Awal

- **Keunggulan Eksisting:** Fondasi React Query + PHP `/admin-api/public/*` berjalan cepat, foto asli madrasah di slider/galeri/berita berkualitas baik, dan jalur routing sudah lengkap untuk seluruh layanan maupun SIMPMB.
- **Kebutuhan Mendesak:** Unifikasi menyeluruh sistem warna menuju **Hijau Institusional `#145C3B`**, pembaruan tipografi (`Plus Jakarta Sans` + `Inter`), penghapusan seluruh jejak biru generik + stok Unsplash + boilerplate Inggris, perancangan ulang Header/Hero/Mobile UX agar nol elemen terpotong pada `360px`–`1440px`, serta penyatuan visual seluruh halaman internal agar terasa sebagai **satu portal resmi MAN 2 Lombok Timur yang utuh**.
