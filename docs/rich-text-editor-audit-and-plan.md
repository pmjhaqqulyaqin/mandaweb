# Audit, Riset, Analisis & Rencana Pengembangan Editor Teks Kaya (WYSIWYG) Dashboard Admin — Khususnya Pengalaman Mobile

**Tanggal:** 18 Desember 2026  
**Ruang Lingkup:** `AdminHtmlEditor` beserta seluruh modul CMS Dashboard Admin `mandualotim.sch.id` (`Berita & Artikel`, `Halaman Dinamis`, `Kejuaraan & Prestasi`, `Keluarga Besar Alumni`), sinkronisasi sanitizer backend PHP, dan keselarasan CSS publik `.manda-prose`.  
**Status Saat Ini:** **Tahap Audit, Riset & Perencanaan (Belum ada perubahan kode — menunggu persetujuan pengguna).**

---

## Ringkasan Eksekutif

Berdasarkan audit kode sumber dan data berita *live* di `https://mandualotim.sch.id`, keluhan pengguna terhadap kolom **Isi Artikel** di Dashboard Admin berakar pada arsitektur `AdminHtmlEditor` (`src/pages/admin/components/dashboard/AdminPrimitives.tsx:338-499`) yang masih berupa **`<textarea font-mono>` pengkodean HTML mentah**. Ketika gambar diunggah, editor hanya menyisipkan teks `<figure><img src="..." /></figure>`; ketika teks disalin dari Word, WhatsApp, atau web lain, browser hanya menempelkan teks mentah ke dalam `<textarea>` sehingga kehilangan struktur alinea/pemformatan; dan pada perangkat mobile, kotak tulis terjepit di antara `DashboardHeader`, tujuh *field* form di atasnya, *toolbar* yang membungkus ke bawah, `MobileBottomNav`, serta *soft keyboard* Android/iOS tanpa kesadaran `VisualViewport`.

Audit juga mengungkap **3 celah teknis penting** di backend & CSS yang harus dibereskan bersamaan agar editor visual bekerja sempurna end-to-end:
1. **Sanitizer PHP (`public/admin-api/lib/validation.php:150-153`) tidak mengizinkan atribut `style`**, namun mengizinkan `class`. Jika fitur perataan teks (*Align Center/Right/Justify*) memakai atribut inline `style="text-align:center"`, perataan tersebut akan **hilang saat disimpan** ke database kecuali dikonfigurasi menggunakan CSS classes (`text-left`, `text-center`, `text-right`, `text-justify`).
2. **Generator ringkasan otomatis (`public/admin-api/lib/handlers_dashboard.php:85, 113`)** melakukan `strip_tags($content)` langsung tanpa menambahkan spasi antar-tag penutup blok (`</p><p>`), sehingga keluaran HTML rapi dari editor WYSIWYG berisiko menempelkan kata akhir paragraf pertama dengan kata awal paragraf kedua pada *excerpt*.
3. **Tab `Pratinjau` di Admin (`AdminPrimitives.tsx:488`) memakai kelas `prose prose-sm` yang tidak aktif** karena `@tailwindcss/typography` tidak terpasang (`tailwind.config.js:69` memiliki `plugins: []`), sementara halaman publik memakai `.manda-prose` (`src/index.css:32-120`) yang belum memiliki aturan lengkap untuk `<mark>`, `<figure>`, `<figcaption>`, `<u>`, `<s>`, `<hr>`, `<sub>/<sup>`, serta kelas alignment.

Solusi yang direkomendasikan adalah mengganti editor mentah tersebut dengan **Editor WYSIWYG Word-like berbasis Tiptap v3 (`@tiptap/react@3.35.2` + `@tiptap/starter-kit@3.35.2` + ekstensi modular)** yang dilengkapi **Mode Kanvas Fokus Layar Penuh di Mobile berbasis `VisualViewport` & `100dvh`**, **Keyboard-Docked Formatting Ribbon**, **Sisip Gambar Visual Langsung (Upload + Pilih dari Galeri Kegiatan) lengkap dengan Caption**, **Smart Paste Cleaner untuk Word/Google Docs/WhatsApp/ChatGPT**, serta **Normalizer otomatis untuk artikel lama yang masih memakai baris baru polos (`\n\n`)**.

---

## Fase 1 — Audit Menyeluruh Sistem Editor Saat Ini

### 1.1 Inventaris Pemakaian `AdminHtmlEditor` di Dashboard Admin

Komponen `AdminHtmlEditor` dipakai lintas 4 modul CMS aktif dengan kontrak prop identik (`{ label, value, onChange, placeholder?, required?, rows?, helperText? }`):

