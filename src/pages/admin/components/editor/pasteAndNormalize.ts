import { Fragment, Slice, type Node as PMNode, type Schema } from '@tiptap/pm/model';
import { normalizeBareParagraphs } from '../../../../lib/htmlNormalizer';

export { normalizeBareParagraphs as normalizeLegacyHtmlForEditor };

const COMPLEX_HTML_PATTERNS = [
  /class\s*=\s*["'][^"']*(?:smart-art-process|pdf-container|m-pdf-v2|pdf-header|pdf-body)[^"']*["']/i,
  /<iframe\b/i,
  /<video\b/i,
  /<audio\b/i,
  /<details\b/i,
  /<style\b/i,
];

/**
 * Mendeteksi blok HTML lanjutan khusus (Smart Art, PDF container, embed video/iframe)
 * agar admin diberi opsi aman "Mode Sumber HTML" jika membuka halaman dinamis lama.
 */
export function hasComplexCustomHtml(html: string): boolean {
  if (!html) return false;
  return COMPLEX_HTML_PATTERNS.some((re) => re.test(html));
}

/**
 * Pre-cleaner string mentah untuk menghilangkan komentar kondisional & XML namespace Microsoft Word
 * sebelum diparsing DOMParser (dapat diuji baik di browser maupun Node).
 */
export function preCleanWordMarkup(rawHtml: string): string {
  if (!rawHtml) return '';
  return rawHtml
    // Komentar kondisional Word termasuk <!--[if !supportLists]-->...<!--[endif]-->
    .replace(/<!--\[if\s+!supportLists\]-->[\s\S]*?<!--\[endif\]-->/gi, '')
    .replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    // XML namespace Microsoft Office (<o:p>, <w:...>, <m:...>, <v:...>)
    .replace(/<\/?(?:o|w|m|v|st1):[^>]*>/gi, '')
    .replace(/<xml\b[\s\S]*?<\/xml>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<\/?(?:meta|link|title)\b[^>]*>/gi, '');
}

function getAlignmentFromElement(el: Element): 'left' | 'center' | 'right' | 'justify' | null {
  const inlineStyle = (el.getAttribute('style') || '').toLowerCase();
  const styleMatch = inlineStyle.match(/text-align\s*:\s*(left|center|right|justify)/i);
  if (styleMatch) {
    return styleMatch[1].toLowerCase() as 'left' | 'center' | 'right' | 'justify';
  }
  const attrAlign = (el.getAttribute('align') || '').toLowerCase();
  if (attrAlign === 'center' || attrAlign === 'right' || attrAlign === 'justify' || attrAlign === 'left') {
    return attrAlign;
  }
  if (el.classList.contains('text-center')) return 'center';
  if (el.classList.contains('text-right')) return 'right';
  if (el.classList.contains('text-justify')) return 'justify';
  if (el.classList.contains('text-left')) return 'left';
  return null;
}

function unwrapElement(el: Element): void {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) {
    parent.insertBefore(el.firstChild, el);
  }
  parent.removeChild(el);
}

function wrapElementChildren(doc: Document, el: Element, tagName: string): void {
  const wrapper = doc.createElement(tagName);
  while (el.firstChild) {
    wrapper.appendChild(el.firstChild);
  }
  el.appendChild(wrapper);
}

const ALIGNABLE_TAGS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const BLOCK_CHILD_SELECTOR = 'p,h1,h2,h3,h4,h5,h6,ul,ol,blockquote,table,figure,hr,pre,div,section,article';
const REMOVABLE_TAGS = new Set(['script', 'style', 'meta', 'link', 'title', 'xml', 'object', 'embed', 'svg', 'button', 'input', 'textarea', 'select']);

export interface PasteCleanResult {
  html: string;
  strippedEmbeddedImages: number;
}

/**
 * Membersihkan HTML hasil salin-tempel dari Microsoft Word, Google Docs, ChatGPT,
 * maupun portal berita lain agar bersih, tetap beralinea, dan selaras dengan tema web.
 */
