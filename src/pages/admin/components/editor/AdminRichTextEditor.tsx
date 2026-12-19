import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import {
  AlertTriangle,
  Check,
  Code2,
  Eye,
  ImagePlus,
  Maximize2,
  Minimize2,
  PenLine,
  Redo2,
  Undo2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ClassTextAlign, FigureImage } from './extensions';
import {
  cleanPastedHtml,
  hasComplexCustomHtml,
  normalizeLegacyHtmlForEditor,
  parsePastedPlainTextToSlice,
} from './pasteAndNormalize';
import { useVisualViewport } from './useVisualViewport';
import { EditorToolbar } from './EditorToolbar';
import {
  FigureCaptionDialog,
  LinkDialog,
  MediaInsertDialog,
  TableDialog,
} from './EditorDialogs';

export interface AdminRichTextEditorProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  id?: string;
}

export const AdminRichTextEditor: React.FC<AdminRichTextEditorProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Mulai mengetik naskah di sini...',
  required = false,
  rows = 8,
  id,
}) => {
  const cleanPlaceholder = useMemo(
    () => placeholder.replace(/<[^>]+>/g, '').trim() || 'Mulai mengetik naskah di sini...',
    [placeholder]
  );

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sourceMode, setSourceMode] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [replaceImagePos, setReplaceImagePos] = useState<number | null>(null);
  const [captionTarget, setCaptionTarget] = useState<{
    pos: number;
    alt: string;
    caption: string;
  } | null>(null);

  const vv = useVisualViewport(isFullscreen);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const isComplexHtml = useMemo(() => hasComplexCustomHtml(value), [value]);

  const figureCallbacksRef = useRef({
    onRequestEditFigure: (current: { pos: number; alt?: string; caption?: string }) => {
      setCaptionTarget({
        pos: current.pos,
        alt: current.alt || '',
        caption: current.caption || '',
      });
    },
    onRequestReplaceImage: (pos: number) => {
      setReplaceImagePos(pos);
      setMediaModalOpen(true);
    },
  });

  const initialNormalized = useMemo(() => normalizeLegacyHtmlForEditor(value), []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
          HTMLAttributes: {
            target: '_blank',
            rel: 'noopener noreferrer',
          },
        },
        dropcursor: {
          color: '#7c3aed',
          width: 2,
        },
      }),
      Highlight,
      Subscript,
      Superscript,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      ClassTextAlign.configure({ types: ['heading', 'paragraph'] }),
      FigureImage.configure({
        onRequestEditFigure: (curr) => figureCallbacksRef.current.onRequestEditFigure(curr),
        onRequestReplaceImage: (pos) => figureCallbacksRef.current.onRequestReplaceImage(pos),
      }),
      Placeholder.configure({
        placeholder: cleanPlaceholder,
      }),
      CharacterCount,
    ],
    content: initialNormalized || '',
    editable: true,
    editorProps: {
      attributes: {
        class:
          'manda-prose mw-editor-canvas text-base text-slate-800 leading-relaxed focus:outline-none',
        spellcheck: 'true',
      },
      transformPastedHTML: (html) => {
        const result = cleanPastedHtml(html);
        if (result.strippedEmbeddedImages > 0) {
          toast.info(
            'Gambar tempelan lokal/Word tidak dapat disalin langsung. Gunakan tombol Foto untuk menyisipkan gambar agar tersimpan di server.'
          );
        }
        return result.html;
      },
      clipboardTextParser: (text, $context, _plain, view) =>
        parsePastedPlainTextToSlice(text, view.state.schema),
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      const hasMedia = /<(?:img|figure|hr|table|iframe)\b/i.test(html);
      const cleanOut = ed.isEmpty && !hasMedia ? '' : html;
      lastEmittedRef.current = cleanOut;
      onChangeRef.current(cleanOut);
    },
  });

  // Sinkronisasi dua arah yang aman ketika `value` berubah dari luar (Edit/Reset Form/Mode Sumber)
  useEffect(() => {
    if (!editor || sourceMode) return;
    if (value === lastEmittedRef.current) return;

    lastEmittedRef.current = value;
    const normalized = normalizeLegacyHtmlForEditor(value);
    const currentHtml = editor.getHTML();
    if (normalized !== currentHtml) {
      editor.commands.setContent(normalized || '', { emitUpdate: false });
    }
  }, [value, editor, sourceMode]);

  // Di mobile inline preview (`!isFullscreen`), editor dibuat non-editable agar tap membuka Focus Sheet dengan halus tanpa memicu keyboard di posisi terjepit
  useEffect(() => {
    if (!editor) return;
    const shouldBeEditable = !sourceMode && (!vv.isMobile || isFullscreen);
    if (editor.isEditable !== shouldBeEditable) {
      editor.setEditable(shouldBeEditable, false);
    }
  }, [editor, vv.isMobile, isFullscreen, sourceMode]);

  // Bebaskan jebakan CSS `backdrop-filter` pada shell & kartu saat Focus Sheet aktif serta kunci scroll halaman belakang
  useLayoutEffect(() => {
    if (typeof document === 'undefined') return;
    if (!isFullscreen) {
      document.body.classList.remove('mw-editor-fullscreen-active');
      return;
    }

    document.body.classList.add('mw-editor-fullscreen-active');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !linkModalOpen && !tableModalOpen && !mediaModalOpen && !captionTarget) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.classList.remove('mw-editor-fullscreen-active');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen, linkModalOpen, tableModalOpen, mediaModalOpen, captionTarget]);

  // Jaga agar kursor ketik (caret) selalu ter-scroll ke area aman di atas keyboard saat viewport menyusut
  useEffect(() => {
    if (!editor || !isFullscreen) return;
    const t1 = window.setTimeout(() => {
      try {
        editor.commands.scrollIntoView();
      } catch {
        // ignore if view detached
      }
    }, 120);
    const t2 = window.setTimeout(() => {
      try {
        editor.commands.scrollIntoView();
      } catch {
        // ignore
      }
    }, 340);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [vv.height, vv.keyboardOpen, isFullscreen, editor]);

  const editorMetrics = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      if (!ed) {
        return { words: 0, chars: 0, canUndo: false, canRedo: false };
      }
      return {
        words: ed.storage.characterCount.words(),
        chars: ed.storage.characterCount.characters(),
        canUndo: ed.can().undo(),
        canRedo: ed.can().redo(),
      };
    },
  });

  const openMobileFullscreenWithFocus = useCallback(() => {
    if (!editor || sourceMode) return;
    if (typeof document !== 'undefined') {
      document.body.classList.add('mw-editor-fullscreen-active');
    }
    // Sinkronkan setEditable + focus di dalam event handler klik agar keyboard mobile terbuka otomatis
    editor.setEditable(true, false);
    setIsFullscreen(true);
    window.requestAnimationFrame(() => {
      editor.commands.focus();
      window.setTimeout(() => {
        try {
          editor.commands.scrollIntoView();
        } catch {
          // ignore
        }
      }, 180);
    });
  }, [editor, sourceMode]);

  const closeFullscreen = useCallback(() => {
    if (editor && vv.isMobile) {
      editor.commands.blur();
    }
    if (typeof document !== 'undefined') {
      document.body.classList.remove('mw-editor-fullscreen-active');
    }
    setIsFullscreen(false);
    // Gulir form ke posisi editor agar tombol Terbitkan Berita / Simpan Perubahan langsung terlihat
    window.setTimeout(() => {
      try {
        wrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      } catch {
        // ignore
      }
    }, 160);
  }, [editor, vv.isMobile]);

  const handleMediaSelect = useCallback(
    (payload: { src: string; alt: string; caption: string }) => {
      if (!editor) return;
      if (replaceImagePos !== null) {
        const node = editor.state.doc.nodeAt(replaceImagePos);
        if (node && node.type.name === 'figureImage') {
          editor.view.dispatch(
            editor.state.tr.setNodeMarkup(replaceImagePos, undefined, {
              ...node.attrs,
              src: payload.src,
              alt: payload.alt || node.attrs.alt || '',
              caption: payload.caption || node.attrs.caption || '',
            })
          );
          setReplaceImagePos(null);
          return;
        }
      }
      editor
        .chain()
        .focus()
        .setFigureImage({
          src: payload.src,
          alt: payload.alt,
          caption: payload.caption,
        })
        .run();
      setReplaceImagePos(null);
    },
    [editor, replaceImagePos]
  );

  const handleSaveFigureCaption = useCallback(
    (pos: number, next: { alt: string; caption: string }) => {
      if (!editor) return;
      const node = editor.state.doc.nodeAt(pos);
      if (!node) return;
      editor.view.dispatch(
        editor.state.tr.setNodeMarkup(pos, undefined, {
          ...node.attrs,
          alt: next.alt,
          caption: next.caption,
        })
      );
      toast.success('Keterangan foto diperbarui.');
    },
    [editor]
  );

  const handleToggleSourceMode = useCallback(() => {
    if (!sourceMode) {
      setSourceMode(true);
      return;
    }
    if (editor) {
      const normalized = normalizeLegacyHtmlForEditor(value);
      lastEmittedRef.current = value;
      editor.commands.setContent(normalized || '', { emitUpdate: false });
    }
    setSourceMode(false);
  }, [sourceMode, editor, value]);

  const wordCount = editorMetrics?.words ?? 0;
  const charCount = editorMetrics?.chars ?? 0;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const minCanvasHeight = rows <= 6 ? 'min-h-[240px]' : 'min-h-[320px]';
  const hasContentForRequired = Boolean(value.trim()) && (charCount > 0 || /<(?:img|figure|iframe|table)\b/i.test(value));

  /* ── Mode Kode HTML Lanjutan (Fallback aman untuk blok HTML kustom) ── */
  if (sourceMode) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-white/95 shadow-sm overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-amber-100 bg-amber-50/75 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <Code2 className="w-4 h-4 text-amber-600" />
            <span>Mode Kode HTML (Lanjutan)</span>
          </div>
          <button
            type="button"
            onClick={handleToggleSourceMode}
            className="min-h-[36px] px-3 rounded-xl bg-white border border-amber-200 hover:border-violet-300 text-xs font-bold text-violet-700 inline-flex items-center gap-1.5 shadow-sm"
          >
            <Eye className="w-3.5 h-3.5" />
            Kembali ke Editor Visual
          </button>
        </div>
        <textarea
          id={id}
          required={required}
          rows={Math.max(rows, 10)}
          value={value}
          onChange={(e) => {
            lastEmittedRef.current = e.target.value;
            onChange(e.target.value);
          }}
          placeholder="<p>Tuliskan HTML di sini...</p>"
          className="w-full px-3.5 py-3 text-xs sm:text-sm font-mono text-slate-800 bg-white border-0 focus:outline-none resize-y"
        />
      </div>
    );
  }

  /* ── Kelas pembungkus utama: Inline Card vs Mobile/Desktop Fullscreen Zen Sheet ── */
  const usesLayoutViewportResize =
    typeof window !== 'undefined' &&
    vv.offsetTop === 0 &&
    Math.abs(window.innerHeight - vv.height) <= 12;

  const containerClass = isFullscreen
    ? vv.isMobile
      ? `fixed left-0 right-0 z-[9990] bg-white flex flex-col overflow-hidden ${
          usesLayoutViewportResize ? 'inset-y-0' : ''
        }`
      : 'fixed inset-0 z-[9990] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 lg:p-6'
    : 'relative rounded-2xl border border-indigo-100/95 bg-white/95 shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-violet-400/40 focus-within:border-violet-400 transition-all';

  const containerStyle: React.CSSProperties | undefined =
    isFullscreen && vv.isMobile && !usesLayoutViewportResize
      ? { top: `${vv.offsetTop}px`, height: `${vv.height}px`, bottom: 'auto' }
      : undefined;

  const sheetClass = isFullscreen
    ? vv.isMobile
      ? 'flex-1 flex flex-col min-h-0 bg-white'
      : 'w-full max-w-5xl h-[92dvh] rounded-[28px] bg-white border border-indigo-100 shadow-2xl flex flex-col overflow-hidden'
    : 'flex flex-col';

  return (
    <>
      <div ref={wrapperRef} className={containerClass} style={containerStyle}>
        <div className={sheetClass}>
          {/* Mobile Inline Action Bar (hanya muncul sebelum fullscreen di layar HP) */}
          {!isFullscreen && vv.isMobile && (
            <div className="px-3 py-2.5 border-b border-indigo-100 bg-gradient-to-r from-indigo-50/75 to-violet-50/60 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={openMobileFullscreenWithFocus}
                className="flex-1 min-h-[42px] px-3.5 rounded-xl mw-grad-cta text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform"
              >
                <PenLine className="w-4 h-4" />
                <span>{value.trim() ? 'Edit di Layar Penuh' : 'Mulai Menulis (Layar Penuh)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  openMobileFullscreenWithFocus();
                  window.setTimeout(() => setMediaModalOpen(true), 120);
                }}
                title="Sisipkan Foto"
                className="min-h-[42px] px-3 rounded-xl bg-white border border-indigo-100 text-violet-700 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shrink-0"
              >
                <ImagePlus className="w-4 h-4" />
                <span>Foto</span>
              </button>
            </div>
          )}

          {/* Mobile Fullscreen Compact Top Bar */}
          {isFullscreen && vv.isMobile && (
            <div className="px-3 py-2 border-b border-indigo-100 bg-white/95 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={closeFullscreen}
                className="min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
              >
                <Check className="w-4 h-4" />
                <span>Selesai</span>
              </button>

              <div className="min-w-0 text-center px-1">
                <p className="text-xs font-heading font-bold text-slate-900 truncate">{label}</p>
                <p className="text-[10px] text-slate-500">
                  {wordCount} kata • ±{readMinutes} mnt
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={!editorMetrics?.canUndo}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor?.chain().focus().undo().run()}
                  aria-label="Urungkan"
                  className="w-10 h-10 rounded-xl bg-indigo-50/80 text-slate-700 disabled:opacity-35 flex items-center justify-center"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!editorMetrics?.canRedo}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor?.chain().focus().redo().run()}
                  aria-label="Ulangi"
                  className="w-10 h-10 rounded-xl bg-indigo-50/80 text-slate-700 disabled:opacity-35 flex items-center justify-center"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Desktop Word-like Ribbon Toolbar (di atas kanvas untuk Desktop Inline & Desktop Fullscreen) */}
          {editor && !vv.isMobile && (
            <EditorToolbar
              editor={editor}
              variant="desktop"
              isFullscreen={isFullscreen}
              onToggleFullscreen={() => setIsFullscreen((f) => !f)}
              onOpenMedia={() => {
                setReplaceImagePos(null);
                setMediaModalOpen(true);
              }}
              onOpenLink={() => setLinkModalOpen(true)}
              onOpenTable={() => setTableModalOpen(true)}
              onToggleSourceMode={handleToggleSourceMode}
            />
          )}

          {/* Peringatan aman jika halaman memakai blok HTML kustom (.smart-art-process / iframe / pdf-container) */}
          {isComplexHtml && (
            <div className="px-3.5 py-2 border-b border-amber-200/80 bg-amber-50/90 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                Halaman ini mengandung blok tata letak khusus (embed/PDF/diagram).
              </span>
              <button
                type="button"
                onClick={handleToggleSourceMode}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 font-bold text-amber-800 hover:bg-amber-100/60"
              >
                Buka Mode HTML
              </button>
            </div>
          )}

          {/* Area Kanvas Tulis Utama (Satu-satunya instance EditorContent agar state & history terjaga) */}
          <div
            ref={scrollContainerRef}
            onClick={() => {
              if (!isFullscreen && vv.isMobile) {
                openMobileFullscreenWithFocus();
              }
            }}
            className={`relative overflow-y-auto bg-white transition-colors ${
              isFullscreen
                ? vv.isMobile
                  ? 'flex-1 px-4 pt-3.5 pb-5 cursor-text'
                  : 'flex-1 px-6 sm:px-12 py-8 bg-slate-50/70'
                : vv.isMobile
                  ? 'min-h-[190px] max-h-[340px] px-4 py-3.5 cursor-pointer'
                  : `${minCanvasHeight} max-h-[560px] px-5 sm:px-7 py-5 cursor-text`
            }`}
          >
            <div
              className={
                isFullscreen && !vv.isMobile
                  ? 'max-w-3xl mx-auto min-h-full rounded-2xl bg-white border border-indigo-100/80 shadow-sm px-8 py-8'
                  : 'min-h-full'
              }
            >
              <EditorContent editor={editor} />
            </div>

            {!isFullscreen && vv.isMobile && !value.trim() && (
              <p className="mt-3 text-[11px] text-violet-600 font-medium">
                Ketuk area ini untuk menulis dengan kanvas luas bebas keyboard.
              </p>
            )}
          </div>

          {/* Mobile Keyboard Accessory Formatting Dock (menempel persis di atas keyboard virtual) */}
          {editor && isFullscreen && vv.isMobile && (
            <EditorToolbar
              editor={editor}
              variant="mobile-dock"
              isFullscreen={isFullscreen}
              onToggleFullscreen={closeFullscreen}
              onOpenMedia={() => {
                setReplaceImagePos(null);
                setMediaModalOpen(true);
              }}
              onOpenLink={() => setLinkModalOpen(true)}
              onOpenTable={() => setTableModalOpen(true)}
              onToggleSourceMode={handleToggleSourceMode}
            />
          )}

          {/* Footer Status Desktop */}
          {!vv.isMobile && (
            <div className="px-3.5 py-2 border-t border-indigo-100/80 bg-slate-50/75 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-3">
                <span>
                  <strong className="text-slate-700">{wordCount}</strong> kata
                </span>
                <span>•</span>
                <span>{charCount} karakter</span>
                <span>•</span>
                <span>±{readMinutes} mnt baca</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-slate-400">
                  Mendukung tempel dari Word, Google Docs & WhatsApp
                </span>
                {isFullscreen && (
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 text-white font-semibold"
                  >
                    <Minimize2 className="w-3 h-3" />
                    Tutup Layar Penuh
                  </button>
                )}
                {!isFullscreen && (
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-100 text-violet-700 font-semibold hover:bg-violet-50"
                  >
                    <Maximize2 className="w-3 h-3" />
                    Layar Penuh
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Input tersembunyi untuk validasi HTML5 form `required` native */}
        {required && (
          <input
            id={id}
            tabIndex={-1}
            aria-hidden="true"
            required
            value={hasContentForRequired ? 'filled' : ''}
            onChange={() => {}}
            onInvalid={() => {
              if (vv.isMobile) {
                openMobileFullscreenWithFocus();
              } else {
                editor?.commands.focus();
              }
            }}
            className="sr-only"
          />
        )}
      </div>

      {/* Dialog Modal / Mobile Bottom Sheets untuk Tautan, Foto/Galeri, Caption, & Tabel */}
      {editor && (
        <>
          <LinkDialog
            isOpen={linkModalOpen}
            onClose={() => setLinkModalOpen(false)}
            editor={editor}
          />
          <TableDialog
            isOpen={tableModalOpen}
            onClose={() => setTableModalOpen(false)}
            editor={editor}
          />
        </>
      )}

      <MediaInsertDialog
        isOpen={mediaModalOpen}
        onClose={() => {
          setMediaModalOpen(false);
          setReplaceImagePos(null);
        }}
        onSelectImage={handleMediaSelect}
        isReplacing={replaceImagePos !== null}
      />

      <FigureCaptionDialog
        target={captionTarget}
        onClose={() => setCaptionTarget(null)}
        onSave={handleSaveFigureCaption}
      />
    </>
  );
};
