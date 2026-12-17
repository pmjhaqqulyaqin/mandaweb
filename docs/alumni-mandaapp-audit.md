# Audit Teknis Fitur Alumni & Tracer Study — MandaApp (`E:\Aantigravity\mandaapp`)

Tanggal Audit: 17 Desember 2026  
Objek Audit: Source code internal MandaApp (`E:\Aantigravity\mandaapp`, domain `https://app.mandualotim.sch.id/`) dalam konteks pengembangan Halaman Alumni Website Publik MAN 2 Lombok Timur (`https://mandualotim.sch.id/`).

---

## 1. Ringkasan Eksekutif & Batasan Arsitektur

MandaApp (`E:\Aantigravity\mandaapp`) adalah sistem informasi internal madrasah berbasis Node.js (Express) + PostgreSQL/Drizzle ORM (`apps/api`) dan React/Vite (`apps/web`), sedangkan website publik (`e:\Aantigravity\mandaweb`, domain `https://mandualotim.sch.id/`) berjalan secara terpisah menggunakan React/Vite + standalone PHP/SQLite CMS (`/admin-api`).

Berdasarkan pemeriksaan dokumen arsitektur internal MandaApp (`docs/architecture-separation/03-matriks-pemisahan.md`, `04-rancangan-arsitektur.md`) serta kode `mandaweb` (`src/lib/config.ts`, `public/admin-api/lib/handlers_sync_ppdb.php:254-256`), pemisahan tegas sudah ditetapkan agar website publik tidak menjadi cerminan modul operasional/administrasi internal.

Audit langsung pada kode sumber MandaApp menemukan bahwa **sebagian besar antarmuka modul Alumni di `apps/web` masih berupa data dummy/simulasi lokal atau UI placeholder**, sementara backend API-nya menyimpan **risiko kebocoran data pribadi (PII)** bila dihubungkan langsung ke website publik tanpa lapisan otorisasi dan persetujuan (opt-in consent).

---

## 2. Inventarisasi Menyeluruh Implementasi Aktual Alumni di MandaApp

### A. Lapisan Frontend Internal (`apps/web/src/pages/alumni/`)

1. **`DashboardAlumniLayout.tsx`**
   - **Tujuan:** Shell tata letak modul Alumni internal dengan tab navigasi: *Ringkasan*, *Direktori Alumni*, *Tracer Study*, dan *Pengaturan*.
   - **Akses:** Pengguna internal terautentikasi di MandaApp Dashboard.
   - **Status Aktual:** Berfungsi sebagai pembungkus navigasi, namun membungkus tab-tab yang sebagian besar berisi data simulasi/placeholder.

2. **`views/AlumniOverview.tsx`**
   - **Tujuan:** Ringkasan statistik kelulusan, sebaran status alumni, grafik kelulusan, dan aktivitas terbaru.
   - **Sumber Data Aktual:**
     - Hanya total siswa berstatus `Lulus` (`students.length`) yang diambil dari data siswa MandaApp.
     - Persentase sebaran status (`0.45` Kuliah, `0.35` Bekerja, `0.10` Wirausaha, `0.10` Lainnya) **dihitung secara statis/hardcoded** dari total lulusan.
     - Grafik batang menggunakan fungsi **`Math.random()`** (berubah setiap render).
     - Kartu `Tracer Study 2025` dan daftar `Aktivitas Terbaru` berisi **teks/angka statis (hardcoded mock)**.
   - **Status Aktual:** **Sudah tersedia tetapi belum lengkap (berisi mock statistik).**

3. **`views/AlumniDirectory.tsx`**
   - **Tujuan:** Direktori internal daftar siswa lulusan dengan filter tahun lulus, jurusan, status pekerjaan, dan penanda `isNotable`.
   - **Sumber Data Aktual:** Memuat profil siswa berstatus `Lulus`, lalu bila field `gradYear`, `major`, `isNotable`, atau `jobStatus` kosong, komponen menyuntikkan **nilai simulasi deterministik berbasis operasi matematika `charCodeAt` pada UUID siswa** (baris `47–53`).
   - **Status Aktual:** **Sudah tersedia tetapi belum lengkap (manipulasi field simulasi).**

