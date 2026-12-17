# Audit & Rencana Implementasi: Clickable Achievement Showcase (Kejuaraan & Prestasi)

**Objek Pekerjaan:** Website Publik MAN 2 Lombok Timur (`https://mandualotim.sch.id/`, codebase `e:\Aantigravity\mandaweb`)  
**Status Dokumen:** FASE 1–3 Selesai (Audit, Analisis, Perencanaan & Referensi Eksternal) — **Menunggu Persetujuan Pengguna sebelum Implementasi**  
**Tanggal:** 17 Desember 2026

---

## 1. Ringkasan Eksekutif Audit Kondisi Saat Ini

Berdasarkan inspeksi langsung source code (`src/`, `public/admin-api/`), database SQLite CMS (`site_news`, `site_gallery`, `site_pages`), API publik aktual (`mandualotim.sch.id/admin-api/public/{news,gallery,menus}`), serta pengecekan batas sistem internal (`E:\Aantigravity\mandaapp`), ditemukan kesenjangan signifikan antara tujuan **Clickable Achievement Showcase** dengan kondisi implementasi saat ini:

1. **Tautan "Kejuaraan & Prestasi" belum memiliki halaman showcase sendiri dan bercampur dengan berita rutin:**
   - Pada beranda (`src/ui/components/QuickLinksSection.tsx:4-11`), kartu **"Kejuaraan & Prestasi"** masih diarahkan ke `/news?kategori=Akademik`.
   - Pada halaman detail berita (`src/pages/NewsDetailPage.tsx:616-620`), tautan sidebar **"Prestasi Peserta Didik"** juga mengarah ke `/news?kategori=Akademik`.
   - Dari **13 berita berstatus `Published`** pada API publik `/public/news`, kategori `Academic` (`Akademik`) menampung 4 artikel, namun **hanya 1 artikel** yang benar-benar merupakan capaian kejuaraan/prestasi siswa (*"Raih Juara 3 OMI Fisika Kabupaten, Siswa MAN 2 Lombok Timur Melenggang ke Tingkat Provinsi 2026"*, ID `0770dd67-0e0b-48c8-bce8-b0f16e865bcc`). Tiga artikel lainnya adalah agenda kegiatan akademik biasa (*Gelar Karya P5P2RA*, *Kemeriahan Class Meeting*, *Ujian Madrasah*).
2. **Aset prestasi visual berharga justru terisolasi di Galeri tanpa tautan cerita/berita:**
   - Pada API publik `/public/gallery`, terdapat **17 foto galeri**, seluruhnya masih dilabeli `category: "General"`, termasuk **5 dokumentasi prestasi nyata** (*Juara 3 OMI Kab*, *Juara 1 Olimpiade Bahasa Arab*, *Perwakilan Porprov Cabang Sepakbola*, *Lulus Jalur Prestasi SNBP & SPAN PTKIN*, dan *Siswa Lulus SNBP*).
   - Di `GallerySection.tsx`, mengklik foto prestasi hanya membuka modal *Lightbox* gambar biasa; tidak ada tombol atau tautan menuju berita maupun halaman cerita pencapaian.
   - Terjadi keterputusan data pada kasus **OMI Fisika**: foto `"Juara 3 OMI Kab"` di galeri (`c91a0100-9583-4777-88fd-f2ac47ffac71`) dan berita OMI Fisika di `/news/0770dd67-0e0b-48c8-bce8-b0f16e865bcc` merupakan dua entitas terpisah yang tidak saling terhubung.
3. **Kesenjangan aksesibilitas & semantik klik pada komponen terkait:**
   - `QuickLinksSection.tsx` memakai elemen `<button onClick={() => onNavigate(link.href)}>` ketimbang semantic `<Link>`, sementara `NewsSection.tsx` memakai `<article onClick={() => handleOpen(item.id)}>` alih-alih membungkus area interaktif dengan `<Link>`.
   - `NewsDetailPage.tsx` merender konten via `SafeHtml`, tetapi belum menyediakan *Lightbox* untuk foto-foto dokumentasi di dalam badan berita, kotak metadata terstruktur prestasi, maupun navigasi kembali ke arsip khusus prestasi.
4. **Batasan MandaApp (`E:\Aantigravity\mandaapp`):**
   - Modul `APR-02` pada `apps/api/src/modules/kesiswaan-bk/service.ts` adalah pencatatan poin positif/pelanggaran internal bagi Guru BK & Wali Kelas, `studentProfiles.isNotable` ditujukan bagi profil Alumni, dan `ppdbPrestasi` mencatat berkas prestasi calon peserta didik baru PPDB. Tidak ada API arsip etalase prestasi siswa publik di MandaApp, sehingga pengembangan modul **Kejuaraan & Prestasi** sepenuhnya berada pada CMS website publik `mandaweb`.