| No | Modul Admin | Lokasi File & Baris | Label Field | Jumlah `rows` | Catatan Konteks Form |
|---|---|---|---|---|---|
| 1 | **Berita & Artikel** | `src/pages/admin/components/NewsSectionAdmin.tsx:385-392` | `Isi Artikel` (`required`) | `8` | Didahului 7 field form di atasnya (`Judul`, `Kategori`, `Status`, `Penulis`, `Tanggal`, `Gambar Sampul`, `Ringkasan Singkat`); placeholder masih berisi contoh HTML mentah `"<p>Tuliskan isi berita madrasah di sini...</p>"`. |
| 2 | **Halaman Dinamis** | `src/pages/admin/components/GalleryPagesSection.tsx:651-658` | `Isi Konten Halaman` (`required`) | `8` | Didahului 4 field (`Judul`, `Slug`, `Meta Deskripsi`, `Gambar Header`). Beberapa halaman lama (mis. *Sejarah*, *Profil*) dapat memuat tabel HTML kompleks atau blok khusus seperti `.smart-art-process` / `.pdf-container`. |
| 3 | **Kejuaraan & Prestasi** | `src/pages/admin/components/AchievementsSectionAdmin.tsx:729-735` | `Cerita Pencapaian Lengkap` | `6` | Cerita inspiratif di halaman `/prestasi/:slug` jika prestasi tidak ditautkan ke berita. Placeholder juga menampilkan sintaks `<p>...`. |
| 4 | **Keluarga Besar Alumni** | `src/pages/admin/components/AlumniSectionAdmin.tsx:1256-1262` | `Narasi Tentang Keluarga Besar Alumni` | `7` | Narasi profil ikatan alumni untuk halaman publik `/alumni`. Placeholder menampilkan `<p>...`. |

### 1.2 Audit Teknis Komponen Editor (`AdminPrimitives.tsx:338-499`)

1. **Editor berbasis `<textarea font-mono>` murni (`AdminPrimitives.tsx:471-480`)**:
   - Menulis alinea, huruf tebal, subjudul, dan kutipan harus diketik dengan tag HTML literal melalui fungsi `wrapSelection()` (`lines 362-378`) yang menyisipkan teks `<p>...</p>`, `\n<h2>...</h2>\n`, `<strong>...</strong>`.
   - Tidak ada rendering visual saat menulis (*WYSIWYG*). Untuk melihat bentuk tulisan, penulis harus beralih tab ke **Pratinjau** (`mode === 'preview'`) yang memutus alur pengetikan.
2. **Gambar muncul sebagai kode tautan mentah (`lines 380-394`)**:
   - Ketika admin mengunggah foto via tombol **Sisip Gambar**, `handleInsertImage` memanggil `adminDashboardApi.uploadFile(file, 'image')` lalu menempelkan string mentah `\n<figure>\n  <img src="${res.publicUrl}" alt="..." />\n</figure>\n` ke dalam `<textarea>`. Pengguna awam melihat kode URL `/admin-api/public/media/...`, bukan foto itu sendiri, dan tidak bisa mengklik foto untuk memberi *caption* atau menghapus secara visual.
3. **Copy-paste kehilangan alinea & format**:
   - `<textarea>` hanya membaca `text/plain` dari clipboard sistem dan membuang seluruh metadata `text/html` dari Microsoft Word, Google Docs, maupun artikel web. Saat teks ditempel dari WhatsApp/Word/web, jeda paragraf sering tergabung menjadi teks polos tanpa tag `<p>`, atau tampil di halaman publik sebagai satu blok panjang ketika belum dibungkus tag blok HTML.
4. **Ketidakcocokan Pratinjau Admin vs Halaman Publik**:
   - `AdminPrimitives.tsx:488` menggunakan `className="prose prose-sm max-w-none ..."` sementara `tailwind.config.js:69` memiliki `plugins: []` (`@tailwindcss/typography` tidak diinstal di `package.json`). Akibatnya preview di admin tampil polos dan tidak merepresentasikan tampilan aktual di publik (`NewsDetailPage.tsx:489` memakai `.manda-prose`).

### 1.3 Audit Kendala Pengalaman Mobile (`360px`–`430px`)

Pemeriksaan struktur layout Dashboard Admin pada layar smartphone menemukan penyebab utama ruang tulis terasa sempit dan tertutup keyboard:

| Elemen Penghalang Viewport Mobile | Lokasi Kode | Dampak Saat Keyboard Aktif (±280–340px) |
|---|---|---|
| **Viewport meta standar tanpa pengubah layout keyboard** | `index.html:25` (`content="width=device-width, initial-scale=1.0"`) | Browser Android WebView/Chrome default cenderung mengandalkan *resizes-visual* atau *pan* halaman daripada mengecilkan *layout viewport* secara rapi untuk UI fixed/docked. |
| **Header lengket di atas (`sticky top-0 z-30`)** | `src/pages/admin/components/dashboard/DashboardHeader.tsx:90-91` (`h-14` + padding vertikal `~64px`) | Mengurangi tinggi layar efektif ketika form di-scroll ke bawah. |
| **Navigasi bawah melayang (`fixed bottom-0 z-40`)** | `src/pages/admin/components/dashboard/DashboardNavigation.tsx:194` & `AdminDashboardPage.tsx:252` (`pb-24`) | Tetap mengambil ruang bawah atau terdorong ke atas keyboard sehingga menutupi bagian bawah `<textarea>` atau tombol aksi `Terbitkan Berita`. |
| **Toolbar statis berdesakan (`flex-wrap`)** | `AdminPrimitives.tsx:429-470` | Tombol `34×34px` membungkus menjadi 2 baris pada layar `360px`, menjauh dari jangkauan ibu jari saat mengetik di paragraf ke-3 atau ke-4. |
| **Tidak ada mode fokus penuh & scroll-to-caret** | `AdminPrimitives.tsx:471-480` | Ketujuh input metadata berita berada di atas editor dalam satu `<form>` memanjang; mengetuk baris terbawah kotak ketik menyebabkan *virtual keyboard* menutup kursor aktif. |

### 1.4 Audit Data Berita Live & Sanitizer Backend

