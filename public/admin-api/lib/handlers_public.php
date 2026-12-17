<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_handle_public(string $method, string $subPath): void
{
    $pdo = mw_db();

    if ($method === 'GET' && str_starts_with($subPath, '/public/media/')) {
        $file = substr($subPath, strlen('/public/media/'));
        mw_serve_stored_file($file);
    }

    if ($method === 'GET' && $subPath === '/public/favicon') {
        $stmt = $pdo->query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('favicon_url', 'logo_url')");
        $map = [];
        foreach ($stmt->fetchAll() as $row) {
            if (!empty($row['setting_value'])) {
                $map[(string)$row['setting_key']] = (string)$row['setting_value'];
            }
        }
        $target = trim($map['favicon_url'] ?? ($map['logo_url'] ?? ''));
        if ($target !== '' && preg_match('#^data:image/(png|jpeg|jpg|webp|x-icon|vnd\.microsoft\.icon);base64,([A-Za-z0-9+/=\s]+)$#i', $target, $m)) {
            $bin = base64_decode(preg_replace('/\s+/', '', $m[2]) ?? '', true);
            if ($bin !== false && $bin !== '') {
                $type = strtolower($m[1]);
                $mime = ($type === 'jpg' || $type === 'jpeg') ? 'image/jpeg'
                    : ($type === 'png' ? 'image/png'
                    : ($type === 'webp' ? 'image/webp' : 'image/x-icon'));
                header_remove('Pragma');
                header('Content-Type: ' . $mime);
                header('Content-Length: ' . strlen($bin));
                header('Cache-Control: public, max-age=86400');
                echo $bin;
                exit;
            }
        }
        if ($target !== '' && str_starts_with($target, '/admin-api/public/media/')) {
            mw_serve_stored_file(substr($target, strlen('/admin-api/public/media/')));
        }
        header('Location: /pwa-icon-192x192.png', true, 302);
        exit;
    }

    if ($method === 'GET' && preg_match('#^/public/downloads/([^/]+)/file$#', $subPath, $m)) {
        $id = $m[1];
        $stmt = $pdo->prepare('SELECT id, file_name, stored_name, is_published FROM site_downloads WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row || (int)$row['is_published'] !== 1) {
            mw_error('Dokumen tidak ditemukan.', 404);
        }
        $pdo->prepare('UPDATE site_downloads SET download_count = download_count + 1 WHERE id = ?')->execute([$id]);
        mw_serve_stored_file((string)$row['stored_name'], (string)$row['file_name']);
    }

    if ($method === 'GET' && $subPath === '/public/settings') {
        $rows = $pdo->query('SELECT setting_key AS key, setting_value AS value, setting_group AS "group", updated_at AS updatedAt FROM site_settings')->fetchAll();
        mw_json([
            'source' => count($rows) > 0 ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/menus') {
        $rows = $pdo->query(
            'SELECT id, label, url, icon, parent_id AS parentId, sort_order AS "order", is_active AS isActive
             FROM site_menus ORDER BY sort_order ASC, created_at ASC'
        )->fetchAll();
        foreach ($rows as &$r) {
            $r['isActive'] = (int)$r['isActive'] === 1;
            $r['order'] = (int)$r['order'];
        }
        mw_json([
            'source' => count($rows) > 0 ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/news') {
        $rows = $pdo->query(
            "SELECT id, title, excerpt, content, category, author, image_url AS imageUrl, status, publish_date AS publishDate
             FROM site_news WHERE status = 'Published' ORDER BY publish_date DESC"
        )->fetchAll();
        mw_json([
            'source' => count($rows) > 0 ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/news/summary') {
        $limit = max(1, min(20, (int)($_GET['limit'] ?? 6)));
        $stmt = $pdo->prepare(
            "SELECT id, title, excerpt, content, image_url AS imageUrl, category, publish_date AS publishDate
             FROM site_news WHERE status = 'Published' ORDER BY publish_date DESC LIMIT ?"
        );
        $stmt->execute([$limit]);
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) {
            if (empty($r['imageUrl']) && !empty($r['content'])) {
                if (preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', (string)$r['content'], $m)) {
                    $r['imageUrl'] = $m[1];
                }
            }
            if (empty($r['excerpt']) && !empty($r['content'])) {
                $r['excerpt'] = mb_substr(trim(strip_tags((string)$r['content'])), 0, 220, 'UTF-8');
            }
            unset($r['content']);
        }
        mw_json([
            'source' => count($rows) > 0 ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/gallery') {
        $limit = isset($_GET['limit']) ? max(1, min(60, (int)$_GET['limit'])) : 60;
        $stmt = $pdo->prepare(
            'SELECT id, title, description, url, category, created_at AS createdAt FROM site_gallery ORDER BY created_at DESC LIMIT ?'
        );
        $stmt->execute([$limit]);
        $rows = $stmt->fetchAll();
        mw_attach_gallery_achievements($pdo, $rows);
        mw_json([
            'source' => count($rows) > 0 ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if (mw_handle_achievements_public($pdo, $method, $subPath)) {
        return;
    }

    if ($method === 'GET' && preg_match('#^/public/pages/slug/([^/]+)$#', $subPath, $m)) {
        $slug = strtolower(trim(urldecode($m[1])));
        $stmt = $pdo->prepare(
            "SELECT id, slug, title, meta_description AS metaDescription, cover_image AS coverImage, content, status, updated_at AS updatedAt
             FROM site_pages WHERE slug = ? AND status = 'Published' LIMIT 1"
        );
        $stmt->execute([$slug]);
        $page = $stmt->fetch();
        $hasSettings = (int)$pdo->query('SELECT COUNT(*) FROM site_settings')->fetchColumn() > 0;
        mw_json([
            'source' => ($page || $hasSettings) ? 'standalone' : 'empty',
            'data' => $page ?: null,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/announcements/active') {
        $rows = $pdo->query(
            'SELECT id, title, description, type, image_url AS imageUrl, link_url AS linkUrl, link_label AS linkLabel
             FROM site_announcements WHERE is_active = 1 ORDER BY created_at DESC'
        )->fetchAll();
        $hasSettings = (int)$pdo->query('SELECT COUNT(*) FROM site_settings')->fetchColumn() > 0;
        mw_json([
            'source' => (count($rows) > 0 || $hasSettings) ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/downloads') {
        $rows = $pdo->query(
            'SELECT id, title, description, file_name AS fileName, file_path AS filePath, file_size AS fileSize,
                    file_type AS fileType, category, download_count AS downloadCount, is_published AS isPublished,
                    uploaded_by AS uploadedBy, created_at AS createdAt, updated_at AS updatedAt
             FROM site_downloads WHERE is_published = 1 ORDER BY created_at DESC'
        )->fetchAll();
        foreach ($rows as &$r) {
            $r['fileSize'] = (int)$r['fileSize'];
            $r['downloadCount'] = (int)$r['downloadCount'];
            $r['isPublished'] = (int)$r['isPublished'] === 1;
        }
        mw_json([
            'source' => count($rows) > 0 ? 'standalone' : 'empty',
            'data' => $rows,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/ppdb') {
        $row = $pdo->query("SELECT config_json FROM site_ppdb WHERE id = 'default' LIMIT 1")->fetch();
        $data = $row ? json_decode((string)$row['config_json'], true) : null;
        mw_json([
            'source' => is_array($data) ? 'standalone' : 'empty',
            'data' => is_array($data) ? $data : null,
        ]);
    }

    if ($method === 'GET' && $subPath === '/public/stats') {
        $stmt = $pdo->query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('stat_total_siswa','stat_total_gtk','stat_total_rombel','stat_total_berita')");
        $map = [];
        foreach ($stmt->fetchAll() as $row) {
            if ($row['setting_value'] !== null && $row['setting_value'] !== '') {
                $map[$row['setting_key']] = (int)$row['setting_value'];
            }
        }
        if (empty($map)) {
            mw_json(['source' => 'empty', 'data' => null]);
        }
        $newsCount = (int)$pdo->query("SELECT COUNT(*) FROM site_news WHERE status = 'Published'")->fetchColumn();
        mw_json([
            'source' => 'standalone',
            'data' => [
                'totalSiswa' => $map['stat_total_siswa'] ?? 0,
                'totalGTK' => $map['stat_total_gtk'] ?? 0,
                'totalRombel' => $map['stat_total_rombel'] ?? 0,
                'totalBerita' => $map['stat_total_berita'] ?? $newsCount,
            ],
        ]);
    }

    if ($method === 'POST' && $subPath === '/public/contacts') {
        $ip = mw_client_ip();
        mw_rate_limit_check('public_contact', $ip);

        $body = mw_read_json_body();
        // Honeypot field to block naive bots silently
        if (!empty($body['website'])) {
            mw_json(['message' => 'Pesan diterima.'], 201);
        }

        $name = mw_clean_text($body['name'] ?? '', 100);
        $email = mw_validate_email((string)($body['email'] ?? ''));
        $subject = mw_clean_text($body['subject'] ?? 'Pesan dari Website', 160);
        $message = mw_clean_text($body['message'] ?? '', 2500);

        if ($name === '' || $message === '') {
            mw_error('Nama, email, dan pesan wajib diisi.', 422);
        }

        mw_rate_limit_record_failure('public_contact', $ip, 10);

        $now = mw_now_iso();
        $id = mw_uuid_v4();
        $stmt = $pdo->prepare(
            'INSERT INTO contact_messages (id, name, email, subject, message, status, ip_address, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$id, $name, $email, $subject ?: 'Pesan dari Website', $message, 'unread', $ip, $now, $now]);

        mw_json(['id' => $id, 'message' => 'Pesan berhasil dikirim.'], 201);
    }

    if ($method === 'POST' && $subPath === '/public/alumni-submissions') {
        $ip = mw_client_ip();
        mw_rate_limit_check('public_alumni', $ip);

        $body = mw_read_json_body(65536);
        // Honeypot field to block automated bots silently
        if (!empty($body['website'])) {
            mw_json(['message' => 'Data alumni diterima.'], 201);
        }

        $consentGiven = filter_var($body['consentGiven'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if (!$consentGiven) {
            mw_error('Persetujuan pengolahan data pribadi wajib dicentang sebelum mengirim.', 422);
        }

        $rawType = strtolower(trim((string)($body['submissionType'] ?? 'update')));
        $submissionType = in_array($rawType, ['update', 'contribution', 'story'], true) ? $rawType : 'update';

        $fullName = mw_clean_text($body['fullName'] ?? '', 120);
        $gradYear = preg_replace('/[^0-9]/', '', (string)($body['gradYear'] ?? '')) ?? '';
        $maxGradYear = (int)date('Y') + 1;
        if ($fullName === '' || !preg_match('/^\d{4}$/', $gradYear) || (int)$gradYear < 1975 || (int)$gradYear > $maxGradYear) {
            mw_error('Nama lengkap dan tahun lulus yang valid (1975–' . $maxGradYear . ') wajib diisi.', 422);
        }

        $entryYearRaw = preg_replace('/[^0-9]/', '', (string)($body['entryYear'] ?? '')) ?? '';
        $entryYear = (preg_match('/^\d{4}$/', $entryYearRaw) && (int)$entryYearRaw >= 1970 && (int)$entryYearRaw <= $maxGradYear)
            ? $entryYearRaw
            : '';

        $program = mw_clean_text($body['program'] ?? '', 80);
        $city = mw_clean_text($body['city'] ?? '', 100);
        $activityStatus = mw_clean_text($body['activityStatus'] ?? '', 80);
        $institutionOrCompany = mw_clean_text($body['institutionOrCompany'] ?? '', 160);
        $email = mw_validate_email((string)($body['email'] ?? ''));
        $phoneRaw = preg_replace('/[^0-9+\-\s()]/', '', (string)($body['phone'] ?? '')) ?? '';
        $phone = mw_clean_text($phoneRaw, 30);
        $contributionInterest = mw_clean_text($body['contributionInterest'] ?? '', 140);
        $message = mw_clean_text($body['message'] ?? '', 2500);
        $allowStoryContact = filter_var($body['allowStoryContact'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;

        if ($submissionType === 'story' && $message === '') {
            mw_error('Silakan tuliskan kisah inspiratif atau pesan almamater Anda.', 422);
        }
        if ($submissionType === 'contribution' && $contributionInterest === '' && $message === '') {
            mw_error('Silakan pilih jalur kontribusi atau tuliskan rencana keterlibatan Anda.', 422);
        }

        mw_rate_limit_record_failure('public_alumni', $ip, 8);

        $now = mw_now_iso();
        $id = mw_uuid_v4();
        $typeLabel = $submissionType === 'contribution'
            ? 'Alumni Berbagi'
            : ($submissionType === 'story' ? 'Kisah Alumni' : 'Pembaruan Data');

        $summaryLines = [
            'Jenis Pengajuan: ' . $typeLabel,
            'Nama Lengkap: ' . $fullName,
            'Tahun Lulus: ' . $gradYear . ($entryYear !== '' ? ' (Masuk ' . $entryYear . ')' : ''),
            $program !== '' ? 'Program / Jurusan: ' . $program : null,
            $city !== '' ? 'Domisili: ' . $city : null,
            $activityStatus !== '' ? 'Aktivitas Saat Ini: ' . $activityStatus : null,
            $institutionOrCompany !== '' ? 'Kampus / Instansi / Usaha: ' . $institutionOrCompany : null,
            'Email: ' . $email,
            $phone !== '' ? 'No. HP / WhatsApp: ' . $phone : null,
            $contributionInterest !== '' ? 'Minat Kontribusi: ' . $contributionInterest : null,
            'Persetujuan Data Pribadi: Ya (UU PDP)',
            'Bersedia Dihubungi untuk Profil Publik: ' . ($allowStoryContact === 1 ? 'Ya' : 'Tidak'),
            $message !== '' ? "Catatan / Kisah:\n" . $message : null,
        ];
        $inboxMessage = mw_clean_text(implode("\n", array_values(array_filter($summaryLines))), 2500);
        $inboxSubject = mw_clean_text('[Alumni - ' . $typeLabel . '] ' . $fullName . ' (Lulus ' . $gradYear . ')', 160);

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare(
                'INSERT INTO alumni_submissions (
                    id, submission_type, full_name, grad_year, entry_year, program, city,
                    activity_status, institution_or_company, email, phone, contribution_interest,
                    message, consent_given, allow_story_contact, status, ip_address, created_at, updated_at
                 ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $id,
                $submissionType,
                $fullName,
                $gradYear,
                $entryYear,
                $program,
                $city,
                $activityStatus,
                $institutionOrCompany,
                $email,
                $phone,
                $contributionInterest,
                $message,
                $allowStoryContact,
                'pending',
                $ip,
                $now,
                $now,
            ]);

            $inboxId = mw_uuid_v4();
            $inboxStmt = $pdo->prepare(
                'INSERT INTO contact_messages (id, name, email, subject, message, status, ip_address, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $inboxStmt->execute([$inboxId, $fullName, $email, $inboxSubject, $inboxMessage, 'unread', $ip, $now, $now]);

            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }

        mw_json([
            'id' => $id,
            'submissionType' => $submissionType,
            'message' => 'Terima kasih, data Anda telah kami terima dan akan ditinjau oleh tim pengelola alumni MAN 2 Lombok Timur.',
        ], 201);
    }

    mw_error('Endpoint publik tidak ditemukan.', 404);
}
