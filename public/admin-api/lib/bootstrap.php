<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

/**
 * Determine whether the current request arrived over HTTPS (including reverse proxies).
 */
function mw_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (!empty($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443) {
        return true;
    }
    $proto = strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
    if ($proto === 'https') {
        return true;
    }
    $ssl = strtolower((string)($_SERVER['HTTP_X_FORWARDED_SSL'] ?? ''));
    return $ssl === 'on';
}

/**
 * Resolve writable data directory. Prefers explicit env or parent directory outside webroot.
 */
function mw_data_dir(): string
{
    static $resolved = null;
    if ($resolved !== null) {
        return $resolved;
    }

    $candidates = [];
    $envDir = getenv('MANDAWEB_DATA_DIR');
    if (is_string($envDir) && trim($envDir) !== '') {
        $candidates[] = rtrim(trim($envDir), '/\\');
    }

    // Outside public webroot (lib -> admin-api -> webroot -> parent/mandaweb-data)
    $parentOutside = dirname(__DIR__, 3) . DIRECTORY_SEPARATOR . 'mandaweb-data';
    $candidates[] = $parentOutside;

    // Protected storage fallback inside admin-api (guarded by .htaccess & nginx deny)
    $candidates[] = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'storage';

    foreach ($candidates as $dir) {
        if (!is_dir($dir)) {
            @mkdir($dir, 0750, true);
        }
        if (is_dir($dir) && is_writable($dir)) {
            $resolved = $dir;
            break;
        }
    }

    if ($resolved === null) {
        $resolved = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'storage';
    }

    foreach (['sessions', 'uploads', 'logs'] as $sub) {
        $subPath = $resolved . DIRECTORY_SEPARATOR . $sub;
        if (!is_dir($subPath)) {
            @mkdir($subPath, 0750, true);
        }
    }

    // Ensure deny-all protection if storage lives inside webroot
    $storageHtaccess = $resolved . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($storageHtaccess)) {
        @file_put_contents($storageHtaccess, "<IfModule mod_authz_core.c>\n    Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n    Order deny,allow\n    Deny from all\n</IfModule>\n");
    }

    $uploadsHtaccess = $resolved . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($uploadsHtaccess)) {
        @file_put_contents($uploadsHtaccess, "Options -Indexes -ExecCGI\n<FilesMatch \"\\.(php|phtml|php3|php4|php5|php7|php8|phar|pl|py|cgi|sh)$\">\n    Require all denied\n</FilesMatch>\n");
    }

    return $resolved;
}

function mw_send_security_headers(): void
{
    if (headers_sent()) {
        return;
    }
    header_remove('X-Powered-By');
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: frame-ancestors 'self' https://app.mandualotim.sch.id");
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
}

function mw_json(mixed $payload, int $status = 200): void
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function mw_error(string $message, int $status = 400, array $extra = []): void
{
    mw_json(array_merge(['error' => true, 'message' => $message], $extra), $status);
}

function mw_read_json_body(int $maxBytes = 1048576): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || $raw === '') {
        return [];
    }
    if (strlen($raw) > $maxBytes) {
        mw_error('Payload terlalu besar.', 413);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        mw_error('Format JSON tidak valid.', 400);
    }
    return $decoded;
}

function mw_client_ip(): string
{
    // Use REMOTE_ADDR as authoritative source unless explicit trusted proxy mode is configured
    $remote = (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
    if (getenv('MANDAWEB_TRUST_PROXY') === '1') {
        $realIp = trim((string)($_SERVER['HTTP_X_REAL_IP'] ?? ''));
        if ($realIp !== '' && filter_var($realIp, FILTER_VALIDATE_IP)) {
            return $realIp;
        }
        $xff = (string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
        if ($xff !== '') {
            $first = trim(explode(',', $xff)[0]);
            if (filter_var($first, FILTER_VALIDATE_IP)) {
                return $first;
            }
        }
    }
    return filter_var($remote, FILTER_VALIDATE_IP) ? $remote : '0.0.0.0';
}

function mw_uuid_v4(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

function mw_now_iso(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}
