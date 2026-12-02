<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

const MW_MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function mw_allowed_upload_map(string $purpose): array
{
    $images = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if ($purpose === 'image') {
        return $images;
    }
    return array_merge($images, [
        'application/pdf' => 'pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => 'xlsx',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation' => 'pptx',
        'application/zip' => 'zip',
        'application/x-zip-compressed' => 'zip',
    ]);
}

function mw_handle_upload(array $file, string $purpose = 'document'): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        mw_error('Parameter berkas tidak valid.', 400);
    }

    switch ($file['error']) {
        case UPLOAD_ERR_OK:
            break;
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            mw_error('Ukuran berkas melebihi batas maksimum (10 MB).', 413);
        case UPLOAD_ERR_NO_FILE:
            mw_error('Tidak ada berkas yang diunggah.', 422);
        default:
            mw_error('Gagal mengunggah berkas.', 500);
    }

    $size = (int)($file['size'] ?? 0);
    if ($size <= 0 || $size > MW_MAX_UPLOAD_BYTES) {
        mw_error('Ukuran berkas harus antara 1 byte hingga 10 MB.', 422);
    }

    $tmpPath = (string)($file['tmp_name'] ?? '');
    if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
        mw_error('Sumber berkas unggahan tidak valid.', 400);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $detectedMime = strtolower((string)$finfo->file($tmpPath));
    $allowed = mw_allowed_upload_map($purpose);

    if (!isset($allowed[$detectedMime])) {
        mw_error('Tipe berkas tidak diizinkan (' . $detectedMime . ').', 415);
    }

    $ext = $allowed[$detectedMime];

    // Extra validation for images and PDFs
    if (str_starts_with($detectedMime, 'image/')) {
        $imgInfo = @getimagesize($tmpPath);
        if ($imgInfo === false) {
            mw_error('Berkas gambar rusak atau bukan gambar yang valid.', 422);
        }
    } elseif ($detectedMime === 'application/pdf') {
        $head = file_get_contents($tmpPath, false, null, 0, 5);
        if ($head !== '%PDF-') {
            mw_error('Berkas PDF tidak valid.', 422);
        }
    }

    $storedName = bin2hex(random_bytes(16)) . '.' . $ext;
    $uploadDir = mw_data_dir() . DIRECTORY_SEPARATOR . 'uploads';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0750, true);
    }

    $destPath = $uploadDir . DIRECTORY_SEPARATOR . $storedName;
    if (!move_uploaded_file($tmpPath, $destPath)) {
        mw_error('Gagal menyimpan berkas ke penyimpanan server.', 500);
    }
    @chmod($destPath, 0640);

    $origName = basename((string)($file['name'] ?? $storedName));
    $origName = preg_replace('/[^a-zA-Z0-9._ -]+/', '_', $origName) ?: $storedName;

    return [
        'originalName' => substr($origName, 0, 180),
        'storedName' => $storedName,
        'size' => $size,
        'fileType' => $ext === 'jpg' || $ext === 'png' || $ext === 'webp' ? 'img' : $ext,
        'mimeType' => $detectedMime,
        'publicUrl' => '/admin-api/public/media/' . $storedName,
    ];
}

function mw_store_binary_to_media(string $binary, ?string $preferredDocExt = null, bool $allowDocs = false): ?array
{
    if ($binary === '') {
        return null;
    }

    $ext = null;
    $imgInfo = @getimagesizefromstring($binary);
    if ($imgInfo !== false && !empty($imgInfo[2])) {
        $extMap = [
            IMAGETYPE_JPEG => 'jpg',
            IMAGETYPE_PNG => 'png',
            IMAGETYPE_WEBP => 'webp',
            IMAGETYPE_GIF => 'gif',
        ];
        $ext = $extMap[(int)$imgInfo[2]] ?? null;
    } elseif ($allowDocs) {
        if (str_starts_with($binary, '%PDF-')) {
            $ext = 'pdf';
        } elseif (str_starts_with($binary, "PK\x03\x04")) {
            $ext = in_array($preferredDocExt, ['apk', 'docx', 'xlsx', 'pptx', 'zip'], true)
                ? $preferredDocExt
                : 'zip';
        }
    }

    if ($ext === null) {
        return null;
    }

    $storedName = substr(hash('sha256', $binary), 0, 32) . '.' . $ext;
    $uploadDir = mw_data_dir() . DIRECTORY_SEPARATOR . 'uploads';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0750, true);
    }

    $destPath = $uploadDir . DIRECTORY_SEPARATOR . $storedName;
    if (!is_file($destPath)) {
        if (@file_put_contents($destPath, $binary, LOCK_EX) === false) {
            return null;
        }
        @chmod($destPath, 0640);
    }

    return [
        'storedName' => $storedName,
        'publicUrl' => '/admin-api/public/media/' . $storedName,
        'size' => strlen($binary),
        'ext' => $ext,
    ];
}

