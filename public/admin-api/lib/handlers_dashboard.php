<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_handle_dashboard(string $method, string $subPath): void
{
    $admin = mw_require_admin();
    if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        mw_verify_csrf_and_origin();
    }

    $pdo = mw_db();

    if ($method === 'GET' && $subPath === '/dashboard/overview') {
        $counts = [
            'news' => (int)$pdo->query('SELECT COUNT(*) FROM site_news')->fetchColumn(),
            'publishedNews' => (int)$pdo->query("SELECT COUNT(*) FROM site_news WHERE status = 'Published'")->fetchColumn(),
            'achievements' => (int)$pdo->query('SELECT COUNT(*) FROM site_achievements')->fetchColumn(),
            'gallery' => (int)$pdo->query('SELECT COUNT(*) FROM site_gallery')->fetchColumn(),
            'pages' => (int)$pdo->query('SELECT COUNT(*) FROM site_pages')->fetchColumn(),
            'menus' => (int)$pdo->query('SELECT COUNT(*) FROM site_menus')->fetchColumn(),
            'announcements' => (int)$pdo->query('SELECT COUNT(*) FROM site_announcements WHERE is_active = 1')->fetchColumn(),
            'downloads' => (int)$pdo->query('SELECT COUNT(*) FROM site_downloads')->fetchColumn(),
            'unreadContacts' => (int)$pdo->query("SELECT COUNT(*) FROM contact_messages WHERE status = 'unread'")->fetchColumn(),
            'totalContacts' => (int)$pdo->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn(),
            'alumniPending' => (int)$pdo->query("SELECT COUNT(*) FROM alumni_submissions WHERE status = 'pending'")->fetchColumn(),
            'alumniTotal' => (int)$pdo->query('SELECT COUNT(*) FROM alumni_submissions')->fetchColumn(),
            'admins' => (int)$pdo->query('SELECT COUNT(*) FROM admin_users WHERE is_active = 1')->fetchColumn(),
            'settings' => (int)$pdo->query('SELECT COUNT(*) FROM site_settings')->fetchColumn(),
            'ppdb' => (int)$pdo->query('SELECT COUNT(*) FROM site_ppdb')->fetchColumn(),
        ];

        $recentLogs = $pdo->query(
            'SELECT id, admin_username AS adminUsername, action, target_type AS targetType, ip_address AS ipAddress, details, created_at AS createdAt
             FROM audit_logs ORDER BY created_at DESC LIMIT 8'
        )->fetchAll();

        $maintenanceRow = $pdo->query("SELECT setting_value FROM site_settings WHERE setting_key = 'maintenance_mode' LIMIT 1")->fetch();

        mw_json([
            'counts' => $counts,
            'recentLogs' => $recentLogs,
            'security' => [
                'https' => mw_is_https(),
                'phpVersion' => PHP_VERSION,
                'setupLocked' => !file_exists(mw_data_dir() . DIRECTORY_SEPARATOR . 'SETUP_TOKEN.txt'),
                'dataOutsideWebroot' => !str_starts_with(mw_data_dir(), dirname(__DIR__, 2)),
                'maintenanceMode' => ($maintenanceRow['setting_value'] ?? 'false') === 'true',
            ],
        ]);
    }

    if ($method === 'POST' && $subPath === '/dashboard/upload') {
        $purpose = ($_POST['purpose'] ?? 'document') === 'image' ? 'image' : 'document';
        if (!isset($_FILES['file'])) {
            mw_error('Field berkas "file" tidak ditemukan.', 422);
        }
        $uploaded = mw_handle_upload($_FILES['file'], $purpose);
        mw_audit_log($admin['id'], $admin['username'], 'FILE_UPLOADED', 'upload', $uploaded['storedName'], $uploaded['originalName']);
        mw_json($uploaded, 201);
    }

    // ── NEWS CRUD ──
    if ($subPath === '/dashboard/news') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT id, title, excerpt, content, category, author, image_url AS imageUrl, status, publish_date AS publishDate, updated_at AS updatedAt
                 FROM site_news ORDER BY publish_date DESC'
            )->fetchAll();
            mw_json($rows);
        }
        if ($method === 'POST') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 200);
            $content = mw_sanitize_html((string)($b['content'] ?? ''));
            if ($title === '' || trim(strip_tags($content)) === '') {
                mw_error('Judul dan isi berita wajib diisi.', 422);
            }
            $category = in_array($b['category'] ?? '', ['Academic', 'Event', 'Alert', 'General'], true) ? $b['category'] : 'General';
            $status = in_array($b['status'] ?? '', ['Published', 'Draft'], true) ? $b['status'] : 'Published';
            $rawExcerpt = trim((string)($b['excerpt'] ?? ''));
            $excerpt = mw_clean_text($rawExcerpt !== '' ? $rawExcerpt : mw_extract_excerpt_from_html($content, 220), 300);
            $author = mw_clean_text($b['author'] ?? $admin['fullName'], 80) ?: 'Admin MAN 2';
            $imageUrl = mw_validate_url((string)($b['imageUrl'] ?? ''), true);
            $publishDate = mw_clean_text($b['publishDate'] ?? mw_now_iso(), 40) ?: mw_now_iso();
            $id = mw_uuid_v4();
            $now = mw_now_iso();

            $pdo->prepare(
                'INSERT INTO site_news (id, title, excerpt, content, category, author, image_url, status, publish_date, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([$id, $title, $excerpt, $content, $category, $author, $imageUrl, $status, $publishDate, $now, $now]);

            mw_audit_log($admin['id'], $admin['username'], 'NEWS_CREATED', 'news', $id, $title);
            mw_json(['id' => $id, 'message' => 'Berita berhasil ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/news/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 200);
            $content = mw_sanitize_html((string)($b['content'] ?? ''));
            if ($title === '' || trim(strip_tags($content)) === '') {
                mw_error('Judul dan isi berita wajib diisi.', 422);
            }
            $category = in_array($b['category'] ?? '', ['Academic', 'Event', 'Alert', 'General'], true) ? $b['category'] : 'General';
            $status = in_array($b['status'] ?? '', ['Published', 'Draft'], true) ? $b['status'] : 'Published';
            $rawExcerpt = trim((string)($b['excerpt'] ?? ''));
            $excerpt = mw_clean_text($rawExcerpt !== '' ? $rawExcerpt : mw_extract_excerpt_from_html($content, 220), 300);
            $author = mw_clean_text($b['author'] ?? $admin['fullName'], 80) ?: 'Admin MAN 2';
            $imageUrl = mw_validate_url((string)($b['imageUrl'] ?? ''), true);
            $publishDate = mw_clean_text($b['publishDate'] ?? mw_now_iso(), 40) ?: mw_now_iso();

            $stmt = $pdo->prepare(
                'UPDATE site_news SET title = ?, excerpt = ?, content = ?, category = ?, author = ?, image_url = ?, status = ?, publish_date = ?, updated_at = ? WHERE id = ?'
            );
            $stmt->execute([$title, $excerpt, $content, $category, $author, $imageUrl, $status, $publishDate, mw_now_iso(), $id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Berita tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'NEWS_UPDATED', 'news', $id, $title);
            mw_json(['message' => 'Berita berhasil diperbarui.']);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM site_news WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Berita tidak ditemukan.', 404);
            }
            // Detach deleted news from achievements cleanly so cards automatically fall back to /prestasi/:slug
            $pdo->prepare('UPDATE site_achievements SET news_id = NULL, updated_at = ? WHERE news_id = ?')
                ->execute([mw_now_iso(), $id]);
            mw_audit_log($admin['id'], $admin['username'], 'NEWS_DELETED', 'news', $id);
            mw_json(['message' => 'Berita berhasil dihapus.']);
        }
    }

    // ── GALLERY CRUD ──
    if ($subPath === '/dashboard/gallery') {
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT id, title, description, url, category, created_at AS createdAt FROM site_gallery ORDER BY created_at DESC')->fetchAll();
            mw_json($rows);
        }
        if ($method === 'POST') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 160);
            $url = mw_validate_url((string)($b['url'] ?? ''), true);
            $description = mw_clean_text($b['description'] ?? '', 500);
            $category = mw_clean_text($b['category'] ?? 'General', 60) ?: 'General';
            if ($title === '' || $url === '') {
                mw_error('Judul dan URL gambar wajib diisi.', 422);
            }
            $id = mw_uuid_v4();
            $now = mw_now_iso();
            $pdo->prepare('INSERT INTO site_gallery (id, title, description, url, category, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
                ->execute([$id, $title, $description, $url, $category, $now, $now]);
            mw_audit_log($admin['id'], $admin['username'], 'GALLERY_CREATED', 'gallery', $id, $title);
            mw_json(['id' => $id, 'message' => 'Foto galeri berhasil ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/gallery/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 160);
            $url = mw_validate_url((string)($b['url'] ?? ''), true);
            $description = mw_clean_text($b['description'] ?? '', 500);
            $category = mw_clean_text($b['category'] ?? 'General', 60) ?: 'General';
            if ($title === '' || $url === '') {
                mw_error('Judul dan URL gambar wajib diisi.', 422);
            }
            $exists = $pdo->prepare('SELECT id FROM site_gallery WHERE id = ? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetch()) {
                mw_error('Item galeri tidak ditemukan.', 404);
            }
            $pdo->prepare('UPDATE site_gallery SET title = ?, description = ?, url = ?, category = ?, updated_at = ? WHERE id = ?')
                ->execute([$title, $description, $url, $category, mw_now_iso(), $id]);
            mw_audit_log($admin['id'], $admin['username'], 'GALLERY_UPDATED', 'gallery', $id, $title);
            mw_json(['message' => 'Foto galeri berhasil diperbarui.']);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM site_gallery WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Item galeri tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'GALLERY_DELETED', 'gallery', $id);
            mw_json(['message' => 'Foto galeri dihapus.']);
        }
    }

    // ── PAGES CRUD ──
    if ($subPath === '/dashboard/pages') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT id, slug, title, meta_description AS metaDescription, cover_image AS coverImage, content, status, updated_at AS updatedAt
                 FROM site_pages ORDER BY updated_at DESC'
            )->fetchAll();
            mw_json($rows);
        }
        if ($method === 'POST') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 180);
            $slug = mw_validate_slug((string)($b['slug'] ?? $title));
            $content = mw_sanitize_html((string)($b['content'] ?? ''));
            $metaDesc = mw_clean_text($b['metaDescription'] ?? '', 300);
            $coverImage = mw_validate_url((string)($b['coverImage'] ?? ''), true);
            $status = in_array($b['status'] ?? '', ['Published', 'Draft'], true) ? $b['status'] : 'Published';
            if ($title === '') {
                mw_error('Judul halaman wajib diisi.', 422);
            }
            $id = mw_uuid_v4();
            $now = mw_now_iso();
            try {
                $pdo->prepare(
                    'INSERT INTO site_pages (id, slug, title, meta_description, cover_image, content, status, created_at, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
                )->execute([$id, $slug, $title, $metaDesc, $coverImage, $content, $status, $now, $now]);
            } catch (PDOException) {
                mw_error('Slug halaman sudah digunakan.', 409);
            }
            mw_audit_log($admin['id'], $admin['username'], 'PAGE_CREATED', 'page', $id, $slug);
            mw_json(['id' => $id, 'slug' => $slug, 'message' => 'Halaman berhasil dibuat.'], 201);
        }
    }

    if (preg_match('#^/dashboard/pages/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 180);
            $slug = mw_validate_slug((string)($b['slug'] ?? $title));
            $content = mw_sanitize_html((string)($b['content'] ?? ''));
            $metaDesc = mw_clean_text($b['metaDescription'] ?? '', 300);
            $coverImage = mw_validate_url((string)($b['coverImage'] ?? ''), true);
            $status = in_array($b['status'] ?? '', ['Published', 'Draft'], true) ? $b['status'] : 'Published';
            if ($title === '') {
                mw_error('Judul halaman wajib diisi.', 422);
            }
            try {
                $stmt = $pdo->prepare(
                    'UPDATE site_pages SET slug = ?, title = ?, meta_description = ?, cover_image = ?, content = ?, status = ?, updated_at = ? WHERE id = ?'
                );
                $stmt->execute([$slug, $title, $metaDesc, $coverImage, $content, $status, mw_now_iso(), $id]);
                if ($stmt->rowCount() === 0) {
                    mw_error('Halaman tidak ditemukan.', 404);
                }
            } catch (PDOException) {
                mw_error('Slug halaman sudah digunakan.', 409);
            }
            mw_audit_log($admin['id'], $admin['username'], 'PAGE_UPDATED', 'page', $id, $slug);
            mw_json(['message' => 'Halaman berhasil diperbarui.']);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM site_pages WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Halaman tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'PAGE_DELETED', 'page', $id);
            mw_json(['message' => 'Halaman berhasil dihapus.']);
        }
    }

    // ── MENUS CRUD ──
    if ($subPath === '/dashboard/menus') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT id, label, url, icon, parent_id AS parentId, sort_order AS "order", is_active AS isActive
                 FROM site_menus ORDER BY sort_order ASC, created_at ASC'
            )->fetchAll();
            foreach ($rows as &$r) {
                $r['isActive'] = (int)$r['isActive'] === 1;
                $r['order'] = (int)$r['order'];
            }
            mw_json($rows);
        }
        if ($method === 'POST') {
            $b = mw_read_json_body();
            $label = mw_clean_text($b['label'] ?? '', 80);
            $url = mw_validate_url((string)($b['url'] ?? '/'), true);
            $icon = !empty($b['icon']) ? mw_validate_url((string)$b['icon'], true) : null;
            $parentId = !empty($b['parentId']) ? mw_clean_text($b['parentId'], 64) : null;
            $order = (int)($b['order'] ?? 0);
            $isActive = !isset($b['isActive']) || (bool)$b['isActive'] ? 1 : 0;
            if ($label === '' || $url === '') {
                mw_error('Label dan URL menu wajib diisi.', 422);
            }
            $id = mw_uuid_v4();
            $now = mw_now_iso();
            $pdo->prepare(
                'INSERT INTO site_menus (id, label, url, icon, parent_id, sort_order, is_active, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([$id, $label, $url, $icon, $parentId, $order, $isActive, $now, $now]);
            mw_audit_log($admin['id'], $admin['username'], 'MENU_CREATED', 'menu', $id, $label);
            mw_json(['id' => $id, 'message' => 'Menu berhasil ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/menus/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $b = mw_read_json_body();
            $label = mw_clean_text($b['label'] ?? '', 80);
            $url = mw_validate_url((string)($b['url'] ?? '/'), true);
            $icon = !empty($b['icon']) ? mw_validate_url((string)$b['icon'], true) : null;
            $parentId = !empty($b['parentId']) ? mw_clean_text($b['parentId'], 64) : null;
            $order = (int)($b['order'] ?? 0);
            $isActive = !isset($b['isActive']) || (bool)$b['isActive'] ? 1 : 0;
            if ($label === '' || $url === '') {
                mw_error('Label dan URL menu wajib diisi.', 422);
            }
            $stmt = $pdo->prepare(
                'UPDATE site_menus SET label = ?, url = ?, icon = ?, parent_id = ?, sort_order = ?, is_active = ?, updated_at = ? WHERE id = ?'
            );
            $stmt->execute([$label, $url, $icon, $parentId, $order, $isActive, mw_now_iso(), $id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Menu tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'MENU_UPDATED', 'menu', $id, $label);
            mw_json(['message' => 'Menu diperbarui.']);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('UPDATE site_menus SET parent_id = NULL WHERE parent_id = ?')->execute([$id]);
            $stmt = $pdo->prepare('DELETE FROM site_menus WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Menu tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'MENU_DELETED', 'menu', $id);
            mw_json(['message' => 'Menu dihapus.']);
        }
    }

    // ── ANNOUNCEMENTS POPUP CRUD ──
    if ($subPath === '/dashboard/announcements') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT id, title, description, type, image_url AS imageUrl, link_url AS linkUrl, link_label AS linkLabel, is_active AS isActive, created_at AS createdAt
                 FROM site_announcements ORDER BY created_at DESC'
            )->fetchAll();
            foreach ($rows as &$r) {
                $r['isActive'] = (int)$r['isActive'] === 1;
            }
            mw_json($rows);
        }
        if ($method === 'POST') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 180);
            if ($title === '') {
                mw_error('Judul pengumuman wajib diisi.', 422);
            }
            $type = ($b['type'] ?? '') === 'image' ? 'image' : 'announcement';
            $desc = mw_clean_text($b['description'] ?? '', 1500);
            $imageUrl = mw_validate_url((string)($b['imageUrl'] ?? ''), true);
            $linkUrl = mw_validate_url((string)($b['linkUrl'] ?? ''), true);
            $linkLabel = mw_clean_text($b['linkLabel'] ?? 'Selengkapnya', 60);
            $isActive = !isset($b['isActive']) || (bool)$b['isActive'] ? 1 : 0;
            $id = mw_uuid_v4();
            $now = mw_now_iso();

            $pdo->prepare(
                'INSERT INTO site_announcements (id, title, description, type, image_url, link_url, link_label, is_active, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            )->execute([$id, $title, $desc, $type, $imageUrl, $linkUrl, $linkLabel, $isActive, $now, $now]);
            mw_audit_log($admin['id'], $admin['username'], 'ANNOUNCEMENT_CREATED', 'announcement', $id, $title);
            mw_json(['id' => $id, 'message' => 'Pengumuman popup ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/announcements/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 180);
            if ($title === '') {
                mw_error('Judul pengumuman wajib diisi.', 422);
            }
            $type = ($b['type'] ?? '') === 'image' ? 'image' : 'announcement';
            $desc = mw_clean_text($b['description'] ?? '', 1500);
            $imageUrl = mw_validate_url((string)($b['imageUrl'] ?? ''), true);
            $linkUrl = mw_validate_url((string)($b['linkUrl'] ?? ''), true);
            $linkLabel = mw_clean_text($b['linkLabel'] ?? 'Selengkapnya', 60);
            $isActive = !isset($b['isActive']) || (bool)$b['isActive'] ? 1 : 0;

            $exists = $pdo->prepare('SELECT id FROM site_announcements WHERE id = ? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetch()) {
                mw_error('Pengumuman tidak ditemukan.', 404);
            }
            $pdo->prepare(
                'UPDATE site_announcements SET title = ?, description = ?, type = ?, image_url = ?, link_url = ?, link_label = ?, is_active = ?, updated_at = ? WHERE id = ?'
            )->execute([$title, $desc, $type, $imageUrl, $linkUrl, $linkLabel, $isActive, mw_now_iso(), $id]);
            mw_audit_log($admin['id'], $admin['username'], 'ANNOUNCEMENT_UPDATED', 'announcement', $id, $title);
            mw_json(['message' => 'Pengumuman popup diperbarui.']);
        }
        if ($method === 'PATCH') {
            $b = mw_read_json_body();
            $isActive = !empty($b['isActive']) ? 1 : 0;
            $stmt = $pdo->prepare('UPDATE site_announcements SET is_active = ?, updated_at = ? WHERE id = ?');
            $stmt->execute([$isActive, mw_now_iso(), $id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Pengumuman tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'ANNOUNCEMENT_TOGGLED', 'announcement', $id);
            mw_json(['message' => 'Status pengumuman diperbarui.']);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM site_announcements WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Pengumuman tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'ANNOUNCEMENT_DELETED', 'announcement', $id);
            mw_json(['message' => 'Pengumuman dihapus.']);
        }
    }

    // ── DOWNLOADS CRUD ──
    if ($subPath === '/dashboard/downloads') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT id, title, description, file_name AS fileName, file_path AS filePath, file_size AS fileSize,
                        file_type AS fileType, category, download_count AS downloadCount, is_published AS isPublished,
                        uploaded_by AS uploadedBy, created_at AS createdAt
                 FROM site_downloads ORDER BY created_at DESC'
            )->fetchAll();
            foreach ($rows as &$r) {
                $r['fileSize'] = (int)$r['fileSize'];
                $r['downloadCount'] = (int)$r['downloadCount'];
                $r['isPublished'] = (int)$r['isPublished'] === 1;
            }
            mw_json($rows);
        }
        if ($method === 'POST') {
            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 180);
            $storedName = basename((string)($b['storedName'] ?? ''));
            $externalPath = trim((string)($b['filePath'] ?? ''));
            $fileName = mw_clean_text($b['fileName'] ?? '', 180);
            $fileSize = max(0, (int)($b['fileSize'] ?? 0));
            $fileType = mw_clean_text($b['fileType'] ?? 'pdf', 20);
            $category = in_array($b['category'] ?? '', ['pdf_documents', 'project_assets', 'archive'], true) ? $b['category'] : 'pdf_documents';
            $desc = mw_clean_text($b['description'] ?? '', 400);

            $isUploaded = preg_match('/^[a-f0-9]{32}\.(jpg|png|webp|pdf|docx|xlsx|pptx|zip)$/', $storedName) === 1;
            $validPath = $isUploaded ? '/admin-api/public/media/' . $storedName : mw_validate_url($externalPath, true);
            if ($title === '' || $validPath === '') {
                mw_error('Judul dan berkas unggahan atau URL dokumen yang valid wajib diisi.', 422);
            }

            $id = mw_uuid_v4();
            $now = mw_now_iso();
            $pdo->prepare(
                'INSERT INTO site_downloads (id, title, description, file_name, stored_name, file_path, file_size, file_type, category, download_count, is_published, uploaded_by, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?)'
            )->execute([$id, $title, $desc, $fileName ?: basename($validPath), $isUploaded ? $storedName : '', $validPath, $fileSize, $fileType, $category, $admin['fullName'], $now, $now]);
            mw_audit_log($admin['id'], $admin['username'], 'DOWNLOAD_CREATED', 'download', $id, $title);
            mw_json(['id' => $id, 'message' => 'Dokumen unduhan ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/downloads/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PUT') {
            $stmt = $pdo->prepare('SELECT stored_name, file_path, file_name, file_size, file_type, is_published FROM site_downloads WHERE id = ? LIMIT 1');
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            if (!$existing) {
                mw_error('Dokumen tidak ditemukan.', 404);
            }

            $b = mw_read_json_body();
            $title = mw_clean_text($b['title'] ?? '', 180);
            if ($title === '') {
                mw_error('Judul dokumen wajib diisi.', 422);
            }
            $category = in_array($b['category'] ?? '', ['pdf_documents', 'project_assets', 'archive'], true) ? $b['category'] : 'pdf_documents';
            $desc = mw_clean_text($b['description'] ?? '', 400);
            $isPublished = !isset($b['isPublished']) ? (int)$existing['is_published'] : ((bool)$b['isPublished'] ? 1 : 0);

            $storedName = basename((string)($b['storedName'] ?? ''));
            $externalPath = trim((string)($b['filePath'] ?? ''));
            $oldStored = (string)($existing['stored_name'] ?? '');
            $nextStored = $oldStored;
            $nextPath = (string)$existing['file_path'];
            $nextFileName = (string)$existing['file_name'];
            $nextFileSize = (int)$existing['file_size'];
            $nextFileType = (string)$existing['file_type'];

            $isNewUpload = $storedName !== '' && preg_match('/^[a-f0-9]{32}\.(jpg|png|webp|pdf|docx|xlsx|pptx|zip)$/', $storedName) === 1;
            if ($isNewUpload) {
                $nextStored = $storedName;
                $nextPath = '/admin-api/public/media/' . $storedName;
                $nextFileName = mw_clean_text($b['fileName'] ?? $storedName, 180) ?: $storedName;
                $nextFileSize = max(0, (int)($b['fileSize'] ?? 0));
                $nextFileType = mw_clean_text($b['fileType'] ?? 'pdf', 20) ?: 'pdf';
            } elseif ($externalPath !== '') {
                $validExt = mw_validate_url($externalPath, true);
                if ($validExt === '') {
                    mw_error('URL atau path dokumen tidak valid.', 422);
                }
                if ($validExt !== $nextPath) {
                    $nextStored = '';
                }
                $nextPath = $validExt;
                $nextFileName = mw_clean_text($b['fileName'] ?? basename($validExt), 180) ?: basename($validExt);
                $nextFileSize = max(0, (int)($b['fileSize'] ?? $nextFileSize));
                $nextFileType = mw_clean_text($b['fileType'] ?? $nextFileType, 20) ?: 'pdf';
            }

            $pdo->prepare(
                'UPDATE site_downloads SET title = ?, description = ?, file_name = ?, stored_name = ?, file_path = ?, file_size = ?, file_type = ?, category = ?, is_published = ?, updated_at = ? WHERE id = ?'
            )->execute([$title, $desc, $nextFileName, $nextStored, $nextPath, $nextFileSize, $nextFileType, $category, $isPublished, mw_now_iso(), $id]);

            if ($oldStored !== '' && $oldStored !== $nextStored && preg_match('/^[a-f0-9]{32}\.(jpg|png|webp|gif|pdf|docx|xlsx|pptx|zip|apk)$/', $oldStored)) {
                $refStmt = $pdo->prepare('SELECT COUNT(*) FROM site_downloads WHERE stored_name = ?');
                $refStmt->execute([$oldStored]);
                if ((int)$refStmt->fetchColumn() === 0) {
                    $oldPath = mw_data_dir() . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . $oldStored;
                    if (is_file($oldPath)) {
                        @unlink($oldPath);
                    }
                }
            }

            mw_audit_log($admin['id'], $admin['username'], 'DOWNLOAD_UPDATED', 'download', $id, $title);
            mw_json(['message' => 'Dokumen unduhan diperbarui.']);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('SELECT stored_name FROM site_downloads WHERE id = ?');
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row) {
                mw_error('Dokumen tidak ditemukan.', 404);
            }
            $pdo->prepare('DELETE FROM site_downloads WHERE id = ?')->execute([$id]);
            $stored = (string)($row['stored_name'] ?? '');
            if (preg_match('/^[a-f0-9]{32}\.(jpg|png|webp|gif|pdf|docx|xlsx|pptx|zip|apk)$/', $stored)) {
                $refStmt = $pdo->prepare('SELECT COUNT(*) FROM site_downloads WHERE stored_name = ?');
                $refStmt->execute([$stored]);
                $refCount = (int)$refStmt->fetchColumn();
                if ($refCount === 0) {
                    $filePath = mw_data_dir() . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . $stored;
                    if (is_file($filePath)) {
                        @unlink($filePath);
                    }
                }
            }
            mw_audit_log($admin['id'], $admin['username'], 'DOWNLOAD_DELETED', 'download', $id);
            mw_json(['message' => 'Dokumen dihapus.']);
        }
    }

    // ── CONTACTS INBOX ──
    if ($subPath === '/dashboard/contacts' && $method === 'GET') {
        $rows = $pdo->query(
            'SELECT id, name, email, subject, message, status, ip_address AS ipAddress, created_at AS createdAt
             FROM contact_messages ORDER BY created_at DESC LIMIT 200'
        )->fetchAll();
        mw_json($rows);
    }

    if (preg_match('#^/dashboard/contacts/([^/]+)$#', $subPath, $m)) {
        $id = $m[1];
        if ($method === 'PATCH') {
            $b = mw_read_json_body();
            $status = in_array($b['status'] ?? '', ['unread', 'read', 'archived'], true) ? $b['status'] : 'read';
            $stmt = $pdo->prepare('UPDATE contact_messages SET status = ?, updated_at = ? WHERE id = ?');
            $stmt->execute([$status, mw_now_iso(), $id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Pesan tidak ditemukan.', 404);
            }
            mw_json(['message' => 'Status pesan diperbarui.']);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM contact_messages WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Pesan tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'CONTACT_DELETED', 'contact', $id);
            mw_json(['message' => 'Pesan dihapus.']);
        }
    }

    // ── SITE SETTINGS ──
    if ($subPath === '/dashboard/settings') {
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT setting_key AS key, setting_value AS value, setting_group AS "group" FROM site_settings')->fetchAll();
            mw_json($rows);
        }
        if ($method === 'PUT') {
            $b = mw_read_json_body(1048576);
            $items = $b['settings'] ?? [];
            if (!is_array($items)) {
                mw_error('Format pengaturan tidak valid.', 422);
            }

            $pdo->beginTransaction();
            try {
                mw_save_settings_map($pdo, $items, false);
                $pdo->commit();
            } catch (Throwable $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $e;
            }

            mw_audit_log($admin['id'], $admin['username'], 'SETTINGS_UPDATED', 'settings', null, 'Updated site settings');
            mw_json(['message' => 'Pengaturan website berhasil disimpan.']);
        }
    }

    // ── PPDB / PMB CONFIGURATION ──
    if ($subPath === '/dashboard/ppdb') {
        mw_handle_ppdb_dashboard($pdo, $admin, $method);
    }

    // ── ACHIEVEMENTS (KEJUARAAN & PRESTASI) CRUD ──
    if (mw_handle_achievements_dashboard($pdo, $admin, $method, $subPath)) {
        return;
    }

    // ── ALUMNI MANAGEMENT & SHOWCASE ──
    if (mw_handle_alumni_dashboard($pdo, $admin, $method, $subPath)) {
        return;
    }

    // ── IMPORT / SYNC LEGACY PUBLIC WEBSITE DATA ──
    if ($method === 'POST' && $subPath === '/dashboard/import-legacy') {
        mw_handle_import_legacy($pdo, $admin);
    }

    if ($method === 'POST' && $subPath === '/dashboard/localize-media') {
        mw_handle_localize_media($pdo, $admin);
    }

    // ── ADMIN USERS MANAGEMENT ──
    if ($subPath === '/dashboard/admins') {
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT id, username, email, full_name AS fullName, role, is_active AS isActive, last_login_at AS lastLoginAt, created_at AS createdAt
                 FROM admin_users ORDER BY created_at ASC'
            )->fetchAll();
            foreach ($rows as &$r) {
                $r['isActive'] = (int)$r['isActive'] === 1;
            }
            mw_json($rows);
        }
        if ($method === 'POST') {
            mw_require_superadmin();
            $b = mw_read_json_body();
            $username = mw_validate_username((string)($b['username'] ?? ''));
            $email = mw_validate_email((string)($b['email'] ?? ''));
            $fullName = mw_clean_text($b['fullName'] ?? '', 100);
            $role = ($b['role'] ?? 'admin') === 'superadmin' ? 'superadmin' : 'admin';
            $password = (string)($b['password'] ?? '');
            if ($fullName === '') {
                mw_error('Nama lengkap wajib diisi.', 422);
            }
            mw_validate_password_strength($password);

            $id = mw_uuid_v4();
            $now = mw_now_iso();
            try {
                $pdo->prepare(
                    'INSERT INTO admin_users (id, username, email, full_name, role, password_hash, is_active, created_at, updated_at)
                     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)'
                )->execute([$id, $username, $email, $fullName, $role, mw_hash_password($password), $now, $now]);
            } catch (PDOException) {
                mw_error('Username atau email sudah terdaftar.', 409);
            }
            mw_audit_log($admin['id'], $admin['username'], 'ADMIN_CREATED', 'admin_user', $id, $username);
            mw_json(['id' => $id, 'message' => 'Akun admin baru berhasil ditambahkan.'], 201);
        }
    }

    if (preg_match('#^/dashboard/admins/([^/]+)$#', $subPath, $m)) {
        mw_require_superadmin();
        $id = $m[1];
        if ($method === 'PATCH') {
            if ($id === $admin['id']) {
                mw_error('Anda tidak dapat menonaktifkan akun Anda sendiri.', 422);
            }
            $b = mw_read_json_body();
            $isActive = !empty($b['isActive']) ? 1 : 0;
            $stmt = $pdo->prepare('UPDATE admin_users SET is_active = ?, updated_at = ? WHERE id = ?');
            $stmt->execute([$isActive, mw_now_iso(), $id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Akun admin tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'ADMIN_STATUS_CHANGED', 'admin_user', $id, 'isActive=' . $isActive);
            mw_json(['message' => 'Status akun admin diperbarui.']);
        }
    }

    if ($method === 'GET' && $subPath === '/dashboard/audit-logs') {
        $rows = $pdo->query(
            'SELECT id, admin_username AS adminUsername, action, target_type AS targetType, target_id AS targetId, ip_address AS ipAddress, details, created_at AS createdAt
             FROM audit_logs ORDER BY created_at DESC LIMIT 100'
        )->fetchAll();
        mw_json($rows);
    }

    mw_error('Endpoint dashboard tidak ditemukan.', 404);
}
