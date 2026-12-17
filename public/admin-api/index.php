<?php
declare(strict_types=1);

define('MANDAWEB_APP', true);

require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/rate_limiter.php';
require_once __DIR__ . '/lib/validation.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/upload.php';
require_once __DIR__ . '/lib/handlers_auth.php';
require_once __DIR__ . '/lib/handlers_public.php';
require_once __DIR__ . '/lib/profile_seed.php';
require_once __DIR__ . '/lib/handlers_achievements.php';
require_once __DIR__ . '/lib/handlers_alumni.php';
require_once __DIR__ . '/lib/handlers_sync_ppdb.php';
require_once __DIR__ . '/lib/handlers_dashboard.php';

mw_send_security_headers();

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$requestPath = parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/';

// Strip /admin-api prefix (and optional /index.php)
$subPath = preg_replace('#^/admin-api(?:/index\.php)?#', '', $requestPath) ?: '/';
if ($subPath === '') {
    $subPath = '/';
}

// Block direct access to internal folders just in case server rewrite forwards them
if (preg_match('#^/(lib|storage)(/|$)#', $subPath)) {
    mw_error('Akses ditolak.', 403);
}

try {
    if ($subPath === '/' || $subPath === '/health') {
        mw_json(['status' => 'ok', 'service' => 'mandaweb-admin-api']);
    }

    if (str_starts_with($subPath, '/auth/')) {
        mw_handle_auth($method, $subPath);
    }

    if (str_starts_with($subPath, '/public/')) {
        mw_handle_public($method, $subPath);
    }

    if (str_starts_with($subPath, '/dashboard')) {
        mw_handle_dashboard($method, $subPath);
    }

    mw_error('Endpoint tidak ditemukan.', 404);
} catch (Throwable $e) {
    error_log('[mandaweb-admin-api] ' . $e->getMessage());
    mw_error('Terjadi kesalahan internal server.', 500);
}