1. **Audit 14 Artikel Live (`https://mandualotim.sch.id/admin-api/public/news`)**:
   - **3 dari 14 artikel (`21,4%`) tidak memiliki tag `<p>` (`HasP=False`)**, antara lain artikel terbaru `53de8292-a5b5-41ed-87d1-d39808d34457` (*Final Pertandingan Futsal Class Meeting*, berawal `<figure><img>` lalu diikuti paragraf polos yang hanya dipisahkan `\n\n`), `25c84eba-7d5f-4020-acc4-a6cba399fe0b` (*Melepas Kader Bangsa*), dan `9fb5b166-2792-48ae-b527-869c7c08a8f2`. Dalam HTML standar, baris baru `\n\n` tanpa tag `<p>` akan dilipat oleh parser DOM menjadi spasi tunggal saat masuk ke DOM editor kecuali dinormalisasi lebih dulu!
   - **11 artikel memakai `<p>` (`HasP=True`)**, di mana 10 di antaranya masih mencampur banyak tag `<br>` manual.
   - Halaman dinamis `sejarah` (2.119 karakter) sudah memakai struktur tabel HTML, sedangkan halaman lain dapat memiliki kelas CSS khusus (`.pdf-container` pada `NewsDetailPage.tsx:491`, `.smart-art-process` pada `src/index.css:123`).

2. **Audit Sanitizer Client (`src/components/SafeHtml.tsx:10-28`) vs Backend PHP (`public/admin-api/lib/validation.php:142-153`)**:
   - **Tag yang sudah diizinkan oleh PHP `mw_sanitize_html` & DOMPurify `SafeHtml`**:
     `p, br, hr, h1-h6, ul, ol, li, strong, em, b, i, u, s, del, ins, sub, sup, mark, a, img, table, thead, tbody, tfoot, tr, th, td, caption, blockquote, pre, code, figure, figcaption, div, span, iframe` (iframe khusus host YouTube/Vimeo/Google Maps).
   - **Gap Kritis #1 — Atribut `style` TIDAK diizinkan PHP**:
     `validation.php:150-153` hanya mengizinkan `href, src, alt, title, class, width, height, target, rel, colspan, rowspan, allowfullscreen, frameborder`. Semua atribut `style="..."` dibersihkan PHP saat `POST`/`PUT`! Oleh sebab itu, perataan teks (`left`, `center`, `right`, `justify`) **wajib disimpan sebagai kelas CSS (`class="text-center"`, dll.)**, bukan `style="text-align: center"`.
   - **Gap Kritis #2 — Pembuatan Excerpt Berita (`handlers_dashboard.php:85, 113`)**:
     Kode `$excerpt = mw_clean_text($b['excerpt'] ?? mb_substr(trim(strip_tags($content)), 0, 220, 'UTF-8'), 300);` akan menggabungkan kata terakhir `</p>` dan kata awal `<p>` bila editor menghasilkan HTML tanpa newline (`<p>Berita.</p><p>Hari ini...</p>` -> `"Berita.Hari ini..."`).
   - **Gap Kritis #3 — CSS Publik `.manda-prose` (`src/index.css:32-120`)**:
     Belum memiliki styling khusus untuk `<mark>` (stabilo), `<figure>` + `<figcaption>`, `<hr>`, `<u>`, `<s>`, `<sub>/<sup>`, dan kelas perataan `.text-center` / `.text-right` / `.text-justify` (serta override `text-align` untuk tabel atau gambar di dalam `<figure>`).

---

## Fase 2 — Riset & Perbandingan Sumber Pro (Web News CMS & Editor Mobile)

Tim mempelajari pola UX dan arsitektur teknis dari berbagai platform publikasi berita & editor dokumen modern:

### 2.1 Benchmarking Pola UX Editor Pro

| Platform / Referensi | Pola Unggulan | Mekanisme Khusus Mobile & Keyboard | Relevansi untuk `mandaweb` |
|---|---|---|---|
| **Ghost Koenig Editor** *(ghost.org)* | *Writer-first canvas*, minim gangguan, mendukung *Markdown shortcuts* (`#`, `>`, `-`, `1.`), serta *Image Card* bawaan lengkap dengan *caption*. | Menyembunyikan panel navigasi/pengaturan sidebar saat menulis; tata letak bersih berfokus pada keterbacaan artikel. | Sangat cocok: Admin menulis langsung dalam bentuk jadi seperti tampilan berita asli, bukan kode. |
| **WordPress Gutenberg** *(Mobile & Web)* | Konsep blok (*Heading, Paragraph, Quote, List, Table, Image*) + aksi pemformatan kontekstual (*inline formatting bar*). | Menggunakan bar alat di bagian bawah di atas keyboard (*keyboard accessory bar*) + modal *drawer* terstruktur untuk pengaturan lanjut karena sidebar inspector sempit di HP. | Pola *Bottom Sheet* di mobile untuk atur Tautan, Tabel, dan Caption Foto agar tidak sesak di layar `360px`. |
| **Medium & Substack** | Prinsip *"Write first, format effortlessly"*, fokus ruang tulis maksimal dengan hierarki tipografi editorial yang konsisten. | Menu konteks mengambang + bilah aksi lengket di atas keyboard ponsel sehingga kursor ketik dan tombol format selalu terjangkau ibu jari. | Menjadi dasar desain **Mode Kanvas Fokus Layar Penuh** di HP agar kotak ketik terasa lega seperti aplikasi native. |
| **TinyMCE (PowerPaste) / CKEditor 5** | Standar korporasi ala Microsoft Word (*ribbon*, tabel, highlight, sub/sup, paste dari Word/Docs). | Toolbar ribbon responsif dengan grup tombol & menu overflow. | Meniru kelengkapan fitur Word dan *Word/Google Docs Paste Cleanup*, **tanpa** terikat lisensi berbayar/cloud key. |
| **MDN `VisualViewport` & `interactive-widget=resizes-content`** | API browser modern (`window.visualViewport.height`, `offsetTop`, `resize` event) + CSS `100dvh`. | Memastikan bar format editor tetap menempel persis di atas *virtual keyboard* Android/iOS dan menggeser area tulis agar kursor (*caret*) selalu terlihat. | Solusi langsung bagi keluhan nomor 3 (*ketika mengetik area teks tertutup keyboard HP*). |

