# Laporan Pengujian & Verifikasi Halaman Alumni (`/alumni`)

Tanggal Pengujian: 17 Desember 2026  
Lingkungan Pengujian: Build produksi lokal (`npm.cmd run build`) + Headless Google Chrome CDP (`qa_alumni.mjs`) dengan server statis dist & simulasi kontrak API `/admin-api/public/*`.

---

## 1. Ringkasan Matriks Pengujian

| Aspek | Cakupan Pengujian | Hasil | Catatan & Lingkup Verifikasi |
|---|---|---|---|
| **Tampilan desktop** | Viewport `1024px`, `1366px`, `1440px` di `/alumni` + inspeksi visual screenshot `1366px` | **PASS** | Nol horizontal overflow (`1009=1009`, `1351=1351`, `1425=1425`), hierarki visual selaras dengan halaman publik MAN 2 Lombok Timur (`#145C3B`, `#F6F7F2`), gambar termuat utuh (`brokenImgsCount: 0`). |
| **Tampilan mobile** | Viewport `360px`, `375px`, `390px`, `430px`, `768px` di `/alumni` + inspeksi visual screenshot `390px` & `360px` | **PASS** | Nol horizontal overflow (`360=360`, `375=375`, `390=390`, `430=430`, `753=753`), stacking rapi antar seksi, tombol sentuh memenuhi ukuran minimal (`min-h-[44px]`/`48px`), nol teks/kartu terpotong. |
| **Navigasi** | Tautan Header `Alumni` (termasuk simulasi baris menu lama `/news?kategori=Kegiatan`), Footer `Keluarga Besar Alumni`, CTA Hero scroll, alias `/page/alumni` -> `/alumni` | **PASS** | `headerAlumniLinks: ["/alumni"]`, `footerAlumniLinks: ["/alumni"]`, navigasi `/page/alumni` mengalihkan otomatis ke `/alumni`. |
| **Formulir** | Mode tab (*Pembaruan Data Lulusan*, *Daftar Alumni Berbagi*, *Kirim Kisah / Kabar*), pre-fill tombol *Daftar Sebagai Narasumber*, validasi wajib persetujuan UU PDP, pengiriman sukses (`201`) | **PASS (Mock API)** | Penolakan tanpa centang persetujuan tampil akurat (`role="alert"`), pengisian lengkap mengirim payload valid dan menampilkan konfirmasi `role="status"`. Eksekusi PHP runtime live menunggu deployment ke server ber-PHP. |
| **Integrasi** | Parsing CMS `alumni-profil` (`SafeHtml`), penyaringan `Catatan Redaksi:`, filter berita alumni (`/public/news`), filter galeri tahun angkatan (`/public/gallery`) + Lightbox, endpoint PHP `POST /public/alumni-submissions` & migrasi SQLite `profile_seed.php` | **PASS (Frontend & Kontrak) / Statis (PHP)** | Di Chrome CDP (`qa_alumni.mjs`), `redaksiLeaked: false`, `dummyStatsLeaked: false`, Lightbox buka & tutup bersih. File PHP (`db.php`, `handlers_public.php`, `profile_seed.php`, `handlers_sync_ppdb.php`) diverifikasi melalui review kode sumber statis karena lingkungan Windows lokal tidak menjalankan PHP CLI. |
| **SEO** | `<title>`, `<meta name="description">`, `<link rel="canonical">`, JSON-LD `EducationalOrganization`, dan entri `public/sitemap.xml` | **PASS** | `title: "Alumni MAN 2 Lombok Timur - MAN 2 LOMBOK TIMUR"`, `descLen: 156`, `canonical: "https://mandualotim.sch.id/alumni"`, JSON-LD terpasang (`ldCount: 1`), `sitemap.xml` memuat `/alumni`. |
| **Accessibility** | Landmark `<main>` & `<section aria-labelledby>`, hirarki `h1–h4`, label input eksplisit, `role="dialog" aria-modal="true"` pada Lightbox, penutupan via `Escape`, kontras palet hijau/putih | **PASS (Automated Checks)** | Tidak ditemukan gambar tanpa ukuran atau error interaksi kontrol; uji *keyboard navigation* & atribut ARIA dialog lulus pada Lightbox dan tab formulir. |
| **Performance** | `npm.cmd run build` (`tsc -p tsconfig.app.json --noEmit && vite build`), code splitting lazy route `AlumniPage` | **PASS** | Build selesai tanpa galat dalam `8.22s`; `AlumniPage` terpecah menjadi chunk terpisah (`70.38 kB` / gzip `15.17 kB`) sehingga tidak membebani bundle awal halaman lain. |
| **Regression test** | Rute eksisting `/`, `/news`, `/gallery`, `/ppdb`, `/page/layanan`, `/login` pada `390px` & `1366px`, konsol browser & runtime exceptions | **PASS** | Seluruh 6 rute uji ulang lolos tanpa horizontal overflow (`overflow: false`), `hasMain: true`, `runtimeErrors: []`, dan `consoleErrors: []`. |