---

## 2. Jawaban atas 8 Pertanyaan Audit Wajib (Bagian 8)

| No | Pertanyaan Audit | Hasil Audit & Bukti Teknis |
|---|---|---|
| **1** | **Apakah setiap berita sudah memiliki URL detail sendiri?** | **Ya, sudah.** `App.tsx:62-64` mendefinisikan route `/news/:id` yang ditangani oleh `NewsDetailPage.tsx`. URL berbasis UUID (`id`), belum menggunakan slug teks. |
| **2** | **Apakah sistem berita mendukung kategori?** | **Ya, terbatas 4 kategori tetap.** `handlers_dashboard.php:80` memvalidasi ketat kategori berita hanya pada daftar `['Academic', 'Event', 'Alert', 'General']`, yang dipetakan di frontend (`NewsPage.tsx`) menjadi `Akademik`, `Kegiatan`, `Pengumuman`, dan `Umum`. Belum tersedia kategori khusus `Prestasi` atau `Achievement`. |
| **3** | **Apakah berita dapat ditautkan ke data prestasi?** | **Belum tersedia di skema saat ini.** Tabel `site_news` (`db.php:92-104`) hanya memiliki kolom `id, title, excerpt, content, category, author, image_url, status, publish_date, created_at, updated_at`. Belum ada tabel `site_achievements` dan belum ada relasi `news_id` antara galeri/prestasi dan berita. |
| **4** | **Apakah galeri foto dapat digunakan kembali?** | **Sangat memungkinkan, dengan sedikit pembenahan.** Form galeri admin (`GalleryPagesSection.tsx:210-217`) sebenarnya sudah menyediakan saran `<option value="Prestasi" />` pada field kategori dan kolom `category` di SQLite (`handlers_dashboard.php:147`) bertipe teks bebas hingga 60 karakter. Namun seluruh 17 foto live saat ini masih disetel `"General"`, dan `GallerySection.tsx` baru sebatas membuka modal *Lightbox* (belum mendukung navigasi link keluar ke berita/detail prestasi). |
| **5** | **Apakah CMS dapat mengatur foto utama dan foto tambahan?** | **Sebagian (Partial).** `NewsSectionAdmin.tsx` memiliki 1 field *Gambar Sampul* (`imageUrl` via `AdminMediaField`), serta `AdminHtmlEditor` (`content`) yang bisa menyisipkan gambar ke badan HTML artikel. Namun belum ada manajemen *album foto dokumentasi terstruktur* (`gallery_images[]`) dengan keterangan per foto serta penampil *Lightbox* otomatis di halaman detail. |
| **6** | **Apakah terdapat berita prestasi yang sudah diterbitkan?** | **Ya, baru 1 berita eksplisit yang terverifikasi:** ID `0770dd67-0e0b-48c8-bce8-b0f16e865bcc` (*Raih Juara 3 OMI Fisika Kabupaten...*, terbit `2026-09-13`, siswa L. Alvin Adi Winata XII IPA, pembina Bapak Saiful, S.Pd.). |
| **7** | **Apakah ada kemungkinan menghubungkan data prestasi dengan berita lama?** | **Ya, sangat memungkinkan dan langsung bisa diterapkan.** Entri OMI Fisika pada tabel prestasi baru dapat langsung menyimpan `news_id = '0770dd67-0e0b-48c8-bce8-b0f16e865bcc'`. Foto-foto prestasi yang sudah ada di galeri (4 capaian lainnya yang belum memiliki liputan berita lengkap) dapat menjadi data prestasi awal tanpa membuat artikel berita duplikat. Jika kelak Humas menerbitkan beritanya, admin cukup menautkan `news_id`-nya. |
| **8** | **Apakah terdapat slug atau permalink yang konsisten?** | **Baru ada untuk halaman dinamis (`site_pages.slug`).** Tabel `site_news` dan `site_gallery` hanya menggunakan UUID `id` (`/news/:id`). Untuk halaman showcase prestasi, kita dapat menerapkan `slug` unik pada `site_achievements` (`/prestasi/:slug`) sekaligus mekanisme *Single Target Resolver*: jika berita terhubung (`news_id`) valid & `Published`, kartu langsung menaut ke `/news/:id` secara konsisten; jika tidak/terhapus, kartu menaut ke `/prestasi/:slug` — mencegah broken link maupun URL ganda. |

