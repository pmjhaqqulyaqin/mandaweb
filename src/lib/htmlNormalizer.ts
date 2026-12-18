/**
 * Utilitas normalisasi HTML ringan untuk menjaga kompatibilitas antara
 * konten artikel lama (yang tersimpan dengan baris baru polos `\n\n` tanpa tag `<p>`)
 * dan HTML standar WYSIWYG serta tampilan publik `.manda-prose`.
 */

const BLOCK_OPEN_OR_CLOSE_TAGS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'details',
  'dialog',
  'dd',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'iframe',
  'li',
  'main',
  'nav',
  'noscript',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'ul',
  'video',
]);

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

function escapeTextOnly(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function wrapBareSegmentAsParagraphs(segment: string): string {
  const normalized = segment.replace(/\r\n?/g, '\n');
  if (!normalized.trim()) {
    return '';
  }

  const hasBlankLines = /\n\s*\n/.test(normalized);
  const rawChunks = hasBlankLines
    ? normalized.split(/\n\s*\n+/)
    : !/<br\s*\/?>/i.test(normalized) && /\n/.test(normalized.trim())
      ? normalized.split(/\n+/)
      : [normalized];

  const wrapped: string[] = [];
  for (const rawChunk of rawChunks) {
    const trimmed = rawChunk.trim();
    if (!trimmed) continue;

    // Jika potongan hanya berisi satu <img> tanpa teks lain, bungkus ke <figure> atau <p>
    const singleLine = hasBlankLines
      ? trimmed.replace(/\n+/g, '<br />')
      : trimmed;

    // Hindari double-wrapping jika entah bagaimana sudah terbungkus <p>
    if (/^<(p|h[1-6]|figure|blockquote|ul|ol|table|div|hr)\b/i.test(singleLine)) {
      wrapped.push(singleLine);
    } else {
      wrapped.push(`<p>${singleLine}</p>`);
    }
  }

  return wrapped.join('\n');
}

/**
 * Mengonversi teks polos atau blok teks tanpa `<p>` yang berada di luar elemen blok
 * (contoh: `<figure><img></figure>\n\nParagraf 1\n\nParagraf 2`) menjadi `<p>...</p>`
 * secara idempoten tanpa menyentuh struktur blok HTML yang sudah valid.
 */
export function normalizeBareParagraphs(rawHtml: string): string {
  if (!rawHtml || !rawHtml.trim()) {
    return '';
  }

  const trimmed = rawHtml.trim();
  if (!trimmed.includes('<')) {
    return wrapBareSegmentAsParagraphs(escapeTextOnly(trimmed));
  }

  const tagRegex =
    /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)(?:\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?\s*(\/?)>/g;

  const out: string[] = [];
  let bareBuffer = '';
  let blockDepth = 0;
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(trimmed)) !== null) {
    const matchIndex = match.index;
    const fullTag = match[0];

    if (matchIndex > lastIndex) {
      const textChunk = trimmed.slice(lastIndex, matchIndex);
      if (blockDepth === 0) {
        bareBuffer += textChunk;
      } else {
        out.push(textChunk);
      }
    }

    lastIndex = matchIndex + fullTag.length;

    // Komentar HTML
    if (fullTag.startsWith('<!--')) {
      if (blockDepth === 0) {
        if (bareBuffer) {
          const flushed = wrapBareSegmentAsParagraphs(bareBuffer);
          if (flushed) {
            out.push(out.length > 0 && !out[out.length - 1].endsWith('\n') ? `\n${flushed}` : flushed);
          } else {
            out.push(bareBuffer);
          }
          bareBuffer = '';
        }
        out.push(fullTag);
      } else {
        out.push(fullTag);
      }
      continue;
    }

    const isClosing = match[1] === '/';
    const tagName = (match[2] || '').toLowerCase();
    const isSelfClosing = match[3] === '/' || VOID_TAGS.has(tagName);
    const isBlockTag = BLOCK_OPEN_OR_CLOSE_TAGS.has(tagName);

    if (!isBlockTag) {
      // Tag inline (strong, em, a, span, img, br, u, s, mark, dll.)
      if (blockDepth === 0) {
        bareBuffer += fullTag;
      } else {
        out.push(fullTag);
      }
      continue;
    }

    // Tag blok tingkat atas atau bersarang
    if (!isClosing) {
      if (blockDepth === 0 && bareBuffer) {
        const flushed = wrapBareSegmentAsParagraphs(bareBuffer);
        if (flushed) {
          const prefix = out.length > 0 && !out[out.length - 1].endsWith('\n') ? '\n' : '';
          out.push(`${prefix}${flushed}\n`);
        } else {
          out.push(bareBuffer);
        }
        bareBuffer = '';
      }
      out.push(fullTag);
      if (!isSelfClosing) {
        blockDepth += 1;
      }
    } else {
      out.push(fullTag);
      if (blockDepth > 0) {
        blockDepth -= 1;
      }
    }
  }

  if (lastIndex < trimmed.length) {
    const tail = trimmed.slice(lastIndex);
    if (blockDepth === 0) {
      bareBuffer += tail;
    } else {
      out.push(tail);
    }
  }

  if (bareBuffer) {
    const flushed = wrapBareSegmentAsParagraphs(bareBuffer);
    if (flushed) {
      const prefix = out.length > 0 && !out[out.length - 1].endsWith('\n') ? '\n' : '';
      out.push(`${prefix}${flushed}`);
    }
  }

  return out
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
