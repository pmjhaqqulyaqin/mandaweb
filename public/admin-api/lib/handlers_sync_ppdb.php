<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_settings_schema(): array
{
    return [
        'allowed' => [
            'school_name' => 'identity',
            'school_subtitle' => 'identity',
            'address' => 'identity',
            'district_city' => 'identity',
            'province' => 'identity',
            'postal_code' => 'identity',
            'phone' => 'identity',
            'email' => 'identity',
            'npsn' => 'identity',
            'nsm' => 'identity',
            'accreditation' => 'identity',
            'year_established' => 'identity',
            'logo_url' => 'identity',
            'favicon_url' => 'identity',
            'latitude' => 'map',
            'longitude' => 'map',
            'map_embed_url' => 'map',
            'facebook_url' => 'social',
            'instagram_url' => 'social',
            'twitter_url' => 'social',
            'youtube_url' => 'social',
            'tiktok_url' => 'social',
            'whatsapp_number' => 'social',
            'telegram_url' => 'social',
            'related_websites' => 'links',
            'footer_credit_text' => 'footer',
            'hero_animation_enabled' => 'hero',
            'hero_slider_duration' => 'hero',
            'hero_image_1' => 'hero',
            'hero_image_2' => 'hero',
            'hero_image_3' => 'hero',
            'hero_image_4' => 'hero',
            'maintenance_mode' => 'system',
            'maintenance_title' => 'system',
            'maintenance_message' => 'system',
            'maintenance_estimate' => 'system',
            'maintenance_contact_text' => 'system',
            'maintenance_contact_url' => 'system',
            'meta_keywords' => 'system',
            'site_description' => 'system',
            'primary_color' => 'system',
            'allow_guest_contact' => 'system',
            'items_per_page' => 'system',
            'stat_total_siswa' => 'stats',
            'stat_total_gtk' => 'stats',
            'stat_total_rombel' => 'stats',
            'stat_total_berita' => 'stats',
        ],
        'urlKeys' => [
            'facebook_url', 'instagram_url', 'twitter_url', 'youtube_url', 'tiktok_url',
            'hero_image_1', 'hero_image_2', 'hero_image_3', 'hero_image_4', 'maintenance_contact_url',
        ],
        'imageOrDataKeys' => ['logo_url', 'favicon_url'],
    ];
}

