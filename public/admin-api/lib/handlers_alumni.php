<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_alumni_showcase_defaults(): array
{
    return [
        'heroTitle' => '',
        'heroSubtitle' => '',
        'heroImageUrl' => '',
        'aboutHtml' => '',
        'metrics' => [],
        'stories' => [],
        'agendas' => [],
        'includedNewsIds' => [],
        'excludedNewsIds' => [],
        'includedGalleryIds' => [],
        'excludedGalleryIds' => [],
        'updatedAt' => '',
    ];
}

function mw_alumni_load_about_fallback(PDO $pdo): string
{
    $stmt = $pdo->prepare("SELECT content FROM site_pages WHERE slug = 'alumni-profil' LIMIT 1");
    $stmt->execute();
    $raw = (string)($stmt->fetchColumn() ?: '');
    if ($raw === '') {
        return '';
    }
    $clean = preg_replace('/<script[^>]*data-alumni-[a-z-]+[^>]*>[\s\S]*?<\/script>/i', '', $raw) ?? $raw;
    return trim($clean);
}

function mw_alumni_normalize_showcase(PDO $pdo, array $data, bool $forPublic = false): array
{
    $def = mw_alumni_showcase_defaults();
    $merged = array_merge($def, $data);

    $heroTitle = mw_clean_text($merged['heroTitle'] ?? '', 140);
    $heroSubtitle = mw_clean_text($merged['heroSubtitle'] ?? '', 360);
    $heroImageUrl = trim((string)($merged['heroImageUrl'] ?? '')) !== ''
        ? mw_validate_url((string)$merged['heroImageUrl'], true)
        : '';

    $aboutHtml = trim((string)($merged['aboutHtml'] ?? ''));
    if ($aboutHtml === '') {
        $aboutHtml = mw_alumni_load_about_fallback($pdo);
    }

    $metrics = [];
    foreach ((array)($merged['metrics'] ?? []) as $idx => $m) {
        if (!is_array($m)) {
            continue;
        }
        $val = mw_clean_text($m['value'] ?? '', 40);
        $lbl = mw_clean_text($m['label'] ?? '', 80);
        $note = mw_clean_text($m['note'] ?? '', 160);
        $isActive = !isset($m['isActive']) || filter_var($m['isActive'], FILTER_VALIDATE_BOOLEAN);
        if ($val === '' || $lbl === '') {
            continue;
        }
        if ($forPublic && !$isActive) {
            continue;
        }
        $metrics[] = [
            'id' => mw_clean_text($m['id'] ?? ('metric-' . ($idx + 1)), 64) ?: ('metric-' . ($idx + 1)),
            'value' => $val,
            'label' => $lbl,
            'note' => $note,
            'isActive' => $isActive,
        ];
        if (count($metrics) >= 4) {
            break;
        }
    }

    $stories = [];
    foreach ((array)($merged['stories'] ?? []) as $idx => $s) {
        if (!is_array($s)) {
            continue;
        }
        $name = mw_clean_text($s['name'] ?? '', 120);
        $gradYear = mw_clean_text($s['gradYear'] ?? '', 16);
        $program = mw_clean_text($s['program'] ?? '', 80);
        $role = mw_clean_text($s['roleOrAchievement'] ?? '', 180);
        $quote = mw_clean_text($s['quoteOrSummary'] ?? '', 1500);
        $imageUrl = trim((string)($s['imageUrl'] ?? '')) !== ''
            ? mw_validate_url((string)$s['imageUrl'], true)
            : '';
        $status = ($s['status'] ?? 'Published') === 'Draft' ? 'Draft' : 'Published';
        $sourceSubId = mw_clean_text($s['sourceSubmissionId'] ?? '', 64);

        if ($name === '' || $quote === '') {
            continue;
        }
        if ($forPublic && $status !== 'Published') {
            continue;
        }
        $stories[] = [
            'id' => mw_clean_text($s['id'] ?? ('story-' . ($idx + 1)), 64) ?: mw_uuid_v4(),
            'name' => $name,
            'gradYear' => $gradYear,
            'program' => $program,
            'roleOrAchievement' => $role,
            'quoteOrSummary' => $quote,
            'imageUrl' => $imageUrl,
            'sourceSubmissionId' => $sourceSubId,
            'status' => $status,
        ];
    }

    $agendas = [];
    foreach ((array)($merged['agendas'] ?? []) as $idx => $a) {
        if (!is_array($a)) {
            continue;
        }
        $title = mw_clean_text($a['title'] ?? '', 160);
        $dateText = mw_clean_text($a['dateText'] ?? '', 100);
        $location = mw_clean_text($a['location'] ?? '', 140);
        $description = mw_clean_text($a['description'] ?? '', 800);
        $isActive = !isset($a['isActive']) || filter_var($a['isActive'], FILTER_VALIDATE_BOOLEAN);

        if ($title === '' || $dateText === '') {
            continue;
        }
        if ($forPublic && !$isActive) {
            continue;
        }
        $agendas[] = [
            'id' => mw_clean_text($a['id'] ?? ('agenda-' . ($idx + 1)), 64) ?: mw_uuid_v4(),
            'title' => $title,
            'dateText' => $dateText,
            'location' => $location,
            'description' => $description,
            'isActive' => $isActive,
        ];
    }

    $cleanIdList = static function (mixed $raw): array {
        if (!is_array($raw)) {
            return [];
        }
        $seen = [];
        $out = [];
        foreach ($raw as $val) {
            $id = mw_clean_text((string)$val, 64);
            if ($id !== '' && !isset($seen[$id])) {
                $seen[$id] = true;
                $out[] = $id;
            }
        }
        return array_slice($out, 0, 100);
    };

    return [
        'heroTitle' => $heroTitle,
        'heroSubtitle' => $heroSubtitle,
        'heroImageUrl' => $heroImageUrl,
        'aboutHtml' => $aboutHtml,
        'metrics' => $metrics,
        'stories' => $stories,
        'agendas' => $agendas,
        'includedNewsIds' => $cleanIdList($merged['includedNewsIds'] ?? []),
        'excludedNewsIds' => $cleanIdList($merged['excludedNewsIds'] ?? []),
        'includedGalleryIds' => $cleanIdList($merged['includedGalleryIds'] ?? []),
        'excludedGalleryIds' => $cleanIdList($merged['excludedGalleryIds'] ?? []),
        'updatedAt' => (string)($merged['updatedAt'] ?? ''),
    ];
}

