<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_achievement_allowed_categories(): array
{
    return [
        'Akademik & Sains',
        'Keagamaan',
        'Olahraga',
        'Seni & Bahasa',
        'Riset & Inovasi',
        'Kelulusan PTN',
        'Lainnya',
    ];
}

function mw_achievement_allowed_levels(): array
{
    return [
        '',
        'Sekolah/Madrasah',
        'Kabupaten/Kota',
        'Provinsi',
        'Nasional',
        'Internasional',
    ];
}

function mw_achievement_slugify(string $raw): string
{
    $clean = strtolower(trim($raw));
    $clean = preg_replace('/[^a-z0-9-]+/', '-', $clean) ?? '';
    $clean = trim($clean, '-');
    if (strlen($clean) > 110) {
        $clean = rtrim(substr($clean, 0, 110), '-');
    }
    if ($clean === '' || in_array($clean, ['login', 'dashboard', 'setup-admin', 'api', 'admin-api'], true)) {
        $clean = 'prestasi-' . substr(bin2hex(random_bytes(4)), 0, 8);
    }
    return $clean;
}

function mw_achievement_unique_slug(PDO $pdo, string $rawSlugOrTitle, ?string $excludeId = null): string
{
    $base = mw_achievement_slugify($rawSlugOrTitle);
    $candidate = $base;
    $suffix = 2;

    while (true) {
        if ($excludeId !== null && $excludeId !== '') {
            $stmt = $pdo->prepare('SELECT 1 FROM site_achievements WHERE slug = ? AND id != ? LIMIT 1');
            $stmt->execute([$candidate, $excludeId]);
        } else {
            $stmt = $pdo->prepare('SELECT 1 FROM site_achievements WHERE slug = ? LIMIT 1');
            $stmt->execute([$candidate]);
        }
        if (!$stmt->fetchColumn()) {
            return $candidate;
        }
        $candidate = substr($base, 0, 100) . '-' . $suffix;
        $suffix++;
    }
}

function mw_achievement_normalize_gallery(mixed $raw): array
{
    if (is_string($raw)) {
        $decoded = json_decode($raw, true);
        $raw = is_array($decoded) ? $decoded : [];
    }
    if (!is_array($raw)) {
        return [];
    }

    $normalized = [];
    $seenUrls = [];
    foreach ($raw as $entry) {
        if (is_string($entry)) {
            $url = mw_validate_url($entry, true);
            $caption = '';
        } elseif (is_array($entry)) {
            $url = mw_validate_url((string)($entry['url'] ?? ''), true);
            $caption = mw_clean_text($entry['caption'] ?? '', 220);
        } else {
            continue;
        }
        if ($url === '' || isset($seenUrls[$url])) {
            continue;
        }
        $seenUrls[$url] = true;
        $normalized[] = [
            'url' => $url,
            'caption' => $caption,
        ];
        if (count($normalized) >= 20) {
            break;
        }
    }
    return $normalized;
}

function mw_achievement_format_row(array $row): array
{
    $gallery = json_decode((string)($row['gallery_images'] ?? '[]'), true);
    if (!is_array($gallery)) {
        $gallery = [];
    }

    $linkedNewsId = !empty($row['linked_news_id']) ? (string)$row['linked_news_id'] : (!empty($row['news_id']) ? (string)$row['news_id'] : null);
    $linkedNewsStatus = (string)($row['linked_news_status'] ?? '');
    $hasActiveNews = $linkedNewsId !== null && $linkedNewsStatus === 'Published';
    $detailPath = '/prestasi/' . $row['slug'];
    $targetUrl = $hasActiveNews ? '/news/' . $linkedNewsId : $detailPath;

    return [
        'id' => (string)$row['id'],
        'slug' => (string)$row['slug'],
        'title' => (string)$row['title'],
        'competitionName' => (string)$row['competition_name'],
        'category' => (string)($row['category'] ?? 'Akademik & Sains'),
        'level' => (string)($row['level'] ?? ''),
        'year' => (int)($row['year'] ?? date('Y')),
        'rankAward' => (string)($row['rank_award'] ?? ''),
        'participantName' => (string)($row['participant_name'] ?? ''),
        'participantClass' => (string)($row['participant_class'] ?? ''),
        'organizer' => (string)($row['organizer'] ?? ''),
        'coachName' => (string)($row['coach_name'] ?? ''),
        'eventDate' => (string)($row['event_date'] ?? ''),
        'location' => (string)($row['location'] ?? ''),
        'summary' => (string)($row['summary'] ?? ''),
        'storyContent' => (string)($row['story_content'] ?? ''),
        'coverImage' => (string)($row['cover_image'] ?? ''),
        'galleryImages' => $gallery,
        'newsId' => $row['news_id'] !== null && $row['news_id'] !== '' ? (string)$row['news_id'] : null,
        'linkedNewsTitle' => (string)($row['linked_news_title'] ?? ''),
        'linkedNewsStatus' => $linkedNewsStatus,
        'linkedNewsPublishDate' => (string)($row['linked_news_publish_date'] ?? ''),
        'linkedNewsCategory' => (string)($row['linked_news_category'] ?? ''),
        'hasActiveNews' => $hasActiveNews,
        'detailPath' => $detailPath,
        'targetUrl' => $targetUrl,
        'isFeatured' => (int)($row['is_featured'] ?? 0) === 1,
        'status' => (string)($row['status'] ?? 'Published'),
        'createdAt' => (string)($row['created_at'] ?? ''),
        'updatedAt' => (string)($row['updated_at'] ?? ''),
    ];
}