function mw_mirror_legacy_asset_to_local(string $url, bool $allowDocs = false, int $maxBytes = 67108864): ?array
{
    static $cache = [];
    $trimmed = trim($url);
    if ($trimmed === '' || str_starts_with($trimmed, '/admin-api/') || str_starts_with(strtolower($trimmed), 'data:')) {
        return null;
    }

    $fetchUrl = null;
    $pathOnly = $trimmed;
    if (str_starts_with($trimmed, '/uploads/') || str_starts_with($trimmed, '/api/system/file/')) {
        $fetchUrl = 'https://mandualotim.sch.id' . $trimmed;
    } elseif (preg_match('#^https?://mandualotim\.sch\.id(/(?:uploads|api/system/file)/.+)$#i', $trimmed, $m)) {
        $pathOnly = $m[1];
        $fetchUrl = 'https://mandualotim.sch.id' . $pathOnly;
    }

    if ($fetchUrl === null) {
        return null;
    }
    if (array_key_exists($fetchUrl, $cache)) {
        return $cache[$fetchUrl];
    }

    $binary = null;
    if (function_exists('curl_init')) {
        $ch = curl_init($fetchUrl);
        if ($ch !== false) {
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_FOLLOWLOCATION => false,
                CURLOPT_TIMEOUT => 30,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_SSL_VERIFYPEER => true,
                CURLOPT_SSL_VERIFYHOST => 2,
                CURLOPT_USERAGENT => 'MandawebMediaSync/1.0',
            ]);
            $res = curl_exec($ch);
            $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            if ($code === 200 && is_string($res) && $res !== '' && strlen($res) <= $maxBytes) {
                $binary = $res;
            }
        }
    } else {
        $ctx = stream_context_create([
            'http' => ['method' => 'GET', 'timeout' => 10, 'follow_location' => 0, 'header' => "User-Agent: MandawebMediaSync/1.0\r\n"],
            'ssl' => ['verify_peer' => true, 'verify_peer_name' => true],
        ]);
        $res = @file_get_contents($fetchUrl, false, $ctx, 0, $maxBytes + 1);
        if (is_string($res) && $res !== '' && strlen($res) <= $maxBytes) {
            $binary = $res;
        }
    }

    $prefExt = strtolower(pathinfo((string)(parse_url($pathOnly, PHP_URL_PATH) ?? ''), PATHINFO_EXTENSION));
    $stored = $binary !== null ? mw_store_binary_to_media($binary, $prefExt, $allowDocs) : null;
    $cache[$fetchUrl] = $stored;
    return $stored;
}

function mw_extract_legacy_urls_in_html(string $html): string
{
    if ($html === '' || (!str_contains($html, '/uploads/') && !str_contains($html, '/api/system/file/'))) {
        return $html;
    }
    $result = preg_replace_callback(
        '/(<img\b[^>]*?\bsrc=)(["\'])([^"\']+)(\2)/i',
        static function (array $m): string {
            $mirrored = mw_mirror_legacy_asset_to_local($m[3], false);
            if ($mirrored !== null) {
                return $m[1] . $m[2] . $mirrored['publicUrl'] . $m[2];
            }
            return $m[0];
        },
        $html
    );
    return $result ?? $html;
}

function mw_store_base64_image_to_media(string $dataUri, int $maxBytes = MW_MAX_UPLOAD_BYTES): ?string
{
    $trimmed = trim($dataUri);
    if (!preg_match('#^data:image/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$#i', $trimmed, $m)) {
        return null;
    }

    $rawB64 = preg_replace('/\s+/', '', $m[2]) ?? '';
    if ($rawB64 === '') {
        return null;
    }

    $binary = base64_decode($rawB64, true);
    if ($binary === false || $binary === '' || strlen($binary) > $maxBytes) {
        return null;
    }

    $stored = mw_store_binary_to_media($binary, null, false);
    return $stored ? $stored['publicUrl'] : null;
}

function mw_extract_embedded_images_to_media(string $html, int $maxBytes = MW_MAX_UPLOAD_BYTES): string
{
    if ($html === '' || !str_contains($html, 'data:image/')) {
        return $html;
    }
    $result = preg_replace_callback(
        '/(<img\b[^>]*?\bsrc=)(["\'])(data:image\/[^"\']+)(\2)/i',
        static function (array $m) use ($maxBytes): string {
            $savedUrl = mw_store_base64_image_to_media($m[3], $maxBytes);
            if ($savedUrl !== null) {
                return $m[1] . $m[2] . $savedUrl . $m[2];
            }
            return $m[0];
        },
        $html
    );
    return $result ?? $html;
}

function mw_serve_stored_file(string $storedName, ?string $downloadFilename = null): void
{
    $allowedRegex = $downloadFilename !== null
        ? '/^[a-f0-9]{32}\.(jpg|png|webp|gif|pdf|docx|xlsx|pptx|zip|apk)$/'
        : '/^[a-f0-9]{32}\.(jpg|png|webp|gif|pdf|docx|xlsx|pptx|zip)$/';
    if (!preg_match($allowedRegex, $storedName)) {
        mw_error('Berkas tidak ditemukan.', 404);
    }

    $path = mw_data_dir() . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . $storedName;
    if (!is_file($path)) {
        mw_error('Berkas tidak ditemukan.', 404);
    }

    $ext = strtolower(pathinfo($storedName, PATHINFO_EXTENSION));
    $mimeMap = [
        'jpg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'pdf' => 'application/pdf',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'zip' => 'application/zip',
        'apk' => 'application/vnd.android.package-archive',
    ];
    $mime = $mimeMap[$ext] ?? 'application/octet-stream';

    if (!headers_sent()) {
        header('X-Content-Type-Options: nosniff');
        header('Content-Type: ' . $mime);
        header('Content-Length: ' . filesize($path));
        if ($downloadFilename !== null) {
            $safeName = str_replace(['"', "\r", "\n", '\\', '/'], '_', $downloadFilename);
            header('Content-Disposition: attachment; filename="' . $safeName . '"');
        } else {
            header_remove('Pragma');
            header('Content-Disposition: inline; filename="' . $storedName . '"');
            header('Cache-Control: public, max-age=86400');
        }
    }

    readfile($path);
    exit;
}