4. **`views/TracerStudy.tsx`**
   - **Tujuan:** Manajemen kuesioner Tracer Study dan daftar respons alumni.
   - **Sumber Data Aktual:** Meski backend `/api/tracer/*` tersedia di `apps/api`, komponen frontend ini **tidak memanggil endpoint `/api/tracer`**, melainkan menampilkan array statis lokal `mockQuestionnaires` dan `mockResponses`.
   - **Status Aktual:** **Hanya berupa UI atau placeholder.**

5. **`views/AlumniSettings.tsx`**
   - **Tujuan:** Pengaturan portal alumni & privasi direktori di dashboard internal.
   - **Sumber Data Aktual:** Hanya menggunakan `useState` lokal React (`lines 7–97`) tanpa panggilan API simpan/muat apa pun; perubahan hilang saat halaman dimuat ulang.
   - **Status Aktual:** **Hanya berupa UI atau placeholder.**

6. **`PublicAlumniDirectory.tsx` & `components/TracerStudyWizard.tsx` (dan route `/alumni-public` di `apps/web-public/src/App.tsx`)**
   - **Tujuan:** Halaman direktori publik & wizard pengisian tracer study dengan verifikasi NISN + tanggal lahir.
   - **Alur Pengguna:** Memanggil `GET /api/students/public-alumni`, verifikasi lewat `POST /api/students/public-verify-nisn`, unggah bukti lewat `POST /api/tracer/upload-bukti`, lalu submit lewat `POST /api/tracer/public/responses`.
   - **Status di `apps/web-public`:** Route `/alumni-public` pada `apps/web-public/src/App.tsx:99` hanya melakukan redirect keluar ke `https://app.mandualotim.sch.id`, sehingga belum pernah berjalan sebagai halaman terintegrasi yang matang di web publik baru (`mandaweb`).

---

### B. Lapisan Backend & Database (`apps/api/src/`)

1. **Tabel Database (`apps/api/src/db/schema.ts` & `migrations/0015_add_is_notable_and_tracer.sql`)**
   - **`studentProfiles`** (`schema.ts:147-177`): Menyimpan profil siswa (`id`, `fullName`, `nis`, `nisn`, `className`, `status`, `birthDate`, `photoUrl`, `isNotable` dari migrasi `0015`). Catatan penting: kolom `gradYear` dan `major` **tidak ada** pada tabel `studentProfiles`.
   - **`bukuIndukFinalStatus`** (`schema.ts:290-335`): Menyimpan status akhir kelulusan (`graduationYear`, `ijazahNumber`, `continueTo`, dll.).
   - **`tracerStudies`** (`schema.ts:1225-1255`): Menyimpan daftar kuesioner tracer (`id`, `title`, `description`, `targetGradYear`, `schema` JSONB, `isActive`).
   - **`tracerResponses`** (`schema.ts:1257-1290`): Menyimpan jawaban tracer (`studyId`, `studentId` **NOT NULL FK ke `studentProfiles.id`**, `status`, `institutionName`, `majorOrPosition`, `city`, `incomeRange`, `satisfactionScore`, `isWorkingOrStudyingInField`, `feedbackForSchool`, `evidenceUrl`).

2. **Endpoints Students Alumni (`apps/api/src/modules/students/`)**
   - **`GET /api/students/public-alumni`** (`routes.ts:61`, `service.ts:372-387`):
     - Endpoint publik **tanpa autentikasi** yang langsung men-query `studentProfiles` (`status = 'Lulus'`) dan mengembalikan `id`, `fullName`, `nis`, `nisn`, `className`, `isNotable`, `photoUrl`.
     - **Temuan Kritis:** Tidak ada mekanisme *opt-in consent* lulusan dan mengekspos **NIS serta NISN** (data identifikasi pribadi) ke publik secara terbuka.
   - **`POST /api/students/public-verify-nisn`** (`controller.ts:475-513`):
     - Memverifikasi kombinasi `nisn` + `birthDate`.
     - **Bug/Mismatch Skema:** Controller mereferensikan `student.gradYear` dan `student.major` yang tidak didefinisikan sebagai kolom pada `studentProfiles` (nilai tahun lulus sebenarnya ada di `bukuIndukFinalStatus`).
     - **Keamanan:** Route ini belum dipasang rate limiter khusus di level endpoint publik (`routes.ts`), berisiko *enumeration/brute-force* NISN + tanggal lahir.

