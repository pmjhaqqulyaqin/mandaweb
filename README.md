# Mandaweb — Website Resmi MAN 2 Lombok Timur (`mandualotim.sch.id`)

Repositori standalone untuk website publik resmi **MAN 2 Lombok Timur**, lengkap dengan backend admin mandiri berbasis **PHP 8 + SQLite** dan panel dashboard mandiri tanpa ketergantungan/redirect ke aplikasi lain.

## Struktur Utama

- `src/pages/` — Halaman website publik (`LandingPage`, `NewsPage`, `NewsDetailPage`, `GalleryPage`, `DynamicPage`, `PPDBInfoPage`, `LayananPage`, `PublicDownloadsPage`)
- `src/pages/admin/` — Login admin mandiri (`/login`), setup admin pertama (`/setup-admin`), dan dashboard pengelolaan website (`/dashboard`)
- `src/components/` — Komponen terhubung API, SEO, dan sanitasi HTML (`HeaderWithSettings`, `FooterWithSettings`, `SEO`, `MaintenanceGuard`, `AnnouncementPopup`, `SafeHtml`)
- `src/ui/` — Komponen UI website (`HeroSection`, `Header`, `Footer`, `NewsSection`, `GallerySection`, `QuickLinksSection`, `ContactSection`, `StatsSection`, dll.)
- `public/admin-api/` — Backend admin mandiri berbasis PHP (PDO SQLite, Argon2id/Bcrypt, session HttpOnly, CSRF, rate limiting, validasi upload, log audit)
- `public/.htaccess` — Konfigurasi Apache untuk SPA fallback, proteksi file sensitif, dan blokir directory listing

## Development Lokal

```bash
npm install
npm run dev
```

Dev server berjalan di `http://localhost:5174`. Untuk menguji backend PHP secara lokal:

```bash
php -S 127.0.0.1:8080 -t public
```

## Setup Akun Admin Pertama

1. Buka `/setup-admin` (atau `/login` yang otomatis mengarahkan jika belum ada admin).
2. Ambil token satu kali dari variabel lingkungan `MANDAWEB_SETUP_TOKEN` atau berkas `SETUP_TOKEN.txt` di direktori data server (`mandaweb-data/` atau `/var/www/mandaweb-data/`).
3. Buat akun Superadmin dengan kata sandi kuat (min. 10 karakter dengan huruf besar, huruf kecil, angka, dan simbol).
4. Setelah akun pertama dibuat, halaman setup otomatis terkunci permanen.

## Deploy

- **Docker (Nginx + PHP-FPM)**: `bash deploy.sh` (menjalankan `mandaweb_php` + `mandaweb` pada `127.0.0.1:3081`).
- **Apache / aaPanel Hosting**: Jalankan `npm run build` dan unggah seluruh isi folder `dist/` (termasuk `.htaccess` dan `admin-api/`).
