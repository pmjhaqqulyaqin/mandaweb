import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Bold,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  LucideIcon,
  Pilcrow,
  Quote,
  RefreshCw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import SafeHtml from '../../../../components/SafeHtml';
import { resolveAssetUrl } from '../../../../lib/api';
import { adminDashboardApi } from '../../../../lib/adminApi';

/* ── Surface & Layout Primitives ── */

export const AdminGlassCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`mw-glass-card rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 ${className}`}>
    {children}
  </div>
);

interface AdminPageHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  tintBg?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  description,
  icon: Icon,
  tintBg = 'bg-violet-100/80 text-violet-700',
  badge,
  action,
}) => (
  <AdminGlassCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
    <div className="flex items-start sm:items-center gap-3 min-w-0">
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${tintBg}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base sm:text-lg font-heading font-bold text-slate-900 leading-tight">
            {title}
          </h2>
          {badge}
        </div>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{description}</p>
      </div>
    </div>
    {action && <div className="flex flex-wrap items-center gap-2 shrink-0">{action}</div>}
  </AdminGlassCard>
);

/* ── Badges & Buttons ── */

type BadgeTone = 'violet' | 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';

const BADGE_STYLES: Record<BadgeTone, string> = {
  violet: 'bg-violet-100/90 text-violet-700 border-violet-200/70',
  emerald: 'bg-emerald-100/90 text-emerald-700 border-emerald-200/70',
  amber: 'bg-amber-100/90 text-amber-800 border-amber-200/70',
  rose: 'bg-rose-100/90 text-rose-700 border-rose-200/70',
  sky: 'bg-sky-100/90 text-sky-700 border-sky-200/70',
  slate: 'bg-slate-100 text-slate-600 border-slate-200/80',
};

export const AdminBadge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}> = ({ children, tone = 'slate', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border leading-tight ${BADGE_STYLES[tone]} ${className}`}
  >
    {children}
  </span>
);

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BTN_STYLES: Record<ButtonVariant, string> = {
  primary: 'mw-grad-cta text-white hover:brightness-105',
  secondary:
    'bg-white/95 hover:bg-white border border-indigo-100 hover:border-violet-300 text-slate-700 shadow-sm',
  ghost: 'bg-violet-50/90 hover:bg-violet-100/80 border border-violet-100 text-violet-700',
  danger: 'bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600',
};

interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const AdminButton: React.FC<AdminButtonProps> = ({
  variant = 'primary',
  className = '',
  children,
  ...rest
}) => (
  <button
    {...rest}
    className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[40px] px-4 py-2 rounded-2xl text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-55 disabled:pointer-events-none ${BTN_STYLES[variant]} ${className}`}
  >
    {children}
  </button>
);

interface AdminIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'neutral' | 'violet' | 'emerald' | 'danger';
}

const ICON_BTN_TONES = {
  neutral: 'bg-white/90 hover:bg-violet-50 border-indigo-100 text-slate-600 hover:text-violet-700',
  violet: 'bg-violet-50/90 hover:bg-violet-100 border-violet-100 text-violet-700',
  emerald: 'bg-emerald-50/90 hover:bg-emerald-100 border-emerald-100 text-emerald-700',
  danger: 'bg-rose-50/90 hover:bg-rose-100 border-rose-100 text-rose-600',
};