### 2.2 Pemilihan Engine Teknologi Editor (Tiptap v3 vs Alternatif)

| Kandidat Engine | Kelebihan | Kekurangan / Risiko untuk `mandaweb` | Keputusan |
|---|---|---|---|
| **Tiptap v3 (ProseMirror)** (`@tiptap/react@3.35.2`) | 100% *headless* sehingga menyatu mulus dengan desain Glassmorphism Admin & tipografi `.manda-prose`; mendukung React `18.2.0` (`^17 || ^18 || ^19`); lisensi MIT gratis tanpa batas domain/API key; memiliki `transformPastedHTML`, `clipboardTextParser`, ekstensi resmi lengkap (`StarterKit`, `Image`, `TextAlign`, `Highlight`, `Table`, `Subscript`, `Superscript`, `Placeholder`, `CharacterCount`). | Perlu merakit UI Toolbar & Mobile Sheet sendiri (justru menjadi keunggulan karena dapat dikustomisasi 100% untuk mobile UX!). | **DIPILIH** |
| **TinyMCE** (`@tinymce/tinymce-react`) | Tampilan Word langsung jadi. | Fitur unggulan *Paste from Word (PowerPaste)* berbayar; bergantung CDN/self-hosted skin besar yang kaku di *mobile WebView* dan sulit disesuaikan dengan sistem `VisualViewport` full-sheet kustom. | Tidak dipilih |
| **CKEditor 5** | Kaya fitur & stabil. | Model lisensi & bundle berat; kustomisasi UI mobile *keyboard-docked* lebih kaku dibanding kontrol penuh JSX React. | Tidak dipilih |
| **Lexical** | Cepat & ringan dari Meta. | Ekosistem plugin HTML-in/HTML-out (terutama tabel kompleks & figure figcaption yang siap pakai) memerlukan boilerplate lebih banyak dibanding Tiptap v3. | Tidak dipilih |
| **React-Quill / Draft.js** | Sederhana. | Draft.js sudah *archived*; Quill kesulitan dengan tabel HTML terstruktur, `<figure>/<figcaption>`, dan paste Word modern. | Tidak dipilih |

Seluruh paket inti Tiptap yang dibutuhkan sudah diverifikasi tersedia di registry NPM pada versi seragam **`3.35.2`** (serasi lintas paket):
- `@tiptap/react@3.35.2`, `@tiptap/pm@3.35.2`, `@tiptap/starter-kit@3.35.2` (sudah mencakup Paragraph, Document, Text, Heading, Bold, Italic, Strike, **Underline**, Code, CodeBlock, Blockquote, BulletList, OrderedList, ListItem, ListKeymap, HardBreak, HorizontalRule, Dropcursor, Gapcursor, **Link**, Undo/Redo)
- `@tiptap/extension-image@3.35.2` (akan diperluas menjadi Node `<figure><img><figcaption>` kustom agar kompatibel penuh dengan foto berita ber-caption)
- `@tiptap/extension-text-align@3.35.2` (akan dikustomisasi agar menyerialisasi ke class `text-left` / `text-center` / `text-right` / `text-justify`, atau atribut kelas aman)
- `@tiptap/extension-highlight@3.35.2`, `@tiptap/extension-subscript@3.35.2`, `@tiptap/extension-superscript@3.35.2`
- `@tiptap/extension-table@3.35.2`, `@tiptap/extension-table-row@3.35.2`, `@tiptap/extension-table-cell@3.35.2`, `@tiptap/extension-table-header@3.35.2`
- `@tiptap/extension-placeholder@3.35.2`, `@tiptap/extension-character-count@3.35.2`

*(Catatan Docker Build: `Dockerfile` menjalankan `npm install` kemudian `npm run build` di atas `node:20-alpine`; semua paket Tiptap murni JS/TS tanpa binary native sehingga aman di build container maupun dev Windows).*

---

## Fase 3 — Analisis & Rancangan Solusi untuk Mandaweb

### 3.1 Konsep Utama: Dual-Viewport Experience (Kanvas Fokus Mobile + Workspace Lega Desktop)

Agar memenuhi kebutuhan menulis ala Microsoft Word yang **lega, bebas gangguan, dan keyboard-safe**:

1. **Tampilan Tertanam di Form (*Inline Card Preview/Quick Edit*)**:
   - Di dalam form Berita/Halaman/Prestasi/Alumni, `AdminHtmlEditor` menampilkan kanvas WYSIWYG sejati dengan styling editorial `.manda-prose` (bukan kode monospace!). Foto yang ada di artikel **langsung tampak utuh**.
   - **Di Mobile (`< 768px`)**: Pada tampilan form tertanam, muncul header ringkas + tombol besar **"Tulis di Layar Penuh"** (dan mengetuk/fokus ke kanvas di HP dapat langsung masuk ke **Kanvas Fokus Layar Penuh** agar tidak pernah terjepit `DashboardHeader`, field input lain, maupun `MobileBottomNav`).
   - **Di Desktop/Tablet (`>= 768px`)**: Toolbar bergrup ala Word menempel (*sticky*) di atas area ketik dengan tinggi awal yang nyaman (`min-h-[340px]`, auto-expand mengikuti panjang naskah hingga batas nyaman), serta tombol **"Layar Penuh (Zen Mode)"** di pojok kanan atas toolbar untuk memperluas kanvas memenuhi 100% layar desktop (lebar baca optimal `max-w-3xl` berpusat di tengah seperti Google Docs/Ghost).

2. **Arsitektur Mobile Kanvas Fokus & Keyboard-Safe (`VisualViewport Engine`)**:
   - Menggunakan custom hook `useVisualViewport()` yang memantau `window.visualViewport.height` dan `offsetTop`, dipadukan dengan `<meta name="viewport" content="width=device-width, initial-scale=1.0, interactive-widget=resizes-content, viewport-fit=cover" />` di `index.html`.
   - Kontainer *Full-Screen Writing Sheet* (`z-[80]`, `position: fixed`, tinggi & posisi mengikuti `visualViewport.height` dan `visualViewport.offsetTop` secara presisi):
     - Menyembunyikan sementara `MobileBottomNav`, `DashboardHeader`, dan field metadata di luar editor.
     - **Top Bar Ringkas (`48px`)**: Tombol kembali/selesai (`✓ Selesai Menulis`), judul konteks (`Isi Artikel`), indikator jumlah kata, serta tombol cepat **Undo / Redo** (penting di HP karena tidak ada `Ctrl+Z`!).
     - **Area Ketik Lega (`flex-1 overflow-y-auto`)**: Padding nyaman (`16px`), ukuran font `16px` (`text-base` agar iOS/Android tidak melakukan auto-zoom layar!), gaya baca langsung `.manda-prose`, dan **auto-scroll caret ke dalam area pandang** setiap kali keyboard muncul atau pengguna menekan `Enter` di baris terbawah.
     - **Keyboard Accessory Formatting Bar (`48–52px`, tepat di atas keyboard virtual)**:
       - Baris horizontal licin yang dapat digeser (*horizontal scroll*), tombol sentuh minimal `44×44px`:
       - Akses cepat di ujung depan: **`+ Foto`** (langsung buka menu: *Unggah Foto Baru* / *Pilih dari Galeri Kegiatan*), **`B`**, **`I`**, **`U`**, **`H2/H3`**, **`List Poin`**, **`List Angka`**, **`Kutipan`**, **`Rata Teks`**, **`Tautan`**, **`Tabel`**, **`Highlight`**, dan **`Alat Lainnya (•••)`** (Coret, Sub/Sup, Garis Pemisah, Bersihkan Format, dan opsi lanjut HTML Sumber).
       - Semua dialog penyisipan (*Tambah Tautan*, *Sisip/Atur Tabel*, *Edit Caption Foto*, *Picker Galeri Kegiatan*) di mobile terbuka sebagai **Bottom Sheet / Modal ramah sentuh** di atas kanvas tanpa mengacaukan posisi scroll ketikan.

### 3.2 Fitur Editor Lengkap Ala Microsoft Word

