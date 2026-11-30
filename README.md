# Mandaweb — Website Resmi MAN 2 Lombok Timur (`mandualotim.sch.id`)

Repositori standalone untuk website publik resmi **MAN 2 Lombok Timur**.  
Terpisah sepenuhnya dari monorepo aplikasi operasional **MANDAAP** (`mandaapp`).

## Struktur Utama

- `src/pages/` — Halaman website publik (`LandingPage`, `NewsPage`, `NewsDetailPage`, `GalleryPage`, `DynamicPage`, `PPDBInfoPage`, `LayananPage`, `PublicDownloadsPage`)
- `src/components/` — Komponen terhubung API & SEO (`HeaderWithSettings`, `FooterWithSettings`, `SEO`, `MaintenanceGuard`, `AnnouncementPopup`)
- `src/ui/` — Komponen UI mandiri website (`HeroSection`, `Header`, `Footer`, `NewsSection`, `GallerySection`, `QuickLinksSection`, `ContactSection`, `StatsSection`, dll.)
- `src/hooks/` & `src/lib/` — Hooks React Query & service API publik (`/api/settings/public`, `/api/news`, `/api/gallery`, dll.)

## Development Lokal

```bash
npm install
npm run dev
```

Dev server berjalan di `http://localhost:5174`.

Untuk mengambil data berita/galeri/pengaturan langsung dari produksi saat development lokal tanpa menyalakan API lokal:
1. Salin `.env.example` menjadi `.env`
2. Pastikan `VITE_API_URL=https://mandualotim.sch.id/api`

## Deploy di VPS

```bash
cd /root/mandaweb
bash deploy.sh
```

Container berjalan di port host `127.0.0.1:3081` (diproxy oleh aaPanel Nginx pada domain `https://mandualotim.sch.id`).
