# Daftar Periksa QA (Quality Assurance Checklist) Website Publik `mandualotim.sch.id`

**Tanggal Verifikasi Akhir:** 17 Desember 2026  
**Metode Uji:** `npm.cmd run build` (`tsc -p tsconfig.app.json --noEmit && vite build`) + eksekusi headless Google Chrome CDP terhadap build produksi (`dist/`) dengan fixture API yang mencerminkan kontrak `/admin-api/public/*` aktual.  
*(Catatan kejujuran ruang lingkup: Uji browser akhir dijalankan terhadap build lokal `dist/` dengan mock API `/admin-api/public/*`; tampilan host live produksi `https://mandualotim.sch.id/` baru akan mencerminkan perubahan ini setelah proses deployment ke server).*

---

## 1. Verifikasi Multi-Viewport & Zero Horizontal Overflow
Diuji langsung pada 8 viewport (`360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1366px`, `1440px`) di 11 rute (`/`, `/news`, `/news/art-1`, `/gallery`, `/ppdb`, `/page/layanan`, `/page/unduhan`, `/page/visi-misi`, `/maintenance`, `/halaman-404`, `/login`) = **88 kombinasi teruji**:

- [x] Beranda (`/`): `overflowPx === 0` pada 8/8 viewport (`360px`–`1440px`).
- [x] Daftar Berita (`/news`) & Detail Berita (`/news/art-1`): `overflowPx === 0` pada 8/8 viewport.
- [x] Galeri (`/gallery`): `overflowPx === 0` pada 8/8 viewport.
- [x] Info SIMPMB/PPDB (`/ppdb`): `overflowPx === 0` pada 8/8 viewport.
- [x] Layanan SALAM MANDA (`/page/layanan`): `overflowPx === 0` pada 8/8 viewport.
- [x] Pusat Unduhan (`/page/unduhan`): `overflowPx === 0` pada 8/8 viewport (tampilan mobile-first card verified di `360×800`).
- [x] Halaman Profil (`/page/visi-misi`): `overflowPx === 0` pada 8/8 viewport.
- [x] Halaman Sistem (`/maintenance`, `/halaman-404`, `/login`): `overflowPx === 0` pada 8/8 viewport.

## 2. Verifikasi Fungsional & Interaksi
- [x] Top bar header tidak memotong alamat, telepon, maupun email pada mobile `390px` (verified via screenshot & DOM).
- [x] Header desktop tidak memotong tombol `Login Admin` pada `1024px`, `1366px`, dan `1440px` (`loginClippedRight: false` di seluruh cek desktop).
- [x] Drawer mobile dapat dibuka/ditutup pada `390×844`, memuat input pencarian (`drawerSearchVisible: true`), dan menyembunyikan FAB selama drawer terbuka (`fabHiddenWhileDrawerOpen: true`, `drawerOverflow: 0`).
- [x] Hero menampilkan judul `MAN 2 LOMBOK TIMUR`, badge Akreditasi `A`, serta tombol CTA valid ke `/page/sambutan-kepala-madrasah` (`hasProfilCta: true`) dan `/ppdb` (`hasPpdbCta: true`).
- [x] Lightbox galeri terbuka dengan gambar termuat utuh (`dialogOpen: true`, `lightboxImgLoaded: true`), tombol bagikan tersedia permanen untuk layar sentuh, dan salin link memakai toast `sonner` tanpa `window.alert()`.
- [x] Form `Hubungi Kami` memvalidasi input dan mengirim `POST /admin-api/public/contacts` (`contactPostCount: 1`).
- [x] Halaman `/ppdb` menampilkan jalur aktif (`REGULER`) dan menyaring jalur dengan `isActive === false` (`NONAKTIF_TEST` tersembunyi).
- [x] Viewer PDF `.m-pdf-v2` pada `NewsDetailPage.tsx` dan rute `/login` dipertahankan tanpa modifikasi logika.

## 3. Verifikasi Aksesibilitas, Konten, & Build
- [x] Zero warna biru generik `#2563EB` / `from-blue-600` (`hasBluePrimaryClass: false`) dan zero fallback Unsplash (`hasUnsplash: false`) pada UI publik.
- [x] Zero gambar rusak (`brokenImgs: []`) dan zero `Runtime.exceptionThrown` pada seluruh 11 rute uji.
- [x] `npm.cmd run build` lulus penuh dengan exit code `0` (`dist/index.html` + chunk terpisah selesai dalam `10.46s`).
- [ ] Uji langsung pasca-deploy pada server produksi `https://mandualotim.sch.id/` — belum dijalankan karena kode baru tersimpan di workspace lokal sebelum push/deploy.
