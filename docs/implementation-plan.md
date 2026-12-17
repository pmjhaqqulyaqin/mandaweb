# Rencana Implementasi Redesign Website Publik (`mandualotim.sch.id`)

**Target:** Transformasi menyeluruh seluruh halaman & komponen publik **tanpa mengubah** `/dashboard*`, `/login`, `/setup-admin`, skema DB, maupun endpoint `/admin-api/*`.

---

## 1. Prioritas Implementasi (P0 – P3)

| Prioritas | Lingkup | Masalah yang Diselesaikan |
|---|---|---|
| **P0 (Kritis)** | Design Tokens, Font, Header/Navigasi, Penghapusan Stok/Boilerplate | Menghapus warna biru `#2563EB`, memuat `Plus Jakarta Sans` + `Inter`, memperbaiki header desktop yang terpotong (`Login Admin`) dan top bar mobile yang terpotong di `390px`, menghapus Unsplash & boilerplate SaaS |
| **P1 (Tinggi)** | Redesign Halaman Beranda 11-Seksi & Modal PPDB/Pengumuman | Menata Hero autentik ber-CTA + scrim kontras AA, menambahkan seksi pengenalan profil madrasah + keunggulan/statistik nyata + showcase layanan digital + SIMPMB, perbaikan crop foto berita/galeri, footer institusional utuh |
| **P2 (Tinggi)** | Redesign Halaman Internal (`/news`, `/news/:id`, `/gallery`, `/ppdb`, `/page/:slug`, `Layanan`, `Unduhan`) | Menyatukan tema hijau `#145C3B` di `LayananPage`, `PublicDownloadsPage`, `NewsPage`, `PPDBInfoPage`, `DynamicPage`, menambahkan `Breadcrumb` + `PageHero`, tampilan mobile-first untuk Unduhan & Layanan |
| **P3 (Sedang)** | Halaman Sistem, Performa & Polish A11y | Merapikan `MaintenancePage`, `NotFoundPage`, `FloatingActionButton`, `ScrollToTopButton`, menghapus preload `Gambar Langit manda.webp` & request `ui-avatars.com`, melengkapi schema `NewsArticle` di `SEO.tsx` |

---

## 2. Pemetaan Komponen & Halaman yang Dimodifikasi

### A. Konfigurasi Global & Design System (`Fase 4A`)
- `index.html`: Ganti Google Fonts ke `Plus Jakarta Sans` & `Inter`, ubah `theme-color` ke `#145C3B`, hapus preload `Gambar%20Langit%20manda.webp` agar bebas console warning.
- `tailwind.config.js`: Ubah `primary` (`#145C3B`), `secondary` (`#26764F`), `surfaceTint` (`#E8F1EA`), `warmBg` (`#F6F7F2`), `charcoal` (`#26352D`), `mutedGray` (`#68736C`), dan `fontFamily.heading` menjadi `'Plus Jakarta Sans'`.
- `src/index.css`: Tambahkan token CSS publik (`--manda-*`), tipografi artikel editorial `.manda-prose`, tanpa menyentuh blok `.mw-admin-canvas*`.
- `src/ui/components/Header.tsx`:
  - Top bar responsif fleksibel tanpa `max-height: 34px` kaku agar tidak pernah terpotong pada `360px`–`430px`.
  - Bar navigasi desktop ergonomis menggunakan `max-w-7xl`, breakpoint Tailwind yang konsisten (`lg:` `1024px`), dropdown multi-kolom untuk menu ber-submenu panjang (`Layanan`), keyboard navigation (`Enter`/`Escape`/`aria-expanded`), search bar slide/expand rapi, dan tombol `Login` ringkas agar tidak pernah terpotong di `1024px`–`1366px`.
  - Mobile drawer (`< 1024px`) berdesain bersih: dilengkapi **input pencarian langsung**, accordion submenu halus, serta target sentuh tombol `>= 44px`.