function mw_alumni_read_showcase(PDO $pdo, bool $forPublic = false): array
{
    $row = $pdo->query("SELECT config_json, updated_at FROM site_alumni_showcase WHERE id = 'default' LIMIT 1")->fetch();
    $decoded = $row ? json_decode((string)$row['config_json'], true) : null;
    $arr = is_array($decoded) ? $decoded : [];
    if ($row && !empty($row['updated_at'])) {
        $arr['updatedAt'] = (string)$row['updated_at'];
    }
    return mw_alumni_normalize_showcase($pdo, $arr, $forPublic);
}

function mw_alumni_format_submission_row(array $r): array
{
    return [
        'id' => (string)$r['id'],
        'submissionType' => (string)($r['submission_type'] ?? 'update'),
        'fullName' => (string)($r['full_name'] ?? ''),
        'gradYear' => (string)($r['grad_year'] ?? ''),
        'entryYear' => (string)($r['entry_year'] ?? ''),
        'program' => (string)($r['program'] ?? ''),
        'city' => (string)($r['city'] ?? ''),
        'activityStatus' => (string)($r['activity_status'] ?? ''),
        'institutionOrCompany' => (string)($r['institution_or_company'] ?? ''),
        'email' => (string)($r['email'] ?? ''),
        'phone' => (string)($r['phone'] ?? ''),
        'contributionInterest' => (string)($r['contribution_interest'] ?? ''),
        'message' => (string)($r['message'] ?? ''),
        'consentGiven' => (int)($r['consent_given'] ?? 1) === 1,
        'allowStoryContact' => (int)($r['allow_story_contact'] ?? 0) === 1,
        'status' => (string)($r['status'] ?? 'pending'),
        'adminNotes' => (string)($r['admin_notes'] ?? ''),
        'reviewedAt' => (string)($r['reviewed_at'] ?? ''),
        'reviewedBy' => (string)($r['reviewed_by'] ?? ''),
        'createdAt' => (string)($r['created_at'] ?? ''),
        'updatedAt' => (string)($r['updated_at'] ?? ''),
    ];
}

function mw_alumni_csv_cell(mixed $value): string
{
    $str = str_replace(["\r\n", "\r", "\n"], ' ', (string)$value);
    $trimmedStart = ltrim($str);
    if ($trimmedStart !== '' && in_array($trimmedStart[0], ['=', '+', '-', '@', "\t"], true)) {
        $str = "'" . $str;
    }
    return $str;
}

function mw_handle_alumni_public(PDO $pdo, string $method, string $subPath): bool
{
    if ($method === 'GET' && $subPath === '/public/alumni/showcase') {
        $data = mw_alumni_read_showcase($pdo, true);
        mw_json([
            'source' => 'standalone',
            'data' => $data,
        ]);
    }
    return false;
}