export function cleanPastedHtml(rawHtml: string): PasteCleanResult {
  const preCleaned = preCleanWordMarkup(rawHtml);
  if (!preCleaned.trim()) {
    return { html: '', strippedEmbeddedImages: 0 };
  }

  if (typeof DOMParser === 'undefined') {
    return { html: normalizeBareParagraphs(preCleaned), strippedEmbeddedImages: 0 };
  }

  const doc = new DOMParser().parseFromString(preCleaned, 'text/html');
  let strippedEmbeddedImages = 0;

  // 1. Bersihkan elemen berbahaya & gambar base64/file lokal yang tidak bisa disimpan langsung
  const allElements = Array.from(doc.body.querySelectorAll('*')).reverse();
  for (const el of allElements) {
    const tag = el.tagName.toLowerCase();

    if (REMOVABLE_TAGS.has(tag)) {
      el.remove();
      continue;
    }

    if (tag === 'img') {
      const src = (el.getAttribute('src') || '').trim();
      if (!src || /^(?:data:|blob:|file:|webkit-fake-url:)/i.test(src)) {
        strippedEmbeddedImages += 1;
        el.remove();
        continue;
      }
      // Bersihkan atribut ekstra pada img valid
      const alt = el.getAttribute('alt') || '';
      const title = el.getAttribute('title') || '';
      Array.from(el.attributes).forEach((attr) => el.removeAttribute(attr.name));
      el.setAttribute('src', src);
      if (alt) el.setAttribute('alt', alt);
      if (title) el.setAttribute('title', title);
      continue;
    }

    // Google Docs & Word sering membungkus teks tebal/miring di dalam <span style="font-weight:700"> atau <font>
    if (tag === 'span' || tag === 'font') {
      const style = (el.getAttribute('style') || '').toLowerCase();
      const hasBold =
        /font-weight\s*:\s*(?:bold|[6-9]\d{2})/i.test(style) &&
        !/font-weight\s*:\s*normal/i.test(style);
      const hasItalic = /font-style\s*:\s*italic/i.test(style);
      const hasUnderline = /text-decoration[^:]*:\s*[^;]*underline/i.test(style);
      const hasStrike = /text-decoration[^:]*:\s*[^;]*line-through/i.test(style);
      const hasSub = /vertical-align\s*:\s*sub/i.test(style);
      const hasSup = /vertical-align\s*:\s*super/i.test(style);

      if (hasBold) wrapElementChildren(doc, el, 'strong');
      if (hasItalic) wrapElementChildren(doc, el, 'em');
      if (hasUnderline) wrapElementChildren(doc, el, 'u');
      if (hasStrike) wrapElementChildren(doc, el, 's');
      if (hasSub) wrapElementChildren(doc, el, 'sub');
      if (hasSup) wrapElementChildren(doc, el, 'sup');

      unwrapElement(el);
      continue;
    }

    // Normalisasi tag lama Word/browser
    if (tag === 'b' || tag === 'i' || tag === 'strike' || tag === 'del') {
      const replacementTag = tag === 'b' ? 'strong' : tag === 'i' ? 'em' : 's';
      const replacement = doc.createElement(replacementTag);
      while (el.firstChild) replacement.appendChild(el.firstChild);
      el.replaceWith(replacement);
      continue;
    }

    // Deteksi paragraf list dari Microsoft Word (MsoListParagraph)
    const classAttr = el.getAttribute('class') || '';
    const isWordListPara = /MsoListParagraph/i.test(classAttr);
    if (tag === 'p' && isWordListPara) {
      const rawText = (el.textContent || '').trim();
      const ordered = /^\d+[.)]\s+/.test(rawText);
      const list = doc.createElement(ordered ? 'ol' : 'ul');
      const li = doc.createElement('li');
      const p = doc.createElement('p');
      if (ordered && el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE) {
        el.firstChild.textContent = (el.firstChild.textContent || '').replace(/^\d+[.)]\s+/, '');
      }
      while (el.firstChild) p.appendChild(el.firstChild);
      li.appendChild(p);
      list.appendChild(li);
      el.replaceWith(list);
      continue;
    }

    // Konversi <div> pembungkus dari halaman web / ChatGPT menjadi <p> jika hanya berisi inline/teks, atau unwrap jika berisi blok
    if (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'header' || tag === 'main') {
      const hasBlockChild = Boolean(el.querySelector(BLOCK_CHILD_SELECTOR));
      if (hasBlockChild) {
        unwrapElement(el);
      } else {
        const align = getAlignmentFromElement(el);
        const p = doc.createElement('p');
        if (align && align !== 'left') p.className = `text-${align}`;
        while (el.firstChild) p.appendChild(el.firstChild);
        el.replaceWith(p);
      }
      continue;
    }

    // Bersihkan atribut sampah sambil menjaga class perataan dan atribut esensial
    const align = ALIGNABLE_TAGS.has(tag) ? getAlignmentFromElement(el) : null;
    const preservedHref = tag === 'a' ? (el.getAttribute('href') || '').trim() : '';
    const preservedColspan = tag === 'td' || tag === 'th' ? el.getAttribute('colspan') : null;
    const preservedRowspan = tag === 'td' || tag === 'th' ? el.getAttribute('rowspan') : null;

    Array.from(el.attributes).forEach((attr) => el.removeAttribute(attr.name));

    if (align && align !== 'left') {
      el.setAttribute('class', `text-${align}`);
    }
    if (tag === 'a' && preservedHref && !/^(?:javascript|vbscript|data):/i.test(preservedHref)) {
      el.setAttribute('href', preservedHref);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
    if (preservedColspan) el.setAttribute('colspan', preservedColspan);
    if (preservedRowspan) el.setAttribute('rowspan', preservedRowspan);
  }

  // 2. Gabungkan <ul>/<ol> bersebelahan hasil konversi Word list & hapus paragraf kosong pengganjal (&nbsp;)
  let child = doc.body.firstElementChild;
  while (child) {
    const next = child.nextElementSibling;
    if (
      (child.tagName === 'UL' || child.tagName === 'OL') &&
      next &&
      next.tagName === child.tagName
    ) {
      while (next.firstChild) child.appendChild(next.firstChild);
      next.remove();
      continue;
    }

    if (
      (child.tagName === 'P' || /^H[1-6]$/.test(child.tagName)) &&
      !child.querySelector('img,iframe,hr') &&
      (child.textContent || '').replace(/\u00a0/g, '').trim() === ''
    ) {
      child.remove();
    }
    child = next;
  }

  // Bersihkan spasi non-breaking berlebihan dari HTML hasil Word
  const cleaned = doc.body.innerHTML.replace(/(?:&nbsp;|\u00a0){2,}/g, ' ').trim();
  return {
    html: normalizeBareParagraphs(cleaned),
    strippedEmbeddedImages,
  };
}