export const AdminIconButton: React.FC<AdminIconButtonProps> = ({
  tone = 'neutral',
  className = '',
  children,
  ...rest
}) => (
  <button
    {...rest}
    className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] px-2 rounded-xl border shadow-sm transition-all active:scale-95 disabled:opacity-50 shrink-0 ${ICON_BTN_TONES[tone]} ${className}`}
  >
    {children}
  </button>
);

/* ── Form Controls ── */

interface AdminFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  helperText?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const AdminField: React.FC<AdminFieldProps> = ({
  label,
  htmlFor,
  required,
  helperText,
  rightSlot,
  children,
  className = '',
}) => (
  <div className={`min-w-0 ${className}`}>
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-semibold text-slate-700 leading-snug"
      >
        {label}
        {required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {rightSlot}
    </div>
    {children}
    {helperText && <p className="text-[11px] text-slate-400 mt-1 leading-snug">{helperText}</p>}
  </div>
);

interface AdminToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export const AdminToggle: React.FC<AdminToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl bg-white/90 border border-indigo-100/90 hover:border-violet-200 flex items-center justify-between gap-3 text-left transition-colors disabled:opacity-55"
  >
    <div className="min-w-0">
      <span className="block text-xs font-semibold text-slate-800">{label}</span>
      {description && <span className="block text-[11px] text-slate-400">{description}</span>}
    </div>
    <span
      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
        checked ? 'bg-violet-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

interface AdminMediaFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  required?: boolean;
  accept?: string;
  purpose?: 'image' | 'document';
  helperText?: string;
  uploadLabel?: string;
  onPreviewClick?: (resolvedUrl: string) => void;
}

export const AdminMediaField: React.FC<AdminMediaFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = '/admin-api/public/media/...',
  required = false,
  accept = 'image/jpeg,image/png,image/webp',
  purpose = 'image',
  helperText,
  uploadLabel = 'Upload',
  onPreviewClick,
}) => {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminDashboardApi.uploadFile(file, purpose);
      onChange(res.publicUrl);
      toast.success('Berkas berhasil diunggah ke server.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengunggah berkas.');
    } finally {
      setUploading(false);
    }
  };

  const resolvedPreview = value ? resolveAssetUrl(value) : '';
  const showThumb = purpose === 'image' && Boolean(resolvedPreview);

  return (
    <AdminField label={label} htmlFor={inputId} required={required} helperText={helperText}>
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
        {showThumb && (
          <button
            type="button"
            onClick={() => onPreviewClick?.(resolvedPreview)}
            title="Pratinjau gambar"
            className="w-11 h-11 rounded-xl overflow-hidden border border-indigo-100 bg-white shrink-0 shadow-sm hover:ring-2 hover:ring-violet-400 transition-all"
          >
            <img src={resolvedPreview} alt={label} className="w-full h-full object-cover" />
          </button>
        )}
        <div className="relative min-w-0 flex-1 basis-[170px]">
          <input
            id={inputId}
            type="text"
            required={required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="mw-input font-mono text-xs pr-8"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Kosongkan URL"
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <label
          className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-2xl border border-indigo-100 bg-white/95 hover:bg-violet-50 hover:border-violet-300 text-xs font-semibold text-violet-700 cursor-pointer shrink-0 shadow-sm transition-colors ${
            uploading ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          {uploading ? (
            <span className="w-4 h-4 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>{uploading ? 'Mengunggah...' : uploadLabel}</span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      </div>
    </AdminField>
  );
};

/* ── Rich HTML Assist + SafeHtml Preview Editor ── */

interface AdminHtmlEditorProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  helperText?: string;
}

export const AdminHtmlEditor: React.FC<AdminHtmlEditorProps> = ({
  label,
  value,
  onChange,
  placeholder = '<p>Tuliskan konten di sini...</p>',
  required = false,
  rows = 8,
  helperText = 'Mendukung HTML aman. Gunakan toolbar di atas atau tab Pratinjau untuk melihat hasil.',
}) => {
  const textareaId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [insertingImg, setInsertingImg] = useState(false);

  const wrapSelection = (before: string, after: string, fallbackText = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${fallbackText}${after}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallbackText;
    const updated = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(updated);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + before.length + selected.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleInsertImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setInsertingImg(true);
    try {
      const res = await adminDashboardApi.uploadFile(file, 'image');
      wrapSelection(`\n<figure>\n  <img src="${res.publicUrl}" alt="${file.name.replace(/["<>]/g, '')}" />\n</figure>\n`, '', '');
      toast.success('Gambar disisipkan ke dalam artikel.');
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengunggah gambar sisipan.');
    } finally {
      setInsertingImg(false);
    }
  };

  return (
    <AdminField
      label={label}
      htmlFor={textareaId}
      required={required}
      helperText={helperText}
      rightSlot={
        <div className="inline-flex items-center p-0.5 rounded-full bg-indigo-50/90 border border-indigo-100">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
              mode === 'write' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Code2 className="w-3 h-3" />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
              mode === 'preview' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'
            }`}
          >
            <Eye className="w-3 h-3" />
            Pratinjau
          </button>
        </div>
      }
    >
      {mode === 'write' ? (
        <div className="rounded-2xl border border-indigo-100/95 bg-white/95 shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-violet-400/40 focus-within:border-violet-400 transition-all">
          <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-indigo-50 bg-indigo-50/40">
            {[
              { icon: Pilcrow, title: 'Paragraf', action: () => wrapSelection('<p>', '</p>', 'Teks paragraf') },
              { icon: Heading2, title: 'Subjudul H2', action: () => wrapSelection('\n<h2>', '</h2>\n', 'Subjudul') },
              { icon: Bold, title: 'Tebal', action: () => wrapSelection('<strong>', '</strong>', 'teks tebal') },
              { icon: Italic, title: 'Miring', action: () => wrapSelection('<em>', '</em>', 'teks miring') },
              { icon: Quote, title: 'Kutipan', action: () => wrapSelection('\n<blockquote><p>', '</p></blockquote>\n', 'Kutipan penting') },
              { icon: List, title: 'Daftar Poin', action: () => wrapSelection('\n<ul>\n  <li>', '</li>\n</ul>\n', 'Poin 1') },
              { icon: ListOrdered, title: 'Daftar Angka', action: () => wrapSelection('\n<ol>\n  <li>', '</li>\n</ol>\n', 'Langkah 1') },
              { icon: Link2, title: 'Tautan', action: () => wrapSelection('<a href="https://" target="_blank" rel="noopener noreferrer">', '</a>', 'Teks Tautan') },
            ].map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <button
                  key={tool.title}
                  type="button"
                  onClick={tool.action}
                  title={tool.title}
                  aria-label={tool.title}
                  className="min-w-[34px] min-h-[34px] rounded-xl text-slate-600 hover:bg-white hover:text-violet-700 hover:shadow-sm inline-flex items-center justify-center transition-all"
                >
                  <ToolIcon className="w-3.5 h-3.5" />
                </button>
              );
            })}
            <label
              title="Unggah & sisipkan gambar ke konten"
              className={`ml-auto inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl bg-white border border-indigo-100 hover:border-violet-300 text-[11px] font-semibold text-violet-700 cursor-pointer shadow-sm ${
                insertingImg ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>{insertingImg ? 'Mengunggah...' : 'Sisip Gambar'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleInsertImage}
                disabled={insertingImg}
              />
            </label>
          </div>
          <textarea
            id={textareaId}
            ref={textareaRef}
            required={required}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono text-slate-800 bg-transparent border-0 focus:outline-none resize-y"
          />
        </div>
      ) : (
        <div className="min-h-[210px] max-h-[420px] overflow-y-auto p-4 rounded-2xl border border-indigo-100 bg-white/95">
          {value.trim() ? (
            <SafeHtml
              content={value}
              as="article"
              className="prose prose-sm max-w-none prose-headings:font-heading prose-a:text-violet-700 prose-img:rounded-xl"
            />
          ) : (
            <p className="text-xs text-slate-400 text-center py-12">
              Belum ada isi konten untuk dipratinjau.
            </p>
          )}
        </div>
      )}
    </AdminField>
  );
};

