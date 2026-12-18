<?php
declare(strict_types=1);

if (!defined('MANDAWEB_APP')) {
    http_response_code(403);
    exit('Forbidden');
}

function mw_clean_text(mixed $value, int $maxLen = 255): string
{
    $text = trim((string)$value);
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $text) ?? '';
    if (mb_strlen($text, 'UTF-8') > $maxLen) {
        $text = mb_substr($text, 0, $maxLen, 'UTF-8');
    }
    return $text;
}

/**
 * Validate safe image data URI (PNG, JPEG, WEBP, ICO) for logo/favicon settings.
 */
function mw_validate_image_url_or_data_uri(string $value): string
{
    $clean = trim($value);
    if ($clean === '') {
        return '';
    }
    if (str_starts_with(strtolower($clean), 'data:')) {
        if (strlen($clean) > 524288) {
            mw_error('Ukuran gambar base64 melebihi batas 512 KB.', 422);
        }
        if (!preg_match('#^data:image/(png|jpeg|jpg|webp|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$#i', $clean)) {
            mw_error('Format data URI gambar tidak didukung (hanya PNG, JPG, WEBP, ICO).', 422);
        }
        return $clean;
    }
    return mw_validate_url($clean, true);
}

/**
 * Extract clean Google Maps embed URL even if pasted with iframe HTML attributes.
 */
function mw_clean_map_embed_url(string $value): string
{
    $clean = trim($value);
    if ($clean === '') {
        return '';
    }
    if (preg_match('#https://(?:www\.)?google\.com/maps/embed[^\s"\'<>]+#i', $clean, $m)) {
        $clean = $m[0];
    }
    return mw_validate_url($clean, false);
}

function mw_validate_username(string $username): string
{
    $clean = strtolower(trim($username));
    if (!preg_match('/^[a-z0-9_.-]{3,40}$/', $clean)) {
        mw_error('Username harus 3-40 karakter (huruf kecil, angka, titik, garis bawah, atau tanda hubung).', 422);
    }
    return $clean;
}

function mw_validate_email(string $email): string
{
    $clean = strtolower(trim($email));
    if ($clean === '' || strlen($clean) > 150 || !filter_var($clean, FILTER_VALIDATE_EMAIL)) {
        mw_error('Format email tidak valid.', 422);
    }
    return $clean;
}

function mw_validate_password_strength(string $password): void
{
    if (strlen($password) < 10 || strlen($password) > 128) {
        mw_error('Kata sandi minimal 10 karakter dan maksimal 128 karakter.', 422);
    }
    $hasLower = preg_match('/[a-z]/', $password) === 1;
    $hasUpper = preg_match('/[A-Z]/', $password) === 1;
    $hasDigit = preg_match('/[0-9]/', $password) === 1;
    $hasSymbol = preg_match('/[^a-zA-Z0-9]/', $password) === 1;
    if (!$hasLower || !$hasUpper || !$hasDigit || !$hasSymbol) {
        mw_error('Kata sandi harus mengandung huruf besar, huruf kecil, angka, dan simbol.', 422);
    }
}

function mw_validate_slug(string $slug): string
{
    $clean = strtolower(trim($slug));
    $clean = preg_replace('/[^a-z0-9-]+/', '-', $clean) ?? '';
    $clean = trim($clean, '-');
    if ($clean === '' || strlen($clean) > 120) {
        mw_error('Slug halaman tidak valid (gunakan huruf kecil, angka, dan tanda hubung).', 422);
    }
    if (in_array($clean, ['login', 'dashboard', 'setup-admin', 'api', 'admin-api'], true)) {
        mw_error('Slug tersebut dicadangkan untuk sistem.', 422);
    }
    return $clean;
}

function mw_validate_url(string $url, bool $allowRelative = true): string
{
    $clean = trim($url);
    if ($clean === '') {
        return '';
    }
    if (preg_match('/^(javascript|data|vbscript):/i', $clean)) {
        mw_error('Skema URL tidak diizinkan.', 422);
    }
    if (preg_match('/^https?:\/\/app\.mandualotim\.sch\.id(\/|$)/i', $clean)) {
        mw_error('Tautan tidak boleh mengarah ke app.mandualotim.sch.id.', 422);
    }
    if ($allowRelative && str_starts_with($clean, '/')) {
        if (str_starts_with($clean, '//')) {
            mw_error('URL protocol-relative tidak diizinkan.', 422);
        }
        return $clean;
    }
    if ($allowRelative && str_starts_with($clean, '#')) {
        return $clean;
    }
    $parsed = parse_url($clean);
    if (!$parsed || empty($parsed['scheme']) || !in_array(strtolower($parsed['scheme']), ['http', 'https', 'mailto', 'tel'], true)) {
        mw_error('URL harus menggunakan protokol http, https, mailto, tel, atau path relatif.', 422);
    }
    return $clean;
}

/**
 * Sanitize CMS HTML server-side (defense in depth alongside DOMPurify on the client).
 */
