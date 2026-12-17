# Analisis UX, Arsitektur Informasi, Visual, Konten, & SEO (`mandualotim.sch.id`)

**Tanggal:** 17 Desember 2026  
**Basis Data:** Hasil audit kode sumber `e:\Aantigravity\mandaweb` dan inspeksi live `https://mandualotim.sch.id/`.

---

## 1. Analisis Kebutuhan 7 Kelompok Pengguna

| Kelompok Pengguna | Tujuan Utama Kunjungan | Hambatan Saat Ini | Kebutuhan Desain Baru |
|---|---|---|---|
| **1. Calon Murid Baru** | Mencari info pendaftaran (SIMPMB/PPDB), jalur, syarat, jadwal, kuota, prestasi madrasah | Hero beranda tidak memiliki CTA ke `/ppdb`; gambar berita prestasi terpotong wajahnya; info pengenalan madrasah tidak muncul di beranda | CTA SIMPMB di Hero, seksi profil & statistik nyata madrasah, akses cepat jalur PMB & kartu layanan ramah smartphone |
| **2. Orang Tua / Wali Murid** | Memastikan kredibilitas madrasah (akreditasi, lingkungan belajar, nilai keislaman), menghubungi TU/piket, memantau layanan siswa | Kontak top bar hilang/terpotong di HP (`390px`); tidak ada ringkasan profil/visi-misi di beranda; nomor kontak/alamat tersembunyi | Info akreditasi A, identitas NPSN/NSM tepercaya, alamat + nomor layanan jelas di beranda & footer, seksi Sambutan & Visi-Misi terhubung rapi |
| **3. Murid Aktif** | Mengakses Kartu Pelajar/Layanan izin siswa (`/page/layanan`), unduh dokumen (`/page/unduhan`), info kegiatan & pengumuman | Drawer HP tidak punya search; halaman Layanan & Unduhan terasa seperti situs lain yang terpisah (biru vs hijau); tabel unduhan sempit di HP | Mobile-first Layanan (SALAM MANDA) & Unduhan bertema senada, pencarian global langsung di drawer HP & desktop, kartu mobile tanpa tabel sempit |
| **4. Guru & Pegawai** | Mengakses portal terkait (`RDM`, `Elearning`, `LKH`, `Perpustakaan`), publikasi berita & arsip dokumen madrasah | Tautan Website Terkait tersembunyi di kotak footer yang kurang menonjol; tombol `Login Admin` terpotong di laptop `1280px`/`1366px` | Header proporsional tidak terpotong; bagian "Ekosistem Digital & Layanan" memaparkan layanan & tautan portal dengan jelas; footer berstruktur penuh |
| **5. Alumni** | Melihat kabar terbaru madrasah, agenda kegiatan alumni/reuni, legalisir online (`/page/izin-legalisir-online`) | Menu `Alumni` mengarah ke berita kegiatan tanpa konteks pengantar di halaman layanan legalisir/surat | Konsistensi breadcrumb & navigasi silang antara Berita Kegiatan dan Layanan Legalisir Online |
| **6. Masyarakat Umum / Instansi** | Mengirim surat/izin penelitian/sosialisasi/magang, buku tamu, pengaduan masyarakat, membaca profil resmi | Formulir kontak & layanan terasa kurang resmi akibat ikon campur aduk dan warna biru tidak serasi dengan logo madrasah | Visual institusional editorial yang berwibawa, alur navigasi layanan terkelompok (`Layanan Siswa`, `Layanan Umum & Alumni`, `Pusat Unduhan`) |
| **7. Pengunjung Mobile (Mayoritas)** | Membaca berita, galeri, jadwal PPDB, mengunduh berkas dengan satu tangan tanpa zoom/scroll samping | Top bar terpotong; tidak ada search di mobile; tombol share galeri hanya muncul via `:hover`; `aspect-video` memotong wajah/poster; tabel unduhan padat | Header mobile ringkas (`>=44px` touch target), drawer lengkap dengan pencarian, kartu berita & galeri sadar-potret, aksi langsung sentuh tanpa hover |

---

## 2. Evaluasi Arsitektur Informasi (IA)

1. **Alur Beranda Terlalu Datar & Terputus:**  
   Saat ini beranda hanya memuat 5 blok longgar: `Hero (gambar saja) → Berita Slider → 4 Ikon QuickLinks + Angka Statistik Polos → Galeri → Kontak+Map → Footer Kotak`. Pengunjung yang baru mengenal MAN 2 Lombok Timur **tidak menemukan**:
   - Identitas singkat, nilai unggul, atau ringkasan Sambutan Kepala Madrasah & Visi-Misi dengan tautan baca lanjut (`/page/sambutan-kepala-madrasah`, `/page/visi-misi`).
   - Pengenalan Layanan Publik Digital (`SALAM MANDA`) dan Pusat Unduhan sebelum scroll ke footer.
   - Sorotan khusus SIMPMB / Penerimaan Murid Baru ketika `ppdb.isActive === true`.