---

## 2. Detail Bukti Eksekusi Terakhir

1. **Build TypeScript & Vite (`npm.cmd run build`):**
   - `tsc -p tsconfig.app.json --noEmit && vite build` keluar dengan kode `0` (`✓ 1602 modules transformed`, `✓ built in 8.22s`).
2. **Uji Chrome CDP (`qa_alumni.mjs`):**
   - 8 dari 8 ukuran viewport pada `/alumni` bebas horizontal overflow (`360px` s.d. `1440px`).
   - 12 dari 12 kombinasi rute & viewport regresi (`/`, `/news`, `/gallery`, `/ppdb`, `/page/layanan`, `/login` pada `390px` dan `1366px`) bebas horizontal overflow dan menampilkan konten utama.
   - Uji interaktif Lightbox galeri alumni: tombol buka dialog berhasil memunculkan `role="dialog"`, dan tombol tutup berhasil menutup modal kembali bersih.
   - Uji formulir: klik kartu *Daftar Sebagai Narasumber* memindahkan tab ke `Daftar Alumni Berbagi` dan mengisi topik minat `Narasumber Inspirasi & Kuliah Tamu`; submit tanpa persetujuan ditolak; submit valid mengirim payload terstruktur ke `/admin-api/public/alumni-submissions`.
3. **Verifikasi Visual Screenshot (`read_file`):**
   - `qa_alumni_desktop_1366.png`: Hero dua kolom, navigasi atas dengan highlight menu `Alumni`, dan pembuka *Tentang Komunitas Alumni* tampil proporsional.
   - `qa_alumni_form_1366.png`: Kartu formulir dua kolom dengan kotak komitmen privasi UU PDP serta layar sukses konfirmasi pengiriman tampil bersih tanpa tabrakan elemen.
   - `qa_alumni_mobile_390.png` & `qa_alumni_mobile_360.png`: Tata letak vertikal mobile rapi, tipografi terbaca jelas, foto kampus terbingkai baik, dan tidak ada elemen meluber horizontal.

---

## 3. Batasan Uji Lingkungan & Langkah Verifikasi Setelah Deploy

1. **Pengujian Runtime PHP & SQLite di Server Produksi:** Karena mesin pengembangan lokal Windows ini tidak memiliki biner `php` CLI, eksekusi aktual skrip `public/admin-api/lib/db.php`, `handlers_public.php`, `profile_seed.php`, dan `handlers_sync_ppdb.php` perlu diverifikasi sesaat setelah kode dideploy ke server produksi `mandualotim.sch.id`:
   - Buka `https://mandualotim.sch.id/alumni` dan pastikan menu `Alumni` di header sudah otomatis mengarah ke `/alumni` (tanda migrasi `2026_12_17_alumni_menu_and_cms_v1` tereksekusi).
   - Cek **Dashboard → Halaman Dinamis** untuk memastikan halaman slug `alumni-profil` sudah tersedia untuk disunting Humas.
   - Uji kirim 1 entri formulir alumni nyata dan pastikan muncul di **Dashboard → Pesan Kontak**.
