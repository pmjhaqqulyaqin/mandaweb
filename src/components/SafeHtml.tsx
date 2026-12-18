import React from 'react';
import DOMPurify from 'dompurify';
import { normalizeBareParagraphs } from '../lib/htmlNormalizer';

interface SafeHtmlProps {
  content: string;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

const ALLOWED_TAGS = [
  'div', 'span', 'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li',
  'strong', 'em', 'b', 'i', 'u', 's', 'del', 'ins', 'sub', 'sup', 'mark',
  'a', 'img', 'video', 'source', 'iframe',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
  'article', 'section', 'aside', 'header', 'footer', 'nav', 'main', 'figure', 'figcaption',
  'blockquote', 'pre', 'code', 'details', 'summary',
];

const ALLOWED_ATTR = [
  'href', 'src', 'alt', 'title', 'class', 'id', 'style',
  'width', 'height', 'target', 'rel',
  'colspan', 'rowspan', 'scope',
  'controls', 'muted', 'loop', 'poster',
  'frameborder', 'allowfullscreen', 'allow',
  'loading', 'decoding',
];

const ALLOWED_IFRAME_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'vimeo.com',
  'player.vimeo.com',
  'maps.google.com',
]);

function isAllowedIframeSrc(rawSrc: string): boolean {
  if (!rawSrc) return false;
  try {
    const parsed = new URL(rawSrc.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (ALLOWED_IFRAME_HOSTS.has(host)) return true;
    if (host === 'www.google.com' && parsed.pathname.startsWith('/maps')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    const href = node.getAttribute('href') || '';
    if (/^(javascript|data|vbscript):/i.test(href.trim())) {
      node.removeAttribute('href');
    }
    if (node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  }
  if (node.tagName === 'IFRAME') {
    const src = node.getAttribute('src') || '';
    if (!isAllowedIframeSrc(src)) {
      node.remove();
    } else {
      node.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      node.setAttribute('loading', 'lazy');
    }
  }
});

export function sanitizeHtml(html: string): string {
  if (!html) return '';
  const normalized = normalizeBareParagraphs(html);
  return DOMPurify.sanitize(normalized, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[/#])/i,
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'],
    FORCE_BODY: true,
  });
}

const SafeHtml: React.FC<SafeHtmlProps> = ({ content, className, as: Tag = 'div' }) => {
  const cleanHtml = sanitizeHtml(content);
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
};

export default SafeHtml;
