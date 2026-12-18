import React, { useState } from 'react';
import {
  Extension,
  Node,
  mergeAttributes,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from '@tiptap/react';
import { Captions, ImageOff, RefreshCw, Trash2 } from 'lucide-react';
import { resolveAssetUrl } from '../../../../lib/api';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 1. Class-based Text Alignment Extension
 * Menggunakan class (`text-left`, `text-center`, `text-right`, `text-justify`)
 * alih-alih inline `style="..."` karena PHP `mw_sanitize_html` hanya mengizinkan `class`.
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export type TextAlignment = 'left' | 'center' | 'right' | 'justify';

const ALLOWED_ALIGNMENTS: TextAlignment[] = ['left', 'center', 'right', 'justify'];

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    classTextAlign: {
      setTextAlign: (alignment: TextAlignment) => ReturnType;
      unsetTextAlign: () => ReturnType;
      toggleTextAlign: (alignment: TextAlignment) => ReturnType;
    };
  }
}

export const ClassTextAlign = Extension.create<{ types: string[] }>({
  name: 'classTextAlign',

  addOptions() {
    return {
      types: ['heading', 'paragraph'],
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          textAlign: {
            default: 'left',
            parseHTML: (element) => {
              for (const align of ALLOWED_ALIGNMENTS) {
                if (element.classList.contains(`text-${align}`)) {
                  return align;
                }
              }
              const inline = (element.style?.textAlign || '').toLowerCase() as TextAlignment;
              return ALLOWED_ALIGNMENTS.includes(inline) ? inline : 'left';
            },
            renderHTML: (attributes) => {
              const align = attributes.textAlign as TextAlignment | undefined;
              if (!align || align === 'left' || !ALLOWED_ALIGNMENTS.includes(align)) {
                return {};
              }
              return { class: `text-${align}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setTextAlign:
        (alignment) =>
        ({ commands }) => {
          if (!ALLOWED_ALIGNMENTS.includes(alignment)) return false;
          return this.options.types
            .map((type) => commands.updateAttributes(type, { textAlign: alignment }))
            .some(Boolean);
        },
      unsetTextAlign:
        () =>
        ({ commands }) =>
          this.options.types
            .map((type) => commands.resetAttributes(type, 'textAlign'))
            .some(Boolean),
      toggleTextAlign:
        (alignment) =>
        ({ editor, commands }) => {
          if (!ALLOWED_ALIGNMENTS.includes(alignment)) return false;
          if (editor.isActive({ textAlign: alignment })) {
            return commands.unsetTextAlign();
          }
          return commands.setTextAlign(alignment);
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Shift-l': () => this.editor.commands.setTextAlign('left'),
      'Mod-Shift-e': () => this.editor.commands.setTextAlign('center'),
      'Mod-Shift-r': () => this.editor.commands.setTextAlign('right'),
      'Mod-Shift-j': () => this.editor.commands.setTextAlign('justify'),
    };
  },
});

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 2. FigureImage Custom Block Node (<figure><img><figcaption></figure>)
 * Menampilkan foto secara visual langsung di dalam editor beserta keterangan (caption).
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export interface FigureImagePayload {
  src: string;
  alt?: string;
  caption?: string;
  title?: string;
}

export interface FigureImageOptions {
  onRequestEditFigure?: (current: FigureImagePayload & { pos: number }) => void;
  onRequestReplaceImage?: (pos: number) => void;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    figureImage: {
      setFigureImage: (options: FigureImagePayload) => ReturnType;
    };
  }
}

const FigureImageNodeView: React.FC<ReactNodeViewProps> = ({
  node,
  selected,
  deleteNode,
  getPos,
  extension,
}) => {
  const [imgError, setImgError] = useState(false);
  const src = String(node.attrs.src || '');
  const alt = String(node.attrs.alt || '');
  const caption = String(node.attrs.caption || '');
  const resolvedSrc = resolveAssetUrl(src);
  const options = extension.options as FigureImageOptions;

  const openEditDialog = () => {
    const pos = typeof getPos === 'function' ? getPos() : undefined;
    if (typeof pos === 'number' && options.onRequestEditFigure) {
      options.onRequestEditFigure({
        pos,
        src,
        alt,
        caption,
        title: String(node.attrs.title || ''),
      });
    }
  };

  const openReplaceDialog = () => {
    const pos = typeof getPos === 'function' ? getPos() : undefined;
    if (typeof pos === 'number' && options.onRequestReplaceImage) {
      options.onRequestReplaceImage(pos);
    }
  };

  return (
    <NodeViewWrapper
      as="figure"
      className={`my-5 rounded-2xl border transition-all overflow-hidden bg-slate-50/70 ${
        selected
          ? 'border-violet-500 ring-2 ring-violet-400/35 shadow-md'
          : 'border-indigo-100/90 hover:border-violet-300'
      }`}
    >
      <div className="relative group">
        {!imgError && resolvedSrc ? (
          <img
            src={resolvedSrc}
            alt={alt || caption || 'Foto artikel'}
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full max-h-[420px] object-contain mx-auto block bg-slate-100/60"
          />
        ) : (
          <div className="py-10 px-4 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
            <ImageOff className="w-6 h-6" />
            <span>Gambar tidak dapat dimuat ({src || 'kosong'})</span>
          </div>
        )}

        {/* Toolbar Aksi Foto — selalu mudah disentuh di mobile saat foto dipilih */}
        <div
          contentEditable={false}
          className={`flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 border-t border-indigo-100/90 bg-white/95 backdrop-blur-sm ${
            selected ? 'opacity-100' : 'opacity-95 sm:opacity-80 group-hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={openEditDialog}
            className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold transition-colors"
          >
            <Captions className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[180px] sm:max-w-[260px]">
              {caption ? caption : 'Tambah Keterangan Foto...'}
            </span>
          </button>

          <div className="flex items-center gap-1">
            {options.onRequestReplaceImage && (
              <button
                type="button"
                onClick={openReplaceDialog}
                title="Ganti foto"
                className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden min-[380px]:inline">Ganti</span>
              </button>
            )}
            <button
              type="button"
              onClick={deleteNode}
              title="Hapus foto ini"
              aria-label="Hapus foto dari artikel"
              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden min-[380px]:inline">Hapus</span>
            </button>
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
};

export const FigureImage = Node.create<FigureImageOptions>({
  name: 'figureImage',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addOptions() {
    return {
      onRequestEditFigure: undefined,
      onRequestReplaceImage: undefined,
    };
  },

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: '' },
      title: { default: null },
      caption: { default: '' },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure',
        priority: 60,
        getAttrs: (dom) => {
          if (typeof dom === 'string') return false;
          const img = dom.querySelector('img');
          if (!img) return false;
          const src = (img.getAttribute('src') || '').trim();
          if (!src || /^data:/i.test(src)) return false;
          const figcaption = dom.querySelector('figcaption');
          return {
            src,
            alt: img.getAttribute('alt') || '',
            title: img.getAttribute('title') || null,
            caption: figcaption ? (figcaption.textContent || '').trim() : '',
          };
        },
      },
      {
        tag: 'img[src]:not([src^="data:"])',
        priority: 50,
        getAttrs: (dom) => {
          if (typeof dom === 'string') return false;
          if (dom.parentElement?.tagName.toLowerCase() === 'figure') {
            return false;
          }
          const src = (dom.getAttribute('src') || '').trim();
          if (!src) return false;
          return {
            src,
            alt: dom.getAttribute('alt') || '',
            title: dom.getAttribute('title') || null,
            caption: '',
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const src = String(HTMLAttributes.src || '').trim();
    const alt = String(HTMLAttributes.alt || '').trim();
    const title = HTMLAttributes.title ? String(HTMLAttributes.title) : null;
    const caption = String(HTMLAttributes.caption || '').trim();

    const imgAttrs = mergeAttributes(
      { src },
      alt ? { alt } : {},
      title ? { title } : {}
    );

    if (caption) {
      return [
        'figure',
        { class: 'mw-editor-figure' },
        ['img', imgAttrs],
        ['figcaption', {}, caption],
      ];
    }

    return ['figure', { class: 'mw-editor-figure' }, ['img', imgAttrs]];
  },

  addCommands() {
    return {
      setFigureImage:
        (options) =>
        ({ commands }) => {
          if (!options.src) return false;
          return commands.insertContent({
            type: this.name,
            attrs: {
              src: options.src,
              alt: options.alt || options.caption || '',
              title: options.title || null,
              caption: options.caption || '',
            },
          });
        },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(FigureImageNodeView);
  },
});
