# Arah Desain & Design System Website Publik MAN 2 Lombok Timur

**Prinsip Utama:** `MODERN INSTITUTIONAL WEBSITE + EDITORIAL DESIGN + ORGANIC MODERN + AUTHENTIC PHOTOGRAPHY`  
Website publik menampilkan wibawa madrasah negeri yang modern, bersih, ramah bagi calon murid dan orang tua, berbasis foto autentik MAN 2 Lombok Timur, dengan keterbacaan WCAG 2.2 AA pada seluruh perangkat.

---

## 1. Sistem Warna (Green Institutional Design Tokens)

Seluruh warna didefinisikan secara terpusat melalui CSS Custom Properties di `src/index.css` (dibatasi aman agar tidak memengaruhi kelas `.mw-admin-canvas*` milik dashboard admin) dan dipetakan pada `tailwind.config.js`:

| Token | Hex | Peran Penggunaan | Catatan Kontras (WCAG 2.2 AA) |
|---|---|---|---|
| `--manda-primary` | `#145C3B` | Warna identitas utama: tombol primer, navbar CTA, footer gelap, aksen institusional, heading highlight | Putih `#FFFFFF` di atas `#145C3B` memiliki rasio kontras **7.77:1** (lolos AAA teks normal) |
| `--manda-primary-dark` | `#0E442B` | Hover state tombol primer, gradasi kedalaman hero scrim & footer bottom | Rasio terhadap `#FFFFFF` **> 10:1** |
| `--manda-secondary` | `#26764F` | Aksen sekunder, border aktif, tombol/ikon sekunder, badge aksen | Putih di atas `#26764F` = **5.48:1** (lolos AA) |
| `--manda-surface-tint` | `#E8F1EA` | Permukaan lembut kartu sorotan, badge kategori ringan, latar blok informasi | `#145C3B` di atas `#E8F1EA` = **6.8:1** |
| `--manda-bg-white` | `#FFFFFF` | Permukaan kartu utama, modal, navigasi sticky | Kontras dasar tertinggi |
| `--manda-bg-warm` | `#F6F7F2` | Permukaan latar alternatif section editorial (*Warm Off-White*) sehingga halaman terasa hangat & organis | Mengurangi silau layar dibanding `#F8FAFC` dingin |
| `--manda-ink` | `#26352D` | Teks utama, judul H1–H4 (*Charcoal*) | Di atas `#FFFFFF` = **12.5:1**; di atas `#F6F7F2` = **11.6:1** |
| `--manda-muted` | `#68736C` | Teks meta, tanggal, caption (*Muted Gray*) — pakai `#525E57` untuk teks kecil di atas `#E8F1EA` agar lolos 4.5:1 | Dipastikan >= 4.5:1 pada label kecil |
| `--manda-border` | `#DDE5DF` | Hairline border Swiss grid, divider halus | Netral selaras hijau lembut |
| `--manda-accent-gold` | `#B8860B` / `#D9A441` *(terbatas)* | Hanya untuk penanda minor prestasi/akreditasi yang sudah ada di logo resmi Kemenag/madrasah | Digunakan sangat hemat agar tidak ramai |

> **Aturan Keras:** Dilarang menggunakan biru generik (`#2563EB`, `#3B82F6`, `from-blue-600`), neumorphism berat, maupun glassmorphism seluruh halaman. Efek kaca transparan (`backdrop-blur-md bg-white/85`) hanya dipakai selektif pada elemen overlay (mis. bar kontrol lightbox atau badge mengambang di atas foto Hero).

---

## 2. Tipografi (`Plus Jakarta Sans` + `Inter`)

- **Heading (`font-heading`)**: `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif` — tegas, hangat, modern, cocok untuk tajuk berita editorial & judul kelembagaan.
- **Body & Navigation (`font-sans`)**: `'Inter', system-ui, sans-serif` — sangat tajam pada paragraf panjang berita, profil sejarah, maupun tabel layanan mobile.

### Skala Tipografi Responsif
| Elemen | Mobile (`360px–639px`) | Tablet/Desktop (`>= 1024px`) | Weight / Line-Height |
|---|---|---|---|
| Hero Title (`h1`) | `clamp(1.75rem, 6vw, 2.35rem)` (`28–37px`) | `clamp(2.5rem, 3.8vw, 3.5rem)` (`40–56px`) | `800` / `1.12` |
| Section Title (`h2`) | `1.5rem` (`24px`) | `2.125rem` (`34px`) | `700` / `1.2` |
| Card Heading (`h3`) | `1.0625rem` (`17px`) | `1.25rem` (`20px`) | `700` / `1.3` |
| Body Copy | `0.9375rem` (`15px`) – `1rem` (`16px`) | `1rem` (`16px`) | `400` / `1.65` |
| Meta / Eyebrow | `0.75rem` (`12px`) uppercase `tracking-wider` | `0.8125rem` (`13px`) | `600` / `1.4` |

---

## 3. Sistem Grid, Spasial, & Komponen Inti

1. **Swiss-Inspired Container & Whitespace:**  
   Container utama `max-w-7xl` (`1280px`) dengan padding `px-4 sm:px-6 lg:px-8`. Spasial antar-section konsisten `py-14 sm:py-18 lg:py-20` agar komposisi editorial bernapas tanpa kekosongan berlebihan.
2. **Surface Hierarchy & Border:**  
   Bergantian ritmis `#FFFFFF` dan `#F6F7F2`, menggunakan kartu `rounded-2xl` dengan border halus `#DDE5DF` + bayangan ringan (`0 2px 12px rgba(20, 92, 59, 0.05)`) serta hover lift halus `-translate-y-0.5`.
3. **Framing Fotografi Autentik:**
   - Foto hero memiliki gradient scrim gelap dari kiri-bawah (`linear-gradient(to top, rgba(14, 34, 24, 0.88) 0%, rgba(14, 34, 24, 0.48) 55%, rgba(14, 34, 24, 0.25) 100%)`) agar seluruh teks hero & CTA terbaca tajam tanpa menutupi wajah/bangunan.
   - Thumbnail berita dan kartu galeri menggunakan `object-cover object-[50%_22%]` (berfokus ke bagian atas-tengah) agar foto potret siswa & poster lomba tidak terpotong di bagian kepala atau judul poster.
4. **Komponen Bersama Baru / Ditingkatkan:**
   - `InstitutionalBreadcrumb`: Navigasi hierarkis konsisten di seluruh halaman dalam (`/news`, `/gallery`, `/ppdb`, `/page/:slug`).
   - `PageHero`: Header editorial seragam bernuansa hijau `#145C3B` / `#F6F7F2` untuk seluruh halaman internal agar tidak terlihat seperti situs yang berbeda-beda.
   - `EditorialEmptyState`: Pengganti total placeholder Unsplash & teks fiktif ketika daftar berita/galeri/unduhan dari CMS kosong.
5. **Kebijakan Mode Gelap vs Terang:**  
   Halaman publik menjaga tema terang hangat (`#F6F7F2` & `#FFFFFF`) sebagai wajah utama institusional sambil tetap mendukung mode gelap yang harmonis (`#0F1713` hijau-slate sangat gelap) apabila pengguna menekan tombol tema di menu cepat.
