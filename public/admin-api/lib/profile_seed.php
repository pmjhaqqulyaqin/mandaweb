<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_default_profile_pages(): array
{
    $sambutanHtml = <<<'HTML'
<p><em>Assalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>
<p>Puji dan syukur senantiasa kita panjatkan ke hadirat Allah SWT atas segala limpahan rahmat, taufik, dan hidayah-Nya. Shalawat serta salam semoga selalu tercurah kepada junjungan kita Nabi Besar Muhammad SAW beserta keluarga, sahabat, dan seluruh pengikut beliau hingga akhir zaman.</p>
<p>Selamat datang di website resmi <strong>MAN 2 Lombok Timur</strong> (<code>mandualotim.sch.id</code>). Kehadiran portal publik madrasah ini merupakan wujud komitmen kami dalam menghadirkan layanan informasi pendidikan yang terbuka, akurat, cepat, dan mudah diakses oleh peserta didik, orang tua/wali, alumni, instansi mitra, serta masyarakat luas.</p>
<blockquote>
<p>"Prestasi akademik dan nonakademik adalah ikhtiar bersama, namun akhlakul karimah, kejujuran, serta kesiapan menghadapi era digital adalah fondasi utama lulusan madrasah yang berdaya saing."</p>
</blockquote>
<p>Berlokasi strategis di Kecamatan Wanasaba, Kabupaten Lombok Timur, MAN 2 Lombok Timur terus berupaya mengembangkan mutu pembelajaran berbasis sains, keagamaan, keterampilan, serta transformasi digital madrasah. Melalui sinergi antara pendidik, tenaga kependidikan, komite madrasah, dan seluruh pemangku kepentingan, kami berkomitmen melahirkan generasi muda yang unggul dalam ilmu pengetahuan sekaligus kokoh dalam keimanan dan ketakwaan.</p>
<p>Kami menyadari bahwa kritik, saran, dan masukan konstruktif sangat berarti bagi kemajuan madrasah ini. Mari bersama-sama mewujudkan lingkungan belajar yang inspiratif, aman, dan berprestasi bagi putra-putri bangsa.</p>
<p><em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>
<div class="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
<strong>Catatan Redaksi:</strong> Teks sambutan ini adalah templat resmi awal dan dapat disesuaikan dengan nama serta naskah lengkap Kepala Madrasah melalui menu <strong>Dashboard &rarr; Halaman Dinamis</strong>.
</div>
HTML;

    $visiMisiHtml = <<<'HTML'
<h2>Visi Madrasah</h2>
<blockquote>
<p><strong>"Terwujudnya Insan Madrasah yang Beriman, Bertakwa, Berakhlak Mulia, Unggul dalam Prestasi Akademik dan Nonakademik, serta Adaptif terhadap Perkembangan Ilmu Pengetahuan dan Teknologi."</strong></p>
</blockquote>

<h2>Misi Madrasah</h2>
<ol>
<li><strong>Penguatan Karakter &amp; Nilai Islami:</strong> Menanamkan nilai-nilai keimanan, ketakwaan, moderasi beragama, serta pembiasaan akhlakul karimah dalam kehidupan sehari-hari di lingkungan madrasah.</li>
<li><strong>Peningkatan Mutu Pembelajaran:</strong> Menyelenggarakan proses pembelajaran aktif, kreatif, inovatif, dan berbasis literasi serta numerasi guna mencapai standar kompetensi lulusan berpredikat <strong>Akreditasi A</strong>.</li>
<li><strong>Pengembangan Prestasi &amp; Bakat Siswa:</strong> Membina potensi akademik (olimpiade sains, riset, bahasa) dan nonakademik (olahraga, seni, kepemimpinan OSIM, serta ekstrakurikuler) secara berkesinambungan.</li>
<li><strong>Transformasi Digital Madrasah:</strong> Memanfaatkan teknologi informasi secara sehat dan produktif untuk transparansi informasi publik, literasi digital, serta peningkatan kualitas tata kelola madrasah.</li>
<li><strong>Kemitraan &amp; Pelayanan Prima:</strong> Membangun sinergi harmonis dengan orang tua, alumni, masyarakat, perguruan tinggi, dan instansi terkait melalui pelayanan yang ramah, tertib, dan akuntabel.</li>
</ol>

<h2>Tujuan Strategis</h2>
<ul>
<li>Mewujudkan iklim belajar yang kondusif, inklusif, aman, dan berbudaya lingkungan.</li>
<li>Mengantarkan lulusan MAN 2 Lombok Timur agar kompetitif melanjutkan pendidikan ke perguruan tinggi negeri/swasta terbaik maupun berkontribusi di tengah masyarakat.</li>
<li>Menjaga capaian budaya disiplin dan tanggung jawab seluruh warga madrasah.</li>
</ul>

<div class="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
<strong>Catatan Redaksi:</strong> Sesuaikan butir Visi, Misi, dan Tujuan agar selaras persis dengan dokumen Kurikulum Operasional Madrasah / SK resmi melalui <strong>Dashboard &rarr; Halaman Dinamis</strong>.
</div>
HTML;

    $sejarahHtml = <<<'HTML'
<h2>Sejarah Singkat MAN 2 Lombok Timur</h2>
<p><strong>Madrasah Aliyah Negeri (MAN) 2 Lombok Timur</strong> merupakan satuan pendidikan menengah keagamaan negeri di bawah naungan Kementerian Agama Republik Indonesia Kabupaten Lombok Timur, Provinsi Nusa Tenggara Barat. Berdiri secara resmi sejak tahun <strong>2003</strong>, madrasah ini hadir untuk menjawab kebutuhan masyarakat Kecamatan Wanasaba dan wilayah sekitarnya akan pendidikan setingkat SLTA yang memadukan penguasaan ilmu pengetahuan umum dan pendalaman nilai-nilai keislaman.</p>
<p>Seiring perjalanan waktu, MAN 2 Lombok Timur terus bertumbuh baik dari sisi sarana prasarana, jumlah rombongan belajar, kualitas tenaga pendidik, maupun capaian prestasi peserta didik di tingkat kabupaten, provinsi, hingga nasional—termasuk pencapaian peringkat <strong>Akreditasi A</strong> sebagai bukti mutu penyelenggaraan pendidikan.</p>
<p>Berlokasi di <strong>Jl. Desa Beririjarak, Kecamatan Wanasaba, Kabupaten Lombok Timur (Kode Pos 83651)</strong>, MAN 2 Lombok Timur senantiasa beradaptasi dengan tuntutan zaman melalui penguatan literasi, pembinaan olimpiade sains dan bahasa, kegiatan keagamaan rutin, serta pemanfaatan teknologi informasi bagi warga madrasah dan masyarakat umum.</p>

<h2>Identitas Pokok Madrasah</h2>
<table>
<thead>
<tr>
<th>Atribut</th>
<th>Keterangan</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Nama Resmi</strong></td>
<td>Madrasah Aliyah Negeri (MAN) 2 Lombok Timur</td>
</tr>
<tr>
<td><strong>NPSN / NSM</strong></td>
<td>50222603 / 13031137982364</td>
</tr>
<tr>
<td><strong>Tahun Berdiri</strong></td>
<td>2003</td>
</tr>
<tr>
<td><strong>Akreditasi</strong></td>
<td>A</td>
</tr>
<tr>
<td><strong>Alamat</strong></td>
<td>Jl. Desa Beririjarak, Kec. Wanasaba, Kab. Lombok Timur, NTB 83651</td>
</tr>
</tbody>
</table>

<div class="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
<strong>Catatan Redaksi:</strong> Anda dapat menambahkan kronologi pendirian, nama para kepala madrasah terdahulu, serta SK penetapan historis melalui menu <strong>Dashboard &rarr; Halaman Dinamis</strong>.
</div>
HTML;

    $pengembangHtml = <<<'HTML'
<h2>Tim Pengembang &amp; Pengelola Website Resmi</h2>
<p>Website resmi publik <strong>MAN 2 Lombok Timur</strong> (<code>https://mandualotim.sch.id</code>) dikembangkan dan dikelola oleh <strong>Tim Humas &amp; IT MAN 2 Lombok Timur</strong> (<em>Humas Mandualotim</em>) sebagai kanal informasi resmi madrasah yang mandiri, cepat, responsif, dan aman.</p>

<h3>Peran &amp; Tanggung Jawab</h3>
<ul>
<li><strong>Tim Kehumasan &amp; Publikasi (Humas Mandualotim):</strong> Menyusun berita kegiatan, dokumentasi prestasi siswa, publikasi agenda resmi madrasah, informasi PMB/PPDB, serta pengelolaan dokumen unduhan publik.</li>
<li><strong>Tim Pengembang &amp; Keamanan Sistem IT:</strong> Memelihara arsitektur portal publik mandiri yang terisolasi dari sistem administrasi internal, melakukan pembaruan keamanan berkala, serta menjaga ketersediaan layanan informasi madrasah.</li>
<li><strong>Kontributor Dewan Guru &amp; OSIM:</strong> Menyalurkan liputan kegiatan akademik, ekstrakurikuler, karya siswa, dan pengumuman pembelajaran.</li>
</ul>

<h3>Standar Arsitektur &amp; Keamanan Portal</h3>
<p>Portal publik ini berjalan secara independen dengan manajemen konten (CMS) mandiri untuk Berita, Galeri Kegiatan, Halaman Profil, Pusat Unduhan, dan Informasi PMB, sehingga akses pengunjung publik tetap ringan, stabil, dan terjaga keamanannya.</p>

<h3>Kontak Pengelola &amp; Masukan</h3>
<p>Apabila menemukan kendala teknis tampilan, kesalahan penulisan informasi, atau memiliki masukan pengembangan konten website madrasah, silakan kirim pesan melalui halaman <a href="/#contact">Kontak Website</a> atau hubungi nomor layanan informasi madrasah di <strong>081805241858</strong>.</p>

<div class="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
<strong>Catatan Redaksi:</strong> Silakan tambahkan susunan nama tim redaksi/IT lengkap melalui menu <strong>Dashboard &rarr; Halaman Dinamis</strong>.
</div>
HTML;

    return [
        [
            'id' => '91a0f3b1-1111-4000-8000-000000000001',
            'slug' => 'sambutan-kepala-madrasah',
            'title' => 'Sambutan Kepala Madrasah',
            'meta_description' => 'Sambutan resmi Kepala MAN 2 Lombok Timur mengenai komitmen mutu pendidikan, akhlak mulia, dan keterbukaan informasi madrasah.',
            'cover_image' => '/hero-building.webp',
            'content' => $sambutanHtml,
        ],
        [
            'id' => '91a0f3b1-1111-4000-8000-000000000002',
            'slug' => 'visi-misi',
            'title' => 'Visi & Misi Madrasah',
            'meta_description' => 'Visi, Misi, dan Tujuan Strategis MAN 2 Lombok Timur dalam mewujudkan generasi beriman, berakhlak mulia, dan berprestasi.',
            'cover_image' => '/hero-building.webp',
            'content' => $visiMisiHtml,
        ],
        [
            'id' => '91a0f3b1-1111-4000-8000-000000000003',
            'slug' => 'sejarah',
            'title' => 'Sejarah MAN 2 Lombok Timur',
            'meta_description' => 'Sejarah singkat pendirian dan perkembangan MAN 2 Lombok Timur sejak tahun 2003 di Kecamatan Wanasaba, Lombok Timur.',
            'cover_image' => '/hero-building.webp',
            'content' => $sejarahHtml,
        ],
        [
            'id' => '91a0f3b1-1111-4000-8000-000000000004',
            'slug' => 'tim-pengembang',
            'title' => 'Tim Pengembang Website',
            'meta_description' => 'Profil Tim Humas dan IT pengembang portal informasi publik resmi MAN 2 Lombok Timur.',
            'cover_image' => '/hero-building.webp',
            'content' => $pengembangHtml,
        ],
    ];
}

function mw_map_profile_menu_url(string $id, string $label, string $currentUrl): string
{
    if (trim($currentUrl) !== '#' && trim($currentUrl) !== '') {
        return $currentUrl;
    }

    $lower = strtolower(trim($label));
    if ($id === '071d5cff-e233-49bf-9b84-3418443f77ce' || str_contains($lower, 'sambutan')) {
        return '/page/sambutan-kepala-madrasah';
    }
    if ($id === '153e7d11-c638-41e2-8796-2c88def59243' || str_contains($lower, 'visi')) {
        return '/page/visi-misi';
    }
    if ($id === 'c0725f92-f161-4fe0-890e-947b50dfc7ed' || $lower === 'sejarah' || str_contains($lower, 'sejarah')) {
        return '/page/sejarah';
    }
    if ($id === '2ee13e49-6a35-422f-8bc0-b6d29d4d8f05' || str_contains($lower, 'pengembang')) {
        return '/page/tim-pengembang';
    }

    return $currentUrl;
}

function mw_seed_default_profile_pages(PDO $pdo, string $now): void
{
    $stmtPage = $pdo->prepare(
        "INSERT OR IGNORE INTO site_pages (id, slug, title, meta_description, cover_image, content, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Published', ?, ?)"
    );
    foreach (mw_default_profile_pages() as $page) {
        $stmtPage->execute([
            $page['id'],
            $page['slug'],
            $page['title'],
            $page['meta_description'],
            $page['cover_image'],
            $page['content'],
            $now,
            $now,
        ]);
    }
}

function mw_seed_alumni_cms_page(PDO $pdo, string $now): void
{
    $alumniHtml = <<<'HTML'
<h2>Tentang Keluarga Besar Alumni MAN 2 Lombok Timur</h2>
<p>Keluarga Besar Alumni MAN 2 Lombok Timur merupakan wadah silaturahmi, pertukaran gagasan, dan kontribusi nyata para lulusan lintas angkatan sejak berdirinya madrasah di Kecamatan Wanasaba, Kabupaten Lombok Timur.</p>
<p>Sejak menapaki jenjang pendidikan menengah di madrasah ini, para alumni membawa nilai keislaman, integritas keilmuan, dan kepedulian sosial ke perguruan tinggi, dunia usaha, lembaga pemerintahan, masyarakat, dan ruang pengabdian masing-masing.</p>
<div class="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
<strong>Catatan Redaksi:</strong> Narasi pengantar halaman Alumni ini dikelola melalui <strong>Dashboard &rarr; Halaman Dinamis</strong> (slug <code>alumni-profil</code>). Tim Humas dapat menyunting paragraf pengenalan, daftar agenda temu alumni, atau menuliskan profil alumni terverifikasi yang telah disetujui publikasinya.
</div>
HTML;

    $stmt = $pdo->prepare(
        "INSERT OR IGNORE INTO site_pages (id, slug, title, meta_description, cover_image, content, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, NULL, ?, 'Published', ?, ?)"
    );
    $stmt->execute([
        mw_uuid_v4(),
        'alumni-profil',
        'Profil & Pengelolaan Konten Alumni MAN 2 Lombok Timur',
        'Informasi profil keluarga besar alumni, jejaring kontribusi, dan agenda temu alumni MAN 2 Lombok Timur.',
        $alumniHtml,
        $now,
        $now,
    ]);
}

function mw_run_one_time_migrations(PDO $pdo): void
{
    $migrationId1 = '2026_12_02_profile_pages_and_cleanup_v1';
    $check1 = $pdo->prepare('SELECT 1 FROM site_migrations WHERE id = ? LIMIT 1');
    $check1->execute([$migrationId1]);
    if (!$check1->fetchColumn()) {
        $now = mw_now_iso();
        $pdo->beginTransaction();
        try {
            // 1. Seed 4 official Profile pages if not yet created
            mw_seed_default_profile_pages($pdo, $now);

            // 2. Link the 4 '#' Profil submenus to their new /page/:slug routes
            $menuTargets = [
                ['id' => '071d5cff-e233-49bf-9b84-3418443f77ce', 'pattern' => '%sambutan%', 'url' => '/page/sambutan-kepala-madrasah'],
                ['id' => '153e7d11-c638-41e2-8796-2c88def59243', 'pattern' => '%visi%', 'url' => '/page/visi-misi'],
                ['id' => 'c0725f92-f161-4fe0-890e-947b50dfc7ed', 'pattern' => '%sejarah%', 'url' => '/page/sejarah'],
                ['id' => '2ee13e49-6a35-422f-8bc0-b6d29d4d8f05', 'pattern' => '%pengembang%', 'url' => '/page/tim-pengembang'],
            ];
            $stmtUpdMenu = $pdo->prepare(
                "UPDATE site_menus SET url = ?, updated_at = ? WHERE url = '#' AND (id = ? OR LOWER(label) LIKE ?)"
            );
            foreach ($menuTargets as $mt) {
                $stmtUpdMenu->execute([$mt['url'], $now, $mt['id'], $mt['pattern']]);
            }

            // 3. Remove dead 404 legacy mandalotim.sch.id icon URLs from menus
            $pdo->prepare(
                "UPDATE site_menus SET icon = NULL, updated_at = ? WHERE icon LIKE 'https://mandalotim.sch.id/%' OR icon LIKE 'http://mandalotim.sch.id/%'"
            )->execute([$now]);

            // 4. Option B: Replace dead 404 external image on news 01b32fea with local /hero-building.webp
            $deadImgUrl = 'https://mandalotim.sch.id/uploads/img_69c1410a936394.62849061.jpg';
            $pdo->prepare(
                "UPDATE site_news
                 SET image_url = CASE WHEN image_url = ? THEN '/hero-building.webp' ELSE image_url END,
                     content = REPLACE(content, ?, '/hero-building.webp'),
                     updated_at = ?
                 WHERE id = '01b32fea-c51c-4bc6-9816-ddd2ad632731' OR image_url = ? OR content LIKE ?"
            )->execute([$deadImgUrl, $deadImgUrl, $now, $deadImgUrl, '%' . $deadImgUrl . '%']);

            $pdo->prepare('INSERT INTO site_migrations (id, applied_at) VALUES (?, ?)')->execute([$migrationId1, $now]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    $migrationId2 = '2026_12_17_alumni_menu_and_cms_v1';
    $check2 = $pdo->prepare('SELECT 1 FROM site_migrations WHERE id = ? LIMIT 1');
    $check2->execute([$migrationId2]);
    if (!$check2->fetchColumn()) {
        $now = mw_now_iso();
        $pdo->beginTransaction();
        try {
            mw_seed_alumni_cms_page($pdo, $now);

            // Point dedicated Alumni menu (previously routed to /news?kategori=Kegiatan or legacy paths) to /alumni
            $pdo->prepare(
                "UPDATE site_menus
                 SET url = '/alumni', updated_at = ?
                 WHERE (id = '51fe3443-d9be-4b30-bdbe-36fdc048c9cd' OR LOWER(label) = 'alumni')
                   AND (url = '/news?kategori=Kegiatan' OR url = '#' OR url = '/alumni-public' OR url = '')"
            )->execute([$now]);

            // Remap any stray /alumni-public links inside site_menus
            $pdo->prepare(
                "UPDATE site_menus SET url = '/alumni', updated_at = ? WHERE url LIKE '%/alumni-public%'"
            )->execute([$now]);

            $pdo->prepare('INSERT INTO site_migrations (id, applied_at) VALUES (?, ?)')->execute([$migrationId2, $now]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    $migrationId3 = '2026_12_17_achievements_showcase_v1';
    $check3 = $pdo->prepare('SELECT 1 FROM site_migrations WHERE id = ? LIMIT 1');
    $check3->execute([$migrationId3]);
    if (!$check3->fetchColumn()) {
        $now = mw_now_iso();
        $pdo->beginTransaction();
        try {
            mw_seed_existing_achievements_v1($pdo, $now);
            $pdo->prepare('INSERT INTO site_migrations (id, applied_at) VALUES (?, ?)')->execute([$migrationId3, $now]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }
}

function mw_seed_existing_achievements_v1(PDO $pdo, string $now): void
{
    $existingCount = (int)$pdo->query('SELECT COUNT(*) FROM site_achievements')->fetchColumn();
    if ($existingCount > 0) {
        return;
    }

    $findGallery = static function (PDO $pdo, string $id, string $titlePattern): ?array {
        $stmt = $pdo->prepare(
            'SELECT id, title, description, url, category, created_at FROM site_gallery WHERE id = ? OR LOWER(title) LIKE ? LIMIT 1'
        );
        $stmt->execute([$id, $titlePattern]);
        $row = $stmt->fetch();
        return $row ?: null;
    };

    $insertStmt = $pdo->prepare(
        'INSERT OR IGNORE INTO site_achievements (
            id, slug, title, competition_name, category, level, year, rank_award,
            participant_name, participant_class, organizer, coach_name, event_date, location,
            summary, story_content, cover_image, gallery_images, news_id, is_featured, status,
            created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );

    $galleryToTag = [];

    // 1. OMI Fisika Kabupaten (combine existing published news + existing gallery photo without duplicating news)
    $omiNewsStmt = $pdo->prepare(
        "SELECT id, title, excerpt, content, image_url, publish_date FROM site_news WHERE id = ? OR LOWER(title) LIKE '%omi fisika%' LIMIT 1"
    );
    $omiNewsStmt->execute(['0770dd67-0e0b-48c8-bce8-b0f16e865bcc']);
    $omiNews = $omiNewsStmt->fetch() ?: null;
    $omiGal = $findGallery($pdo, 'c91a0100-9583-4777-88fd-f2ac47ffac71', '%juara 3 omi%');
    if ($omiNews || $omiGal) {
        $cover = !empty($omiNews['image_url']) ? (string)$omiNews['image_url'] : (string)($omiGal['url'] ?? '');
        $galImgs = [];
        if ($omiGal && !empty($omiGal['url'])) {
            $galImgs[] = [
                'url' => (string)$omiGal['url'],
                'caption' => trim((string)($omiGal['description'] ?? '')) ?: (string)$omiGal['title'],
            ];
            $galleryToTag[] = (string)$omiGal['id'];
        }
        $pubDate = !empty($omiNews['publish_date']) ? substr((string)$omiNews['publish_date'], 0, 10) : substr((string)($omiGal['created_at'] ?? $now), 0, 10);
        $yearVal = (int)substr($pubDate, 0, 4) ?: (int)date('Y');
        $summaryText = trim((string)($omiNews['excerpt'] ?? '')) ?: trim((string)($omiGal['description'] ?? ''));

        $insertStmt->execute([
            mw_uuid_v4(),
            'juara-3-omi-fisika-kabupaten-' . $yearVal,
            'Raih Juara 3 OMI Fisika Kabupaten',
            'Olimpiade Madrasah Indonesia (OMI) Fisika',
            'Akademik & Sains',
            'Kabupaten/Kota',
            $yearVal,
            'Juara 3',
            'L. Alvin Adi Winata',
            'XII IPA',
            '',
            'Bapak Saiful, S.Pd.',
            $pubDate,
            'Kabupaten Lombok Timur',
            mb_substr($summaryText, 0, 380, 'UTF-8'),
            '<p>' . htmlspecialchars($summaryText, ENT_QUOTES, 'UTF-8') . '</p>',
            $cover,
            json_encode($galImgs, JSON_UNESCAPED_SLASHES),
            $omiNews ? (string)$omiNews['id'] : null,
            1,
            'Published',
            $now,
            $now,
        ]);
    }

    // 2. Juara 1 Olimpiade Bahasa Arab (from existing gallery item)
    $obaGal = $findGallery($pdo, 'd984800d-a0fe-4db3-a0cd-f678cb5b176f', '%olimpiade bahasa arab%');
    if ($obaGal) {
        $galleryToTag[] = (string)$obaGal['id'];
        $desc = trim((string)($obaGal['description'] ?? '')) ?: (string)$obaGal['title'];
        $y = (int)substr((string)($obaGal['created_at'] ?? $now), 0, 4) ?: (int)date('Y');
        $insertStmt->execute([
            mw_uuid_v4(),
            'juara-1-olimpiade-bahasa-arab',
            (string)$obaGal['title'],
            'Olimpiade Bahasa Arab',
            'Seni & Bahasa',
            '',
            $y,
            'Juara 1',
            '',
            '',
            '',
            '',
            substr((string)($obaGal['created_at'] ?? $now), 0, 10),
            '',
            mb_substr($desc, 0, 380, 'UTF-8'),
            '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>',
            (string)$obaGal['url'],
            json_encode([['url' => (string)$obaGal['url'], 'caption' => $desc]], JSON_UNESCAPED_SLASHES),
            null,
            0,
            'Published',
            $now,
            $now,
        ]);
    }

    // 3. Perwakilan Porprov Cabang Sepakbola (from existing gallery item)
    $porprovGal = $findGallery($pdo, 'd52e1891-5e63-412c-9c89-99a12505a328', '%porprov%');
    if ($porprovGal) {
        $galleryToTag[] = (string)$porprovGal['id'];
        $desc = trim((string)($porprovGal['description'] ?? '')) ?: (string)$porprovGal['title'];
        $y = (int)substr((string)($porprovGal['created_at'] ?? $now), 0, 4) ?: (int)date('Y');
        $insertStmt->execute([
            mw_uuid_v4(),
            'perwakilan-porprov-cabang-sepakbola',
            (string)$porprovGal['title'],
            'PORPROV Cabang Sepak Bola',
            'Olahraga',
            'Provinsi',
            $y,
            'Kontingen Kabupaten Lombok Timur',
            'Muh. Alif Arzanwadi',
            'Kelas X-3',
            '',
            '',
            substr((string)($porprovGal['created_at'] ?? $now), 0, 10),
            'Kabupaten Lombok Timur',
            mb_substr($desc, 0, 380, 'UTF-8'),
            '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>',
            (string)$porprovGal['url'],
            json_encode([['url' => (string)$porprovGal['url'], 'caption' => $desc]], JSON_UNESCAPED_SLASHES),
            null,
            0,
            'Published',
            $now,
            $now,
        ]);
    }

    // 4. Lulus Jalur Prestasi SNBP & SPAN PTKIN
    $jalurGal = $findGallery($pdo, '954d3cf7-8e4f-4403-b674-58cdca5c331c', '%lulus jalur prestasi%');
    if ($jalurGal) {
        $galleryToTag[] = (string)$jalurGal['id'];
        $desc = trim((string)($jalurGal['description'] ?? '')) ?: (string)$jalurGal['title'];
        $y = (int)substr((string)($jalurGal['created_at'] ?? $now), 0, 4) ?: (int)date('Y');
        $insertStmt->execute([
            mw_uuid_v4(),
            'lulus-jalur-prestasi-snbp-span-ptkin',
            (string)$jalurGal['title'],
            'Seleksi Nasional Jalur Prestasi (SNBP & SPAN-PTKIN)',
            'Kelulusan PTN',
            'Nasional',
            $y,
            'Lulus Jalur Prestasi',
            '',
            '',
            '',
            '',
            substr((string)($jalurGal['created_at'] ?? $now), 0, 10),
            '',
            mb_substr($desc, 0, 380, 'UTF-8'),
            '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>',
            (string)$jalurGal['url'],
            json_encode([['url' => (string)$jalurGal['url'], 'caption' => $desc]], JSON_UNESCAPED_SLASHES),
            null,
            0,
            'Published',
            $now,
            $now,
        ]);
    }

    // 5. Siswa Lulus SNBP
    $snbpGal = $findGallery($pdo, 'ee10c912-87f6-46a1-93c3-a56e20618d17', '%lulus snbp%');
    if ($snbpGal) {
        $galleryToTag[] = (string)$snbpGal['id'];
        $desc = trim((string)($snbpGal['description'] ?? '')) ?: (string)$snbpGal['title'];
        $y = (int)substr((string)($snbpGal['created_at'] ?? $now), 0, 4) ?: (int)date('Y');
        $insertStmt->execute([
            mw_uuid_v4(),
            'siswa-lulus-snbp',
            (string)$snbpGal['title'],
            'Seleksi Nasional Berdasarkan Prestasi (SNBP)',
            'Kelulusan PTN',
            'Nasional',
            $y,
            'Diterima PTN Jalur Prestasi',
            '',
            '',
            '',
            '',
            substr((string)($snbpGal['created_at'] ?? $now), 0, 10),
            '',
            mb_substr($desc, 0, 380, 'UTF-8'),
            '<p>' . htmlspecialchars($desc, ENT_QUOTES, 'UTF-8') . '</p>',
            (string)$snbpGal['url'],
            json_encode([['url' => (string)$snbpGal['url'], 'caption' => $desc]], JSON_UNESCAPED_SLASHES),
            null,
            0,
            'Published',
            $now,
            $now,
        ]);
    }

    // Tag imported achievement photos in site_gallery as 'Prestasi' when still 'General'
    if (!empty($galleryToTag)) {
        $placeholders = implode(',', array_fill(0, count($galleryToTag), '?'));
        $params = array_merge([$now], $galleryToTag);
        $pdo->prepare(
            "UPDATE site_gallery SET category = 'Prestasi', updated_at = ? WHERE id IN ($placeholders) AND (category = 'General' OR category = '')"
        )->execute($params);
    }
}