/**
 * Mengonversi teks polos hasil copy-paste WhatsApp, Notepad, atau AI menjadi struktur
 * paragraf `<p>` dan list (`<ul>` / `<ol>`) ProseMirror yang langsung rapi beralinea.
 */
export function parsePastedPlainTextToSlice(text: string, schema: Schema): Slice {
  const normalized = text
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ');

  const lines = normalized.split('\n');
  const hasBlankLines = /\n\s*\n/.test(normalized);
  const rawBlocks: string[][] = [];

  if (hasBlankLines) {
    let current: string[] = [];
    for (const line of lines) {
      if (line.trim() === '') {
        if (current.length > 0) {
          rawBlocks.push(current);
          current = [];
        }
      } else {
        current.push(line.trim());
      }
    }
    if (current.length > 0) rawBlocks.push(current);
  } else {
    // Kasus sangat umum pada copy-paste WhatsApp/berita: setiap baris dipisah satu Enter (\n)
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed !== '') {
        rawBlocks.push([trimmed]);
      }
    }
  }

  const nodes: PMNode[] = [];
  const pType = schema.nodes.paragraph;
  const brType = schema.nodes.hardBreak;
  const bulletType = schema.nodes.bulletList;
  const orderedType = schema.nodes.orderedList;
  const listItemType = schema.nodes.listItem;

  const isBulletLine = (s: string) => /^[-*•▪◦]\s+\S/.test(s);
  const isOrderedLine = (s: string) => /^\d+[.)]\s+\S/.test(s);

  const pushParagraph = (blockLines: string[]) => {
    const inlineContent: PMNode[] = [];
    blockLines.forEach((line, idx) => {
      if (idx > 0 && brType) {
        inlineContent.push(brType.create());
      }
      if (line) {
        inlineContent.push(schema.text(line));
      }
    });
    nodes.push(pType.create(null, inlineContent));
  };

  let idx = 0;
  while (idx < rawBlocks.length) {
    const block = rawBlocks[idx];

    if (
      bulletType &&
      listItemType &&
      block.every((l) => isBulletLine(l))
    ) {
      const items: PMNode[] = [];
      while (idx < rawBlocks.length && rawBlocks[idx].every((l) => isBulletLine(l))) {
        for (const l of rawBlocks[idx]) {
          const itemText = l.replace(/^[-*•▪◦]\s+/, '').trim();
          items.push(listItemType.create(null, pType.create(null, itemText ? schema.text(itemText) : undefined)));
        }
        idx += 1;
      }
      nodes.push(bulletType.create(null, items));
      continue;
    }

    if (
      orderedType &&
      listItemType &&
      block.every((l) => isOrderedLine(l))
    ) {
      const items: PMNode[] = [];
      while (idx < rawBlocks.length && rawBlocks[idx].every((l) => isOrderedLine(l))) {
        for (const l of rawBlocks[idx]) {
          const itemText = l.replace(/^\d+[.)]\s+/, '').trim();
          items.push(listItemType.create(null, pType.create(null, itemText ? schema.text(itemText) : undefined)));
        }
        idx += 1;
      }
      nodes.push(orderedType.create(null, items));
      continue;
    }

    pushParagraph(block);
    idx += 1;
  }

  if (nodes.length === 0) {
    nodes.push(pType.create());
  }

  const openStart = nodes[0].type === pType ? 1 : 0;
  const openEnd = nodes[nodes.length - 1].type === pType ? 1 : 0;
  return new Slice(Fragment.from(nodes), openStart, openEnd);
}