| Kelompok Fitur | Kemampuan Konkret di Editor | Output HTML Bersih & Kompatibel Backend |
|---|---|---|
| **Riwayat** | `Undo` & `Redo` bertingkat (tombol fisik selalu mudah diakses di mobile & desktop + `Ctrl/Cmd+Z/Y`). | Standar dokumen ProseMirror |
| **Struktur Paragraf & Judul** | Picker gaya blok: `Paragraf Normal`, `Judul Bagian (H2)`, `Subjudul (H3)`, `Subbagian (H4)`, `Kutipan Berita (Blockquote)`, `Garis Pemisah (HR)`. | `<p>`, `<h2>`, `<h3>`, `<h4>`, `<blockquote>`, `<hr>` |
| **Pemformatan Teks** | `Tebal (Bold)`, `Miring (Italic)`, `Garis Bawah (Underline)`, `Coret (Strike)`, `Stabilo/Highlight (mark)`, `Pangkat Bawah (Sub)`, `Pangkat Atas (Sup)`, `Bersihkan Format (Clear Marks & Nodes)`. | `<strong>`, `<em>`, `<u>`, `<s>`, `<mark>`, `<sub>`, `<sup>` |
| **Perataan Teks** | `Rata Kiri`, `Rata Tengah`, `Rata Kanan`, `Rata Kanan-Kiri (Justify)` pada paragraf dan heading. | Atribut kelas **`class="text-left"` / `"text-center"` / `"text-right"` / `"text-justify"`** (100% lolos PHP `mw_sanitize_html` karena `class` diizinkan!) |
| **Daftar & Indentasi** | `Bullet List (<ul>)`, `Numbered List (<ol>)`, tombol `Tambah Indent (Sink)` & `Kurangi Indent (Lift)` di toolbar (krusial untuk HP yang tidak memiliki tombol `Tab`!). | `<ul><li>...</li></ul>`, `<ol><li>...</li></ol>` bersarang |
| **Gambar Langsung Render + Caption** | 1) **Unggah Foto Langsung** dari kamera/galeri HP via `adminDashboardApi.uploadFile(file, 'image')` dengan placeholder loading visual lalu **gambar langsung muncul** di artikel.<br>2) **Pilih dari Galeri Kegiatan** yang sudah ada di CMS (`adminDashboardApi.listGallery()`).<br>3) Klik gambar di dalam editor memunculkan toolbar mini: **Edit Keterangan (*Caption*)**, **Atur Alt Teks**, **Hapus Gambar**. | `<figure class="mw-editor-figure"><img src="/admin-api/public/media/..." alt="..." /><figcaption>...</figcaption></figure>` (seluruh tag `figure`, `img`, `figcaption`, `src`, `alt`, `class` sudah diizinkan `validation.php`!) |
| **Tautan (Hyperlink)** | Modal input/edit URL + teks tautan + opsi *"Buka di tab baru"*, plus klik tautan menampilkan opsi **Buka / Ubah / Lepas Tautan**. | `<a href="..." target="_blank" rel="noopener noreferrer">` |
| **Tabel Terstruktur** | Menu visual pilih dimensi tabel (mis. `3×3`, `4×3`), serta toolbar konteks saat kursor di dalam tabel: *+ Baris Atas/Bawah*, *+ Kolom Kiri/Kanan*, *Hapus Baris/Kolom*, *Header Baris*, *Hapus Tabel*. | `<table><thead>...</thead><tbody><tr><th>/<td>...` |
| **Penghitung & Utilitas** | Jumlah **Kata**, **Karakter**, dan perkiraan **Waktu Baca** secara real-time di footer editor. | Metadata UX |

### 3.3 Smart Paste Engine (Solusi Copy-Paste Word, Google Docs, WhatsApp, Web & AI)

Masalah copy-paste berantakan ditangani secara otomatis lewat dua lapisan pada ProseMirror `editorProps`:

1. **`transformPastedHTML(html)` (Pembersih HTML Tempelan Word/Docs/Web)**:
   - Menghapus komentar kondisional & tag XML milik Microsoft Word (`<!--\[if ...\]-->`, `<o:p>`, `<w:...>`, `<m:...>`, `<meta>`, `<style>`, `<link>`).
   - Menghapus kelas Microsoft Office (`class="MsoNormal"`, `MsoListParagraph*`, dsb.) dan memetakan atribut align bawaan lama Word bila ada menjadi kelas `text-center`/`text-right`/`text-justify` sebelum dibersihkan.
   - Menghapus seluruh `style="..."` berlebih (`font-family`, `font-size`, `line-height`, `background-color: white`, `color: black`, `margin`, `mso-*`) agar teks menyatu rapi dengan gaya website madrasah.
   - Mengurai (*unwrap*) `<span>` pembungkus tak bermakna (ciri khas Google Docs `id="docs-internal-guid-..."`), **sambil mempertahankan makna asli** jika `style` mengandung `font-weight: 700/bold` -> `<strong>`, `font-style: italic` -> `<em>`, `text-decoration: underline` -> `<u>`.
   - Mengonversi paragraf yang sebenarnya berformat *list* Word (`·` atau bullet simbol di awal `<p class="MsoListParagraph">`) menjadi item daftar bersih, serta menghapus `&nbsp;` ganda atau paragraf kosong beruntun hasil copy-paste.
   - Membuang `data:image/...` atau file lokal `file:///` rusak saat menempel dari Word agar tidak membengkakkan payload JSON atau ditolak `mw_validate_url` PHP, sambil memberi notifikasi *toast* ramah apabila gambar dari Word perlu diunggah ulang via tombol **Sisip Foto**.

2. **`clipboardTextParser(text, $context, plain)` (Pemecah Alinea Teks Polos WhatsApp / Notepad / ChatGPT)**:
   - Saat teks polos tanpa tag HTML ditempel (misal laporan kegiatan dari grup WhatsApp), jeda baris ganda (`\r?\n\s*\r?\n`) otomatis menjadi paragraf `<p>` terpisah.
   - Jika seluruh naskah hanya memakai baris tunggal (`\n`) antar-alinea (sangat umum pada salinan WhatsApp & SMS), parser cerdas memecah setiap baris tak kosong menjadi `<p>` baru (atau list jika diawali `- ` / `* ` / `1. `) sehingga hasil tempelan **langsung rapi beralinea**, tidak menyatu menjadi tembok teks!

### 3.4 Kompatibilitas Data Lama (`Legacy Normalizer`) & Konten Khusus (`.pdf-container` / `.smart-art-process`)

1. **Normalisasi Konten Lama saat Dimuat ke Editor (`normalizeContentForEditor`)**:
   - Berdasarkan temuan audit 14 berita live (khususnya 3 berita seperti `53de8292-a5b5-41ed-87d1-d39808d34457` yang berisi `<figure><img></figure>\n\nParagraf 1\n\nParagraf 2`), fungsi pembantu ini mengecek segmen teks di tingkat akar yang berada di luar elemen blok (`<p>`, `<h1-6>`, `<ul>`, `<ol>`, `<blockquote>`, `<figure>`, `<table>`, `<div>`).
   - Segmen teks polos tersebut akan dipecah berdasarkan baris baru dan dibungkus `<p>...</p>` secara aman **tanpa menyentuh markup blok yang sudah valid**. Dengan begitu, artikel lama langsung tampil ber-alinea rapi begitu dibuka di editor baru!
