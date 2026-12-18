import React, { useState } from 'react';
import { useEditorState, type Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Highlighter,
  ImagePlus,
  Indent,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  MoreHorizontal,
  Outdent,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Underline,
  Undo2,
} from 'lucide-react';
import type { TextAlignment } from './extensions';

interface EditorToolbarProps {
  editor: Editor;
  variant: 'desktop' | 'mobile-dock';
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenMedia: () => void;
  onOpenLink: () => void;
  onOpenTable: () => void;
  onToggleSourceMode?: () => void;
}

const keepFocus = (e: React.MouseEvent) => {
  e.preventDefault();
};

interface ToolBtnProps {
  active?: boolean;
  disabled?: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  sizeClass?: string;
}

const ToolBtn: React.FC<ToolBtnProps> = ({
  active = false,
  disabled = false,
  title,
  onClick,
  children,
  sizeClass = 'min-w-[36px] min-h-[36px]',
}) => (
  <button
    type="button"
    disabled={disabled}
    onMouseDown={keepFocus}
    onClick={onClick}
    title={title}
    aria-label={title}
    aria-pressed={active}
    className={`${sizeClass} px-1.5 rounded-xl inline-flex items-center justify-center shrink-0 transition-all ${
      active
        ? 'bg-violet-600 text-white shadow-sm'
        : 'text-slate-700 hover:bg-white hover:text-violet-700 hover:shadow-sm'
    } ${disabled ? 'opacity-35 pointer-events-none' : ''}`}
  >
    {children}
  </button>
);

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  editor,
  variant,
  isFullscreen,
  onToggleFullscreen,
  onOpenMedia,
  onOpenLink,
  onOpenTable,
  onToggleSourceMode,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) => ({
      canUndo: ed.can().undo(),
      canRedo: ed.can().redo(),
      isBold: ed.isActive('bold'),
      isItalic: ed.isActive('italic'),
      isUnderline: ed.isActive('underline'),
      isStrike: ed.isActive('strike'),
      isHighlight: ed.isActive('highlight'),
      isSubscript: ed.isActive('subscript'),
      isSuperscript: ed.isActive('superscript'),
      isBulletList: ed.isActive('bulletList'),
      isOrderedList: ed.isActive('orderedList'),
      canSinkList: ed.can().sinkListItem('listItem'),
      canLiftList: ed.can().liftListItem('listItem'),
      isBlockquote: ed.isActive('blockquote'),
      isLink: ed.isActive('link'),
      isTable: ed.isActive('table'),
      headingLevel: ed.isActive('heading', { level: 2 })
        ? 'h2'
        : ed.isActive('heading', { level: 3 })
          ? 'h3'
          : ed.isActive('heading', { level: 4 })
            ? 'h4'
            : ed.isActive('blockquote')
              ? 'quote'
              : 'p',
      align: (ed.isActive({ textAlign: 'center' })
        ? 'center'
        : ed.isActive({ textAlign: 'right' })
          ? 'right'
          : ed.isActive({ textAlign: 'justify' })
            ? 'justify'
            : 'left') as TextAlignment,
    }),
  });

  const applyBlockStyle = (val: string) => {
    const chain = editor.chain().focus();
    if (val === 'p') chain.setParagraph().run();
    else if (val === 'h2') chain.setHeading({ level: 2 }).run();
    else if (val === 'h3') chain.setHeading({ level: 3 }).run();
    else if (val === 'h4') chain.setHeading({ level: 4 }).run();
    else if (val === 'quote') chain.toggleBlockquote().run();
  };

  const cycleAlignment = () => {
    const order: TextAlignment[] = ['left', 'center', 'right', 'justify'];
    const next = order[(order.indexOf(state.align) + 1) % order.length];
    editor.chain().focus().setTextAlign(next).run();
  };

  const alignLabels: Record<TextAlignment, string> = {
    left: 'Rata Kiri',
    center: 'Rata Tengah',
    right: 'Rata Kanan',
    justify: 'Rata Kanan-Kiri',
  };

  if (variant === 'mobile-dock') {
    const AlignIcon =
      state.align === 'center'
        ? AlignCenter
        : state.align === 'right'
          ? AlignRight
          : state.align === 'justify'
            ? AlignJustify
            : AlignLeft;

    return (
      <div className="relative bg-white/95 backdrop-blur-xl border-t border-indigo-100 shadow-[0_-8px_24px_rgba(79,70,229,0.1)] select-none">
        {/* Drawer Ekstra Word Tools di atas bar utama */}
        {moreOpen && (
          <div className="px-3 py-2.5 border-b border-indigo-100/90 bg-indigo-50/75 flex flex-wrap items-center gap-1.5">
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isStrike}
              title="Coret (Strikethrough)"
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isHighlight}
              title="Stabilo (Highlight)"
              onClick={() => editor.chain().focus().toggleHighlight().run()}
            >
              <Highlighter className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isSubscript}
              title="Pangkat Bawah (Subscript)"
              onClick={() => editor.chain().focus().toggleSubscript().run()}
            >
              <Subscript className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isSuperscript}
              title="Pangkat Atas (Superscript)"
              onClick={() => editor.chain().focus().toggleSuperscript().run()}
            >
              <Superscript className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.align === 'justify'}
              title="Rata Kanan-Kiri (Justify)"
              onClick={() => editor.chain().focus().setTextAlign('justify').run()}
            >
              <AlignJustify className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              disabled={!state.canSinkList}
              title="Tambah Indentasi Daftar"
              onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
            >
              <Indent className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              disabled={!state.canLiftList}
              title="Kurangi Indentasi Daftar"
              onClick={() => editor.chain().focus().liftListItem('listItem').run()}
            >
              <Outdent className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              title="Sisip Garis Pemisah"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
            >
              <Minus className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              title="Bersihkan Format"
              onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
            >
              <RemoveFormatting className="w-4 h-4" />
            </ToolBtn>
            {onToggleSourceMode && (
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => {
                  setMoreOpen(false);
                  onToggleSourceMode();
                }}
                className="ml-auto min-h-[40px] px-3 rounded-xl bg-white border border-indigo-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5 text-violet-600" />
                HTML
              </button>
            )}
          </div>
        )}

        {/* Bar Akses Cepat Mobile di atas keyboard */}
        <div className="px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center gap-1.5">
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={onOpenMedia}
            className="min-h-[42px] px-3 rounded-xl mw-grad-cta text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 shadow-sm active:scale-95 transition-transform"
          >
            <ImagePlus className="w-4 h-4" />
            <span>Foto</span>
          </button>

          <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isBold}
              title="Tebal"
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isItalic}
              title="Miring"
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isUnderline}
              title="Garis Bawah"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            >
              <Underline className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.headingLevel === 'h2'}
              title="Judul Bagian H2"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            >
              <span className="text-xs font-extrabold">H2</span>
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.headingLevel === 'h3'}
              title="Subjudul H3"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            >
              <span className="text-xs font-extrabold">H3</span>
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isBulletList}
              title="Daftar Poin"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isOrderedList}
              title="Daftar Angka"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListOrdered className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isBlockquote}
              title="Kutipan"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
            >
              <Quote className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.align !== 'left'}
              title={`Perataan: ${alignLabels[state.align]} (ketuk untuk ubah)`}
              onClick={cycleAlignment}
            >
              <AlignIcon className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isLink}
              title="Sisip/Edit Tautan"
              onClick={onOpenLink}
            >
              <Link2 className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              sizeClass="min-w-[42px] min-h-[42px]"
              active={state.isTable}
              title={state.isTable ? 'Kelola Tabel' : 'Sisip Tabel'}
              onClick={onOpenTable}
            >
              <Table2 className="w-4 h-4" />
            </ToolBtn>
          </div>

          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            aria-label="Alat format tambahan"
            className={`min-w-[42px] min-h-[42px] rounded-xl inline-flex items-center justify-center shrink-0 transition-colors ${
              moreOpen
                ? 'bg-violet-100 text-violet-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ── Desktop Word-Like Grouped Ribbon Toolbar ── */
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-indigo-100/90 bg-indigo-50/75 backdrop-blur-md">
      {/* Undo / Redo */}
      <div className="flex items-center gap-0.5 pr-1.5 mr-0.5 border-r border-indigo-200/70">
        <ToolBtn
          disabled={!state.canUndo}
          title="Urungkan (Ctrl+Z)"
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn
          disabled={!state.canRedo}
          title="Ulangi (Ctrl+Y)"
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="w-4 h-4" />
        </ToolBtn>
      </div>

      {/* Pilihan Gaya Blok (Word Style Dropdown) */}
      <div className="pr-1.5 mr-0.5 border-r border-indigo-200/70">
        <select
          aria-label="Gaya paragraf atau judul"
          value={state.headingLevel}
          onChange={(e) => applyBlockStyle(e.target.value)}
          className="h-9 px-2.5 rounded-xl bg-white border border-indigo-100 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-400/40 cursor-pointer"
        >
          <option value="p">Paragraf Normal</option>
          <option value="h2">Judul Bagian (H2)</option>
          <option value="h3">Subjudul (H3)</option>
          <option value="h4">Subbagian (H4)</option>
          <option value="quote">Kutipan Berita</option>
        </select>
      </div>

      {/* Pemformatan Huruf */}
      <div className="flex items-center gap-0.5 pr-1.5 mr-0.5 border-r border-indigo-200/70">
        <ToolBtn active={state.isBold} title="Tebal (Ctrl+B)" onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isItalic} title="Miring (Ctrl+I)" onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isUnderline} title="Garis Bawah (Ctrl+U)" onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <Underline className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isStrike} title="Coret" onClick={() => editor.chain().focus().toggleStrike().run()}>
          <Strikethrough className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isHighlight} title="Stabilo (Highlight)" onClick={() => editor.chain().focus().toggleHighlight().run()}>
          <Highlighter className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isSubscript} title="Pangkat Bawah (Subscript)" onClick={() => editor.chain().focus().toggleSubscript().run()}>
          <Subscript className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn active={state.isSuperscript} title="Pangkat Atas (Superscript)" onClick={() => editor.chain().focus().toggleSuperscript().run()}>
          <Superscript className="w-3.5 h-3.5" />
        </ToolBtn>
      </div>

      {/* Perataan Paragraf */}
      <div className="flex items-center gap-0.5 pr-1.5 mr-0.5 border-r border-indigo-200/70">
        <ToolBtn active={state.align === 'left'} title="Rata Kiri" onClick={() => editor.chain().focus().setTextAlign('left').run()}>
          <AlignLeft className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.align === 'center'} title="Rata Tengah" onClick={() => editor.chain().focus().setTextAlign('center').run()}>
          <AlignCenter className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.align === 'right'} title="Rata Kanan" onClick={() => editor.chain().focus().setTextAlign('right').run()}>
          <AlignRight className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.align === 'justify'} title="Rata Kanan-Kiri (Justify)" onClick={() => editor.chain().focus().setTextAlign('justify').run()}>
          <AlignJustify className="w-4 h-4" />
        </ToolBtn>
      </div>

      {/* Daftar, Indentasi, Kutipan */}
      <div className="flex items-center gap-0.5 pr-1.5 mr-0.5 border-r border-indigo-200/70">
        <ToolBtn active={state.isBulletList} title="Daftar Poin" onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isOrderedList} title="Daftar Angka" onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn
          disabled={!state.canSinkList}
          title="Tambah Indentasi"
          onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
        >
          <Indent className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn
          disabled={!state.canLiftList}
          title="Kurangi Indentasi"
          onClick={() => editor.chain().focus().liftListItem('listItem').run()}
        >
          <Outdent className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isBlockquote} title="Kutipan Berita" onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quote className="w-4 h-4" />
        </ToolBtn>
      </div>

      {/* Sisip Tautan, Tabel, Garis, Clear Format */}
      <div className="flex items-center gap-0.5 pr-1.5 mr-0.5 border-r border-indigo-200/70">
        <ToolBtn active={state.isLink} title="Sisipkan / Edit Tautan" onClick={onOpenLink}>
          <Link2 className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn active={state.isTable} title={state.isTable ? 'Kelola Tabel' : 'Sisip Tabel'} onClick={onOpenTable}>
          <Table2 className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn title="Sisip Garis Pemisah" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus className="w-4 h-4" />
        </ToolBtn>
        <ToolBtn
          title="Bersihkan Format Teks Terpilih"
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
        >
          <RemoveFormatting className="w-4 h-4" />
        </ToolBtn>
      </div>

      {/* Kanan: Sisip Foto + HTML Source + Layar Penuh */}
      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={onOpenMedia}
          className="h-9 px-3 rounded-xl mw-grad-cta text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>Sisip Foto</span>
        </button>

        {onToggleSourceMode && (
          <ToolBtn title="Mode Sumber HTML (Lanjutan)" onClick={onToggleSourceMode}>
            <Code2 className="w-4 h-4" />
          </ToolBtn>
        )}

        <ToolBtn
          active={isFullscreen}
          title={isFullscreen ? 'Keluar dari Layar Penuh (Esc)' : 'Perluas Kanvas Layar Penuh'}
          onClick={onToggleFullscreen}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </ToolBtn>
      </div>
    </div>
  );
};