function mw_fetch_achievements_public(PDO $pdo): array
{
    $stmt = $pdo->query(
        "SELECT a.*,
                n.id AS linked_news_id,
                n.title AS linked_news_title,
                n.status AS linked_news_status,
                n.publish_date AS linked_news_publish_date,
                n.category AS linked_news_category,
                n.content AS linked_news_content,
                n.image_url AS linked_news_image_url,
                n.author AS linked_news_author
         FROM site_achievements a
         LEFT JOIN site_news n ON n.id = a.news_id
         WHERE a.status = 'Published'
         ORDER BY a.is_featured DESC, a.year DESC, a.event_date DESC, a.created_at DESC"
    );
    $rows = $stmt->fetchAll();
    $out = [];
    foreach ($rows as $r) {
        $formatted = mw_achievement_format_row($r);
        // Prefer published news image as fallback when coverImage is empty
        if ($formatted['coverImage'] === '' && !empty($r['linked_news_image_url'])) {
            $formatted['coverImage'] = (string)$r['linked_news_image_url'];
        }
        $out[] = $formatted;
    }
    return $out;
}

function mw_attach_gallery_achievements(PDO $pdo, array &$galleryRows): void
{
    if (empty($galleryRows)) {
        return;
    }
    $achievements = mw_fetch_achievements_public($pdo);
    if (empty($achievements)) {
        return;
    }

    $byUrl = [];
    foreach ($achievements as $ach) {
        $meta = [
            'id' => $ach['id'],
            'slug' => $ach['slug'],
            'title' => $ach['title'],
            'rankAward' => $ach['rankAward'],
            'level' => $ach['level'],
            'year' => $ach['year'],
            'targetUrl' => $ach['targetUrl'],
            'hasActiveNews' => $ach['hasActiveNews'],
        ];
        if ($ach['coverImage'] !== '') {
            $byUrl[$ach['coverImage']] = $meta;
        }
        foreach ($ach['galleryImages'] as $img) {
            if (!empty($img['url']) && !isset($byUrl[$img['url']])) {
                $byUrl[$img['url']] = $meta;
            }
        }
    }

    foreach ($galleryRows as &$g) {
        $url = (string)($g['url'] ?? '');
        if ($url !== '' && isset($byUrl[$url])) {
            $g['achievement'] = $byUrl[$url];
        }
    }
}

function mw_fetch_related_achievements(PDO $pdo, array $item, int $limit = 3): array
{
    $stmt = $pdo->prepare(
        "SELECT a.*,
                n.id AS linked_news_id,
                n.title AS linked_news_title,
                n.status AS linked_news_status,
                n.publish_date AS linked_news_publish_date,
                n.category AS linked_news_category
         FROM site_achievements a
         LEFT JOIN site_news n ON n.id = a.news_id
         WHERE a.status = 'Published' AND a.id != ?
         ORDER BY
            CASE WHEN a.category = ? THEN 0 ELSE 1 END,
            CASE WHEN a.year = ? THEN 0 ELSE 1 END,
            a.year DESC, a.created_at DESC
         LIMIT ?"
    );
    $stmt->execute([$item['id'], $item['category'], $item['year'], $limit]);
    return array_map('mw_achievement_format_row', $stmt->fetchAll());
}