2. **Penanganan Aman Konten HTML Lanjutan (Halaman Khusus / Embed PDF / Smart-Art)**:
   - Sebagian Halaman Dinamis (misalnya halaman profil berdesain khusus seperti `.smart-art-process` atau `.pdf-container`) memakai struktur HTML custom yang berada di luar skema editor artikel standar.
   - Sistem menyertakan pendeteksi otomatis (`hasComplexCustomHtml(html)`): jika ditemukan struktur kompleks seperti `iframe`, `.pdf-container`, atau `.smart-art-process`, editor menampilkan peringatan informatif di bagian atas serta menyediakan toggle sekunder **Mode Sumber HTML** (yang bagi penulis berita biasa disembunyikan rapi di menu `⋮ Lainnya`) sehingga aset halaman khusus tetap aman 100% dan tidak terhapus oleh parser dokumen standar.

### 3.5 Penyempurnaan CSS Publik & Backend PHP

1. **`public/admin-api/lib/handlers_dashboard.php` (Baris `85` dan `113`)**:
   - Membuat helper `mw_extract_excerpt_from_html(string $html, int $limit = 220): string` di `validation.php` atau `handlers_dashboard.php` yang menambahkan spasi setelah tag penutup blok (`</p>`, `</h1>`–`</h6>`, `</li>`, `</blockquote>`, `</div>`, `</figcaption>`, `</tr>`, `<br>`) sebelum memanggil `strip_tags()` dan menormalkan spasi berlebih (`preg_replace('/\s+/u', ' ', ...)`).
2. **`public/admin-api/lib/validation.php` (Baris `150-153`)**:
   - Tetap mempertahankan keamanan ketat tanpa atribut `style` sembarangan; memverifikasi seluruh tag & atribut yang dihasilkan editor (`p, h2-h4, strong, em, u, s, mark, sub, sup, blockquote, hr, ul, ol, li, a[href|target|rel], figure[class], img[src|alt|title|class|width|height], figcaption, table, thead, tbody, tr, th, td` dengan `colspan/rowspan` dan kelas `text-left/text-center/text-right/text-justify`) 100% diterima tanpa terpotong.
3. **`src/index.css` (`.manda-prose`) & Pratinjau Modal Admin**:
   - Menambahkan style `.manda-prose mark` (stabilo kuning hangat + varian dark mode), `.manda-prose hr`, `.manda-prose u`, `.manda-prose s`, `.manda-prose figure`, `.manda-prose figcaption`, `.manda-prose .text-left / .text-center / .text-right / .text-justify` (termasuk di dalam `AdminRichTextEditor` canvas agar *WYSIWYG = Apa yang dilihat di Editor sama persis dengan halaman publik*).
   - Mengganti `className="prose prose-sm ..."` di pratinjau admin (`NewsSectionAdmin.tsx`, `GalleryPagesSection.tsx`, dll. jika masih menggunakan `prose` saja) agar menyertakan `.manda-prose`.

---

## Fase 4 — Rencana Implementasi & Verifikasi

### 4.1 Paket NPM yang Akan Ditambahkan
Instalasi melalui `npm install` (dengan pembaruan `package-lock.json` agar konsisten dengan `Dockerfile`):
- `@tiptap/react@^3.35.2`
- `@tiptap/pm@^3.35.2`
- `@tiptap/starter-kit@^3.35.2`
- `@tiptap/extension-image@^3.35.2`
- `@tiptap/extension-text-align@^3.35.2`
- `@tiptap/extension-highlight@^3.35.2`
- `@tiptap/extension-subscript@^3.35.2`
- `@tiptap/extension-superscript@^3.35.2`
- `@tiptap/extension-table@^3.35.2`
- `@tiptap/extension-table-row@^3.35.2`
- `@tiptap/extension-table-cell@^3.35.2`
- `@tiptap/extension-table-header@^3.35.2`
- `@tiptap/extension-placeholder@^3.35.2`
- `@tiptap/extension-character-count@^3.35.2`

### 4.2 Struktur File Baru & Perubahan Terencana

