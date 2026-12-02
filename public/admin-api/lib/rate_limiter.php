<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

const MW_RATE_WINDOW_SECONDS = 900;  // 15 minutes
const MW_RATE_MAX_ATTEMPTS = 5;
const MW_RATE_LOCK_SECONDS = 900;    // 15 minutes

function mw_rate_limit_check(string $scope, string $identifier): void
{
    $pdo = mw_db();
    $key = hash('sha256', $scope . '|' . strtolower($identifier));
    $now = time();

    $stmt = $pdo->prepare('SELECT attempts, first_attempt_at, locked_until FROM auth_rate_limits WHERE rate_key = ?');
    $stmt->execute([$key]);
    $row = $stmt->fetch();

    if (!$row) {
        return;
    }

    if ((int)$row['locked_until'] > $now) {
        $retryAfter = (int)$row['locked_until'] - $now;
        header('Retry-After: ' . $retryAfter);
        mw_error(
            'Terlalu banyak percobaan gagal. Silakan coba lagi dalam ' . ceil($retryAfter / 60) . ' menit.',
            429,
            ['retryAfter' => $retryAfter]
        );
    }

    if (($now - (int)$row['first_attempt_at']) > MW_RATE_WINDOW_SECONDS) {
        $del = $pdo->prepare('DELETE FROM auth_rate_limits WHERE rate_key = ?');
        $del->execute([$key]);
    }
}

function mw_rate_limit_record_failure(string $scope, string $identifier, int $maxAttempts = MW_RATE_MAX_ATTEMPTS): void
{
    $pdo = mw_db();
    $key = hash('sha256', $scope . '|' . strtolower($identifier));
    $now = time();

    $stmt = $pdo->prepare('SELECT attempts, first_attempt_at FROM auth_rate_limits WHERE rate_key = ?');
    $stmt->execute([$key]);
    $row = $stmt->fetch();

    if (!$row || ($now - (int)$row['first_attempt_at']) > MW_RATE_WINDOW_SECONDS) {
        $attempts = 1;
        $firstAt = $now;
    } else {
        $attempts = (int)$row['attempts'] + 1;
        $firstAt = (int)$row['first_attempt_at'];
    }

    $lockedUntil = $attempts >= $maxAttempts ? ($now + MW_RATE_LOCK_SECONDS) : 0;

    $upsert = $pdo->prepare(
        'INSERT INTO auth_rate_limits (rate_key, attempts, first_attempt_at, locked_until)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(rate_key) DO UPDATE SET
           attempts = excluded.attempts,
           first_attempt_at = excluded.first_attempt_at,
           locked_until = excluded.locked_until'
    );
    $upsert->execute([$key, $attempts, $firstAt, $lockedUntil]);
}

function mw_rate_limit_clear(string $scope, string $identifier): void
{
    $key = hash('sha256', $scope . '|' . strtolower($identifier));
    $stmt = mw_db()->prepare('DELETE FROM auth_rate_limits WHERE rate_key = ?');
    $stmt->execute([$key]);
}