function mw_handle_achievements_public(PDO $pdo, string $method, string $subPath): bool
{
    if ($method === 'GET' && $subPath === '/public/achievements') {
        $items = mw_fetch_achievements_public($pdo);
        mw_json([
            'source' => count($items) > 0 ? 'standalone' : 'empty',
            'data' => $items,
        ]);
    }

    if ($method === 'GET' && preg_match('#^/public/achievements/by-news/([^/]+)$#', $subPath, $m)) {
        $newsId = urldecode($m[1]);
        $stmt = $pdo->prepare(
            "SELECT a.*,
                    n.id AS linked_news_id,
                    n.title AS linked_news_title,
                    n.status AS linked_news_status,
                    n.publish_date AS linked_news_publish_date,
                    n.category AS linked_news_category
             FROM site_achievements a
             LEFT JOIN site_news n ON n.id = a.news_id
             WHERE a.news_id = ? AND a.status = 'Published'
             LIMIT 1"
        );
        $stmt->execute([$newsId]);
        $row = $stmt->fetch();
        if (!$row) {
            mw_json(['source' => 'standalone', 'data' => null, 'related' => []]);
        }
        $item = mw_achievement_format_row($row);

        mw_json([
            'source' => 'standalone',
            'data' => $item,
            'related' => mw_fetch_related_achievements($pdo, $item, 3),
        ]);
    }

    if ($method === 'GET' && preg_match('#^/public/achievements/([^/]+)$#', $subPath, $m)) {
        $slugOrId = strtolower(trim(urldecode($m[1])));
        $stmt = $pdo->prepare(
            "SELECT a.*,
                    n.id AS linked_news_id,
                    n.title AS linked_news_title,
                    n.status AS linked_news_status,
                    n.publish_date AS linked_news_publish_date,
                    n.category AS linked_news_category
             FROM site_achievements a
             LEFT JOIN site_news n ON n.id = a.news_id
             WHERE a.status = 'Published' AND (LOWER(a.slug) = ? OR a.id = ?)
             LIMIT 1"
        );
        $stmt->execute([$slugOrId, urldecode($m[1])]);
        $row = $stmt->fetch();
        if (!$row) {
            mw_json(['source' => 'standalone', 'data' => null, 'related' => []]);
        }
        $item = mw_achievement_format_row($row);

        mw_json([
            'source' => 'standalone',
            'data' => $item,
            'related' => mw_fetch_related_achievements($pdo, $item, 4),
        ]);
    }

    return false;
}

function mw_achievement_parse_payload(PDO $pdo, array $b, ?string $excludeId = null): array
{
    $title = mw_clean_text($b['title'] ?? '', 200);
    $competitionName = mw_clean_text($b['competitionName'] ?? '', 180);
    $rankAward = mw_clean_text($b['rankAward'] ?? '', 100);
    if ($title === '' || $competitionName === '' || $rankAward === '') {
        mw_error('Judul prestasi, nama kompetisi, dan peringkat/penghargaan wajib diisi.', 422);
    }

    $category = mw_clean_text($b['category'] ?? 'Akademik & Sains', 60) ?: 'Akademik & Sains';
    if (!in_array($category, mw_achievement_allowed_categories(), true)) {
        $category = 'Lainnya';
    }
    $level = mw_clean_text($b['level'] ?? '', 60);
    if (!in_array($level, mw_achievement_allowed_levels(), true)) {
        $level = '';
    }
    $year = (int)($b['year'] ?? date('Y'));
    if ($year < 2000 || $year > 2100) {
        $year = (int)date('Y');
    }

    $newsId = trim((string)($b['newsId'] ?? ''));
    if ($newsId !== '') {
        $chkNews = $pdo->prepare('SELECT id FROM site_news WHERE id = ? LIMIT 1');
        $chkNews->execute([$newsId]);
        if (!$chkNews->fetchColumn()) {
            mw_error('Berita yang dipilih untuk ditautkan tidak ditemukan.', 422);
        }
    } else {
        $newsId = null;
    }

    $slugInput = trim((string)($b['slug'] ?? ''));
    $slug = mw_achievement_unique_slug($pdo, $slugInput !== '' ? $slugInput : $title, $excludeId);
    $galleryImages = mw_achievement_normalize_gallery($b['galleryImages'] ?? []);

    return [
        'slug' => $slug,
        'title' => $title,
        'competitionName' => $competitionName,
        'category' => $category,
        'level' => $level,
        'year' => $year,
        'rankAward' => $rankAward,
        'participantName' => mw_clean_text($b['participantName'] ?? '', 200),
        'participantClass' => mw_clean_text($b['participantClass'] ?? '', 80),
        'organizer' => mw_clean_text($b['organizer'] ?? '', 180),
        'coachName' => mw_clean_text($b['coachName'] ?? '', 140),
        'eventDate' => mw_clean_text($b['eventDate'] ?? '', 40),
        'location' => mw_clean_text($b['location'] ?? '', 140),
        'summary' => mw_clean_text($b['summary'] ?? '', 400),
        'storyContent' => mw_sanitize_html((string)($b['storyContent'] ?? '')),
        'coverImage' => mw_validate_url((string)($b['coverImage'] ?? ''), true),
        'galleryImagesJson' => json_encode($galleryImages, JSON_UNESCAPED_SLASHES),
        'newsId' => $newsId,
        'isFeatured' => !empty($b['isFeatured']) ? 1 : 0,
        'status' => in_array($b['status'] ?? '', ['Published', 'Draft'], true) ? $b['status'] : 'Published',
    ];
}