function mw_save_settings_map(PDO $pdo, array $items, bool $onlyIfMissing = false): int
{
    $schema = mw_settings_schema();
    $allowedKeys = $schema['allowed'];
    $urlKeys = $schema['urlKeys'];
    $imageOrDataKeys = $schema['imageOrDataKeys'];
    $now = mw_now_iso();

    $existingKeys = [];
    if ($onlyIfMissing) {
        foreach ($pdo->query('SELECT setting_key FROM site_settings')->fetchAll() as $row) {
            $existingKeys[(string)$row['setting_key']] = true;
        }
    }

    $stmt = $pdo->prepare(
        'INSERT INTO site_settings (setting_key, setting_value, setting_group, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, setting_group = excluded.setting_group, updated_at = excluded.updated_at'
    );

    $saved = 0;
    foreach ($items as $k => $val) {
        if (!isset($allowedKeys[$k])) {
            continue;
        }
        if ($onlyIfMissing && isset($existingKeys[$k])) {
            continue;
        }
        if ($val === null) {
            $strVal = '';
        } elseif (is_bool($val)) {
            $strVal = $val ? 'true' : 'false';
        } elseif (is_string($val) || is_numeric($val)) {
            $strVal = trim((string)$val);
        } else {
            continue;
        }

        if ($strVal !== '') {
            if (in_array($k, $imageOrDataKeys, true)) {
                $strVal = mw_validate_image_url_or_data_uri($strVal);
            } elseif ($k === 'map_embed_url') {
                $strVal = mw_clean_map_embed_url($strVal);
            } elseif ($k === 'telegram_url') {
                $strVal = mw_clean_text($strVal, 200);
                if (preg_match('/^(javascript|data|vbscript):/i', $strVal)) {
                    mw_error('Skema URL tidak diizinkan.', 422);
                }
                if (preg_match('/^https?:\/\/app\.mandualotim\.sch\.id(\/|$)/i', $strVal)) {
                    mw_error('Tautan tidak boleh mengarah ke app.mandualotim.sch.id.', 422);
                }
                if (!preg_match('/^(@[a-zA-Z0-9_]{3,}|[+0-9][0-9\s-]{5,24})$/', $strVal)) {
                    $strVal = mw_validate_url($strVal, true);
                }
            } elseif (in_array($k, $urlKeys, true)) {
                $strVal = mw_validate_url($strVal, true);
            } elseif ($k === 'related_websites') {
                $decoded = json_decode($strVal, true);
                if (!is_array($decoded)) {
                    mw_error('Format JSON related_websites tidak valid.', 422);
                }
                $cleanSites = [];
                foreach ($decoded as $site) {
                    if (!is_array($site)) {
                        continue;
                    }
                    $lbl = mw_clean_text($site['label'] ?? '', 80);
                    $sUrl = mw_validate_url((string)($site['url'] ?? ''), true);
                    if ($lbl !== '' && $sUrl !== '') {
                        $cleanSites[] = ['label' => $lbl, 'url' => $sUrl];
                    }
                }
                $strVal = json_encode($cleanSites, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '[]';
            } else {
                $strVal = mw_clean_text($strVal, 4000);
            }
        }

        $stmt->execute([$k, $strVal, $allowedKeys[$k], $now]);
        $saved++;
    }

    return $saved;
}

function mw_sanitize_ppdb_config(array $b): array
{
    $jalurIn = is_array($b['jalur'] ?? null) ? $b['jalur'] : [];
    $jalurOut = [];
    foreach ($jalurIn as $j) {
        if (!is_array($j)) {
            continue;
        }
        $nama = strtoupper(mw_clean_text($j['namaJalur'] ?? '', 40));
        if ($nama === '') {
            continue;
        }
        $jalurOut[] = [
            'id' => mw_clean_text($j['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4(),
            'namaJalur' => $nama,
            'kuota' => max(0, (int)($j['kuota'] ?? 0)),
            'nilaiMinimum' => max(0, min(100, (int)($j['nilaiMinimum'] ?? 0))),
            'jadwalBuka' => mw_clean_text($j['jadwalBuka'] ?? '', 40),
            'jadwalTutup' => mw_clean_text($j['jadwalTutup'] ?? '', 40),
            'persyaratan' => mw_clean_text($j['persyaratan'] ?? '', 1000),
            'deskripsi' => mw_clean_text($j['deskripsi'] ?? '', 600),
            'isActive' => !isset($j['isActive']) || (bool)$j['isActive'],
        ];
    }

    $kontakIn = is_array($b['kontakPanitia'] ?? null) ? $b['kontakPanitia'] : [];
    $kontakOut = [];
    foreach ($kontakIn as $k) {
        if (!is_array($k)) {
            continue;
        }
        $nama = mw_clean_text($k['nama'] ?? '', 100);
        $noHp = mw_clean_text($k['noHp'] ?? '', 30);
        if ($nama !== '' && $noHp !== '') {
            $kontakOut[] = ['nama' => $nama, 'noHp' => $noHp];
        }
    }

    return [
        'id' => mw_clean_text($b['id'] ?? 'default', 64) ?: 'default',
        'tahunAjaran' => mw_clean_text($b['tahunAjaran'] ?? '2026/2027', 30),
        'namaSistem' => mw_clean_text($b['namaSistem'] ?? 'SIMPMB 2026', 60),
        'isActive' => !isset($b['isActive']) || (bool)$b['isActive'],
        'tanggalPengumuman' => mw_clean_text($b['tanggalPengumuman'] ?? '', 40),
        'batasDaftarUlang' => mw_clean_text($b['batasDaftarUlang'] ?? '', 40),
        'nomorSk' => mw_clean_text($b['nomorSk'] ?? '', 80),
        'namaSk' => mw_clean_text($b['namaSk'] ?? '', 250),
        'brosurUrl' => mw_validate_url((string)($b['brosurUrl'] ?? ''), true),
        'jalur' => $jalurOut,
        'kontakPanitia' => $kontakOut,
    ];
}

function mw_handle_ppdb_dashboard(PDO $pdo, array $admin, string $method): void
{
    if ($method === 'GET') {
        $row = $pdo->query("SELECT config_json FROM site_ppdb WHERE id = 'default' LIMIT 1")->fetch();
        $data = $row ? json_decode((string)$row['config_json'], true) : null;
        mw_json($data ?: [
            'tahunAjaran' => '2026/2027',
            'namaSistem' => 'SIMPMB 2026',
            'isActive' => true,
            'tanggalPengumuman' => '',
            'batasDaftarUlang' => '',
            'nomorSk' => '',
            'namaSk' => '',
            'brosurUrl' => '',
            'jalur' => [],
            'kontakPanitia' => [],
        ]);
    }

    if ($method === 'PUT') {
        $b = mw_read_json_body();
        $clean = mw_sanitize_ppdb_config($b);
        $now = mw_now_iso();
        $json = json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        $pdo->prepare(
            "INSERT INTO site_ppdb (id, config_json, updated_at) VALUES ('default', ?, ?)
             ON CONFLICT(id) DO UPDATE SET config_json = excluded.config_json, updated_at = excluded.updated_at"
        )->execute([$json, $now]);

        mw_audit_log($admin['id'], $admin['username'], 'PPDB_UPDATED', 'ppdb', 'default', $clean['tahunAjaran']);
        mw_json(['message' => 'Pengaturan PPDB/PMB berhasil disimpan.', 'data' => $clean]);
    }

    mw_error('Metode tidak didukung.', 405);
}

function mw_safe_import_url(string $raw): string
{
    $clean = trim($raw);
    if ($clean === '') {
        return '';
    }
    if (preg_match('/^https?:\/\/app\.mandualotim\.sch\.id(\/|$)/i', $clean)) {
        return '/';
    }
    if (str_contains($clean, '/alumni-public')) {
        return '/news?kategori=Kegiatan';
    }
    if (str_contains($clean, '/page/cetak-kartu-pelajar')) {
        return '/page/layanan';
    }
    if (preg_match('/^(javascript|data|vbscript):/i', $clean)) {
        return '/';
    }
    if (str_starts_with($clean, '/') || str_starts_with($clean, '#')) {
        return $clean;
    }
    $parsed = parse_url($clean);
    if ($parsed && in_array(strtolower((string)($parsed['scheme'] ?? '')), ['http', 'https', 'mailto', 'tel'], true)) {
        return $clean;
    }
    return '/';
}

function mw_resolve_import_image_url(string $raw): string
{
    $trimmed = trim($raw);
    if ($trimmed === '') {
        return '';
    }
    if (str_starts_with(strtolower($trimmed), 'data:image/')) {
        return mw_store_base64_image_to_media($trimmed) ?? '';
    }
    $mirrored = mw_mirror_legacy_asset_to_local($trimmed, false);
    if ($mirrored !== null) {
        return $mirrored['publicUrl'];
    }
    return mw_safe_import_url($trimmed);
}

function mw_resolve_import_html(string $rawHtml): string
{
    $step1 = mw_extract_embedded_images_to_media($rawHtml);
    $step2 = mw_extract_legacy_urls_in_html($step1);
    return mw_sanitize_html($step2);
}

function mw_handle_localize_media(PDO $pdo, array $admin): void
{
    $migrated = ['settings' => 0, 'menus' => 0, 'news' => 0, 'gallery' => 0, 'pages' => 0, 'announcements' => 0, 'downloads' => 0, 'ppdb' => 0];
    $now = mw_now_iso();

    $pdo->beginTransaction();
    try {
        // 1. Settings hero images
        $stmtSet = $pdo->query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('hero_image_1','hero_image_2','hero_image_3','hero_image_4')");
        $updSet = $pdo->prepare('UPDATE site_settings SET setting_value = ?, updated_at = ? WHERE setting_key = ?');
        foreach ($stmtSet->fetchAll() as $row) {
            $old = (string)($row['setting_value'] ?? '');
            $mirrored = mw_mirror_legacy_asset_to_local($old, false);
            if ($mirrored !== null && $mirrored['publicUrl'] !== $old) {
                $updSet->execute([$mirrored['publicUrl'], $now, $row['setting_key']]);
                $migrated['settings']++;
            }
        }

        // 2. News content + cover
        $updNews = $pdo->prepare('UPDATE site_news SET content = ?, image_url = ?, updated_at = ? WHERE id = ?');
        foreach ($pdo->query('SELECT id, content, image_url FROM site_news')->fetchAll() as $row) {
            $oldContent = (string)$row['content'];
            $oldImg = (string)($row['image_url'] ?? '');
            $newContent = mw_sanitize_html(mw_extract_legacy_urls_in_html(mw_extract_embedded_images_to_media($oldContent)));
            $newImg = $oldImg !== '' ? mw_resolve_import_image_url($oldImg) : '';
            if ($newImg === '' && preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', $newContent, $im)) {
                $newImg = mw_safe_import_url($im[1]);
            }
            if ($newContent !== $oldContent || $newImg !== $oldImg) {
                $updNews->execute([$newContent, $newImg, $now, $row['id']]);
                $migrated['news']++;
            }
        }

        // 3. Gallery
        $updGal = $pdo->prepare('UPDATE site_gallery SET url = ?, updated_at = ? WHERE id = ?');
        foreach ($pdo->query('SELECT id, url FROM site_gallery')->fetchAll() as $row) {
            $oldUrl = (string)$row['url'];
            $newUrl = mw_resolve_import_image_url($oldUrl);
            if ($newUrl !== '' && $newUrl !== $oldUrl) {
                $updGal->execute([$newUrl, $now, $row['id']]);
                $migrated['gallery']++;
            }
        }

        // 4. Pages
        $updPage = $pdo->prepare('UPDATE site_pages SET cover_image = ?, content = ?, updated_at = ? WHERE id = ?');
        foreach ($pdo->query('SELECT id, cover_image, content FROM site_pages')->fetchAll() as $row) {
            $oldCover = (string)($row['cover_image'] ?? '');
            $oldContent = (string)$row['content'];
            $newCover = $oldCover !== '' ? mw_resolve_import_image_url($oldCover) : '';
            $newContent = mw_resolve_import_html($oldContent);
            if ($newCover !== $oldCover || $newContent !== $oldContent) {
                $updPage->execute([$newCover, $newContent, $now, $row['id']]);
                $migrated['pages']++;
            }
        }

        // 5. Announcements
        $updAnn = $pdo->prepare('UPDATE site_announcements SET image_url = ?, updated_at = ? WHERE id = ?');
        foreach ($pdo->query('SELECT id, image_url FROM site_announcements')->fetchAll() as $row) {
            $oldImg = (string)($row['image_url'] ?? '');
            if ($oldImg !== '') {
                $newImg = mw_resolve_import_image_url($oldImg);
                if ($newImg !== '' && $newImg !== $oldImg) {
                    $updAnn->execute([$newImg, $now, $row['id']]);
                    $migrated['announcements']++;
                }
            }
        }

        // 6. Downloads
        $updDl = $pdo->prepare('UPDATE site_downloads SET stored_name = ?, file_path = ?, file_size = ?, updated_at = ? WHERE id = ?');
        foreach ($pdo->query('SELECT id, stored_name, file_path FROM site_downloads')->fetchAll() as $row) {
            if (!empty($row['stored_name'])) {
                continue;
            }
            $mirrored = mw_mirror_legacy_asset_to_local((string)$row['file_path'], true);
            if ($mirrored !== null) {
                $localPath = '/admin-api/public/downloads/' . $row['id'] . '/file';
                $updDl->execute([$mirrored['storedName'], $localPath, $mirrored['size'], $now, $row['id']]);
                $migrated['downloads']++;
            }
        }

        // 7. PPDB brosur
        $ppdbRow = $pdo->query("SELECT config_json FROM site_ppdb WHERE id = 'default' LIMIT 1")->fetch();
        if ($ppdbRow) {
            $cfg = json_decode((string)$ppdbRow['config_json'], true);
            if (is_array($cfg) && !empty($cfg['brosurUrl'])) {
                $mirrored = mw_mirror_legacy_asset_to_local((string)$cfg['brosurUrl'], false);
                if ($mirrored !== null) {
                    $cfg['brosurUrl'] = $mirrored['publicUrl'];
                    $json = json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                    $pdo->prepare("UPDATE site_ppdb SET config_json = ?, updated_at = ? WHERE id = 'default'")->execute([$json, $now]);
                    $migrated['ppdb'] = 1;
                }
            }
        }

        // 8. Menus icons
        $updMenu = $pdo->prepare('UPDATE site_menus SET icon = ?, updated_at = ? WHERE id = ?');
        foreach ($pdo->query('SELECT id, icon FROM site_menus')->fetchAll() as $row) {
            $oldIcon = trim((string)($row['icon'] ?? ''));
            if ($oldIcon !== '') {
                $newIcon = mw_resolve_import_image_url($oldIcon);
                if ($newIcon !== '' && $newIcon !== $oldIcon) {
                    $updMenu->execute([$newIcon, $now, $row['id']]);
                    $migrated['menus']++;
                }
            }
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    mw_audit_log($admin['id'], $admin['username'], 'MEDIA_LOCALIZED', 'system', null, json_encode($migrated) ?: '');
    mw_json(['message' => 'Aset media berhasil dilokalkan ke penyimpanan mandiri.', 'localized' => $migrated]);
}

function mw_handle_import_legacy(PDO $pdo, array $admin): void
{
    $b = mw_read_json_body(16777216); // Up to 16 MB per batch
    $overwrite = !empty($b['overwrite']);
    $clearList = is_array($b['clearSections'] ?? null) ? $b['clearSections'] : null;
    $shouldClear = static function (string $section) use ($overwrite, $clearList): bool {
        if (!$overwrite) {
            return false;
        }
        return $clearList === null ? true : in_array($section, $clearList, true);
    };
    $now = mw_now_iso();

    $summary = [
        'settings' => 0,
        'menus' => 0,
        'news' => 0,
        'gallery' => 0,
        'pages' => 0,
        'announcements' => 0,
        'downloads' => 0,
        'ppdb' => 0,
    ];

    $pdo->beginTransaction();
    try {
        // 1. Settings + Stats
        $settingsMap = [];
        if (is_array($b['settings'] ?? null)) {
            foreach ($b['settings'] as $s) {
                if (is_array($s) && !empty($s['key'])) {
                    $settingsMap[(string)$s['key']] = $s['value'] ?? '';
                }
            }
        }
        if (is_array($b['stats'] ?? null)) {
            $st = $b['stats'];
            if (isset($st['totalSiswa'])) $settingsMap['stat_total_siswa'] = (string)$st['totalSiswa'];
            if (isset($st['totalGTK'])) $settingsMap['stat_total_gtk'] = (string)$st['totalGTK'];
            if (isset($st['totalRombel'])) $settingsMap['stat_total_rombel'] = (string)$st['totalRombel'];
            if (isset($st['totalBerita'])) $settingsMap['stat_total_berita'] = (string)$st['totalBerita'];
        }
        if (!empty($settingsMap)) {
            foreach (['hero_image_1', 'hero_image_2', 'hero_image_3', 'hero_image_4'] as $hKey) {
                if (!empty($settingsMap[$hKey]) && is_string($settingsMap[$hKey])) {
                    $settingsMap[$hKey] = mw_resolve_import_image_url($settingsMap[$hKey]);
                }
            }
            $summary['settings'] = mw_save_settings_map($pdo, $settingsMap, !$overwrite);
        }

        // 2. Menus
        if (is_array($b['menus'] ?? null)) {
            if ($shouldClear('menus')) {
                $pdo->exec('DELETE FROM site_menus');
            }
            $menuSql = $overwrite
                ? 'INSERT INTO site_menus (id, label, url, icon, parent_id, sort_order, is_active, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET label = excluded.label, url = excluded.url, icon = excluded.icon, parent_id = excluded.parent_id, sort_order = excluded.sort_order, is_active = excluded.is_active, updated_at = excluded.updated_at'
                : 'INSERT OR IGNORE INTO site_menus (id, label, url, icon, parent_id, sort_order, is_active, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
            $stmtMenu = $pdo->prepare($menuSql);
            foreach ($b['menus'] as $m) {
                if (!is_array($m) || empty($m['label'])) continue;
                $id = mw_clean_text($m['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4();
                $label = mw_clean_text($m['label'], 80);
                $url = mw_safe_import_url((string)($m['url'] ?? '/'));
                if (function_exists('mw_map_profile_menu_url')) {
                    $url = mw_map_profile_menu_url($id, $label, $url);
                }
                $rawIcon = trim((string)($m['icon'] ?? ''));
                $icon = null;
                if ($rawIcon !== '' && !preg_match('#^https?://mandalotim\.sch\.id/#i', $rawIcon)) {
                    $icon = mw_resolve_import_image_url($rawIcon) ?: null;
                }
                $parentId = !empty($m['parentId']) ? mw_clean_text($m['parentId'], 64) : null;
                $order = (int)($m['order'] ?? 0);
                $isActive = !isset($m['isActive']) || (bool)$m['isActive'] ? 1 : 0;
                $stmtMenu->execute([$id, $label, $url, $icon, $parentId, $order, $isActive, $now, $now]);
                $summary['menus'] += $stmtMenu->rowCount();
            }
        }

        // 3. News
        if (is_array($b['news'] ?? null)) {
            if ($shouldClear('news')) {
                $pdo->exec('DELETE FROM site_news');
            }
            $newsSql = $overwrite
                ? 'INSERT INTO site_news (id, title, excerpt, content, category, author, image_url, status, publish_date, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET title = excluded.title, excerpt = excluded.excerpt, content = excluded.content, category = excluded.category, author = excluded.author, image_url = excluded.image_url, status = excluded.status, publish_date = excluded.publish_date, updated_at = excluded.updated_at'
                : 'INSERT OR IGNORE INTO site_news (id, title, excerpt, content, category, author, image_url, status, publish_date, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
            $stmtNews = $pdo->prepare($newsSql);
            $deadNewsImg = 'https://mandalotim.sch.id/uploads/img_69c1410a936394.62849061.jpg';
            foreach ($b['news'] as $n) {
                if (!is_array($n) || empty($n['title'])) continue;
                $id = mw_clean_text($n['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4();
                $title = mw_clean_text($n['title'], 200);
                $rawNewsHtml = str_replace($deadNewsImg, '/hero-building.webp', (string)($n['content'] ?? ''));
                $content = mw_resolve_import_html($rawNewsHtml);
                $rawImgUrl = trim((string)($n['imageUrl'] ?? ''));
                if ($rawImgUrl === $deadNewsImg) {
                    $imgUrl = '/hero-building.webp';
                } else {
                    $imgUrl = mw_resolve_import_image_url($rawImgUrl);
                }
                if ($imgUrl === '' && preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', $content, $im)) {
                    $imgUrl = mw_safe_import_url($im[1]);
                }
                $plainSummary = trim(preg_replace('/\s+/', ' ', strip_tags($content)) ?? '');
                $excerpt = mw_clean_text(!empty($n['excerpt']) ? $n['excerpt'] : mb_substr($plainSummary, 0, 220, 'UTF-8'), 300);
                $cat = in_array($n['category'] ?? '', ['Academic', 'Event', 'Alert', 'General'], true) ? $n['category'] : 'General';
                $status = in_array($n['status'] ?? '', ['Published', 'Draft'], true) ? $n['status'] : 'Published';
                $author = mw_clean_text($n['author'] ?? 'Admin MAN 2', 80) ?: 'Admin MAN 2';
                $pubDate = mw_clean_text($n['publishDate'] ?? $now, 40) ?: $now;
                $stmtNews->execute([$id, $title, $excerpt, $content, $cat, $author, $imgUrl, $status, $pubDate, $now, $now]);
                $summary['news'] += $stmtNews->rowCount();
            }
        }

        // 4. Gallery
        if (is_array($b['gallery'] ?? null)) {
            if ($shouldClear('gallery')) {
                $pdo->exec('DELETE FROM site_gallery');
            }
            $galSql = $overwrite
                ? 'INSERT INTO site_gallery (id, title, description, url, category, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET title = excluded.title, description = excluded.description, url = excluded.url, category = excluded.category, created_at = excluded.created_at, updated_at = excluded.updated_at'
                : 'INSERT OR IGNORE INTO site_gallery (id, title, description, url, category, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?)';
            $stmtGal = $pdo->prepare($galSql);
            foreach ($b['gallery'] as $g) {
                if (!is_array($g) || empty($g['url'])) continue;
                $id = mw_clean_text($g['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4();
                $title = mw_clean_text($g['title'] ?? 'Dokumentasi Madrasah', 160) ?: 'Dokumentasi Madrasah';
                $desc = mw_clean_text($g['description'] ?? '', 500);
                $url = mw_resolve_import_image_url((string)$g['url']);
                if ($url === '' || $url === '/') continue;
                $cat = mw_clean_text($g['category'] ?? 'General', 60) ?: 'General';
                $created = mw_clean_text($g['uploadedAt'] ?? $g['createdAt'] ?? $now, 40) ?: $now;
                $stmtGal->execute([$id, $title, $desc, $url, $cat, $created, $now]);
                $summary['gallery'] += $stmtGal->rowCount();
            }
        }

        // 5. Pages
        if (is_array($b['pages'] ?? null)) {
            if ($shouldClear('pages')) {
                $pdo->exec('DELETE FROM site_pages');
                if (function_exists('mw_seed_default_profile_pages')) {
                    mw_seed_default_profile_pages($pdo, $now);
                }
            }
            $pageSql = $overwrite
                ? 'INSERT INTO site_pages (id, slug, title, meta_description, cover_image, content, status, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(slug) DO UPDATE SET title = excluded.title, meta_description = excluded.meta_description, cover_image = excluded.cover_image, content = excluded.content, status = excluded.status, updated_at = excluded.updated_at'
                : 'INSERT OR IGNORE INTO site_pages (id, slug, title, meta_description, cover_image, content, status, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
            $stmtPage = $pdo->prepare($pageSql);
            foreach ($b['pages'] as $p) {
                if (!is_array($p) || empty($p['slug']) || empty($p['title'])) continue;
                $id = mw_clean_text($p['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4();
                $slug = strtolower(preg_replace('/[^a-z0-9-]+/', '-', (string)$p['slug']) ?? '');
                $slug = trim($slug, '-');
                if ($slug === '') continue;
                $title = mw_clean_text($p['title'], 180);
                $meta = mw_clean_text($p['metaDescription'] ?? '', 300);
                $cover = mw_resolve_import_image_url((string)($p['coverImage'] ?? ''));
                $content = mw_resolve_import_html((string)($p['content'] ?? ''));
                $status = in_array($p['status'] ?? '', ['Published', 'Draft'], true) ? $p['status'] : 'Published';
                $stmtPage->execute([$id, $slug, $title, $meta, $cover, $content, $status, $now, $now]);
                $summary['pages'] += $stmtPage->rowCount();
            }
        }

        // 6. Announcements
        if (is_array($b['announcements'] ?? null)) {
            if ($shouldClear('announcements')) {
                $pdo->exec('DELETE FROM site_announcements');
            }
            $annSql = $overwrite
                ? 'INSERT INTO site_announcements (id, title, description, type, image_url, link_url, link_label, is_active, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET title = excluded.title, description = excluded.description, type = excluded.type, image_url = excluded.image_url, link_url = excluded.link_url, link_label = excluded.link_label, is_active = excluded.is_active, updated_at = excluded.updated_at'
                : 'INSERT OR IGNORE INTO site_announcements (id, title, description, type, image_url, link_url, link_label, is_active, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
            $stmtAnn = $pdo->prepare($annSql);
            foreach ($b['announcements'] as $a) {
                if (!is_array($a) || empty($a['title'])) continue;
                $id = mw_clean_text($a['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4();
                $title = mw_clean_text($a['title'], 180);
                $desc = mw_clean_text($a['description'] ?? '', 1500);
                $type = ($a['type'] ?? '') === 'image' ? 'image' : 'announcement';
                $img = mw_resolve_import_image_url((string)($a['imageUrl'] ?? ''));
                $link = mw_safe_import_url((string)($a['linkUrl'] ?? ''));
                $linkLabel = mw_clean_text($a['linkLabel'] ?? 'Selengkapnya', 60);
                $stmtAnn->execute([$id, $title, $desc, $type, $img, $link, $linkLabel, 1, $now, $now]);
                $summary['announcements'] += $stmtAnn->rowCount();
            }
        }

        // 7. Downloads
        if (is_array($b['downloads'] ?? null)) {
            if ($shouldClear('downloads')) {
                $pdo->exec('DELETE FROM site_downloads');
            }
            $dlSql = $overwrite
                ? 'INSERT INTO site_downloads (id, title, description, file_name, stored_name, file_path, file_size, file_type, category, download_count, is_published, uploaded_by, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET title = excluded.title, description = excluded.description, file_name = excluded.file_name, stored_name = excluded.stored_name, file_path = excluded.file_path, file_size = excluded.file_size, file_type = excluded.file_type, category = excluded.category, download_count = excluded.download_count, is_published = excluded.is_published, updated_at = excluded.updated_at'
                : 'INSERT OR IGNORE INTO site_downloads (id, title, description, file_name, stored_name, file_path, file_size, file_type, category, download_count, is_published, uploaded_by, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
            $stmtDl = $pdo->prepare($dlSql);
            foreach ($b['downloads'] as $d) {
                if (!is_array($d) || empty($d['title']) || empty($d['filePath'])) continue;
                $id = mw_clean_text($d['id'] ?? mw_uuid_v4(), 64) ?: mw_uuid_v4();
                $title = mw_clean_text($d['title'], 180);
                $desc = mw_clean_text($d['description'] ?? '', 400);
                $fileName = mw_clean_text($d['fileName'] ?? basename((string)$d['filePath']), 180);
                $filePath = mw_safe_import_url((string)$d['filePath']);
                $storedName = '';
                $fileSize = max(0, (int)($d['fileSize'] ?? 0));
                $mirroredDl = mw_mirror_legacy_asset_to_local($filePath, true);
                if ($mirroredDl !== null) {
                    $storedName = $mirroredDl['storedName'];
                    $filePath = '/admin-api/public/downloads/' . $id . '/file';
                    $fileSize = $mirroredDl['size'];
                }
                $fileType = mw_clean_text($d['fileType'] ?? 'pdf', 20);
                $cat = in_array($d['category'] ?? '', ['pdf_documents', 'project_assets', 'archive'], true) ? $d['category'] : 'pdf_documents';
                $dlCount = max(0, (int)($d['downloadCount'] ?? 0));
                $isPub = !isset($d['isPublished']) || (bool)$d['isPublished'] ? 1 : 0;
                $created = mw_clean_text($d['createdAt'] ?? $now, 40) ?: $now;
                $stmtDl->execute([$id, $title, $desc, $fileName, $storedName, $filePath, $fileSize, $fileType, $cat, $dlCount, $isPub, 'Website Publik', $created, $now]);
                $summary['downloads'] += $stmtDl->rowCount();
            }
        }

        // 8. PPDB Config
        if (is_array($b['ppdb'] ?? null) && !empty($b['ppdb'])) {
            $hasPpdb = (int)$pdo->query("SELECT COUNT(*) FROM site_ppdb WHERE id = 'default'")->fetchColumn();
            if ($overwrite || $hasPpdb === 0) {
                $cleanPpdb = mw_sanitize_ppdb_config($b['ppdb']);
                if (!empty($cleanPpdb['brosurUrl'])) {
                    $cleanPpdb['brosurUrl'] = mw_resolve_import_image_url((string)$cleanPpdb['brosurUrl']);
                }
                $json = json_encode($cleanPpdb, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                $pdo->prepare(
                    "INSERT INTO site_ppdb (id, config_json, updated_at) VALUES ('default', ?, ?)
                     ON CONFLICT(id) DO UPDATE SET config_json = excluded.config_json, updated_at = excluded.updated_at"
                )->execute([$json, $now]);
                $summary['ppdb'] = 1;
            }
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    mw_audit_log(
        $admin['id'],
        $admin['username'],
        'LEGACY_DATA_IMPORTED',
        'system',
        null,
        json_encode($summary) ?: ''
    );
    mw_json(['message' => 'Data website publik berhasil disinkronkan ke dashboard mandiri.', 'imported' => $summary]);
}