| Aksi | Jalur File | Deskripsi Tugas |
|---|---|---|
| **BARU** | `src/pages/admin/components/editor/pasteAndNormalize.ts` | Logika *Smart Paste Cleaner* (`cleanPastedHtml`, `parsePastedPlainText`) untuk Word/Google Docs/WhatsApp/web + `normalizeLegacyHtmlForEditor` untuk artikel tanpa `<p>` + `hasComplexCustomHtml` detector. |
| **BARU** | `src/pages/admin/components/editor/figureExtension.ts` | Ekstensi Tiptap Node `FigureImage` untuk `<figure><img><figcaption></figure>` sehingga gambar upload & galeri langsung ter-render secara visual dengan dukungan *caption* dan *alt text*. |
| **BARU** | `src/pages/admin/components/editor/useVisualViewport.ts` | Hook pelacak `window.visualViewport` (`height`, `offsetTop`, deteksi kemunculan *virtual keyboard*) untuk menjaga *sheet* full-screen & bar format menempel akurat di atas keyboard HP. |
| **BARU** | `src/pages/admin/components/editor/EditorToolbar.tsx` | Toolbar Word-like modular: Ribbon Desktop bergrup + Mobile *Keyboard Accessory Formatting Strip* (`44×44px` touch targets, `Undo/Redo`, `H2-H4`, `B/I/U/S/Mark`, `Align`, `List + Indent`, `Quote`, `Link`, `Table`, `Sisip Foto`). |
| **BARU** | `src/pages/admin/components/editor/EditorDialogs.tsx` | Modal / Mobile Bottom Sheet untuk: (1) Sisip/Edit Tautan, (2) Sisip & Kelola Tabel, (3) Modal *Pilih Foto dari Galeri Kegiatan* CMS + unggah langsung, (4) Edit *Caption & Alt* foto. |
| **BARU** | `src/pages/admin/components/editor/AdminRichTextEditor.tsx` | Komponen utama pengelola Tiptap, mode kanvas tertanam + *Full-Screen Zen Sheet* mobile & desktop, *Image bubble controls*, penghitung kata/waktu baca, dan fallback *Mode HTML Sumber*. |
| **EDIT** | `src/pages/admin/components/dashboard/AdminPrimitives.tsx` | Mengubah `AdminHtmlEditor` menjadi pembungkus langsung ke `AdminRichTextEditor` (mempertahankan nama ekspor & interface `AdminHtmlEditorProps` agar 100% backward-compatible). |
| **EDIT** | `src/pages/admin/components/NewsSectionAdmin.tsx`, `GalleryPagesSection.tsx`, `AchievementsSectionAdmin.tsx`, `AlumniSectionAdmin.tsx` | Membersihkan placeholder yang sebelumnya menampilkan contoh tag HTML mentah (`"<p>...</p>"`) menjadi teks alami bahasa Indonesia (mis. `"Tuliskan isi berita madrasah di sini..."`), serta memastikan preview memakai `.manda-prose`. |
| **EDIT** | `index.html` | Memperbarui tag `<meta name="viewport">` (baris `25`) dengan `interactive-widget=resizes-content, viewport-fit=cover`. |
| **EDIT** | `src/index.css` | Menambahkan aturan `.manda-prose` (`mark`, `hr`, `u`, `s`, `figure`, `figcaption`, `.text-left`, `.text-center`, `.text-right`, `.text-justify`) + gaya editor kanvas `.mw-editor-canvas`. |
| **EDIT** | `public/admin-api/lib/validation.php` & `handlers_dashboard.php` | Menambahkan helper `mw_extract_excerpt_from_html()` agar pemotongan ringkasan otomatis menyisipkan spasi antar blok tag sebelum `strip_tags()`. |

### 4.3 Rencana Verifikasi Menyeluruh (Sebelum Commit & Push)

1. **Verifikasi Build & Tipe TypeScript**:
   - Menjalankan `npm run build` (`tsc -p tsconfig.app.json --noEmit && vite build`) memastikan nol error TypeScript dan bundle Vite produksi terbentuk bersih.
2. **Verifikasi Otomatis Smart Paste & Normalizer (`node` script test)**:
   - Menguji kasus tempelan HTML Microsoft Word (`MsoNormal`, `<o:p>`, inline `font-family`/`style`), Google Docs (`<span id="docs-internal-guid-...">`), teks polos WhatsApp/ChatGPT dengan baris tunggal dan ganda (`\n` & `\n\n`), serta artikel berita *live* nyata (`53de8292-a5b5-41ed-87d1-d39808d34457`) untuk membuktikan paragraf terbungkus rapi `<p>...</p>` tanpa kehilangan gambar `<figure>`.
3. **Verifikasi Backend PHP (`php -l` & simulasi sanitizer/excerpt)**:
   - Menjalankan pengecekan sintaks PHP dan menguji round-trip `mw_sanitize_html` atas output HTML Tiptap (termasuk `<figure><img/><figcaption>`, `<mark>`, `<u>`, `<s>`, `<sub>`, `<sup>`, `<table>`, dan `class="text-center"` / `"text-right"` / `"text-justify"`) serta memastikan `mw_extract_excerpt_from_html()` memisahkan antar-paragraf dengan spasi wajar.
4. **Verifikasi UI/UX Browser Langsung (Desktop `1366×768` & Mobile `360×800`, `390×844`)**:
   - Membuka Dashboard Admin (`/dashboard` -> tab **Berita & Artikel**, plus uji kompatibilitas pada **Halaman Dinamis**):
     - Menguji menulis & memformat teks ala Word (Heading, Bold, Italic, Underline, Highlight, Align Center/Right/Justify, Bullet & Numbered List + Indent, Blockquote, Table, Link) -> **tidak ada kode HTML muncul saat menulis**.
     - Menguji **Sisip Foto** (upload/pilih galeri) -> gambar langsung tampil visual lengkap dengan *figcaption*.
     - Menguji **Mode Layar Penuh Mobile (`360px` & `390px`)**: memastikan area tulis sangat lega (`0px horizontal overflow`), `MobileBottomNav` tidak mengganggu saat menulis, toolbar tetap mudah dijangkau, simulasi penyusutan `VisualViewport` (keyboard terbuka) menjaga toolbar menempel di atas batas keyboard dan area ketik tetap terbaca, serta tombol **Simpan / Selesai Menulis** bekerja mulus.
     - Menyimpan/pratinjau artikel uji lalu memastikan tampilan di halaman publik selaras 100% dengan yang ditulis di editor.