function mw_handle_achievements_dashboard(PDO $pdo, array $admin, string $method, string $subPath): bool
{
    if ($subPath === '/dashboard/achievements') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                "SELECT a.*,
                        n.id AS linked_news_id,
                        n.title AS linked_news_title,
                        n.status AS linked_news_status,
                        n.publish_date AS linked_news_publish_date,
                        n.category AS linked_news_category
                 FROM site_achievements a
                 LEFT JOIN site_news n ON n.id = a.news_id
                 ORDER BY a.year DESC, a.is_featured DESC, a.created_at DESC"
            )->fetchAll();
            mw_json(array_map('mw_achievement_format_row', $rows));
        }

        if ($method === 'POST') {
            $p = mw_achievement_parse_payload($pdo, mw_read_json_body(), null);
            $id = mw_uuid_v4();
            $now = mw_now_iso();

            $pdo->prepare(
                'INSERT INTO site_achievements (
                    id, slug, title, competition_name, category, level, year, rank_award,
                    participant_name, participant_class, organizer, coach_name, event_date, location,
                    summary, story_content, cover_image, gallery_images, news_id, is_featured, status,
                    created_at, updated_at
                 ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([
                $id, $p['slug'], $p['title'], $p['competitionName'], $p['category'], $p['level'], $p['year'], $p['rankAward'],
                $p['participantName'], $p['participantClass'], $p['organizer'], $p['coachName'], $p['eventDate'], $p['location'],
                $p['summary'], $p['storyContent'], $p['coverImage'], $p['galleryImagesJson'],
                $p['newsId'], $p['isFeatured'], $p['status'], $now, $now,
            ]);

            mw_audit_log($admin['id'], $admin['username'], 'ACHIEVEMENT_CREATED', 'achievement', $id, $p['title']);
            mw_json(['id' => $id, 'slug' => $p['slug'], 'message' => 'Data prestasi berhasil ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/achievements/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $exists = $pdo->prepare('SELECT id FROM site_achievements WHERE id = ? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetch()) {
                mw_error('Data prestasi tidak ditemukan.', 404);
            }

            $p = mw_achievement_parse_payload($pdo, mw_read_json_body(), $id);
            $pdo->prepare(
                'UPDATE site_achievements SET
                    slug = ?, title = ?, competition_name = ?, category = ?, level = ?, year = ?, rank_award = ?,
                    participant_name = ?, participant_class = ?, organizer = ?, coach_name = ?, event_date = ?, location = ?,
                    summary = ?, story_content = ?, cover_image = ?, gallery_images = ?, news_id = ?, is_featured = ?, status = ?,
                    updated_at = ?
                 WHERE id = ?'
            )->execute([
                $p['slug'], $p['title'], $p['competitionName'], $p['category'], $p['level'], $p['year'], $p['rankAward'],
                $p['participantName'], $p['participantClass'], $p['organizer'], $p['coachName'], $p['eventDate'], $p['location'],
                $p['summary'], $p['storyContent'], $p['coverImage'], $p['galleryImagesJson'],
                $p['newsId'], $p['isFeatured'], $p['status'], mw_now_iso(), $id,
            ]);

            mw_audit_log($admin['id'], $admin['username'], 'ACHIEVEMENT_UPDATED', 'achievement', $id, $p['title']);
            mw_json(['slug' => $p['slug'], 'message' => 'Data prestasi berhasil diperbarui.']);
        }

        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM site_achievements WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Data prestasi tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'ACHIEVEMENT_DELETED', 'achievement', $id);
            mw_json(['message' => 'Data prestasi berhasil dihapus.']);
        }
    }

    return false;
}