function mw_handle_alumni_dashboard(PDO $pdo, array $admin, string $method, string $subPath): bool
{
    // ── Submissions List ──
    if ($subPath === '/dashboard/alumni/submissions' && $method === 'GET') {
        $rows = $pdo->query(
            'SELECT id, submission_type, full_name, grad_year, entry_year, program, city,
                    activity_status, institution_or_company, email, phone, contribution_interest,
                    message, consent_given, allow_story_contact, status, admin_notes,
                    reviewed_at, reviewed_by, created_at, updated_at
             FROM alumni_submissions
             ORDER BY created_at DESC'
        )->fetchAll();

        $formatted = array_map('mw_alumni_format_submission_row', $rows);
        mw_json($formatted);
    }

    // ── Authorized CSV Export for Verified Admins ──
    if ($subPath === '/dashboard/alumni/submissions/export' && $method === 'GET') {
        $statusFilter = trim((string)($_GET['status'] ?? 'ALL'));
        $typeFilter = trim((string)($_GET['type'] ?? 'ALL'));
        $gradYearFilter = trim((string)($_GET['gradYear'] ?? 'ALL'));
        $storyOnly = ($_GET['storyReady'] ?? '') === '1';
        $search = strtolower(trim((string)($_GET['q'] ?? '')));

        $rows = $pdo->query(
            'SELECT id, submission_type, full_name, grad_year, entry_year, program, city,
                    activity_status, institution_or_company, email, phone, contribution_interest,
                    message, consent_given, allow_story_contact, status, admin_notes,
                    reviewed_at, reviewed_by, created_at, updated_at
             FROM alumni_submissions
             ORDER BY grad_year DESC, created_at DESC'
        )->fetchAll();

        $filtered = [];
        foreach ($rows as $r) {
            $item = mw_alumni_format_submission_row($r);
            if ($statusFilter !== '' && $statusFilter !== 'ALL' && $item['status'] !== $statusFilter) {
                continue;
            }
            if ($typeFilter !== '' && $typeFilter !== 'ALL' && $item['submissionType'] !== $typeFilter) {
                continue;
            }
            if ($gradYearFilter !== '' && $gradYearFilter !== 'ALL' && $item['gradYear'] !== $gradYearFilter) {
                continue;
            }
            if ($storyOnly && !$item['allowStoryContact']) {
                continue;
            }
            if ($search !== '') {
                $hay = strtolower(
                    $item['fullName'] . ' ' .
                    $item['gradYear'] . ' ' .
                    $item['city'] . ' ' .
                    $item['institutionOrCompany'] . ' ' .
                    $item['email'] . ' ' .
                    $item['program']
                );
                if (!str_contains($hay, $search)) {
                    continue;
                }
            }
            $filtered[] = $item;
        }

        mw_audit_log($admin['id'], $admin['username'], 'ALUMNI_EXPORTED', 'alumni', null, 'count=' . count($filtered));

        $filename = 'rekap-data-alumni-man2lotim-' . date('Ymd-His') . '.csv';
        header_remove('Content-Type');
        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        header('Cache-Control: no-store, no-cache, must-revalidate');

        $out = fopen('php://output', 'wb');
        if ($out !== false) {
            // UTF-8 BOM for Microsoft Excel compatibility
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'ID',
                'Tanggal Kirim',
                'Jenis Pengajuan',
                'Status Tindak Lanjut',
                'Nama Lengkap',
                'Tahun Masuk',
                'Tahun Lulus',
                'Jurusan / Program',
                'Domisili',
                'Aktivitas Saat Ini',
                'Kampus / Instansi / Usaha',
                'Email',
                'No. HP / WhatsApp',
                'Minat Kontribusi',
                'Persetujuan UU PDP',
                'Bersedia Diceritakan',
                'Pesan / Kisah',
                'Catatan Admin',
            ]);

            $typeMap = [
                'update' => 'Pembaruan Data Lulusan',
                'contribution' => 'Alumni Berbagi',
                'story' => 'Kisah Alumni',
            ];
            $statusMap = [
                'pending' => 'Menunggu Tinjauan',
                'reviewed' => 'Ditindaklanjuti',
                'approved' => 'Terverifikasi',
                'archived' => 'Diarsipkan',
            ];

            foreach ($filtered as $item) {
                fputcsv($out, [
                    mw_alumni_csv_cell($item['id']),
                    mw_alumni_csv_cell($item['createdAt']),
                    mw_alumni_csv_cell($typeMap[$item['submissionType']] ?? $item['submissionType']),
                    mw_alumni_csv_cell($statusMap[$item['status']] ?? $item['status']),
                    mw_alumni_csv_cell($item['fullName']),
                    mw_alumni_csv_cell($item['entryYear']),
                    mw_alumni_csv_cell($item['gradYear']),
                    mw_alumni_csv_cell($item['program']),
                    mw_alumni_csv_cell($item['city']),
                    mw_alumni_csv_cell($item['activityStatus']),
                    mw_alumni_csv_cell($item['institutionOrCompany']),
                    mw_alumni_csv_cell($item['email']),
                    mw_alumni_csv_cell($item['phone']),
                    mw_alumni_csv_cell($item['contributionInterest']),
                    $item['consentGiven'] ? 'Ya' : 'Tidak',
                    $item['allowStoryContact'] ? 'Ya' : 'Tidak',
                    mw_alumni_csv_cell($item['message']),
                    mw_alumni_csv_cell($item['adminNotes']),
                ]);
            }
            fclose($out);
        }
        exit;
    }

    // ── Single Submission Update / Delete ──
    if (preg_match('#^/dashboard/alumni/submissions/([^/]+)$#', $subPath, $m)) {
        $id = urldecode($m[1]);
        if ($method === 'PATCH') {
            $b = mw_read_json_body();
            $allowedStatuses = ['pending', 'reviewed', 'approved', 'archived'];
            $status = in_array($b['status'] ?? '', $allowedStatuses, true) ? $b['status'] : 'reviewed';
            $adminNotes = mw_clean_text($b['adminNotes'] ?? '', 1000);
            $now = mw_now_iso();

            $stmt = $pdo->prepare(
                'UPDATE alumni_submissions
                 SET status = ?, admin_notes = ?, reviewed_at = ?, reviewed_by = ?, updated_at = ?
                 WHERE id = ?'
            );
            $stmt->execute([$status, $adminNotes, $now, $admin['username'], $now, $id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Data pengajuan alumni tidak ditemukan.', 404);
            }

            mw_audit_log($admin['id'], $admin['username'], 'ALUMNI_SUBMISSION_UPDATED', 'alumni_submission', $id, 'status=' . $status);
            mw_json(['message' => 'Status pengajuan alumni diperbarui.', 'status' => $status, 'reviewedAt' => $now, 'reviewedBy' => $admin['username']]);
        }

        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('DELETE FROM alumni_submissions WHERE id = ?');
            $stmt->execute([$id]);
            if ($stmt->rowCount() === 0) {
                mw_error('Data pengajuan alumni tidak ditemukan.', 404);
            }
            mw_audit_log($admin['id'], $admin['username'], 'ALUMNI_SUBMISSION_DELETED', 'alumni_submission', $id);
            mw_json(['message' => 'Data pengajuan alumni dihapus.']);
        }
    }

    // ── Curated Alumni Showcase Content (Hero, About, Metrics, Stories, Agendas, Curation IDs) ──
    if ($subPath === '/dashboard/alumni/showcase') {
        if ($method === 'GET') {
            mw_json(mw_alumni_read_showcase($pdo, false));
        }

        if ($method === 'PUT') {
            $b = mw_read_json_body(1048576);
            $aboutSanitized = mw_sanitize_html((string)($b['aboutHtml'] ?? ''));
            $b['aboutHtml'] = $aboutSanitized;

            $clean = mw_alumni_normalize_showcase($pdo, $b, false);
            $now = mw_now_iso();
            $clean['updatedAt'] = $now;
            $json = json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

            $pdo->beginTransaction();
            try {
                $pdo->prepare(
                    "INSERT INTO site_alumni_showcase (id, config_json, updated_at) VALUES ('default', ?, ?)
                     ON CONFLICT(id) DO UPDATE SET config_json = excluded.config_json, updated_at = excluded.updated_at"
                )->execute([$json, $now]);

                // Keep site_pages(slug='alumni-profil') in sync when admin edits About narrative
                if (trim(strip_tags($aboutSanitized)) !== '') {
                    $chkPage = $pdo->prepare("SELECT id FROM site_pages WHERE slug = 'alumni-profil' LIMIT 1");
                    $chkPage->execute();
                    $pageId = $chkPage->fetchColumn();
                    if ($pageId) {
                        $pdo->prepare('UPDATE site_pages SET content = ?, updated_at = ? WHERE id = ?')
                            ->execute([$aboutSanitized, $now, (string)$pageId]);
                    } else {
                        $pdo->prepare(
                            "INSERT INTO site_pages (id, slug, title, meta_description, cover_image, content, status, created_at, updated_at)
                             VALUES (?, 'alumni-profil', ?, ?, NULL, ?, 'Published', ?, ?)"
                        )->execute([
                            mw_uuid_v4(),
                            'Profil & Pengelolaan Konten Alumni MAN 2 Lombok Timur',
                            'Informasi profil keluarga besar alumni, jejaring kontribusi, dan agenda temu alumni MAN 2 Lombok Timur.',
                            $aboutSanitized,
                            $now,
                            $now,
                        ]);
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
                'ALUMNI_SHOWCASE_UPDATED',
                'alumni_showcase',
                'default',
                'stories=' . count($clean['stories']) . ',agendas=' . count($clean['agendas']) . ',metrics=' . count($clean['metrics'])
            );
            mw_json(['message' => 'Konten halaman Alumni berhasil disimpan.', 'data' => $clean]);
        }
    }

    return false;
}