3. **Endpoints Tracer Study (`apps/api/src/modules/tracer/`)**
   - `GET /api/tracer/public/active`, `POST /api/tracer/public/responses`, `POST /api/tracer/upload-bukti`, serta route CRUD admin (`routes.ts`, `controller.ts`, `service.ts`).
   - **Ketergantungan Ketat:** `tracerResponses.studentId` mensyaratkan UUID `studentProfiles.id` yang valid di database PostgreSQL internal MandaApp dan seluruh payload/CORS terbatas pada allowlist domain internal (`apps/api/src/index.ts`).
   - **Keamanan:** Route publik upload & submit tracer belum dipasangi *public spam protection / rate limiting* mandiri yang memadai untuk eksposur langsung website publik.

---

## 3. Matriks Klasifikasi Status Implementasi MandaApp

| Fitur / Modul | Lokasi File Utama (`E:\Aantigravity\mandaapp`) | Klasifikasi | Bukti & Kondisi Teknis | Keputusan untuk Website Publik (`mandaweb`) |
|---|---|---|---|---|
| **Dashboard Layout Alumni** | `apps/web/src/pages/alumni/DashboardAlumniLayout.tsx` | **6. Tidak relevan untuk website publik** | Navigasi internal 4 tab admin MandaApp | Tidak dipindahkan |
| **Alumni Overview (Statistik)** | `apps/web/src/pages/alumni/views/AlumniOverview.tsx` | **2. Sudah tersedia tetapi belum lengkap** | Hanya hitung `students.length`; persentase `0.45/0.35/0.10`, chart `Math.random()`, dan aktivitas di-mock | **TIDAK DIADOPSI** (angka fiktif melanggar integritas) |
| **Direktori Alumni Internal** | `apps/web/src/pages/alumni/views/AlumniDirectory.tsx` | **2. Sudah tersedia tetapi belum lengkap** | Memalsukan `gradYear/major/jobStatus` dengan hash `charCodeAt` UUID bila field kosong | **TIDAK DIADOPSI** |
| **UI Manajemen Tracer Study** | `apps/web/src/pages/alumni/views/TracerStudy.tsx` | **3. Hanya berupa UI atau placeholder** | Menggunakan array hardcoded `mockQuestionnaires` & `mockResponses` | Tidak dipindahkan |
| **Pengaturan Alumni** | `apps/web/src/pages/alumni/views/AlumniSettings.tsx` | **3. Hanya berupa UI atau placeholder** | State lokal React tanpa backend persistence | Tidak dipindahkan |
| **Public Alumni Directory API** | `apps/api/src/modules/students/routes.ts:61`, `service.ts:372-387` | **4. Hanya berupa backend/API** | Unauthenticated, membocorkan `nis` & `nisn` seluruh lulusan tanpa persetujuan | **DITOLAK / TIDAK DIADOPSI** (Pelanggaran UU No. 27/2022 PDP) |
| **Public Verify NISN API** | `apps/api/src/modules/students/controller.ts:475-513` | **4. Hanya berupa backend/API** | Bug kolom `gradYear`/`major`, tanpa rate limiter | **DITOLAK / TIDAK DIADOPSI** |
| **Tracer Study Public Backend** | `apps/api/src/modules/tracer/*`, `schema.ts:1225-1290` | **1. Sudah tersedia dan berfungsi (Internal-coupled)** | Berfungsi dengan DB Postgres MandaApp, wajib `studentId` FK ke `studentProfiles` | **ADAPTASI KONSEP** (Formulir publik di `mandaweb` memakai PHP/SQLite mandiri berpersetujuan + tanpa wajib NISN) |
| **Public Tracer Wizard UI** | `apps/web/src/pages/alumni/components/TracerStudyWizard.tsx` | **2. Sudah tersedia tetapi belum lengkap** | Bergantung pada `public-verify-nisn` yang bermasalah | **ADAPTASI KONSEP** (Alur 1 langkah yang ramah pengguna & aman privasi di `/alumni`) |

