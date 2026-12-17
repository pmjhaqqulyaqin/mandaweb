<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    if (!extension_loaded('pdo_sqlite')) {
        mw_error('Ekstensi PHP pdo_sqlite tidak tersedia di server.', 500);
    }

    $dbPath = mw_data_dir() . DIRECTORY_SEPARATOR . 'mandaweb.sqlite';
    $pdo = new PDO('sqlite:' . $dbPath, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    @chmod($dbPath, 0640);

    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA foreign_keys = ON;');
    $pdo->exec('PRAGMA busy_timeout = 5000;');

    mw_migrate_schema($pdo);
    return $pdo;
}

function mw_migrate_schema(PDO $pdo): void
{
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            full_name TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'admin',
            password_hash TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            last_login_at TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS auth_rate_limits (
            rate_key TEXT PRIMARY KEY,
            attempts INTEGER NOT NULL DEFAULT 0,
            first_attempt_at INTEGER NOT NULL,
            locked_until INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
            id TEXT PRIMARY KEY,
            admin_id TEXT NULL,
            admin_username TEXT NULL,
            action TEXT NOT NULL,
            target_type TEXT NULL,
            target_id TEXT NULL,
            ip_address TEXT NOT NULL,
            user_agent TEXT NULL,
            details TEXT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_settings (
            setting_key TEXT PRIMARY KEY,
            setting_value TEXT NULL,
            setting_group TEXT NOT NULL DEFAULT 'general',
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_menus (
            id TEXT PRIMARY KEY,
            label TEXT NOT NULL,
            url TEXT NOT NULL,
            icon TEXT NULL,
            parent_id TEXT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_news (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            excerpt TEXT NULL,
            content TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'General',
            author TEXT NOT NULL DEFAULT 'Admin MAN 2',
            image_url TEXT NULL,
            status TEXT NOT NULL DEFAULT 'Published',
            publish_date TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_gallery (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NULL,
            url TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'General',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_pages (
            id TEXT PRIMARY KEY,
            slug TEXT NOT NULL UNIQUE,
            title TEXT NOT NULL,
            meta_description TEXT NULL,
            cover_image TEXT NULL,
            content TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Published',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_announcements (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NULL,
            type TEXT NOT NULL DEFAULT 'announcement',
            image_url TEXT NULL,
            link_url TEXT NULL,
            link_label TEXT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_downloads (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NULL,
            file_name TEXT NOT NULL,
            stored_name TEXT NOT NULL,
            file_path TEXT NOT NULL,
            file_size INTEGER NOT NULL DEFAULT 0,
            file_type TEXT NOT NULL DEFAULT 'pdf',
            category TEXT NOT NULL DEFAULT 'pdf_documents',
            download_count INTEGER NOT NULL DEFAULT 0,
            is_published INTEGER NOT NULL DEFAULT 1,
            uploaded_by TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS contact_messages (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'unread',
            ip_address TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_ppdb (
            id TEXT PRIMARY KEY,
            config_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_migrations (
            id TEXT PRIMARY KEY,
            applied_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS alumni_submissions (
            id TEXT PRIMARY KEY,
            submission_type TEXT NOT NULL DEFAULT 'update',
            full_name TEXT NOT NULL,
            grad_year TEXT NOT NULL,
            entry_year TEXT,
            program TEXT,
            city TEXT,
            activity_status TEXT,
            institution_or_company TEXT,
            email TEXT NOT NULL,
            phone TEXT,
            contribution_interest TEXT,
            message TEXT,
            consent_given INTEGER NOT NULL DEFAULT 1,
            allow_story_contact INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'pending',
            admin_notes TEXT NULL DEFAULT '',
            reviewed_at TEXT NULL,
            reviewed_by TEXT NULL,
            ip_address TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_alumni_showcase (
            id TEXT PRIMARY KEY,
            config_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS site_achievements (
            id TEXT PRIMARY KEY,
            slug TEXT NOT NULL UNIQUE,
            title TEXT NOT NULL,
            competition_name TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'Akademik & Sains',
            level TEXT NOT NULL DEFAULT '',
            year INTEGER NOT NULL,
            rank_award TEXT NOT NULL,
            participant_name TEXT NULL,
            participant_class TEXT NULL,
            organizer TEXT NULL,
            coach_name TEXT NULL,
            event_date TEXT NULL,
            location TEXT NULL,
            summary TEXT NULL,
            story_content TEXT NOT NULL DEFAULT '',
            cover_image TEXT NULL,
            gallery_images TEXT NOT NULL DEFAULT '[]',
            news_id TEXT NULL,
            is_featured INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'Published',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_news_status_date ON site_news(status, publish_date DESC);
        CREATE INDEX IF NOT EXISTS idx_pages_slug ON site_pages(slug);
        CREATE INDEX IF NOT EXISTS idx_contacts_status ON contact_messages(status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_alumni_submissions_status ON alumni_submissions(status, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_achievements_slug ON site_achievements(slug);
        CREATE INDEX IF NOT EXISTS idx_achievements_status_year ON site_achievements(status, year DESC, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_achievements_news_id ON site_achievements(news_id);
        CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
    ");

    // Safely extend alumni_submissions for existing SQLite databases deployed prior to Admin Alumni module
    $alumniCols = [];
    foreach ($pdo->query("PRAGMA table_info('alumni_submissions')")->fetchAll() as $col) {
        if (!empty($col['name'])) {
            $alumniCols[(string)$col['name']] = true;
        }
    }
    if (!isset($alumniCols['admin_notes'])) {
        $pdo->exec("ALTER TABLE alumni_submissions ADD COLUMN admin_notes TEXT NULL DEFAULT ''");
    }
    if (!isset($alumniCols['reviewed_at'])) {
        $pdo->exec('ALTER TABLE alumni_submissions ADD COLUMN reviewed_at TEXT NULL');
    }
    if (!isset($alumniCols['reviewed_by'])) {
        $pdo->exec('ALTER TABLE alumni_submissions ADD COLUMN reviewed_by TEXT NULL');
    }

    if (function_exists('mw_run_one_time_migrations')) {
        mw_run_one_time_migrations($pdo);
    }
}

function mw_audit_log(
    ?string $adminId,
    ?string $username,
    string $action,
    ?string $targetType = null,
    ?string $targetId = null,
    string $details = ''
): void {
    try {
        $stmt = mw_db()->prepare(
            'INSERT INTO audit_logs (id, admin_id, admin_username, action, target_type, target_id, ip_address, user_agent, details, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $ua = substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 250);
        $stmt->execute([
            mw_uuid_v4(),
            $adminId,
            $username,
            $action,
            $targetType,
            $targetId,
            mw_client_ip(),
            $ua,
            substr($details, 0, 500),
            mw_now_iso(),
        ]);
    } catch (Throwable) {
        // Do not break user flow if audit write fails
    }
}
