import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tiptap/react';
import { useVisualViewport } from './useVisualViewport';
import {
  Captions,
  Columns,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Rows,
  Search,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../../lib/adminApi';
import { resolveAssetUrl } from '../../../../lib/api';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Base Touch-Friendly Overlay Sheet (Mobile Bottom Sheet / Desktop Modal)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

interface EditorSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}

const EditorSheet: React.FC<EditorSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidth = 'sm:max-w-lg',
  children,
}) => {
  const vv = useVisualViewport(isOpen);

  if (!isOpen || typeof document === 'undefined') return null;

  const sheetMaxHeight = vv.isMobile ? `${Math.max(240, Math.round(vv.height * 0.9))}px` : '88dvh';

  return createPortal(
    <div
      className="fixed inset-0 z-[10010] bg-slate-900/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{ maxHeight: sheetMaxHeight }}
        className={`w-full ${maxWidth} flex flex-col rounded-t-[26px] sm:rounded-[26px] bg-white border border-indigo-100 shadow-2xl overflow-hidden`}
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-indigo-100/80 flex items-center justify-between gap-3 bg-gradient-to-r from-indigo-50/60 to-violet-50/40 shrink-0">
          <div className="min-w-0">
            <h4 className="text-sm sm:text-base font-heading font-bold text-slate-900 truncate">
              {title}
            </h4>
            {subtitle && <p className="text-[11px] text-slate-500 truncate mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-slate-500 hover:text-slate-800 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">{children}</div>
      </div>
    </div>,
    document.body
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 1. Dialog Sisip / Edit Tautan (Hyperlink)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

interface LinkDialogProps {
  isOpen: boolean;
  onClose: () => void;
  editor: Editor;
}

function normalizeUserUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const LinkDialog: React.FC<LinkDialogProps> = ({ isOpen, onClose, editor }) => {
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [openNewTab, setOpenNewTab] = useState(true);
  const [hasExistingLink, setHasExistingLink] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const attrs = editor.getAttributes('link');
    const { from, to } = editor.state.selection;
    const selectedText = from !== to ? editor.state.doc.textBetween(from, to, ' ') : '';
    setUrl(attrs.href || '');
    setText(selectedText);
    setOpenNewTab((attrs.target || '_blank') === '_blank');
    setHasExistingLink(Boolean(attrs.href));
  }, [isOpen, editor]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUserUrl(url);
    if (!normalized) {
      toast.error('Masukkan alamat tautan terlebih dahulu.');
      return;
    }
    if (/^(javascript|vbscript|data):/i.test(normalized)) {
      toast.error('Skema tautan tidak diizinkan demi keamanan.');
      return;
    }

    const linkAttrs = openNewTab
      ? { href: normalized, target: '_blank', rel: 'noopener noreferrer' }
      : { href: normalized, target: null, rel: null };

    const { from, to } = editor.state.selection;
    if (from === to) {
      const label = text.trim() || normalized;
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: label,
          marks: [{ type: 'link', attrs: linkAttrs }],
        })
        .run();
    } else if (text.trim() && text.trim() !== editor.state.doc.textBetween(from, to, ' ')) {
      editor
        .chain()
        .focus()
        .insertContentAt({ from, to }, { type: 'text', text: text.trim(), marks: [{ type: 'link', attrs: linkAttrs }] })
        .run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink(linkAttrs).run();
    }
    onClose();
  };

  const handleRemove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    onClose();
  };

  return (
    <EditorSheet
      isOpen={isOpen}
      onClose={onClose}
      title={hasExistingLink ? 'Ubah Tautan' : 'Sisipkan Tautan'}
      subtitle="Tambahkan link situs web, dokumen, atau kontak."
      maxWidth="sm:max-w-md"
    >
      <form onSubmit={handleApply} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Alamat URL *</label>
          <div className="relative">
            <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://kemenag.go.id atau /page/profil"
              className="mw-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Teks yang Ditampilkan
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Contoh: Unduh Jadwal Resmi di sini"
            className="mw-input"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer py-1">
          <input
            type="checkbox"
            checked={openNewTab}
            onChange={(e) => setOpenNewTab(e.target.checked)}
            className="w-4 h-4 rounded border-indigo-200 text-violet-600 focus:ring-violet-500"
          />
          <span>Buka tautan di tab baru</span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-indigo-100">
          {hasExistingLink ? (
            <button
              type="button"
              onClick={handleRemove}
              className="min-h-[42px] px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Lepas Tautan
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-4 rounded-xl mw-grad-cta text-white text-xs font-semibold"
            >
              Terapkan Tautan
            </button>
          </div>
        </div>
      </form>
    </EditorSheet>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 2. Dialog Sisip Media Foto (Upload Langsung + Pilih dari Galeri Kegiatan)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

interface MediaInsertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (payload: { src: string; alt: string; caption: string }) => void;
  isReplacing?: boolean;
}

export const MediaInsertDialog: React.FC<MediaInsertDialogProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  isReplacing = false,
}) => {
  const [tab, setTab] = useState<'upload' | 'gallery'>('upload');
  const [uploading, setUploading] = useState(false);
  const [gallery, setGallery] = useState<any[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [search, setSearch] = useState('');
  const [captionDraft, setCaptionDraft] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTab('upload');
    setSearch('');
    setCaptionDraft('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || tab !== 'gallery') return;
    let active = true;
    setLoadingGallery(true);
    adminDashboardApi
      .listGallery()
      .then((res) => {
        if (active) setGallery(Array.isArray(res) ? res : []);
      })
      .catch(() => {
        if (active) setGallery([]);
      })
      .finally(() => {
        if (active) setLoadingGallery(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, tab]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      const fallbackAlt = file.name.replace(/\.[^/.]+$/, '').replace(/["<>]/g, '');
      onSelectImage({
        src: res.publicUrl,
        alt: captionDraft.trim() || fallbackAlt,
        caption: captionDraft.trim(),
      });
      toast.success('Foto berhasil diunggah & tampil di artikel.');
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const filteredGallery = gallery.filter((g) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(g.title || '').toLowerCase().includes(q) ||
      String(g.category || '').toLowerCase().includes(q) ||
      String(g.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <EditorSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isReplacing ? 'Ganti Foto Artikel' : 'Sisipkan Foto ke Artikel'}
      subtitle="Foto akan langsung muncul secara visual di dalam naskah."
      maxWidth="sm:max-w-2xl"
    >
      {/* Switch Sumber Foto */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <button
          type="button"
          onClick={() => setTab('upload')}
          className={`min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
            tab === 'upload'
              ? 'bg-white text-violet-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Upload className="w-4 h-4" />
          Unggah Foto Baru
        </button>
        <button
          type="button"
          onClick={() => setTab('gallery')}
          className={`min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
            tab === 'gallery'
              ? 'bg-white text-violet-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Pilih dari Galeri
        </button>
      </div>

      {tab === 'upload' ? (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Keterangan Foto / Caption (Opsional)
            </label>
            <input
              type="text"
              value={captionDraft}
              onChange={(e) => setCaptionDraft(e.target.value)}
              placeholder="Contoh: Penyerahan piala juara futsal oleh Kepala Madrasah..."
              className="mw-input"
            />
          </div>

          <label
            className={`flex flex-col items-center justify-center gap-2.5 py-9 px-4 rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/40 hover:bg-violet-50/75 cursor-pointer text-center transition-colors ${
              uploading ? 'opacity-65 pointer-events-none' : ''
            }`}
          >
            <div className="w-12 h-12 rounded-2xl mw-grad-lavender text-white flex items-center justify-center shadow-md">
              {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                {uploading ? 'Sedang mengunggah foto...' : 'Ketuk untuk pilih foto dari Galeri HP / Kamera'}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Mendukung JPG, PNG, WebP (maks. 10 MB)
              </p>
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari foto kegiatan madrasah..."
              className="mw-input pl-10"
            />
          </div>

          {loadingGallery ? (
            <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
              Memuat foto dari Galeri Kegiatan...
            </div>
          ) : filteredGallery.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              {gallery.length === 0
                ? 'Belum ada foto di Galeri Kegiatan.'
                : 'Tidak ada foto yang cocok dengan pencarian.'}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[48dvh] overflow-y-auto pr-0.5">
              {filteredGallery.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onSelectImage({
                      src: g.url || '',
                      alt: g.title || g.description || 'Foto Kegiatan',
                      caption: g.description || g.title || '',
                    });
                    toast.success('Foto dari Galeri disisipkan.');
                    onClose();
                  }}
                  className="group text-left rounded-2xl overflow-hidden border border-indigo-100 bg-white hover:border-violet-400 shadow-sm transition-all"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={resolveAssetUrl(g.url)}
                      alt={g.title || 'Galeri'}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] font-bold text-slate-800 line-clamp-1">{g.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                      {g.category || 'Kegiatan'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </EditorSheet>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 3. Dialog Edit Keterangan (Caption) & Alt Text Gambar
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

interface FigureCaptionDialogProps {
  target: { pos: number; alt: string; caption: string } | null;
  onClose: () => void;
  onSave: (pos: number, next: { alt: string; caption: string }) => void;
}

export const FigureCaptionDialog: React.FC<FigureCaptionDialogProps> = ({
  target,
  onClose,
  onSave,
}) => {
  const [caption, setCaption] = useState('');
  const [alt, setAlt] = useState('');

  useEffect(() => {
    if (!target) return;
    setCaption(target.caption || '');
    setAlt(target.alt || '');
  }, [target]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    onSave(target.pos, {
      caption: caption.trim(),
      alt: alt.trim() || caption.trim(),
    });
    onClose();
  };

  return (
    <EditorSheet
      isOpen={Boolean(target)}
      onClose={onClose}
      title="Keterangan Foto (Caption)"
      subtitle="Ditampilkan tepat di bawah gambar pada berita atau halaman."
      maxWidth="sm:max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Keterangan Gambar (Caption)
          </label>
          <div className="relative">
            <Captions className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <textarea
              rows={2}
              autoFocus
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Contoh: Suasana pertandingan final futsal di lapangan MAN 2 Lombok Timur."
              className="mw-input pl-10 resize-y"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Teks Alternatif SEO / Pembaca Layar (Alt Text)
          </label>
          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Deskripsi singkat isi foto (otomatis mengikuti caption jika kosong)"
            className="mw-input"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-indigo-100">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl mw-grad-cta text-white text-xs font-semibold"
          >
            Simpan Keterangan
          </button>
        </div>
      </form>
    </EditorSheet>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 4. Dialog Sisip & Pengaturan Tabel Ramah Sentuh Mobile
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

interface TableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  editor: Editor;
}

export const TableDialog: React.FC<TableDialogProps> = ({ isOpen, onClose, editor }) => {
  const inTable = editor.isActive('table');
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [withHeader, setWithHeader] = useState(true);

  const insertCustomTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({
        rows: Math.max(1, Math.min(12, rows)),
        cols: Math.max(1, Math.min(8, cols)),
        withHeaderRow: withHeader,
      })
      .run();
    onClose();
  };

  const runTableCmd = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <EditorSheet
      isOpen={isOpen}
      onClose={onClose}
      title={inTable ? 'Kelola Tabel Aktif' : 'Sisipkan Tabel Baru'}
      subtitle={
        inTable
          ? 'Tambah atau hapus baris & kolom pada posisi kursor.'
          : 'Pilih ukuran tabel ala Word untuk jadwal atau data.'
      }
      maxWidth="sm:max-w-md"
    >
      {inTable ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().addRowBefore().run())}
              className="min-h-[44px] px-3 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Rows className="w-4 h-4 text-violet-600" /> + Baris Atas
            </button>
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().addRowAfter().run())}
              className="min-h-[44px] px-3 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Rows className="w-4 h-4 text-violet-600" /> + Baris Bawah
            </button>
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().addColumnBefore().run())}
              className="min-h-[44px] px-3 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Columns className="w-4 h-4 text-violet-600" /> + Kolom Kiri
            </button>
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().addColumnAfter().run())}
              className="min-h-[44px] px-3 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Columns className="w-4 h-4 text-violet-600" /> + Kolom Kanan
            </button>
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().deleteRow().run())}
              className="min-h-[44px] px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Hapus Baris
            </button>
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().deleteColumn().run())}
              className="min-h-[44px] px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Hapus Kolom
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-indigo-100">
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().toggleHeaderRow().run())}
              className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
            >
              Aktif/Matikan Baris Judul
            </button>
            <button
              type="button"
              onClick={() => runTableCmd(() => editor.chain().focus().deleteTable().run())}
              className="min-h-[44px] px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" /> Hapus Tabel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '2 × 3', r: 3, c: 2 },
              { label: '3 × 3', r: 3, c: 3 },
              { label: '4 × 4', r: 4, c: 4 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  editor
                    .chain()
                    .focus()
                    .insertTable({ rows: preset.r, cols: preset.c, withHeaderRow: withHeader })
                    .run();
                  onClose();
                }}
                className="min-h-[46px] rounded-xl border border-indigo-100 bg-indigo-50/50 hover:bg-violet-50 hover:border-violet-300 text-xs font-bold text-slate-800 inline-flex items-center justify-center gap-1.5"
              >
                <Table2 className="w-4 h-4 text-violet-600" />
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Baris</label>
              <input
                type="number"
                min={1}
                max={12}
                value={rows}
                onChange={(e) => setRows(Number(e.target.value) || 3)}
                className="mw-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Kolom</label>
              <input
                type="number"
                min={1}
                max={8}
                value={cols}
                onChange={(e) => setCols(Number(e.target.value) || 3)}
                className="mw-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={withHeader}
              onChange={(e) => setWithHeader(e.target.checked)}
              className="w-4 h-4 rounded border-indigo-200 text-violet-600 focus:ring-violet-500"
            />
            <span>Sertakan baris kepala tabel (Header Hijau Madrasah)</span>
          </label>

          <button
            type="button"
            onClick={insertCustomTable}
            className="w-full min-h-[44px] rounded-xl mw-grad-cta text-white text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Sisipkan Tabel ({rows} Baris × {cols} Kolom)
          </button>
        </div>
      )}
    </EditorSheet>
  );
};