- `src/ui/components/Footer.tsx`: Footer hijau gelap institusional (`#145C3B`) 4 kolom: (1) Identitas Madrasah + NPSN/NSM/Akreditasi + Sosial Media resmi (YouTube SVG valid, hapus `#` Twitter bila kosong), (2) Tautan Profil & Informasi, (3) Portal Ekosistem Digital (`related_websites`), (4) Kontak Resmi & Jam Layanan + bar hak cipta bersih.
- Komponen baru/bersama di `src/ui/components/` & `src/components/`:
  - `PageBreadcrumb.tsx` + `PageHero.tsx` (header seragam halaman dalam).
  - `Badge.tsx`, `FloatingActionButton.tsx` (warna `#145C3B`, kompak di mobile), `ScrollToTopButton.tsx`, `SEO.tsx` (support author & publishDate dinamis), `AnnouncementPopup.tsx`, `PPDBPopupModal.tsx` (filter `isActive`, tahun dinamis).

### B. Halaman Beranda & Seksi Reusable (`Fase 4B`)
Menyusun alur editorial pada `LandingPage.tsx` dan komponen `src/ui/components/`:
1. `HeroSection.tsx`: Foto autentik madrasah/slider dari CMS dengan gradient scrim terbaca, emblem + badge akreditasi/tagline (`school_subtitle`), `<h1>MAN 2 LOMBOK TIMUR</h1>`, deskripsi kelembagaan ringkas dari `site_description`, serta 2 CTA utama (`Profil Madrasah → /page/sambutan-kepala-madrasah`, `Info SIMPMB → /ppdb` atau `/news` bila nonaktif). Tetap mendukung mode animasi jika `hero_animation_enabled === "true"` dengan bintang deterministik.
2. **Seksi Pengenalan Madrasah & Visi Misi** (`InstitutionalIntroSection.tsx` di beranda): Menampilkan ringkasan sambutan/nilai madrasah serta kartu Visi & Misi yang terhubung ke `/page/sambutan-kepala-madrasah`, `/page/visi-misi`, dan `/page/sejarah`, terisi dari API `/public/pages/slug/*` + fallback identitas dasar nyata (bukan karangan).
3. `StatsSection.tsx`: Banner statistik **"Madrasah dalam Angka"** bersumber dari `/public/stats` & `/public/settings` (`totalSiswa`, `totalGTK`, `totalRombel`, `totalBerita`, `Akreditasi A`, `Berdiri 2003`) dengan kartu bergaya Bento terstruktur.
4. `QuickLinksSection.tsx` + **Showcase Layanan Digital & SIMPMB** (`DigitalServicesShowcase.tsx`): Akses cepat kartu bento menuju `SALAM MANDA (/page/layanan)`, `Pusat Unduhan (/page/unduhan)`, `Info SIMPMB (/ppdb)`, `Berita & Agenda (/news)`, serta `Galeri Kegiatan (/gallery)` dan portal terkait (`Elearning`, `RDM`, `Perpustakaan`, `LKH`).
5. `NewsSection.tsx`: Layout majalah editorial **Featured Story + Daftar Kartu Berita** dengan `object-[50%_22%]` agar wajah siswa tidak terpotong, empty state tanpa Unsplash, dan tombol `Semua Berita →`.
6. `GallerySection.tsx`: Grid Bento / responsif galeri autentik; kategori otomatis terbaca dari `g.category` (tanpa tab duplikat bila hanya 1 kategori); kartu foto memakai `object-[50%_20%]`; tombol bagikan langsung dapat disentuh di mobile (tanpa bergantung hover) + `sonner` toast; `Lightbox` memakai `resolveAssetUrl`.
7. `FeaturesSection.tsx`: Diperbarui ke bahasa Indonesia & identitas hijau `#145C3B` agar bila dipakai oleh `DynamicPage` layout JSON tetap seragam.
8. `ContactSection.tsx`: Latar hangat `#F6F7F2`, layout 2 kolom presisi (form kritik/saran validasi lengkap di kiri + kartu alamat & Google Maps dengan `resolve`/fallback tautan Google Maps yang rapi di kanan).

