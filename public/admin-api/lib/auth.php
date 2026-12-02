<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

const MW_SESSION_IDLE_TIMEOUT = 1800;     // 30 minutes idle timeout
const MW_SESSION_ABSOLUTE_TIMEOUT = 28800; // 8 hours max session lifetime

function mw_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $sessionDir = mw_data_dir() . DIRECTORY_SEPARATOR . 'sessions';
    if (!is_dir($sessionDir)) {
        @mkdir($sessionDir, 0750, true);
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.gc_maxlifetime', (string)MW_SESSION_ABSOLUTE_TIMEOUT);

    if (is_dir($sessionDir) && is_writable($sessionDir)) {
        session_save_path($sessionDir);
    }

    $isHttps = mw_is_https();
    session_name('MANDAWEB_ADMINSESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();

    // Enforce idle & absolute timeouts on authenticated sessions
    if (!empty($_SESSION['admin_id'])) {
        $now = time();
        $created = (int)($_SESSION['created_at'] ?? $now);
        $lastSeen = (int)($_SESSION['last_activity'] ?? $now);
        if (($now - $lastSeen) > MW_SESSION_IDLE_TIMEOUT || ($now - $created) > MW_SESSION_ABSOLUTE_TIMEOUT) {
            mw_destroy_session();
            session_start();
        } else {
            $_SESSION['last_activity'] = $now;
        }
    }

    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function mw_destroy_session(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return;
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            [
                'expires' => time() - 42000,
                'path' => $params['path'] ?: '/',
                'domain' => $params['domain'] ?: '',
                'secure' => (bool)$params['secure'],
                'httponly' => true,
                'samesite' => 'Lax',
            ]
        );
    }
    session_destroy();
}

function mw_csrf_token(): string
{
    mw_start_session();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf_token'];
}

function mw_verify_csrf_and_origin(): void
{
    mw_start_session();

    // Verify Origin / Referer when present on state-changing requests
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && $host !== '') {
        $originHost = strtolower((string)(parse_url($origin, PHP_URL_HOST) ?? ''));
        $originPort = parse_url($origin, PHP_URL_PORT);
        $originFull = $originPort ? ($originHost . ':' . $originPort) : $originHost;
        $hostOnly = explode(':', $host)[0];
        if ($originFull !== $host && $originHost !== $hostOnly) {
            mw_error('Permintaan lintas origin tidak diizinkan.', 403);
        }
    }

    $provided = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $expected = (string)($_SESSION['csrf_token'] ?? '');
    if ($provided === '' || $expected === '' || !hash_equals($expected, $provided)) {
        mw_error('Token CSRF tidak valid atau sesi kedaluwarsa. Muat ulang halaman.', 403);
    }
}

function mw_hash_password(string $password): string
{
    if (defined('PASSWORD_ARGON2ID')) {
        return password_hash($password, PASSWORD_ARGON2ID, [
            'memory_cost' => 65536,
            'time_cost' => 4,
            'threads' => 1,
        ]);
    }
    return password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
}

function mw_password_needs_upgrade(string $hash): bool
{
    if (defined('PASSWORD_ARGON2ID')) {
        return password_needs_rehash($hash, PASSWORD_ARGON2ID, [
            'memory_cost' => 65536,
            'time_cost' => 4,
            'threads' => 1,
        ]);
    }
    return password_needs_rehash($hash, PASSWORD_BCRYPT, ['cost' => 12]);
}

function mw_admin_count(): int
{
    return (int)mw_db()->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
}

/**
 * Get or create one-time setup token file inside protected data dir while 0 admins exist.
 */
function mw_expected_setup_token(): string
{
    $envToken = getenv('MANDAWEB_SETUP_TOKEN');
    if (is_string($envToken) && strlen(trim($envToken)) >= 16) {
        return trim($envToken);
    }

    $tokenFile = mw_data_dir() . DIRECTORY_SEPARATOR . 'SETUP_TOKEN.txt';
    if (file_exists($tokenFile)) {
        $existing = trim((string)file_get_contents($tokenFile));
        if (strlen($existing) >= 16) {
            return $existing;
        }
    }

    $generated = bin2hex(random_bytes(20));
    @file_put_contents($tokenFile, $generated . "\n");
    @chmod($tokenFile, 0600);
    return $generated;
}

function mw_clear_setup_token(): void
{
    $tokenFile = mw_data_dir() . DIRECTORY_SEPARATOR . 'SETUP_TOKEN.txt';
    if (file_exists($tokenFile)) {
        @unlink($tokenFile);
    }
}

function mw_current_admin(): ?array
{
    mw_start_session();
    if (empty($_SESSION['admin_id'])) {
        return null;
    }

    $stmt = mw_db()->prepare(
        'SELECT id, username, email, full_name, role, is_active, last_login_at, created_at FROM admin_users WHERE id = ?'
    );
    $stmt->execute([$_SESSION['admin_id']]);
    $user = $stmt->fetch();

    if (!$user || (int)$user['is_active'] !== 1) {
        mw_destroy_session();
        return null;
    }

    return [
        'id' => $user['id'],
        'username' => $user['username'],
        'email' => $user['email'],
        'fullName' => $user['full_name'],
        'role' => $user['role'],
        'lastLoginAt' => $user['last_login_at'],
        'createdAt' => $user['created_at'],
    ];
}

function mw_require_admin(): array
{
    $admin = mw_current_admin();
    if (!$admin) {
        mw_error('Autentikasi diperlukan. Silakan login terlebih dahulu.', 401);
    }
    return $admin;
}

function mw_require_superadmin(): array
{
    $admin = mw_require_admin();
    if ($admin['role'] !== 'superadmin') {
        mw_error('Akses ditolak. Hanya superadmin yang dapat melakukan aksi ini.', 403);
    }
    return $admin;
}
