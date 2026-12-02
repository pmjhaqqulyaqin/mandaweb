<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_handle_auth(string $method, string $subPath): void
{
    if ($method === 'GET' && $subPath === '/auth/status') {
        $adminCount = mw_admin_count();
        $initialized = $adminCount > 0;
        if (!$initialized) {
            // Ensure SETUP_TOKEN.txt exists in protected data directory when not set via env
            mw_expected_setup_token();
        }
        $user = mw_current_admin();
        mw_json([
            'initialized' => $initialized,
            'authenticated' => $user !== null,
            'csrfToken' => mw_csrf_token(),
            'user' => $user,
            'setupRequiresToken' => !$initialized,
        ]);
    }

    if ($method === 'POST' && $subPath === '/auth/setup') {
        mw_verify_csrf_and_origin();
        if (mw_admin_count() > 0) {
            mw_error('Akun admin sudah diinisialisasi. Gunakan halaman login.', 403);
        }

        $ip = mw_client_ip();
        mw_rate_limit_check('setup', $ip);

        $body = mw_read_json_body();
        $setupToken = trim((string)($body['setupToken'] ?? ''));
        $expectedToken = mw_expected_setup_token();

        if ($setupToken === '' || !hash_equals($expectedToken, $setupToken)) {
            mw_rate_limit_record_failure('setup', $ip);
            mw_audit_log(null, null, 'ADMIN_SETUP_FAILED', 'auth', null, 'Invalid setup token');
            mw_error('Token setup tidak valid. Periksa file SETUP_TOKEN.txt di direktori data server.', 403);
        }

        $username = mw_validate_username((string)($body['username'] ?? ''));
        $email = mw_validate_email((string)($body['email'] ?? ''));
        $fullName = mw_clean_text($body['fullName'] ?? 'Administrator Website', 100);
        if ($fullName === '') {
            $fullName = 'Administrator Website';
        }
        $password = (string)($body['password'] ?? '');
        mw_validate_password_strength($password);

        $id = mw_uuid_v4();
        $now = mw_now_iso();
        $hash = mw_hash_password($password);

        $pdo = mw_db();
        $pdo->beginTransaction();
        try {
            // Re-check inside transaction to avoid race condition
            if (mw_admin_count() > 0) {
                $pdo->rollBack();
                mw_error('Akun admin sudah tersedia.', 403);
            }
            $stmt = $pdo->prepare(
                'INSERT INTO admin_users (id, username, email, full_name, role, password_hash, is_active, last_login_at, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)'
            );
            $stmt->execute([$id, $username, $email, $fullName, 'superadmin', $hash, $now, $now, $now]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            mw_error('Gagal membuat akun admin awal.', 500);
        }

        mw_rate_limit_clear('setup', $ip);
        mw_clear_setup_token();

        mw_start_session();
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $id;
        $_SESSION['created_at'] = time();
        $_SESSION['last_activity'] = time();
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        mw_audit_log($id, $username, 'ADMIN_SETUP_SUCCESS', 'admin_user', $id, 'Initial superadmin created');

        mw_json([
            'message' => 'Akun administrator pertama berhasil dibuat.',
            'csrfToken' => $_SESSION['csrf_token'],
            'user' => mw_current_admin(),
        ], 201);
    }

    if ($method === 'POST' && $subPath === '/auth/login') {
        mw_verify_csrf_and_origin();
        if (mw_admin_count() === 0) {
            mw_error('Belum ada akun admin. Silakan selesaikan setup admin terlebih dahulu.', 403);
        }

        $body = mw_read_json_body();
        $identifier = strtolower(trim((string)($body['identifier'] ?? $body['username'] ?? '')));
        $password = (string)($body['password'] ?? '');

        if ($identifier === '' || $password === '' || strlen($identifier) > 150 || strlen($password) > 128) {
            mw_error('Username/email dan kata sandi wajib diisi.', 422);
        }

        $ip = mw_client_ip();
        mw_rate_limit_check('login_ip', $ip);
        mw_rate_limit_check('login_account', $ip . '|' . $identifier);

        $stmt = mw_db()->prepare(
            'SELECT id, username, email, full_name, role, password_hash, is_active FROM admin_users WHERE username = ? OR email = ? LIMIT 1'
        );
        $stmt->execute([$identifier, $identifier]);
        $user = $stmt->fetch();

        // Constant-time style fallback hash verification when user doesn't exist
        $dummyHash = '$2y$12$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234';
        $hashToVerify = $user ? (string)$user['password_hash'] : $dummyHash;
        $validPassword = password_verify($password, $hashToVerify);

        if (!$user || !$validPassword || (int)$user['is_active'] !== 1) {
            mw_rate_limit_record_failure('login_ip', $ip, 15);
            mw_rate_limit_record_failure('login_account', $ip . '|' . $identifier, MW_RATE_MAX_ATTEMPTS);
            usleep(250000); // 250ms delay to slow automated guessing
            mw_audit_log($user['id'] ?? null, $identifier, 'LOGIN_FAILED', 'auth', null, 'Invalid credentials or inactive');
            mw_error('Username/email atau kata sandi salah.', 401);
        }

        mw_rate_limit_clear('login_ip', $ip);
        mw_rate_limit_clear('login_account', $ip . '|' . $identifier);

        $now = mw_now_iso();
        if (mw_password_needs_upgrade((string)$user['password_hash'])) {
            $newHash = mw_hash_password($password);
            mw_db()->prepare('UPDATE admin_users SET password_hash = ?, last_login_at = ?, updated_at = ? WHERE id = ?')
                ->execute([$newHash, $now, $now, $user['id']]);
        } else {
            mw_db()->prepare('UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?')
                ->execute([$now, $now, $user['id']]);
        }

        mw_start_session();
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $user['id'];
        $_SESSION['created_at'] = time();
        $_SESSION['last_activity'] = time();
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        mw_audit_log($user['id'], $user['username'], 'LOGIN_SUCCESS', 'auth', $user['id']);

        mw_json([
            'message' => 'Login berhasil.',
            'csrfToken' => $_SESSION['csrf_token'],
            'user' => mw_current_admin(),
        ]);
    }

    if ($method === 'POST' && $subPath === '/auth/logout') {
        mw_verify_csrf_and_origin();
        $user = mw_current_admin();
        if ($user) {
            mw_audit_log($user['id'], $user['username'], 'LOGOUT', 'auth', $user['id']);
        }
        mw_destroy_session();
        mw_start_session();
        mw_json([
            'message' => 'Logout berhasil.',
            'csrfToken' => mw_csrf_token(),
        ]);
    }

    if ($method === 'POST' && $subPath === '/auth/change-password') {
        mw_verify_csrf_and_origin();
        $admin = mw_require_admin();
        $body = mw_read_json_body();

        $currentPassword = (string)($body['currentPassword'] ?? '');
        $newPassword = (string)($body['newPassword'] ?? '');
        if ($currentPassword === '' || $newPassword === '') {
            mw_error('Kata sandi lama dan baru wajib diisi.', 422);
        }

        $stmt = mw_db()->prepare('SELECT password_hash FROM admin_users WHERE id = ?');
        $stmt->execute([$admin['id']]);
        $row = $stmt->fetch();
        if (!$row || !password_verify($currentPassword, (string)$row['password_hash'])) {
            mw_error('Kata sandi lama tidak sesuai.', 403);
        }

        mw_validate_password_strength($newPassword);
        if (password_verify($newPassword, (string)$row['password_hash'])) {
            mw_error('Kata sandi baru tidak boleh sama dengan kata sandi lama.', 422);
        }

        $newHash = mw_hash_password($newPassword);
        mw_db()->prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?')
            ->execute([$newHash, mw_now_iso(), $admin['id']]);

        session_regenerate_id(true);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        mw_audit_log($admin['id'], $admin['username'], 'PASSWORD_CHANGED', 'admin_user', $admin['id']);

        mw_json([
            'message' => 'Kata sandi berhasil diperbarui.',
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    mw_error('Endpoint autentikasi tidak ditemukan.', 404);
}