---

## 3. Inventaris Aset Prestasi Terverifikasi (Live CMS — Tanpa Data Fiktif)

Semua data di bawah ini bersumber langsung dari endpoint publik `https://mandualotim.sch.id/admin-api/public/news` dan `.../gallery`:

| Sumber | ID | Judul / Nama Capaian | Detail Faktual Tersedia | Status Berita Terkait |
|---|---|---|---|---|
| **News** (`Academic`) | `0770dd67-0e0b-48c8-bce8-b0f16e865bcc` | Raih Juara 3 OMI Fisika Kabupaten, Siswa MAN 2 Lombok Timur Melenggang ke Tingkat Provinsi 2026 | L. Alvin Adi Winata (XII IPA), Pembina: Bapak Saiful, S.Pd., Kepsek: Masbuhin, S.Pd., Terbit: `2026-09-13` | **Ada (Berita Penuh)** |
| **Gallery** (`General`) | `c91a0100-9583-4777-88fd-f2ac47ffac71` | Juara 3 OMI Kab | Foto + keterangan: L. Alvin Adi Winata, Kelas 12 IPA, Pembina Bapak Saiful, S.Pd., Juara 3 OMI Fisika Kab | **Merujuk peristiwa yang sama** dengan berita `0770dd67-...` di atas |
| **Gallery** (`General`) | `d984800d-a0fe-4db3-a0cd-f678cb5b176f` | Juara 1 Olimpiade Bahasa Arab | Foto ucapan selamat capaian Juara 1 Olimpiade Bahasa Arab | Belum ada berita |
| **Gallery** (`General`) | `d52e1891-5e63-412c-9c89-99a12505a328` | Perwakilan Porprov Cabang Sepakbola | Muh. Alif Arzanwadi (Kelas X-3), mewakili Kabupaten Lombok Timur pada ajang PORPROV cabang Sepak Bola | Belum ada berita |
| **Gallery** (`General`) | `954d3cf7-8e4f-4403-b674-58cdca5c331c` | Lulus Jalur Prestasi | Capaian siswa lulus jalur prestasi SNBP & SPAN PTKIN | Belum ada berita |
| **Gallery** (`General`) | `ee10c912-87f6-46a1-93c3-a56e20618d17` | Siswa Lulus SNBP | Capaian siswa diterima di Perguruan Tinggi Negeri melalui jalur prestasi SNBP | Belum ada berita |

*(Catatan: Tidak ada pengisian nilai peringkat, nama peserta, atau tanggal fiktif di luar data terverifikasi CMS saat migrasi/seed awal).*

---

## 4. Sumber Referensi Eksternal yang Relevan & Valid

Sebagai acuan benchmark arsitektur informasi, kurasi metadata, dan tata letak editorial showcase prestasi pendidikan:

