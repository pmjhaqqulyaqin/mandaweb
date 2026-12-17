# Audit & Rencana Implementasi: Menu Admin Alumni & Integrasi Halaman `/alumni`

**Objek Pekerjaan:** Website Publik MAN 2 Lombok Timur (`https://mandualotim.sch.id/`, codebase `e:\Aantigravity\mandaweb`)  
**Status Dokumen:** FASE 1–3 Selesai (Audit Kode + Data Live, Analisis Kesenjangan, Rencana Implementasi & Verifikasi) — **Menunggu Persetujuan Pengguna sebelum Implementasi**  
**Tanggal:** 17 Desember 2026

---

## 1. Ringkasan Eksekutif Audit

Halaman publik `/alumni` (`src/pages/alumni/AlumniPage.tsx`, 11 seksi editorial) beserta endpoint penerima formulir `POST /admin-api/public/alumni-submissions` dan tabel `alumni_submissions` sudah berjalan di produksi. Namun dari audit source code (`src/pages/admin/`, `src/pages/alumni/`, `public/admin-api/lib/`) dan pengecekan data API live (`https://mandualotim.sch.id/admin-api/public/*`), ditemukan **5 kesenjangan & bug kritis**:

1. **Menu Admin Alumni belum tersedia di Dashboard (`/dashboard`):**
   - `adminNavConfig.ts` saat ini memiliki 12 menu (`overview`, `news`, `achievements`, `gallery`, `pages`, `menus`, `announcements`, `downloads`, `ppdb`, `contacts`, `settings`, `security`), dan **tidak ada satu pun modul Admin Alumni**.
   - Pengelolaan konten alumni terpencar di 4 menu berbeda (`Halaman Dinamis` slug `alumni-profil`, `Berita & Artikel`, `Galeri Kegiatan`, dan `Pesan Kontak`).
2. **Tabel SQLite `alumni_submissions` berstatus *write-only* (yatim piatu dari sisi admin):**
   - Formulir `/alumni` (`AlumniSubmissionForm.tsx` -> `handlers_public.php:247-366`) sudah menyimpan 19 kolom terstruktur ke tabel `alumni_submissions` (`db.php:181-201`) termasuk `submission_type` (`update` | `contribution` | `story`), `grad_year`, `entry_year`, `program`, `city`, `activity_status`, `institution_or_company`, `email`, `phone`, `contribution_interest`, `message`, `consent_given`, `allow_story_contact`, dan `status` (`pending`), **sekaligus** menggandakan ringkasan teks biasa ke `contact_messages`.
   - Namun **belum ada satu pun endpoint `/dashboard/alumni*` di `handlers_dashboard.php`**. Akibatnya, `alumni_submissions.status` selamanya terjebak di `'pending'`, tidak bisa difilter menurut jenis/angkatan/kota/kesediaan profil publik (`allow_story_contact`), tidak bisa ditandai selesai/diarsipkan, dan tidak bisa diekspor terstruktur.