/* ── Search, Filter Chips & Pagination ── */

interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface AdminFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: FilterOption[];
  activeFilter?: string;
  onFilterChange?: (id: string) => void;
  totalShowing?: number;
  rightSlot?: React.ReactNode;
}

export const AdminFilterBar: React.FC<AdminFilterBarProps> = ({
  search,
  onSearchChange,
  searchPlaceholder = 'Cari data...',
  filters,
  activeFilter,
  onFilterChange,
  totalShowing,
  rightSlot,
}) => (
  <div className="mw-glass-card rounded-[22px] p-3 sm:p-4 space-y-2.5">
    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
      <div className="relative min-w-0 flex-1">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="mw-input pl-10 pr-8 min-h-[40px] rounded-full text-xs sm:text-sm"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Hapus pencarian"
            className="w-7 h-7 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
        {typeof totalShowing === 'number' && (
          <span className="text-[11px] font-semibold text-slate-500 px-2.5 py-1 rounded-full bg-white/90 border border-indigo-100 tabular-nums">
            {totalShowing} item
          </span>
        )}
        {rightSlot}
      </div>
    </div>

    {filters && filters.length > 0 && onFilterChange && (
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        {filters.map((f) => {
          const active = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterChange(f.id)}
              className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                active
                  ? 'mw-pill-active text-white'
                  : 'bg-white/90 hover:bg-violet-50 text-slate-600 border border-indigo-100/80'
              }`}
            >
              {f.label}
              {typeof f.count === 'number' && (
                <span className={`ml-1.5 tabular-nums ${active ? 'text-violet-100' : 'text-slate-400'}`}>
                  {f.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    )}
  </div>
);

export const AdminPagination: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}> = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-2 pt-3 border-t border-indigo-100/80">
      <p className="text-[11px] font-medium text-slate-500 tabular-nums">
        Halaman {page} dari {totalPages}
      </p>
      <div className="flex items-center gap-1.5">
        <AdminIconButton
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </AdminIconButton>
        <AdminIconButton
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </AdminIconButton>
      </div>
    </div>
  );
};

/* ── Modal & Accessible Confirm Dialog ── */

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'sm:max-w-lg',
  footer,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 w-full ${maxWidthClass} max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[#F8F8FE]/95 backdrop-blur-2xl border border-white shadow-2xl overflow-hidden`}
      >
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden shrink-0">
          <div className="h-1.5 w-11 rounded-full bg-slate-300" />
        </div>
        <div className="px-4 sm:px-6 py-3.5 border-b border-indigo-100/80 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-heading font-bold text-slate-900 truncate">
              {title}
            </h3>
            {subtitle && <p className="text-[11px] text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
          <AdminIconButton type="button" onClick={onClose} aria-label="Tutup dialog">
            <X className="w-4 h-4" />
          </AdminIconButton>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-w-0">{children}</div>
        {footer && (
          <div className="px-4 sm:px-6 py-3.5 border-t border-indigo-100/80 bg-white/75 flex flex-wrap justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface AdminConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
}

export const AdminConfirmDialog: React.FC<AdminConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  tone = 'danger',
  loading = false,
}) => (
  <AdminModal
    isOpen={isOpen}
    onClose={onClose}
    title={title}
    maxWidthClass="sm:max-w-md"
    footer={
      <>
        <AdminButton type="button" variant="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </AdminButton>
        <AdminButton
          type="button"
          variant={tone === 'danger' ? 'danger' : 'primary'}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'Memproses...' : confirmLabel}
        </AdminButton>
      </>
    }
  >
    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{message}</p>
  </AdminModal>
);

/* ── Loading Skeleton, Empty & Error States ── */

export const AdminSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <AdminGlassCard className="space-y-3" aria-busy="true" aria-label="Memuat data">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-16 rounded-2xl bg-indigo-50/75 animate-pulse border border-white/80"
      />
    ))}
  </AdminGlassCard>
);