1. **SIMT Puspresnas Kemendikdasmen** — [https://simt.kemendikdasmen.go.id](https://simt.kemendikdasmen.go.id)
   - *Pola yang diadopsi:* Standarisasi pengelompokan **bidang/kategori** (sains, riset, seni, olahraga, keagamaan) dan **jenjang/tingkat kompetisi** (satuan pendidikan, kabupaten/kota, provinsi, nasional, internasional), serta penekanan validitas data capaian peserta didik.
2. **MAN 2 Kota Malang (Data Prestasi "Juara Prima")** — [https://man2kotamalang.sch.id](https://man2kotamalang.sch.id)
   - *Pola yang diadopsi:* Pemisahan tegas antara rekam jejak prestasi akademik/kompetisi ilmiah (KSM/OMI/OSN/riset) dan non-akademik agar reputasi prestasi madrasah mudah dibaca calon siswa & orang tua tanpa tenggelam dalam pengumuman rutin.
3. **MAN 1 Metro (Hall of Fame / Galeri Prestasi)** — [https://man1metro.sch.id](https://man1metro.sch.id)
   - *Pola yang diadopsi:* Penyajian visual prestasi di bidang sains/robotik, keagamaan (OMI/KSM), dan olahraga tingkat daerah–nasional sebagai etalase kebanggaan bersama antara siswa berprestasi dan pembina.
4. **SMAN 81 Jakarta** — [https://sman81.sch.id](https://sman81.sch.id) & **MAN 8 Jakarta Timur** — [https://man8jakarta.sch.id](https://man8jakarta.sch.id)
   - *Pola yang diadopsi:* Kategorisasi prestasi lintas bidang (MIPA/sains, bahasa/sastra, seni, karya ilmiah, dan olahraga) yang dapat disaring berdasarkan tingkat kompetisi dan tahun.
5. **Fasilkom Universitas Indonesia** — [https://fasilkom.ui.ac.id/id/prestasi-mahasiswa](https://fasilkom.ui.ac.id/id/prestasi-mahasiswa) & **Direktorat Kemahasiswaan ITB** — [https://kegiatan.kemahasiswaan.itb.ac.id](https://kegiatan.kemahasiswaan.itb.ac.id)
   - *Pola yang diadopsi:* Menghubungkan **katalog metadata prestasi terstruktur** (nama lomba, peringkat, tim/peserta, kategori) dengan **liputan berita resmi institusi** sehingga informasi ringkas dan liputan editorial saling melengkapi.
6. **Stanford University Academic Awards** — [https://undergrad.stanford.edu/](https://undergrad.stanford.edu/) & **MIT News — Awards, Honors & Fellowships** — [https://news.mit.edu/](https://news.mit.edu/)
   - *Pola yang diadopsi:* Pendekatan *Editorial Showcase* — bukan sekadar grid kartu seragam yang monoton, melainkan sorotan cerita utama (*Spotlight Story*) lengkap dengan kisah proses persiapan, pembimbing, dan penghargaan, dipadukan dengan indeks penghargaan yang mudah dijelajahi.

---

## 5. Analisis Arsitektur Solusi: Single Target URL & Anti-Duplikasi

Untuk memenuhi dua syarat utama Anda — **(1) mengklik foto/judul/kartu/tombol harus mengarah ke 1 tujuan konsisten**, dan **(2) tidak menduplikasi berita yang sudah diterbitkan** — dirancang model arsitektur **Hybrid Unified Achievement Resolver**:

### 5.1 Skema Relasi Data (`site_achievements` ↔ `site_news`)

Ditambahkan satu tabel ringan pada SQLite (`public/admin-api/lib/db.php`): **`site_achievements`** dengan kolom:
- `id` (TEXT PK UUID)
- `slug` (TEXT UNIQUE — permalink konsisten untuk fallback / SEO, mis. `juara-3-omi-fisika-kabupaten-2026`)
- `title` (TEXT — judul prestasi, mis. *Juara 3 OMI Fisika Tingkat Kabupaten Lombok Timur*)
- `competition_name` (TEXT — nama resmi ajang, mis. *Olimpiade Madrasah Indonesia (OMI) Fisika*)
- `category` (TEXT — mis. `Akademik & Sains`, `Keagamaan`, `Olahraga`, `Seni & Bahasa`, `Riset & Inovasi`, `Kelulusan PTN`)
- `level` (TEXT — `Sekolah/Madrasah`, `Kabupaten/Kota`, `Provinsi`, `Nasional`, `Internasional`)
- `year` (INTEGER — tahun pelaksanaan)
- `rank_award` (TEXT — mis. *Juara 3*, *Juara 1*, *Kontingen Porprov*, *Lulus SNBP/SPAN-PTKIN*)
- `participant_name` (TEXT NULL)
- `participant_class` (TEXT NULL — kelas/angkatan saat berlomba)
- `organizer` (TEXT NULL — penyelenggara, mis. *Kementerian Agama Kab. Lombok Timur*)
- `coach_name` (TEXT NULL — guru pembimbing)
- `event_date` (TEXT NULL)
- `location` (TEXT NULL)
- `summary` (TEXT — ringkasan singkat untuk kartu etalase)
- `story_content` (TEXT — narasi/cerita pencapaian lengkap format HTML aman)
- `cover_image` (TEXT — URL foto utama)
- `gallery_images` (TEXT JSON — daftar `{ url, caption }` untuk foto penyerahan piala, peserta, sertifikat)
- `news_id` (TEXT NULL — referensi ke `site_news.id` bila prestasi sudah memiliki berita penuh)
- `is_featured` (INTEGER `0/1` — menandai prestasi unggulan di Hero etalase)
- `status` (TEXT — `Published` | `Draft`)
- `created_at`, `updated_at` (TEXT ISO timestamp)

### 5.2 Aturan Navigasi Tunggal & Pencegahan Broken Link

Untuk setiap item prestasi `A`:
1. **Kondisi 1 — Berita Tersedia & Aktif (`A.news_id` ada di `site_news` dengan `status = 'Published'`):**
   - Server/helper menyelesaikan `targetUrl = /news/${A.news_id}`.
   - Pada kartu etalase di `/prestasi`, **foto, judul, keseluruhan area kartu, dan tombol "Baca Liputan"** semuanya memakai **satu `<Link to="/news/:news_id">`** yang identik. **Tidak dibuat berita duplikat dan tidak ada dua URL berbeda untuk kartu yang sama.**
   - Saat pengunjung membuka `/news/:news_id`, `NewsDetailPage` memeriksa kecocokan ID terhadap data prestasi. Jika berita tersebut tertaut ke prestasi `A`, `NewsDetailPage` secara dinamis memperkaya tampilannya dengan:
     - **Breadcrumb & Tombol Kembali Kontekstual** menuju `/prestasi` (*Semua Prestasi*) dan kategori terkait.
     - **Panel Informasi Prestasi** (Peringkat, Tingkat, Tahun, Peserta, Kelas/Angkatan, Pembimbing, Penyelenggara, Tanggal/Lokasi) bila diisi.
     - **Dokumentasi Foto Tambahan + Lightbox** (baik dari `A.gallery_images` maupun gambar dalam artikel).
     - **Seksi "Prestasi Terkait"** berdasarkan kategori/tahun yang sama.
2. **Kondisi 2 — Belum Ada Berita / Berita Terhapus / Berita Diubah Menjadi Draft:**
   - Apabila `A.news_id` kosong **atau** artikel berita di `site_news` terhapus / berubah status menjadi `Draft` (`handlers_public.php` memverifikasi status live melalui `LEFT JOIN site_news`), maka `targetUrl` otomatis jatuh secara aman (*graceful fallback*) ke **`/prestasi/${A.slug}`** (`PrestasiDetailPage.tsx`).
   - Efeknya: **nol broken link / nol halaman error 404** jika suatu hari artikel berita ditarik atau dihapus admin!
   - Halaman `/prestasi/:slug` memiliki struktur editorial lengkap yang serasi dengan `NewsDetailPage`:
     - **A. Hero Detail:** Foto utama + klik untuk perbesar, judul prestasi, nama kompetisi, tingkat, tahun, badge peringkat/penghargaan.
     - **B. Informasi Prestasi:** Peserta/tim, kelas/angkatan, kategori lomba, penyelenggara, guru pembimbing, tanggal & lokasi kegiatan (hanya merender atribut yang memang terisi faktual).
     - **C. Cerita Pencapaian:** Deskripsi kompetisi, perjalanan peserta/persiapan, hasil & kontribusi pembina.
     - **D. Dokumentasi + Lightbox:** Galeri foto penyerahan penghargaan, peserta, kegiatan, sertifikat dengan lightbox interaktif (keyboard ArrowLeft/Right/Escape).
     - **E. Prestasi Terkait:** Hingga 3 prestasi relevan (kategori sama / tahun sama / peserta sama), masing-masing memakai Single Target URL yang valid.
     - **F. Navigasi Kembali:** Breadcrumb (`Beranda > Kejuaraan & Prestasi > [Kategori] > [Judul]`), tombol kembali ke **Semua Prestasi** (`/prestasi`), dan tautan ke **Kategori Terkait** (`/prestasi?kategori=...`).

### 5.3 Integrasi dengan Galeri & Tautan Eksisting Website

- **QuickLinksSection.tsx ("Kejuaraan & Prestasi")** & **NewsDetailPage.tsx ("Prestasi Peserta Didik")**: Diubah targetnya dari `/news?kategori=Akademik` menjadi `/prestasi`.
- **Footer.tsx (`profileLinks`) & `public/sitemap.xml`**: Menambahkan `/prestasi` agar mudah diakses pengunjung dan terindeks mesin pencari.
- **GallerySection.tsx (Beranda & `/gallery`)**: Jika suatu foto galeri terhubung ke prestasi atau berita (baik lewat `relatedUrl` opsional atau pencocokan judul/URL media), pengunjung tidak hanya berhenti di Lightbox: di dalam *Lightbox* maupun aksi kartu tersedia tombol **"Baca Detail / Liputan Prestasi"** yang mengarah ke URL kanonis prestasi/berita yang sama (serta tidak memecah fungsi galeri foto umum lainnya).
- **Aksesibilitas Kartu Global**: Mengganti `<button>` pada `QuickLinksSection.tsx` dan `<article onClick>` pada `NewsSection.tsx` dengan `<Link>` semantik yang disertai `aria-label` deskriptif, focus ring jelas (`focus-visible:ring-2`), dan target sentuh mobile minimal `44x44px`.

---

## 6. Rancangan UI/UX Etalase `/prestasi` (`PrestasiPage.tsx`)

Mengikuti arah desain website publik (*Modern Institutional + Editorial Design + Organic Modern + Authentic Photography*, palet `#145C3B`, `#26764F`, `#E8F1EA`, `#F6F7F2`, tipografi *Plus Jakarta Sans* + *Inter*):

1. **PageHero Institusional + Ringkasan Dampak:**
   - Breadcrumb (`Beranda > Kejuaraan & Prestasi`), judul **"Etalase Kejuaraan & Prestasi"**, subjudul autentik capaian peserta didik MAN 2 Lombok Timur, dan strip metrik ringkas yang dihitung otomatis dari data terbit (Total Capaian Terdokumentasi, Sebaran Tingkat Nasional/Provinsi/Kabupaten, Tahun Terbaru).
2. **Filter Bar Editorial & Pencarian Ringan (Desktop & Mobile-Friendly):**
   - Filter **Kategori** (Semua, Akademik & Sains, Keagamaan, Olahraga, Seni & Bahasa, Riset & Inovasi, Kelulusan PTN — hanya kategori yang datanya tersedia atau terstandar).
   - Filter **Tingkat** (Semua Tingkat, Internasional, Nasional, Provinsi, Kabupaten/Kota, Madrasah).
   - Filter **Tahun** + Input **Pencarian** (nama siswa, lomba, pembimbing) yang menyinkronkan query URL (`/prestasi?kategori=...&tingkat=...&tahun=...`).
3. **Komposisi Editorial Variatif (Tidak Monoton):**
   - **Prestasi Unggulan (Featured Spotlight Card):** Tata letak 2-kolom asimetris berukuran besar (*photo-left 7 cols, editorial summary + metadata badges + CTA "Baca Kisah Lengkap" 5 cols*) dengan efek hover zoom halus (`transition-transform duration-500 group-hover:scale-[1.03]`).
   - **Horizontal Editorial Card & Bento Grid Proporsi Variatif:** Baris capaian berikutnya disusun bervariasi (*horizontal card* untuk kisah berberita panjang, dan *portrait/landscape framed card* untuk sorotan visual lain) dengan batas informasi ringkas per kartu: **Foto, Peringkat, Tingkat, Tahun, Judul Prestasi, Nama Kompetisi**.
   - **Arsip Linimasa per Tahun (*Yearly Grouping*):** Opsi atau seksi indeks terstruktur per tahun ajaran/kalender agar pengunjung & orang tua dapat menelusuri rekam jejak prestasi antar tahun secara cepat.
4. **Pengalaman Mobile (`360px`–`430px`) & Desktop (`768px`–`1440px`):**
   - Seluruh kartu dibungkus `<Link>` penuh (*full-card tap target*), tanpa bergantung pada hover state untuk menampilkan tombol aksi atau judul penting.

---

## 7. Rencana Pengembangan Panel Admin CMS

Pada `AdminDashboardPage.tsx` (tetap mengusung *Soft Pastel 3D Frosted Glassmorphism + Bento Grid Dashboard* yang seragam dengan 11 menu admin eksisting):

1. **Penempatan Modul Admin:**
   - Menambahkan pengelolaan **Kejuaraan & Prestasi** (sebagai menu khusus di Sidebar & Mobile Sheet atau sub-tab terintegrasi — *menunggu konfirmasi preferensi Anda pada Bagian 9*).
2. **Formulir Terstruktur (Tambah / Edit Prestasi):**
   - **Identitas & Kompetisi:** Judul Prestasi, Slug (auto-generate + dapat disesuaikan), Nama Kompetisi, Kategori, Tingkat, Peringkat/Penghargaan, Tahun, Tanggal Pelaksanaan, Lokasi, Penyelenggara, Centang *Sorotan Unggulan (Featured)*, Status (`Published`/`Draft`).
   - **Peserta & Pembina:** Nama Peserta/Tim, Kelas/Angkatan, Guru Pembimbing.
   - **Narasi & Media:** Ringkasan singkat (`summary`), Cerita Pencapaian (`AdminHtmlEditor`), Foto Utama (`cover_image` via `AdminMediaField`), serta **Galeri Dokumentasi Tambahan (`gallery_images`)** — daftar dinamis tambah/hapus/urutkan foto beserta caption (piala, kegiatan, sertifikat).
   - **Tautan Anti-Duplikasi Berita Eksisting:** Dropdown pencarian *"Hubungkan ke Berita yang Sudah Ada (Opsional)"* (mengambil daftar `/admin/news`, menampilkan status `Published`/`Draft` berita terpilih agar admin tahu apakah kartu akan mengarah ke `/news/:id` atau fallback ke `/prestasi/:slug`).
   - **Aksi Cerdas Opsional:** Saat melihat daftar prestasi yang belum punya berita, tersedia shortcut **"Buka Editor Berita dari Data Ini"** (bukan duplikasi diam-diam, melainkan pra-isi form Berita baru dan otomatis menyambungkan `news_id`-nya).
3. **Alur Migrasi Awal Idempoten (`profile_seed.php` / inisialisasi db):**
   - Jika tabel `site_achievements` masih kosong saat deploy (`deploy.sh`), sistem otomatis memasukkan 5 capaian nyata yang sudah ada di CMS live (menautkan `OMI Fisika` langsung ke berita `0770dd67-0e0b-48c8-bce8-b0f16e865bcc`, dan menandai kategori galeri `c91a0100-...`, `d984800d-...`, `d52e1891-...`, `954d3cf7-...`, `ee10c912-...` agar rapi).

---

## 8. Daftar File yang Direncanakan untuk Diubah / Ditambah (Setelah Persetujuan)

- **Backend PHP & SQLite (`public/admin-api/`):**
  - `public/admin-api/lib/db.php` — Tambah tabel `site_achievements` + index `slug`, `news_id`, `year`, `status`.
  - `public/admin-api/lib/handlers_public.php` — Endpoint `GET /public/achievements` & `GET /public/achievements/:slugOrId` (dengan `LEFT JOIN site_news` untuk validasi `Published` & resolusi target URL tunggal + fallback aman), serta menyertakan hitungan prestasi bila relevan di overview.
  - `public/admin-api/lib/handlers_dashboard.php` — CRUD admin `/admin/achievements` (list, create, update, delete), slug sanitizer unik, plus dukungan kolom opsional `related_news_id` pada galeri bila diperlukan.
  - `public/admin-api/lib/profile_seed.php` — Seeding idempoten 5 capaian nyata eksisting (hanya jika `site_achievements` kosong).
- **Frontend API & Hooks (`src/`):**
  - `src/lib/api.ts`, `src/lib/adminApi.ts` — TypeScript interfaces `AchievementItem` & fungsi fetch/CRUD + `resolveAchievementHref(item)`.
  - `src/hooks/api/useAchievements.ts` — React Query hook publik.
- **Halaman & Komponen Publik (`src/pages/`, `src/ui/components/`, `public/`):**
  - `src/pages/PrestasiPage.tsx` (BARU) — Etalase arsip editorial `/prestasi`.
  - `src/pages/PrestasiDetailPage.tsx` (BARU) — Halaman detail prestasi `/prestasi/:slug` dengan Lightbox & Prestasi Terkait.
  - `src/pages/NewsDetailPage.tsx` — Enrichment metadata prestasi + Galeri/Lightbox + Prestasi Terkait + Breadcrumb/kembali ke `/prestasi` + perbaikan link sidebar `Prestasi Peserta Didik` → `/prestasi`.
  - `src/ui/components/QuickLinksSection.tsx` — Arahkan `Kejuaraan & Prestasi` ke `/prestasi` dan ubah `<button>` ke semantic `<Link>`.
  - `src/ui/components/NewsSection.tsx` — Ubah `<article onClick>` menjadi semantic `<Link>` demi aksesibilitas keyboard.
  - `src/ui/components/GallerySection.tsx` — Tambahkan tombol navigasi menuju detail/berita terkait di dalam Lightbox apabila item galeri memiliki relasi prestasi/berita.
  - `src/ui/components/Footer.tsx` & `public/sitemap.xml` — Tambahkan entri `Kejuaraan & Prestasi` (`/prestasi`).
  - `src/App.tsx` — Daftarkan route `<Route path="/prestasi" ... />` dan `<Route path="/prestasi/:slug" ... />`.
- **Admin Dashboard CMS (`src/pages/admin/`):**
  - `src/pages/admin/components/AchievementsSectionAdmin.tsx` (BARU) & pembaruan pada `adminNavConfig.ts` / `AdminDashboardPage.tsx` (sesuai pilihan penempatan Anda).

---

## 9. Rencana Verifikasi Menyeluruh (Checklist Bagian 9 + Teknis)

Setelah implementasi diizinkan dan selesai dikerjakan, seluruh butir berikut akan diuji langsung pada kode & browser nyata (desktop `1366px` & mobile `390px`):

- **Fungsionalitas & Tautan:**
  - [ ] Klik "Kejuaraan & Prestasi" di beranda (`QuickLinksSection`) → masuk ke `/prestasi`.
  - [ ] Klik "Prestasi Peserta Didik" di sidebar `NewsDetailPage` → masuk ke `/prestasi`.
  - [ ] Gambar prestasi dapat diklik (menuju URL kanonis item tersebut).
  - [ ] Judul prestasi dapat diklik (menuju URL yang sama).
  - [ ] Seluruh area kartu prestasi dapat diklik menuju URL yang sama.
  - [ ] Tombol "Baca Selengkapnya / Baca Liputan" menuju URL yang sama (nol ketidakkonsistenan URL pada satu kartu).
  - [ ] Kartu OMI Fisika yang tertaut berita `0770dd67-...` membuka `/news/0770dd67-0e0b-48c8-bce8-b0f16e865bcc` **tanpa menduplikasi berita**, sekaligus menampilkan info prestasi & navigasi balik ke `/prestasi`.
  - [ ] Simulasi berita dihapus / dijadikan `Draft` di admin: kartu OMI Fisika otomatis jatuh ke `/prestasi/:slug` (**nol broken link / 404**).
  - [ ] Kartu prestasi tanpa berita (mis. *Juara 1 Olimpiade Bahasa Arab*, *Porprov Sepakbola*) membuka `/prestasi/:slug` dengan Hero, Info Prestasi, Cerita, Dokumentasi, Prestasi Terkait, dan Navigasi Kembali.
  - [ ] Lightbox galeri dokumentasi pada detail prestasi (dan gambar berita prestasi) berfungsi dibuka, navigasi Next/Prev, dan ditutup (`Escape`).
  - [ ] Breadcrumb & tautan "Semua Prestasi" / kategori terkait berfungsi.
  - [ ] Seksi Prestasi Terkait muncul dan semua itemnya dapat diklik.
- **Kualitas UI, Responsif & Aksesibilitas:**
  - [ ] Tidak ada horizontal overflow pada viewport mobile (`360px`, `390px`) maupun desktop (`1280px`, `1440px`).
  - [ ] Interaksi tap di smartphone mudah dijangkau tanpa mengandalkan efek hover.
  - [ ] Keyboard accessibility (`Tab`, `Enter`, `:focus-visible`, `alt` text bermakna) berfungsi di seluruh kartu, filter, tab, dan lightbox.
  - [ ] TypeScript check (`npm run build` / `tsc`), PHP syntax check (`php -l`), dan uji CRUD Admin Dashboard lulus tanpa error console.

---

## 10. Pertanyaan Konfirmasi Sebelum Eksekusi

Mohon konfirmasi 4 keputusan arsitektur & pengelolaan di bawah ini agar implementasi tepat sesuai kebutuhan tim redaksi MAN 2 Lombok Timur:

1. **Rute & Struktur Showcase Utama:**
   Setujukah Anda bahwa kartu `"Kejuaraan & Prestasi"` diarahkan ke halaman arsip editorial baru **`/prestasi`** (menggantikan `/news?kategori=Akademik` yang selama ini bercampur berita akademik umum seperti Ujian Madrasah & Class Meeting)?
2. **Perilaku Klik untuk Prestasi yang Sudah Punya Berita (Contoh: OMI Fisika):**
   Apakah saat berita terhubung tersedia dan `Published`, klik kartu langsung mengarah ke **`/news/:id`** (dengan tampilan yang diperkaya Panel Info Prestasi, Galeri Lightbox, Prestasi Terkait, dan Breadcrumb kembali ke `/prestasi`), dan hanya membuka **`/prestasi/:slug`** jika prestasi belum memiliki berita atau beritanya diarsipkan/dihapus?
3. **Penempatan Pengelolaan Prestasi di Dashboard Admin (`https://mandualotim.sch.id/dashboard`):**
   Apakah Anda lebih nyaman menaruh pengelolaan **"Kejuaraan & Prestasi"** sebagai **menu baru ke-12 di Sidebar Admin** (sejajar Berita & Artikel dan Galeri Kegiatan), **atau** sebagai **tab/sub-halaman di dalam menu "Berita & Artikel"**?
4. **Migrasi Data Awal dari Galeri & Berita Eksisting:**
   Setujukah Anda jika saat migrasi SQL otomatis berjalan (`deploy.sh`), **5 data prestasi nyata** yang sudah Anda unggah di Galeri & Berita (*Juara 3 OMI Fisika Kab*, *Juara 1 Olimpiade Bahasa Arab*, *Perwakilan Porprov Sepakbola*, *Lulus Jalur Prestasi SNBP/SPAN*, *Siswa Lulus SNBP*) otomatis didaftarkan ke etalase `/prestasi` (dengan OMI Fisika otomatis tertaut ke berita eksistingnya dan kategori foto galeri terkait dirapikan dari `"General"` ke `"Prestasi"`)?