function mw_sanitize_html(string $html): string
{
    if (trim($html) === '') {
        return '';
    }

    if (!class_exists('DOMDocument')) {
        return strip_tags($html, '<p><br><b><strong><i><em><u><ul><ol><li><h1><h2><h3><h4><h5><h6><a><img><blockquote><pre><code><table><thead><tbody><tr><th><td>');
    }

    $allowedTags = [
        'div', 'span', 'p', 'br', 'hr',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'strong', 'em', 'b', 'i', 'u', 's', 'del', 'ins', 'sub', 'sup', 'mark',
        'a', 'img', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
        'blockquote', 'pre', 'code', 'figure', 'figcaption', 'iframe',
    ];
    $allowedAttrs = [
        'href', 'src', 'alt', 'title', 'class', 'width', 'height',
        'target', 'rel', 'colspan', 'rowspan', 'allowfullscreen', 'frameborder',
    ];
    $allowedIframeHosts = [
        'youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com',
        'vimeo.com', 'player.vimeo.com', 'maps.google.com',
    ];
    $dangerousTags = [
        'script', 'style', 'object', 'embed', 'applet', 'svg', 'math',
        'form', 'input', 'textarea', 'button', 'select', 'option', 'meta', 'link', 'base',
    ];

    $doc = new DOMDocument();
    $prevUseErrors = libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="utf-8" ?><div id="mw-sanitize-root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    libxml_clear_errors();
    libxml_use_internal_errors($prevUseErrors);

    $root = $doc->getElementById('mw-sanitize-root') ?: $doc->getElementsByTagName('div')->item(0);
    if (!$root) {
        return '';
    }

    $xpath = new DOMXPath($doc);
    $nodes = $xpath->query('//*');

    if ($nodes !== false) {
        // Iterate bottom-up so unwrapping custom wrapper elements (e.g. <message-content>) preserves all inner HTML safely
        for ($idx = $nodes->length - 1; $idx >= 0; $idx--) {
            $node = $nodes->item($idx);
            if (!($node instanceof DOMElement) || $node === $root) {
                continue;
            }
            $tag = strtolower($node->tagName);
            if ($tag === 'html' || $tag === 'body') {
                continue;
            }

            if (in_array($tag, $dangerousTags, true)) {
                if ($node->parentNode) {
                    $node->parentNode->removeChild($node);
                }
                continue;
            }

            if ($tag === 'iframe') {
                $src = trim($node->getAttribute('src'));
                $parsed = parse_url($src);
                $scheme = strtolower((string)($parsed['scheme'] ?? ''));
                $host = strtolower((string)($parsed['host'] ?? ''));
                $path = (string)($parsed['path'] ?? '');
                $okHost = in_array($host, $allowedIframeHosts, true) || ($host === 'www.google.com' && str_starts_with($path, '/maps'));
                if ($scheme !== 'https' || !$okHost) {
                    if ($node->parentNode) {
                        $node->parentNode->removeChild($node);
                    }
                    continue;
                }
            }

            if (!in_array($tag, $allowedTags, true)) {
                if ($node->parentNode) {
                    while ($node->firstChild) {
                        $node->parentNode->insertBefore($node->firstChild, $node);
                    }
                    $node->parentNode->removeChild($node);
                }
                continue;
            }

            // Strip unsafe attributes and event handlers
            $attrNames = [];
            foreach ($node->attributes as $attr) {
                $attrNames[] = $attr->nodeName;
            }
            foreach ($attrNames as $attrName) {
                $lower = strtolower($attrName);
                if (str_starts_with($lower, 'on') || !in_array($lower, $allowedAttrs, true)) {
                    $node->removeAttribute($attrName);
                    continue;
                }
                if ($lower === 'href' || $lower === 'src') {
                    $val = trim($node->getAttribute($attrName));
                    if (preg_match('/^(javascript|data|vbscript):/i', $val)) {
                        $node->removeAttribute($attrName);
                    }
                }
            }

            if ($tag === 'a' && $node->getAttribute('target') === '_blank') {
                $node->setAttribute('rel', 'noopener noreferrer');
            }
        }
    }

    $out = '';
    foreach ($root->childNodes as $child) {
        $out .= $doc->saveHTML($child);
    }
    return $out;
}

/**
 * Generate clean plain-text excerpt from rich HTML without gluing words across adjacent block tags.
 */
function mw_extract_excerpt_from_html(string $html, int $maxLen = 220): string
{
    if (trim($html) === '') {
        return '';
    }
    $spaced = preg_replace('/<br\s*\/?>/i', ' ', $html) ?? $html;
    $spaced = preg_replace('/<\/(p|h[1-6]|li|blockquote|div|figure|figcaption|tr|td|th)>/i', '</$1> ', $spaced) ?? $spaced;
    $plain = html_entity_decode(strip_tags($spaced), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $plain = trim((string)(preg_replace('/\s+/u', ' ', $plain) ?? $plain));
    if (mb_strlen($plain, 'UTF-8') > $maxLen) {
        $plain = rtrim(mb_substr($plain, 0, $maxLen, 'UTF-8'));
    }
    return $plain;
}