export const AdminEmptyState: React.FC<{
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, description, action }) => (
  <AdminGlassCard className="py-10 px-5 text-center space-y-3">
    <div className="w-12 h-12 rounded-2xl bg-violet-100/80 text-violet-600 mx-auto flex items-center justify-center shadow-sm">
      <Icon className="w-6 h-6" />
    </div>
    <div className="space-y-1 max-w-sm mx-auto">
      <h3 className="text-sm font-heading font-bold text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
    </div>
    {action && <div className="pt-1">{action}</div>}
  </AdminGlassCard>
);

export const AdminErrorCard: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <AdminGlassCard className="py-8 px-5 text-center space-y-3">
    <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
      <AlertCircle className="w-5 h-5" />
    </div>
    <div className="space-y-1">
      <h3 className="text-sm font-heading font-bold text-slate-900">Gagal Memuat Data</h3>
      <p className="text-xs text-slate-500 max-w-md mx-auto">{message}</p>
    </div>
    {onRetry && (
      <AdminButton type="button" variant="secondary" onClick={onRetry}>
        <RefreshCw className="w-3.5 h-3.5" />
        Muat Ulang
      </AdminButton>
    )}
  </AdminGlassCard>
);

export function formatBytesLabel(bytes?: number | null): string {
  const n = Number(bytes || 0);
  if (!n || n <= 0) return '-';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