### C. Seluruh Halaman Publik Internal (`Fase 4C`)
- `NewsPage.tsx`: PageHero + Breadcrumb, bar pencarian + filter kategori + sort, featured headline + grid berita `#FFFFFF` di atas `#F6F7F2`, avatar inisial lokal (hapus `ui-avatars.com`), arsip & pagination rapi di mobile.
- `NewsDetailPage.tsx`: Breadcrumb, pembaca artikel tipografi editorial nyaman (`max-w-[70ch]`), metadata penulis/tanggal nyata untuk `SEO.tsx`, lightbox gambar & viewer PDF `.m-pdf-v2` tetap utuh, tombol bagikan tanpa `window.alert()`, berita terkait deterministik.
- `GalleryPage.tsx`: PageHero + Breadcrumb, perbaikan mapping `g.category`, grid galeri responsif + lightbox lengkap.
- `DynamicPage.tsx`: Layout editorial profil madrasah dengan Breadcrumb, navigasi cepat antar-halaman profil (`Sambutan`, `Visi & Misi`, `Sejarah`, `Tim Pengembang`), styling `.manda-prose` yang membuat HTML CMS terbaca nyaman di mobile & desktop.
- `PublicDownloadsPage.tsx`: Menghapus `<Helmet>` Google Fonts asing & warna biru, merombak daftar dokumen menjadi komponen **Card List di Mobile + Clean Table di Desktop**, filter kategori cepat, pencarian instan, preview/download tetap memanggil `/public/downloads/:id/file`.
- `LayananPage.tsx`: Mengubah total `SALAM MANDA` dari gradien biru-indigo ke identitas hijau `#145C3B` + `#E8F1EA`, memperbaiki `sm:whitespace-nowrap`, menjaga 100% layanan, modal pengajuan/form dinamis, serta pemetaan `SERVICE_SUB_SLUGS`.
- `PPDBInfoPage.tsx`: Menggunakan `config?.namaSistem` & `tahunAjaran` dinamis, menyaring `jalur.isActive !== false`, mengubah badge/gradien biru menjadi hijau institusional & emas terbatas, merapikan tampilan kartu jalur & kontak panitia WA di mobile.
- `MaintenancePage.tsx` & `NotFoundPage.tsx`: Penyelarasan warna, tipografi, dan CTA kembali ke Beranda / Layanan.

---

## 3. Strategi Responsif Mobile & QA

- Pendekatan Mobile-First mulai dari `360px` (`360, 375, 390, 430, 768, 1024, 1366, 1440px`).
- Seluruh button interaktif minimal `40–44px` tinggi sentuh, nol `overflow-x` horizontal (`scrollWidth === clientWidth`), nol ketergantungan `:hover` untuk fitur utama di perangkat sentuh.
- **Verifikasi:** `npm.cmd run build` wajib lulus zero errors; pengujian headless Puppeteer pada hasil `vite preview` untuk memeriksa 8 viewport pada rute publik + memastikan `/login` dan `/dashboard` tidak rusak; inspeksi visual screenshot via `read_file`.

## 4. Risiko Teknis & Mitigasi
- **Risiko merusak styling Admin (`/dashboard*`):** Jangan mengubah kelas `.mw-admin-canvas*`, `.mw-glass*`, `.mw-input*`, dan hindari menimpa `primary` bila ada komponen admin memakainya. *Mitigasi*: Sebelum mengedit `tailwind.config.js`, periksa penggunaan kelas `primary`/`bg-primary`/`text-primary` di folder `src/pages/admin` dengan pencarian kode terlebih dahulu!
- **Risiko rusaknya layout JSON CMS pada `DynamicPage`:** Pertahankan semua ekspor di `src/ui/index.ts`.
- **Risiko URL berubah & menurunkan SEO:** Pertahankan seluruh path URL persis seperti existing (`/`, `/news`, `/news/:id`, `/gallery`, `/ppdb`, `/page/:slug`).