2. **Struktur Navigasi Header & Mobile Drawer:**
   - Desktop nav menampilkan 6 item utama (`Beranda`, `Profil`, `Berita`, `Kartu Pelajar`, `Layanan`, `Alumni`) + ikon upload `.webp` custom + search toggle + `Login Admin`. Karena lebar konten `1200px` terlalu sempit atau gap tidak responsif, item ujung kanan terpotong pada lebar `~1280–1366px`.
   - Submenu `Layanan` di CMS memiliki 9 sub-menu sekaligus (`Izin Pembuatan Surat Keterangan` s.d. `Unduhan`), sehingga dropdown satu kolom menjadi terlalu panjang jika tanpa tata letak grid/panel 2 kolom atau penataan padding yang baik di desktop dan accordion di mobile.
3. **Navigasi Kontekstual Halaman Dalam:**
   - Halaman internal (`/news`, `/gallery`, `/ppdb`, `/page/:slug`) tidak memakai komponen **Breadcrumb** seragam, sehingga pengguna tidak langsung melihat posisi hierarkisnya (*Beranda › Profil › Visi & Misi*).

---

## 3. Audit Visual & Tipografi

1. **Fragmentasi Warna Akut (Hijau vs Biru vs Slate):**
   - Identitas madrasah (logo KEMENAG/MAN 2, top bar) berwarna **Hijau Institusional**, tetapi konfigurasi `tailwind.config.js` menempatkan `primary: '#2563EB'` (biru terang). Akibatnya hampir seluruh komponen berbasis `text-primary` dan `bg-primary` berubah menjadi biru, ditambah halaman `LayananPage` memakai gradien biru-indigo dan `PublicDownloadsPage` memakai slate-biru gelap `#131b2e`.
2. **Ketidakselarasan Tipografi:**
   - `index.html` memuat `Space Grotesk` (gaya tech/startup) dan `Inter`. `PublicDownloadsPage` memuat lagi `Work Sans`, `JetBrains Mono`, dan `Material Symbols`. Standar baru memusatkan seluruh situs publik ke **Plus Jakarta Sans** (heading berwibawa & humanis) + **Inter** (bacaan panjang tajam) tanpa membebani browser font ekstra.
3. **Kontras & Framing Fotografi:**
   - Gambar vertikal di `NewsSection` & `GallerySection` menggunakan `object-cover` default (`50% 50%`), memotong kepala siswa/teks poster. Perlu strategi framing cerdas (`object-top` / `object-[50%_22%]` pada thumbnail berita & poster serta proporsi kartu editorial yang nyaman).

---

## 4. Audit Konten & Kebersihan Data

- **Kewajiban Integritas Data:** Tidak boleh menambahkan angka statistik buatan atau klaim prestasi fiktif. Seluruh angka statistik tetap bersumber langsung dari `/admin-api/public/stats` (`367` Siswa, `55` GTK, `24` Rombel, `13` Berita, ditambah Akreditasi `A` dan Tahun Berdiri `2003` dari `/public/settings`).
- **Pembersihan Konten Sisa Template:**
  - Hapus 100% fallback gambar Unsplash eksternal dan judul Inggris (`Science Fair 2025`, `Basketball Championship`) di `NewsSection.tsx` & `GallerySection.tsx`. Ganti dengan empty-state editorial bersih bila CMS kosong.
  - Terjemahkan/sesuaikan `FeaturesSection.tsx` ke konteks kelembagaan MAN 2 Lombok Timur berbahasa Indonesia baku agar halaman JSON CMS tetap selaras.
  - Perbaiki fallback `Footer.tsx` agar tidak pernah menampilkan `"Jln. Pendidikan No. 1, Selong"` / `"0376-21xxx"` dan gunakan ikon resmi YouTube/SVG yang tepat.

---

## 5. Audit SEO & Performa

1. **Meta & Structured Data (`SEO.tsx`):**
   - `EducationalOrganization` schema sudah tersedia, namun URL default logo/OG sebaiknya dipastikan valid, serta pada `NewsDetailPage` atribut `author` & `publishedTime` di `NewsArticle` schema masih hardcode `'Admin MAN 2'` padahal data artikel memiliki field `author` & `publishDate`.
2. **Preload & Console Warning:**
   - `index.html` men-preload `/Gambar%20Langit%20manda.webp` meski animasi Hero bernilai `"false"`. Mengganti atau menghapus preload aset non-aktif menghilangkan warning Chrome *"preloaded but not used"* sekaligus menghemat initial load di mobile.
   - Menghapus `ui-avatars.com` di `NewsPage` menghilangkan request pihak ketiga eksternal yang tidak perlu dan menggantinya dengan inisial avatar lokal berdesain hijau institusional.
3. **Kestabilan Rendering:**
   - Mengganti `Math.random()` di render loop `HeroSection` dan pengacakan di `useMemo` `NewsDetailPage` dengan nilai deterministik untuk menghindari mismatch/re-paint saat re-render.