3. **Bug Kritis Backend ↔ Frontend (`alumniContentParser.ts` vs `validation.php`) — Fitur Tersembunyi yang Tidak Pernah Bisa Berfungsi:**
   - Pada frontend [alumniContentParser.ts:91-145](file:///e:/Aantigravity/mandaweb/src/pages/alumni/alumniContentParser.ts#L91-L145), `parseAlumniCmsPage()` dirancang membaca 3 blok data terstruktur dari konten `site_pages` (`slug = 'alumni-profil'`) memakai tag:
     - `<script type="application/json" data-alumni-metrics>` → untuk **Seksi 3: Angka dan Jejak Alumni (`VerifiedAlumniMetric[]`)**
     - `<script type="application/json" data-alumni-stories>` → untuk **Seksi 4: Cerita & Profil Alumni Inspiratif (`CuratedAlumniStory[]`)**
     - `<script type="application/json" data-alumni-agendas>` → untuk **Seksi 8: Agenda & Temu Alumni (`AlumniAgendaItem[]`)**
   - **TEMUAN BUG NYATA:** Ketika admin menyimpan halaman di `Halaman Dinamis` (`PUT /dashboard/pages/:id` di `handlers_dashboard.php:237`), backend memanggil `mw_sanitize_html()`. Di `validation.php:158-161` dan `189-194`, tag `'script'` masuk daftar `$dangerousTags` dan **dihapus seluruhnya oleh DOMDocument PHP!**
   - Akibatnya, fitur Seksi 3 (Metrik Terverifikasi), Seksi 4 (Profil Kisah Alumni), dan Seksi 8 (Agenda Temu Alumni) yang sudah dibangun di frontend **tidak pernah dapat terisi melalui Halaman Dinamis**, dan memaksa admin menulis JSON mentah di editor HTML pun keliru secara UX.
4. **Kondisi Data Live Halaman `/alumni` Saat Ini (`mandualotim.sch.id`):**
   - **Seksi 2 (*Tentang Alumni*):** `site_pages` slug `alumni-profil` (`id: 7267e520-aba4-46a0-b4e8-66181a21e469`) masih berisi teks seed awal (lengkap dengan kotak `Catatan Redaksi` yang disembunyikan oleh parser).
   - **Seksi 3 (*Metrik Terverifikasi*) & Seksi 4 (*Profil Kisah Alumni*) & Seksi 8 (*Agenda*):** Seluruhnya masih menampilkan tampilan fallback/empty-state karena belum ada editor admin yang aman.
   - **Seksi 5 (*Kabar & Berita Alumni*):** Filter keyword `ALUMNI_KEYWORDS` atas 13 berita live mencocokkan 3 berita, namun terdapat **1 *false positive*** yaitu artikel *"Optimalkan Kesiapan Siswa, MAN 2 Lombok Timur Gelar Ujian Madrasah..."* (`01b32fea-...`) yang terbawa hanya karena isi ringkasannya menyebut kata `"lulusan"`. Admin belum memiliki kontrol memilih/mengecualikan artikel tertentu.
   - **Seksi 6 (*Dokumentasi Reuni & Jejak Angkatan*):** Filter keyword atas 17 foto galeri live saat ini menghasilkan **0 foto cocok**, termasuk foto kelulusan SNBP (`Lulus Jalur Prestasi`, `Siswa Lulus SNBP`) yang tidak lolos filter karena kata `"lulus"` tidak termasuk daftar `ALUMNI_KEYWORDS`. Belum ada album berkategori `"Alumni"` atau kendali pilihan foto oleh admin alumni.
5. **Selisih Field Formulir Publik vs Skema Database:**
   - Tabel `alumni_submissions` dan API `POST /public/alumni-submissions` sudah menyiapkan dan memvalidasi kolom `entry_year` (*Tahun Masuk*), tetapi `AlumniSubmissionForm.tsx` belum memiliki field input opsional `Tahun Masuk`.

---

## 2. Audit Menyeluruh 11 Seksi Halaman `/alumni`

| Seksi | Komponen Frontend | Sumber Data Saat Ini | Status & Temuan Audit | Kebutuhan di Menu Admin Alumni |
|---|---|---|---|---|
| **1. Hero Alumni** | `AlumniHeroSection.tsx` | Statis hardcoded (`Satu Almamater, Sejuta Cerita`, `/hero-building.webp`) | Berfungsi baik di desktop & mobile; belum bisa diubah judul/subjudul/foto hero dari CMS | Opsional sunting judul, subjudul, & foto hero di Tab Pengaturan/Konten Alumni |
| **2. Tentang Komunitas Alumni** | `AlumniAboutAndPillarsSection.tsx` | `site_pages` (`slug = 'alumni-profil'`) | Terkelola via `Halaman Dinamis`, tidak menyatu dengan pengelolaan alumni lainnya | Editor narasi pengantar langsung tersedia di Menu Admin Alumni (tetap sinkron dengan `alumni-profil`) |
| **3. Angka & Jejak Terverifikasi** | `AlumniAboutAndPillarsSection.tsx` | `<script data-alumni-metrics>` *(rusak diblokir XSS)* -> fallback 4 Pilar Kualitatif | **Rusak di CMS** karena tag `<script>` dihapus `mw_sanitize_html()` | Repeater visual CRUD **Metrik Terverifikasi** (maks. 4 kartu: angka, label, keterangan) tersimpan di tabel/JSON khusus |
| **4. Cerita & Profil Alumni** | `AlumniStoriesSection.tsx` | `<script data-alumni-stories>` *(rusak diblokir XSS)* -> fallback invitation | **Rusak di CMS** & belum ada alur promosi pengajuan `story` yang `allow_story_contact = 1` | CRUD **Kisah & Profil Alumni Terkurasi** (foto, nama, angkatan, jurusan, peran, cerita, publish/draft) + tombol **1-Klik Kurasi dari Pengajuan** |
| **5. Kabar & Berita Alumni** | `AlumniStoriesSection.tsx` | Filter keyword `/public/news` | Ada **1 false positive** (`Ujian Madrasah` terbawa kata `lulusan`) | Kontrol kurasi berita alumni: pilih artikel spesifik / pengecualian ID artikel + pintasan *Tulis Berita Alumni* |
| **6. Jejak Angkatan & Galeri Reuni** | `AlumniGalleryAgendaSection.tsx` | Filter keyword `/public/gallery` | **0 dari 17 foto** cocok di live DB (fallback foto kampus) | Tampilkan galeri berkategori `Alumni` / `Reuni` + kontrol pemilihan foto galeri dari CMS |
| **7. Alumni Berbagi (4 Jalur)** | `AlumniGiveBackSection.tsx` | 4 kartu jalur kontribusi statis | Berfungsi baik (auto-select dropdown topik di Seksi 9) | Data pendaftar per jalur perlu terkelompok rapi di tabel Pengajuan Alumni Admin |
| **8. Agenda & Temu Alumni** | `AlumniGalleryAgendaSection.tsx` | `<script data-alumni-agendas>` *(rusak diblokir XSS)* -> fallback empty state | **Rusak di CMS**; tidak ada form tambah/edit jadwal temu alumni | CRUD **Agenda & Temu Alumni** (judul, tanggal/jadwal teks, lokasi, deskripsi, aktif/arsip) |
| **9. Formulir Pembaruan & Kontribusi** | `AlumniSubmissionForm.tsx` | `POST /public/alumni-submissions` -> `alumni_submissions` + `contact_messages` | Pengajuan masuk tidak punya dashboard status/filter/tindak lanjut khusus; field `entryYear` belum ada di UI | Tab **Pengajuan & Database Alumni** lengkap + opsi tambah input `Tahun Masuk` di form publik |
| **10. Hubungi Pengelola Alumni** | `AlumniContactClosingSection.tsx` | `useSiteSettings()` (`address`, `email`, `phone`, medsos) | Berfungsi baik, dikelola terpusat lewat `Pengaturan Website` | Tampilkan ringkasan keterhubungan ke `Pengaturan Website` tanpa duplikasi setting |
| **11. Penutup Editorial** | `AlumniContactClosingSection.tsx` | Statis editorial + scroll ke `#form-alumni` | Berfungsi baik di semua viewport | Dipertahankan apa adanya |

---

## 3. Prinsip Keamanan & Privasi Data (UU No. 27 Tahun 2022 / UU PDP)

Sesuai komitmen yang tertulis langsung di formulir publik `/alumni` (`AlumniSubmissionForm.tsx:209-215`) dan `docs/alumni-mandaapp-audit.md`:

1. **Zero Exposure PII di Endpoint Publik:** Endpoint publik baru `GET /admin-api/public/alumni-showcase` **hanya** boleh mengembalikan konfigurasi editorial publik yang telah diaktifkan/di-publish admin (*Tentang*, *Metrik Terverifikasi*, *Kisah Alumni yang berstatus `Published`*, *Agenda Alumni aktif*, dan daftar ID kurasi/eksklusi berita & galeri). Endpoint publik **tidak boleh pernah** mengembalikan data `alumni_submissions`, `email`, `phone`, `ip_address`, maupun kiriman `pending`.
2. **Alur Persetujuan Sebelum Tayang (*Opt-In Curation*):** Ketika admin menggunakan tombol *"Kurasi Menjadi Profil Publik"* pada pengajuan bertipe `story` / `update`, sistem memberi peringatan/indikator jelas apakah pengirim mencentang `allowStoryContact` ("Bersedia dihubungi untuk kurasi profil publik"), serta menyimpan draf awal sebagai `Draft` atau `Published` atas keputusan sadar Humas setelah konfirmasi.
3. **Autentikasi & Perlindungan Endpoint Admin:** Seluruh endpoint `/dashboard/alumni*` wajib melewati `mw_require_admin()`, `mw_verify_csrf_and_origin()`, sanitasi teks/HTML (`mw_clean_text`, `mw_sanitize_html`, `mw_validate_url`), prepared SQLite statements, dan pencatatan `mw_audit_log()`.

---

## 4. Rencana Implementasi Terperinci

### Bagian A — Backend & Skema Database SQLite (`public/admin-api/`)

1. **Pembaruan Skema di `public/admin-api/lib/db.php`:**
   - Mempertahankan tabel `alumni_submissions` yang sudah ada (zero data loss) dan menambahkan 2 kolom migratif aman (via `ALTER TABLE` terproteksi `PRAGMA table_info` pada skema lama bila belum ada):
     - `admin_notes TEXT NULL DEFAULT ''` (catatan tindak lanjut Humas)
     - `reviewed_at TEXT NULL` & `reviewed_by TEXT NULL`
   - Memperluas nilai `status` tervalidasi menjadi: `'pending'` (Menunggu Tinjauan), `'reviewed'` (Sudah Ditindaklanjuti), `'approved'` (Terverifikasi / Diterima), `'archived'` (Diarsipkan).
   - Menambahkan tabel khusus konten showcase publik alumni (pengganti mekanisme `<script>` JSON yang diblokir sanitizer): **`site_alumni_showcase`** (single-row JSON config id `'default'` seperti pola `site_ppdb` yang sudah terbukti andal, atau tabel relasional ringan untuk cerita & agenda — *pendekatan single JSON config tervalidasi seperti `site_ppdb` sangat bersih, transaksional, mendukung urutan drag/up-down, dan nol masalah migrasi FK*). Struktur JSON tervalidasi di server:
     - `heroTitle`, `heroSubtitle`, `heroImageUrl` (opsional override Hero)
     - `aboutHtml` (opsional disinkronkan dua arah dengan `site_pages.slug = 'alumni-profil'`)
     - `metrics`: `Array<{ id, value, label, note, isActive }>` (Seksi 3)
     - `stories`: `Array<{ id, name, gradYear, program, roleOrAchievement, quoteOrSummary, imageUrl, sourceSubmissionId?, status: 'Published'|'Draft' }>` (Seksi 4)
     - `agendas`: `Array<{ id, title, dateText, location, description, isActive }>` (Seksi 8)
     - `includedNewsIds`: `string[]`, `excludedNewsIds`: `string[]` (kendali kurasi Seksi 5 atas `site_news` agar *false positive* seperti *Ujian Madrasah* bisa dikeluarkan dan artikel relevan bisa disematkan)
     - `includedGalleryIds`: `string[]`, `excludedGalleryIds`: `string[]` (kendali kurasi Seksi 6 atas `site_gallery`)
2. **Handler Modular Baru (`public/admin-api/lib/handlers_alumni.php`):**
   - **Publik (`GET /public/alumni/showcase`):** Mengembalikan konfigurasi showcase terpublish (hanya `metrics` aktif, `stories` berstatus `'Published'`, `agendas` aktif, plus filter ID berita/galeri) + informasi *hero/about*. Zero PII!
   - **Admin Submissions (`/dashboard/alumni/submissions`, `/dashboard/alumni/submissions/:id`):**
     - `GET /dashboard/alumni/submissions`: Mendukung daftar lengkap berikut ringkasan statistik (`total`, `pending`, `reviewed`, `approved`, `archived`, jumlah per tipe `update`/`contribution`/`story`, daftar unik tahun lulus).
     - `PATCH /dashboard/alumni/submissions/:id`: Memperbarui `status` dan `adminNotes`, mencatat `reviewed_at`, `reviewed_by`, dan `mw_audit_log`.
     - `DELETE /dashboard/alumni/submissions/:id`: Menghapus pengajuan spam/duplikat + `mw_audit_log`.
   - **Admin Showcase Content (`/dashboard/alumni/showcase`):**
     - `GET /dashboard/alumni/showcase`: Memuat seluruh draf & publikasi (termasuk draf cerita, agenda non-aktif, metrik, serta narasi `alumni-profil` bila belum diset).
     - `PUT /dashboard/alumni/showcase`: Memvalidasi & mensanitasi seluruh field (`mw_clean_text`, `mw_validate_url`, `mw_sanitize_html` pada `aboutHtml`), menyimpan ke `site_alumni_showcase`, sekaligus menyelaraskan `site_pages` slug `'alumni-profil'` bila `aboutHtml` diubah sehingga tetap konsisten bila ada yang mengakses lewat `Halaman Dinamis`!
   - **Tambahan di `handlers_dashboard.php` (`/dashboard/overview`):** Menambahkan `alumniPending` & `alumniTotal` pada objek `counts` agar badge notifikasi dan widget ringkasan menampilkan jumlah kiriman alumni yang menunggu tinjauan.

### Bagian B — Dashboard Admin CMS: Menu Sidebar ke-13 (`Keuangan`/`Alumni` → **Keluarga Alumni**)

Mengikuti standar desain dashboard *Soft Pastel 3D Frosted Glassmorphism + Bento Grid Dashboard* (`AdminPrimitives.tsx`, `AdminGlassCard`, `AdminPageHeader`, `AdminFilterBar`, `AdminModal`, `AdminHtmlEditor`, `AdminMediaField`):

1. **Navigasi & Integrasi Dashboard:**
   - [adminNavConfig.ts](file:///e:/Aantigravity/mandaweb/src/pages/admin/components/dashboard/adminNavConfig.ts): Menambahkan item menu ke-13 `id: 'alumni'`, `label: 'Keluarga Alumni'`, `shortLabel: 'Alumni'`, `subtitle: 'Pengajuan lulusan, kisah inspiratif, agenda & jejak alumni'`, ikon `Users` / `Award` dengan nuansa pastel `bg-teal-100/80 text-teal-700`.
   - [AdminDashboardPage.tsx](file:///e:/Aantigravity/mandaweb/src/pages/admin/AdminDashboardPage.tsx): Menambahkan `case 'alumni'` + meneruskan badge `pendingAlumni` ke Sidebar & Mobile Menu Sheet.
   - [OverviewSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/admin/components/OverviewSection.tsx): Menambah/memperbarui jumlah modul CMS menjadi `13 Modul CMS` dan menampilkan metrik alumni bila relevan.

2. **Komponen Baru [AlumniSectionAdmin.tsx](file:///e:/Aantigravity/mandaweb/src/pages/admin/components/AlumniSectionAdmin.tsx) dengan 3 Tab Terstruktur:**
   - **Header & Strip KPI Mini:** Menampilkan ringkasan real-time: *Total Pengajuan Masuk*, *Menunggu Tinjauan (Pending)*, *Siap Dikurasi (Bersedia Diceritakan)*, *Kisah Terbit*, *Agenda Aktif*, serta tombol cepat **"Lihat Halaman /alumni"**.
   - **Tab 1 — Data Masuk & Tindak Lanjut (`alumni_submissions`):**
     - Pencarian (nama, angkatan, kota, kampus/instansi, email) + filter chip status (`Semua`, `Menunggu Tinjauan`, `Sudah Ditindaklanjuti`, `Terverifikasi`, `Diarsipkan`) + filter jenis (`Pembaruan Data`, `Alumni Berbagi`, `Kisah Alumni`) + filter tahun lulus + chip filter `Siap Dihubungi untuk Kisah`.
     - Daftar kartu responsif desktop & mobile menampilkan nama, tahun lulus, program/jurusan, badge jenis pengajuan, status tindak lanjut, minat kontribusi (jika ada), serta lencana persetujuan UU PDP + lencana `Siap Dikurasi` bila `allowStoryContact = true`.
     - **Modal Detail & Tindak Lanjut:** Menampilkan seluruh 14+ atribut biodata pengirim, pesan lengkap, catatan internal admin (`admin_notes`), tombol aksi cepat ubah status, serta **Tombol 1-Klik "Jadikan Draf Profil Kisah"** yang langsung memindahkan nama, angkatan, jurusan, instansi/peran, dan pesan ke form *Kisah Alumni Terkurasi* di Tab 2 (berstatus `Draft` hingga admin menyelesaikan kurasi & izin tayang!).
     - **Tombol Ekspor CSV:** Mengunduh rekap pengajuan alumni sesuai filter aktif sebagai file `.csv` aman untuk kebutuhan Humas/BK tanpa perlu akses database langsung.
   - **Tab 2 — Profil Kisah, Angka Jejak & Agenda Publik:**
     - **Sub-blok A: Profil & Kisah Alumni Inspiratif (`CuratedAlumniStory[]`):** Tambah, edit, urutan atas/bawah, unggah foto melalui `AdminMediaField` (atau pilih dari galeri), atur `Published`/`Draft`.
     - **Sub-blok B: Angka & Jejak Terverifikasi (`VerifiedAlumniMetric[]`):** Tambah/edit hingga 4 kartu statistik faktual terverifikasi (dilengkapi catatan pengingat agar hanya mengisi angka hasil rekap valid; bila kosong/dinonaktifkan, `/alumni` otomatis menampilkan *4 Pilar Kebersamaan Alumni*).
     - **Sub-blok C: Agenda & Temu Alumni (`AlumniAgendaItem[]`):** Tambah, edit, aktif/arsipkan agenda reuni, kuliah tamu, atau temu alumni.
     - **Sub-blok D: Narasi Pengantar & Hero `/alumni`:** Editor langsung narasi `Tentang Komunitas Alumni` (`AdminHtmlEditor`, sinkron dengan `alumni-profil`) serta pengaturan opsional teks/foto Hero Alumni.
   - **Tab 3 — Kurasi Berita & Galeri Alumni:**
     - Menampilkan preview berita & galeri yang saat ini muncul di `/alumni` beserta penyebab kecocokan kata kuncinya, sehingga admin bisa 1-klik **Sematkan / Kecualikan** artikel (contoh langsung mengeluarkan artikel *"Ujian Madrasah"* yang terdeteksi false positive oleh kata `"lulusan"`) atau memilih foto galeri alumni secara eksplisit — lengkap dengan tombol pintas menuju `Berita & Artikel` dan `Galeri Kegiatan`.

### Bagian C — Penyelarasan Halaman Publik `/alumni` (`src/pages/alumni/`)

1. [src/lib/services/alumni.ts](file:///e:/Aantigravity/mandaweb/src/lib/services/alumni.ts) & hook baru [src/hooks/api/useAlumni.ts](file:///e:/Aantigravity/mandaweb/src/hooks/api/useAlumni.ts): Menambahkan `getShowcase()` memanggil `GET /admin-api/public/alumni/showcase`.
2. [src/pages/alumni/alumniContentParser.ts](file:///e:/Aantigravity/mandaweb/src/pages/alumni/alumniContentParser.ts):
   - Menggabungkan data `site_alumni_showcase` (utama) dengan fallback aman `site_pages` (`alumni-profil` HTML) tanpa bergantung lagi pada tag `<script>` JSON yang dihapus backend.
   - Memperbarui `filterAlumniNews()` dan `filterAlumniGallery()` agar menerima `includedIds` dan `excludedIds` dari kurasi admin, sehingga hasil di `/alumni` akurat 100%.
3. [src/pages/alumni/AlumniPage.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/AlumniPage.tsx) & [AlumniHeroSection.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniHeroSection.tsx): Meneruskan `heroTitle`, `heroSubtitle`, `heroImageUrl`, serta hasil `showcase` ke masing-masing seksi editorial.
4. [src/pages/alumni/components/AlumniSubmissionForm.tsx](file:///e:/Aantigravity/mandaweb/src/pages/alumni/components/AlumniSubmissionForm.tsx): Menambahkan input opsional **Tahun Masuk** (`entryYear`) di formulir agar seluruh kolom database `alumni_submissions` lengkap terisi dari UI.

---

## 5. Rencana Verifikasi Menyeluruh (Setelah Implementasi Disetujui)

1. **Verifikasi Build & Kode:**
   - `npm.cmd run build` (`tsc -p tsconfig.app.json --noEmit && vite build`) nol error.
   - PHP 8.1 syntax check (`php -l`) seluruh file API baru & diubah.
2. **Verifikasi Backend & Privasi (SQLite + HTTP End-to-End):**
   - Uji `POST /public/alumni-submissions` → memastikan data masuk ke `alumni_submissions` dengan `status = 'pending'`.
   - Uji keamanan: memastikan `GET /public/alumni/showcase` **selalu 200 tanpa PII** (`email`, `phone`, `alumni_submissions`, maupun kisah berstatus `Draft` tidak pernah muncul) dan `/dashboard/alumni/*` menolak akses tanpa autentikasi & CSRF (`401`/`403`).
   - Uji Admin CRUD: `GET /dashboard/alumni/submissions`, `PATCH` status & `adminNotes`, `DELETE` spam, `GET/PUT /dashboard/alumni/showcase` (termasuk kurasi metrik, kisah berfoto, agenda, serta pengecualian berita *false positive*), serta memverifikasi narasi `alumni-profil` tetap sinkron tanpa tag `<script>` hilang.
3. **Verifikasi UI Desktop (`1366px`) & Mobile (`390px`):**
   - Dashboard Admin tab **Keluarga Alumni** (3 sub-tab, form modal, detail modal, kurasi 1-klik, filter/search, responsif tanpa horizontal overflow).
   - Halaman publik `/alumni` mencerminkan pembaruan langsung dari Admin (metrik terverifikasi, profil kisah inspiratif, agenda, serta berita/galeri terkurasi).

---

## 6. Pertanyaan Konfirmasi Sebelum Eksekusi

Mohon konfirmasi 4 hal berikut agar implementasi sesuai alur kerja admin MAN 2 Lombok Timur:

1. **Notifikasi Pengajuan Alumni Baru ke `Pesan Kontak`:**
   Saat ini setiap kiriman formulir `/alumni` masuk ke tabel `alumni_submissions` **dan sekaligus** menyalin ringkasannya ke `Pesan Kontak` (`contact_messages`). Setelah menu khusus **Keluarga Alumni** dibuat (lengkap dengan badge angka *Pending* di Sidebar Admin), apakah Anda ingin pengajuan alumni:
   - **(Opsi A — Rekomendasi)** Tetap masuk **keduanya** (*Keluarga Alumni* sebagai pengelola utama terstruktur **dan** salinan notif di *Pesan Kontak*), **atau**
   - **(Opsi B)** Hanya masuk ke menu **Keluarga Alumni** saja (supaya *Pesan Kontak* bersih khusus pertanyaan/aduan umum pengunjung)?
2. **Ekspor Data Lulusan (CSV) di Tab Pengajuan Alumni:**
   Apakah Anda setuju di menu Admin **Keluarga Alumni → Data Masuk** ditambahkan tombol **Ekspor CSV Data Lulusan** (sesuai filter aktif, hanya dapat diunduh admin yang sudah login) untuk memudahkan rekap data Humas/BK?
3. **Tambahan Input Opsional `Tahun Masuk` di Formulir Publik `/alumni`:**
   Kolom database `entry_year` (*Tahun Masuk*) sebenarnya sudah ada di SQLite dan backend API, hanya belum ada inputnya di UI formulir publik. Apakah perlu sekalian kita tampilkan sebagai input opsional berdampingan dengan *Tahun Lulus*?
4. **Badge Angka pada Menu Sidebar Admin:**
   Setujukah Anda menu sidebar baru diberi nama **"Keluarga Alumni"** (tab ke-13, ikon tokoh/lulusan) lengkap dengan badge angka jumlah pengajuan alumni berstatus *Pending*?