---

## 4. Fitur yang Berpotensi Diadopsi vs Ditolak

### Berpotensi Diadopsi / Diadaptasi (Safe Conceptual Adoption)
1. **Struktur Metadata Jejak Lulusan:** Tahun kelulusan/angkatan, program/jurusan saat di MAN 2 Lombok Timur, status pasca-kelulusan (*studi lanjut / bekerja / wirausaha*), kota domisili, serta pesan/kesan alumni yang disetujui untuk dipublikasikan.
2. **Penandaan Profil Alumni Inspiratif (*Notable Alumni*):** Hanya boleh tampil di website publik apabila disiapkan dan diverifikasi secara sadar oleh pengelola website (Humas) melalui CMS dengan persetujuan alumni terkait — bukan otomatis dari data siswa mentah.

### Dilarang Keras Dipindahkan ke Website Publik
1. Endpoint `GET /api/students/public-alumni` yang mempublikasikan daftar siswa `Lulus` beserta `nis`, `nisn`, dan foto tanpa *opt-in consent*.
2. Endpoint `POST /api/students/public-verify-nisn` untuk pencarian/verifikasi data sensitif siswa (`nisn` + tanggal lahir) dari domain publik tanpa autentikasi kuat dan proteksi brute-force.
3. Statistik dummy (`0.45/0.35`, `Math.random()`) atau penghasil profil simulasi berbasis UUID.
4. Seluruh antarmuka manajemen admin internal (`DashboardAlumniLayout`, pengaturan internal, manajemen kuesioner tracer internal).

---

## 5. Risiko Integrasi & Rekomendasi Teknis

### Risiko Utama
1. **Risiko Kepatuhan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP):** Mengekspos `nis`, `nisn`, tanggal lahir, atau status individu tanpa persetujuan eksplisit dapat berimplikasi pelanggaran privasi peserta didik/lulusan.
2. **Risiko *Tight Coupling* & Downtime Lintas Infrastruktur:** Mengharuskan `mandualotim.sch.id` memanggil `app.mandualotim.sch.id` melanggar arsitektur pemisahan sistem (`docs/architecture-separation`), rentan masalah CORS, ketergantungan skema Postgres internal, dan kegagalan halaman publik bila server aplikasi internal sedang maintenance.
3. **Risiko Inkonsistensi Data / Informasi Menyesatkan:** Menampilkan angka mock dari MandaApp merusak kredibilitas resmi MAN 2 Lombok Timur.

### Rekomendasi Teknis
1. **Gunakan Arsitektur Mandiri `mandaweb` (PHP + SQLite):** Seluruh konten publik Halaman Alumni (`/alumni`) dan formulir *Pembaruan Data & Kontribusi Alumni* harus berjalan mandiri di stack `mandaweb` (`/admin-api/public/*`), menjaga independensi domain `https://mandualotim.sch.id/`.
2. **Pendekatan Editorial & *Privacy-First*:** Tidak membuat direktori publik massal seluruh lulusan. Publikasi profil alumni inspiratif dilakukan secara terkurasi (editorial) via CMS eksisting (`site_pages`), sedangkan pengumpulan pembaruan data lulusan & minat kontribusi (*Alumni Berbagi*) disimpan aman di SQLite (`alumni_submissions`) dengan persetujuan eksplisit (`consentGiven`) + notifikasi ke kotak masuk `Pesan Kontak` admin (`/dashboard`), sehingga Humas dapat memverifikasi dan menindaklanjuti tanpa membocorkan data ke publik.
3. **Kesiapan Integrasi Masa Depan:** Format payload formulir pembaruan data alumni di `mandaweb` tetap menyertakan field terstruktur (`fullName`, `gradYear`, `entryYear`, `program`, `city`, `activityStatus`, `institutionOrCompany`, `email`, `phone`, `contributionInterest`, `consentPublicStory`) agar di kemudian hari mudah diekspor atau disinkronkan secara aman via admin MandaApp apabila modul tracer internal MandaApp sudah matang dan bebas mock.
