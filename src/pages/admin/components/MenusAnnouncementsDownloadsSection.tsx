import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download,
  Edit2,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Link2,
  Megaphone,
  Menu as MenuIcon,
  Plus,
  Save,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminDashboardApi } from '../../../lib/adminApi';
import { resolveAssetUrl } from '../../../lib/api';
import {
  AdminBadge,
  AdminButton,
  AdminConfirmDialog,
  AdminEmptyState,
  AdminErrorCard,
  AdminField,
  AdminFilterBar,
  AdminGlassCard,
  AdminIconButton,
  AdminMediaField,
  AdminModal,
  AdminPageHeader,
  AdminPagination,
  AdminSkeleton,
  AdminToggle,
  formatBytesLabel,
} from './dashboard/AdminPrimitives';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 5: MENU NAVIGASI HEADER
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export const MenusSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('/');
  const [icon, setIcon] = useState('');
  const [parentId, setParentId] = useState('');
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listMenus();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat menu navigasi.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setUrl('/');
    setIcon('');
    setParentId('');
    setOrder(0);
    setIsActive(true);
    setFormOpen(false);
  };

  const handleEdit = (m: any) => {
    setEditingId(m.id);
    setLabel(m.label || '');
    setUrl(m.url || '/');
    setIcon(m.icon || '');
    setParentId(m.parentId || '');
    setOrder(Number(m.order) || 0);
    setIsActive(Boolean(m.isActive));
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        label,
        url,
        icon: icon || null,
        parentId: parentId || null,
        order: Number(order) || 0,
        isActive,
      };
      if (editingId) {
        await adminDashboardApi.updateMenu(editingId, payload);
        toast.success('Menu diperbarui.');
      } else {
        await adminDashboardApi.createMenu(payload);
        toast.success('Menu ditambahkan.');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan menu.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (m: any) => {
    try {
      await adminDashboardApi.updateMenu(m.id, {
        label: m.label,
        url: m.url,
        icon: m.icon || null,
        parentId: m.parentId || null,
        order: m.order || 0,
        isActive: !m.isActive,
      });
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal memperbarui status menu.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteMenu(deleteTarget.id);
      toast.success('Menu dihapus.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus menu.');
    } finally {
      setDeleting(false);
    }
  };

  const rootsForSelect = items.filter((m) => !m.parentId && m.id !== editingId);

  // Organize hierarchically unless filtered cleanly
  const orderedHierarchy = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchesFilter = (m: any) => {
      if (statusFilter === 'ACTIVE' && !m.isActive) return false;
      if (statusFilter === 'INACTIVE' && m.isActive) return false;
      if (statusFilter === 'ROOT' && m.parentId) return false;
      if (!q) return true;
      return (
        String(m.label || '').toLowerCase().includes(q) ||
        String(m.url || '').toLowerCase().includes(q)
      );
    };

    if (q || statusFilter !== 'ALL') {
      return items.filter(matchesFilter).map((m) => ({
        item: m,
        parent: items.find((p) => p.id === m.parentId) || null,
        isChild: Boolean(m.parentId),
      }));
    }

    const roots = items.filter((m) => !m.parentId);
    const orphans = items.filter((m) => m.parentId && !items.some((r) => r.id === m.parentId));
    const list: Array<{ item: any; parent: any | null; isChild: boolean }> = [];

    roots.forEach((root) => {
      list.push({ item: root, parent: null, isChild: false });
      items
        .filter((c) => c.parentId === root.id)
        .forEach((child) => {
          list.push({ item: child, parent: root, isChild: true });
        });
    });
    orphans.forEach((o) => list.push({ item: o, parent: null, isChild: false }));
    return list;
  }, [items, search, statusFilter]);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Menu Navigasi Header"
        description="Kelola tautan navigasi publik, dropdown submenu, ikon, dan urutan tampil header."
        icon={MenuIcon}
        tintBg="bg-cyan-100/80 text-cyan-700"
        badge={<AdminBadge tone="sky">{items.length} Item Menu</AdminBadge>}
        action={
          <AdminButton
            type="button"
            variant={formOpen ? 'secondary' : 'primary'}
            onClick={() => (formOpen ? resetForm() : setFormOpen(true))}
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {formOpen ? 'Tutup Form' : 'Tambah Menu'}
          </AdminButton>
        }
      />

      {formOpen && (
        <AdminGlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pb-3 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                {editingId ? 'Edit Item Menu Navigasi' : 'Tambah Item Menu Baru'}
              </h3>
              <AdminBadge tone={isActive ? 'emerald' : 'slate'}>
                {isActive ? 'Aktif' : 'Nonaktif'}
              </AdminBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <AdminField label="Label Menu" htmlFor="menu-label" required>
                <input
                  id="menu-label"
                  type="text"
                  required
                  placeholder="Contoh: Visi & Misi"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField
                label="URL / Route Tujuan"
                htmlFor="menu-url"
                required
                helperText="Pakai /... untuk rute internal atau # untuk induk dropdown."
              >
                <input
                  id="menu-url"
                  type="text"
                  required
                  placeholder="/news atau /page/visi-misi"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="mw-input font-mono text-xs"
                />
              </AdminField>

              <AdminField label="Posisi Menu" htmlFor="menu-parent">
                <select
                  id="menu-parent"
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className="mw-input"
                >
                  <option value="">Menu Utama (Root)</option>
                  {rootsForSelect.map((r) => (
                    <option key={r.id} value={r.id}>
                      Submenu di bawah: {r.label}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField label="Urutan Tampil" htmlFor="menu-order">
                <input
                  id="menu-order"
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="mw-input"
                />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-7">
                <AdminMediaField
                  label="Ikon Menu (Opsional)"
                  value={icon}
                  onChange={setIcon}
                  placeholder="URL ikon atau klik Upload"
                  uploadLabel="Upload Ikon"
                  onPreviewClick={(src) => setIconPreview(src)}
                />
              </div>

              <div className="md:col-span-5">
                <AdminField label="Status Tampilan">
                  <AdminToggle
                    checked={isActive}
                    onChange={setIsActive}
                    label={isActive ? 'Menu Aktif Ditampilkan' : 'Disembunyikan (Nonaktif)'}
                  />
                </AdminField>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton type="button" variant="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton type="submit" disabled={saving}>
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Menu'}
              </AdminButton>
            </div>
          </form>
        </AdminGlassCard>
      )}

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari label menu atau URL tujuan..."
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        totalShowing={orderedHierarchy.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'ACTIVE', label: 'Aktif', count: items.filter((m) => m.isActive).length },
          { id: 'INACTIVE', label: 'Nonaktif', count: items.filter((m) => !m.isActive).length },
          { id: 'ROOT', label: 'Menu Utama', count: items.filter((m) => !m.parentId).length },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={5} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : orderedHierarchy.length === 0 ? (
        <AdminEmptyState
          icon={MenuIcon}
          title={items.length === 0 ? 'Belum Ada Menu Kustom' : 'Menu Tidak Ditemukan'}
          description="Tambahkan tautan navigasi utama dan submenu dropdown untuk header website."
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Tambah Menu Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-2.5">
          {orderedHierarchy.map(({ item: m, parent, isChild }) => {
            const isPlaceholder = m.url === '#';
            const hasChildren = items.some((c) => c.parentId === m.id);
            const iconSrc = m.icon ? resolveAssetUrl(m.icon) : '';
            return (
              <div
                key={m.id}
                className={`${
                  isChild ? 'ml-3 sm:ml-7 pl-3 border-l-2 border-violet-200' : ''
                }`}
              >
                <div className="mw-subcard p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-violet-200 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    {iconSrc ? (
                      <button
                        type="button"
                        onClick={() => setIconPreview(iconSrc)}
                        className="w-10 h-10 rounded-xl bg-white border border-indigo-100 p-1.5 shrink-0 shadow-sm"
                        title="Lihat ikon"
                      >
                        <img src={iconSrc} alt={m.label} className="w-full h-full object-contain" />
                      </button>
                    ) : (
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isChild ? 'bg-violet-50 text-violet-600' : 'bg-cyan-100/75 text-cyan-700'
                        }`}
                      >
                        <Link2 className="w-4 h-4" />
                      </span>
                    )}

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {parent && (
                          <span className="text-[10px] font-bold uppercase tracking-wide text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
                            {parent.label}
                          </span>
                        )}
                        <p
                          className={`text-sm font-heading font-bold truncate ${
                            m.isActive ? 'text-slate-900' : 'text-slate-400 line-through'
                          }`}
                        >
                          {m.label}
                        </p>
                        {isPlaceholder && !hasChildren && (
                          <AdminBadge tone="amber">Link # kosong</AdminBadge>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        {m.url} &bull; Urutan {m.order}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-indigo-50">
                    <AdminIconButton
                      type="button"
                      tone={m.isActive ? 'emerald' : 'neutral'}
                      onClick={() => handleToggleActive(m)}
                      title={m.isActive ? 'Nonaktifkan menu' : 'Aktifkan menu'}
                      aria-label={m.isActive ? 'Nonaktifkan menu' : 'Aktifkan menu'}
                    >
                      {m.isActive ? (
                        <ToggleRight className="w-5 h-5" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-slate-400" />
                      )}
                    </AdminIconButton>
                    <AdminIconButton
                      type="button"
                      tone="neutral"
                      onClick={() => handleEdit(m)}
                      aria-label="Edit menu"
                      title="Edit Menu"
                    >
                      <Edit2 className="w-4 h-4" />
                    </AdminIconButton>
                    <AdminIconButton
                      type="button"
                      tone="danger"
                      onClick={() => setDeleteTarget(m)}
                      aria-label="Hapus menu"
                      title="Hapus Menu"
                    >
                      <Trash2 className="w-4 h-4" />
                    </AdminIconButton>
                  </div>
                </div>
              </div>
            );
          })}
        </AdminGlassCard>
      )}

      <AdminModal
        isOpen={Boolean(iconPreview)}
        onClose={() => setIconPreview(null)}
        title="Pratinjau Ikon Menu"
        maxWidthClass="sm:max-w-xs"
      >
        {iconPreview && (
          <img
            src={iconPreview}
            alt="Ikon Menu"
            className="w-32 h-32 mx-auto object-contain rounded-2xl bg-slate-50 p-3 border border-indigo-100"
          />
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Item Menu?"
        message={`Menu "${deleteTarget?.label || ''}" akan dihapus dari navigasi website. Submenu di bawahnya akan otomatis dilepas menjadi menu utama.`}
        confirmLabel="Ya, Hapus Menu"
        loading={deleting}
      />
    </div>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 6: PENGUMUMAN POPUP BERANDA
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export const AnnouncementsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'announcement' | 'image'>('announcement');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('Selengkapnya');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listAnnouncements();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat pengumuman popup.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setType('announcement');
    setDescription('');
    setImageUrl('');
    setLinkUrl('');
    setLinkLabel('Selengkapnya');
    setIsActive(true);
    setFormOpen(false);
  };

  const handleEdit = (a: any) => {
    setEditingId(a.id);
    setTitle(a.title || '');
    setType(a.type === 'image' ? 'image' : 'announcement');
    setDescription(a.description || '');
    setImageUrl(a.imageUrl || '');
    setLinkUrl(a.linkUrl || '');
    setLinkLabel(a.linkLabel || 'Selengkapnya');
    setIsActive(Boolean(a.isActive));
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title, type, description, imageUrl, linkUrl, linkLabel, isActive };
      if (editingId) {
        await adminDashboardApi.updateAnnouncement(editingId, payload);
        toast.success('Pengumuman popup berhasil diperbarui.');
      } else {
        await adminDashboardApi.createAnnouncement(payload);
        toast.success('Pengumuman popup ditambahkan.');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan pengumuman.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, nextVal: boolean) => {
    try {
      await adminDashboardApi.toggleAnnouncement(id, nextVal);
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengubah status pengumuman.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteAnnouncement(deleteTarget.id);
      toast.success('Pengumuman dihapus.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus pengumuman.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((a) => {
      if (statusFilter === 'ACTIVE' && !a.isActive) return false;
      if (statusFilter === 'INACTIVE' && a.isActive) return false;
      if (!q) return true;
      return (
        String(a.title || '').toLowerCase().includes(q) ||
        String(a.description || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Pengumuman Popup Beranda"
        description="Atur banner dan modal info pembuka yang muncul saat pengunjung membuka beranda."
        icon={Megaphone}
        tintBg="bg-pink-100/80 text-pink-700"
        badge={<AdminBadge tone="violet">{items.filter((a) => a.isActive).length} Aktif</AdminBadge>}
        action={
          <AdminButton
            type="button"
            variant={formOpen ? 'secondary' : 'primary'}
            onClick={() => (formOpen ? resetForm() : setFormOpen(true))}
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {formOpen ? 'Tutup Form' : 'Tambah Popup'}
          </AdminButton>
        }
      />

      {formOpen && (
        <AdminGlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pb-3 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                {editingId ? 'Edit Pengumuman Popup' : 'Buat Pengumuman Popup Baru'}
              </h3>
              <AdminBadge tone={type === 'image' ? 'sky' : 'violet'}>
                {type === 'image' ? 'Poster Gambar' : 'Teks + Banner'}
              </AdminBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField label="Judul Pengumuman" htmlFor="ann-title" required>
                <input
                  id="ann-title"
                  type="text"
                  required
                  placeholder="Contoh: Penerimaan Murid Baru 2026/2027"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Tipe Tampilan Popup" htmlFor="ann-type">
                <select
                  id="ann-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="mw-input"
                >
                  <option value="announcement">Teks + Banner</option>
                  <option value="image">Poster Gambar</option>
                </select>
              </AdminField>
            </div>

            <AdminMediaField
              label="Gambar / Poster Popup (URL atau Upload)"
              value={imageUrl}
              onChange={setImageUrl}
              uploadLabel="Upload Poster"
              onPreviewClick={(src) =>
                setPreviewItem({ title: title || 'Pratinjau Popup', type, description, imageUrl: src, linkUrl, linkLabel, isActive })
              }
            />

            <AdminField label="Isi Pengumuman Singkat" htmlFor="ann-desc">
              <textarea
                id="ann-desc"
                rows={3}
                placeholder="Informasi ringkas yang tampil pada badan modal popup..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mw-input resize-y"
              />
            </AdminField>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <AdminField label="Tautan Tujuan (Opsional)" htmlFor="ann-link">
                <input
                  id="ann-link"
                  type="text"
                  placeholder="Mis. /ppdb atau https://..."
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className="mw-input font-mono text-xs"
                />
              </AdminField>

              <AdminField label="Label Tombol Aksi" htmlFor="ann-link-label">
                <input
                  id="ann-link-label"
                  type="text"
                  placeholder="Selengkapnya"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Status Popup">
                <AdminToggle
                  checked={isActive}
                  onChange={setIsActive}
                  label={isActive ? 'Aktif (Tampil di Beranda)' : 'Nonaktif'}
                />
              </AdminField>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton
                type="button"
                variant="ghost"
                onClick={() =>
                  setPreviewItem({
                    title: title || 'Judul Pengumuman',
                    type,
                    description,
                    imageUrl,
                    linkUrl,
                    linkLabel,
                    isActive,
                  })
                }
              >
                <Eye className="w-4 h-4" />
                Pratinjau Popup
              </AdminButton>
              <AdminButton type="button" variant="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton type="submit" disabled={saving}>
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Popup'}
              </AdminButton>
            </div>
          </form>
        </AdminGlassCard>
      )}

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari judul atau isi pengumuman popup..."
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'ACTIVE', label: 'Aktif', count: items.filter((a) => a.isActive).length },
          { id: 'INACTIVE', label: 'Nonaktif', count: items.filter((a) => !a.isActive).length },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={3} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={Megaphone}
          title={items.length === 0 ? 'Belum Ada Pengumuman Popup' : 'Popup Tidak Ditemukan'}
          description="Buat pengumuman popup beranda untuk menyampaikan informasi penting saat pengunjung datang."
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Buat Popup Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-2.5">
          {filteredItems.map((a) => {
            const thumb = a.imageUrl ? resolveAssetUrl(a.imageUrl) : '';
            return (
              <div
                key={a.id}
                className="mw-subcard p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-violet-200 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  {thumb ? (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(a)}
                      className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 border border-white shadow-sm shrink-0"
                    >
                      <img src={thumb} alt={a.title} className="w-full h-full object-cover" />
                    </button>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-pink-100/80 text-pink-700 flex items-center justify-center shrink-0">
                      <Megaphone className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <AdminBadge tone={a.isActive ? 'emerald' : 'slate'}>
                        {a.isActive ? 'Aktif' : 'Nonaktif'}
                      </AdminBadge>
                      <AdminBadge tone="sky">
                        {a.type === 'image' ? 'Poster' : 'Teks + Banner'}
                      </AdminBadge>
                    </div>
                    <h4 className="text-sm font-heading font-bold text-slate-900 truncate">
                      {a.title}
                    </h4>
                    {a.description && (
                      <p className="text-[11px] text-slate-500 truncate">{a.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-indigo-50">
                  <AdminIconButton
                    type="button"
                    tone="violet"
                    onClick={() => setPreviewItem(a)}
                    aria-label="Pratinjau popup"
                    title="Pratinjau Tampilan Popup"
                  >
                    <Eye className="w-4 h-4" />
                  </AdminIconButton>
                  <AdminIconButton
                    type="button"
                    tone={a.isActive ? 'emerald' : 'neutral'}
                    onClick={() => handleToggle(a.id, !a.isActive)}
                    title="Aktif/Nonaktifkan"
                    aria-label="Ubah status aktif"
                  >
                    {a.isActive ? (
                      <ToggleRight className="w-5 h-5" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-slate-400" />
                    )}
                  </AdminIconButton>
                  <AdminIconButton
                    type="button"
                    tone="neutral"
                    onClick={() => handleEdit(a)}
                    aria-label="Edit popup"
                    title="Edit Pengumuman"
                  >
                    <Edit2 className="w-4 h-4" />
                  </AdminIconButton>
                  <AdminIconButton
                    type="button"
                    tone="danger"
                    onClick={() => setDeleteTarget(a)}
                    aria-label="Hapus popup"
                    title="Hapus Pengumuman"
                  >
                    <Trash2 className="w-4 h-4" />
                  </AdminIconButton>
                </div>
              </div>
            );
          })}
        </AdminGlassCard>
      )}

      <AdminModal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title="Pratinjau Popup Beranda"
        subtitle="Simulasi tampilan ketika pengunjung membuka halaman utama"
        maxWidthClass="sm:max-w-lg"
      >
        {previewItem && (
          <div className="rounded-3xl bg-white border border-indigo-100 shadow-lg overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-amber-400 via-emerald-500 to-blue-500" />
            {previewItem.imageUrl && (
              <img
                src={resolveAssetUrl(previewItem.imageUrl)}
                alt={previewItem.title}
                className="w-full max-h-64 object-cover bg-slate-50"
              />
            )}
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-bold uppercase tracking-wider">
                  Pengumuman
                </span>
                <AdminBadge tone={previewItem.isActive ? 'emerald' : 'slate'}>
                  {previewItem.isActive ? 'Aktif' : 'Nonaktif'}
                </AdminBadge>
              </div>
              <h4 className="text-base font-heading font-bold text-slate-900">{previewItem.title}</h4>
              {previewItem.description && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {previewItem.description}
                </p>
              )}
              {previewItem.linkUrl && (
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full mw-grad-cta text-white text-xs font-semibold">
                    {previewItem.linkLabel || 'Selengkapnya'}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Pengumuman Popup?"
        message={`Pengumuman "${deleteTarget?.title || ''}" akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Popup"
        loading={deleting}
      />
    </div>
  );
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * MENU 7: PUSAT UNDUHAN (/page/unduhan)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const DOWNLOAD_CAT_LABELS: Record<string, string> = {
  pdf_documents: 'Dokumen PDF',
  project_assets: 'Aset Proyek',
  archive: 'Arsip (ZIP)',
};

export const DownloadsSectionAdmin: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('pdf_documents');
  const [description, setDescription] = useState('');
  const [manualPath, setManualPath] = useState('');
  const [uploadedFile, setUploadedFile] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await adminDashboardApi.listDownloads();
      setItems(Array.isArray(list) ? list : []);
    } catch (e: any) {
      const msg = e?.message || 'Gagal memuat daftar unduhan.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('pdf_documents');
    setDescription('');
    setManualPath('');
    setUploadedFile(null);
    setFormOpen(false);
  };

  const handleEdit = (d: any) => {
    setEditingId(d.id);
    setTitle(d.title || '');
    setCategory(d.category || 'pdf_documents');
    setDescription(d.description || '');
    setManualPath(d.filePath || '');
    setUploadedFile(null);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminDashboardApi.uploadFile(file, 'document');
      setUploadedFile(res);
      setManualPath('');
      if (!title) setTitle(res.originalName);
      toast.success('Berkas tervalidasi dan siap disimpan.');
    } catch (err: any) {
      toast.error(err?.message || 'Berkas ditolak server.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && !uploadedFile && !manualPath.trim()) {
      toast.error('Silakan unggah berkas atau masukkan path/URL dokumen.');
      return;
    }
    setSaving(true);
    try {
      const extFromManual = manualPath.split('.').pop()?.toLowerCase() || 'pdf';
      const payload = uploadedFile
        ? {
            title,
            category,
            description,
            storedName: uploadedFile.storedName,
            fileName: uploadedFile.originalName,
            fileSize: uploadedFile.size,
            fileType: uploadedFile.fileType,
          }
        : manualPath.trim()
        ? {
            title,
            category,
            description,
            filePath: manualPath.trim(),
            fileName: manualPath.trim().split('/').pop() || title,
            ...(editingId ? {} : { fileSize: 0 }),
            fileType: extFromManual.slice(0, 10),
          }
        : { title, category, description };

      if (editingId) {
        await adminDashboardApi.updateDownload(editingId, payload);
        toast.success('Dokumen unduhan diperbarui.');
      } else {
        await adminDashboardApi.createDownload(payload);
        toast.success('Dokumen dipublikasikan ke Pusat Unduhan.');
      }
      resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan dokumen.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDashboardApi.deleteDownload(deleteTarget.id);
      toast.success('Dokumen dihapus.');
      setDeleteTarget(null);
      if (editingId === deleteTarget.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menghapus dokumen.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((d) => {
      if (catFilter !== 'ALL' && d.category !== catFilter) return false;
      if (!q) return true;
      return (
        String(d.title || '').toLowerCase().includes(q) ||
        String(d.fileName || '').toLowerCase().includes(q) ||
        String(d.description || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, catFilter]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Pusat Unduhan (/page/unduhan)"
        description="Unggah dokumen resmi madrasah (PDF, DOCX, XLSX, PPTX, ZIP, gambar) maks. 10 MB."
        icon={Download}
        tintBg="bg-teal-100/80 text-teal-700"
        badge={<AdminBadge tone="emerald">{items.length} Berkas</AdminBadge>}
        action={
          <AdminButton
            type="button"
            variant={formOpen ? 'secondary' : 'primary'}
            onClick={() => (formOpen ? resetForm() : setFormOpen(true))}
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {formOpen ? 'Tutup Form' : 'Unggah Dokumen'}
          </AdminButton>
        }
      />

      {formOpen && (
        <AdminGlassCard>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pb-3 border-b border-indigo-100/80 flex items-center justify-between">
              <h3 className="text-sm font-heading font-bold text-slate-900">
                {editingId ? 'Edit Dokumen Unduhan' : 'Publikasikan Dokumen Baru'}
              </h3>
              <AdminBadge tone="sky">Maks. 10 MB</AdminBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField label="Judul Dokumen" htmlFor="dl-title" required>
                <input
                  id="dl-title"
                  type="text"
                  required
                  placeholder="Contoh: Kalender Pendidikan MAN 2 Lotim 2026/2027"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mw-input"
                />
              </AdminField>

              <AdminField label="Kategori Dokumen" htmlFor="dl-category">
                <select
                  id="dl-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mw-input"
                >
                  <option value="pdf_documents">Dokumen PDF</option>
                  <option value="project_assets">Aset Proyek</option>
                  <option value="archive">Arsip (ZIP)</option>
                </select>
              </AdminField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminField
                label={editingId ? 'Ganti Berkas (Opsional)' : 'Unggah Berkas dari Perangkat'}
                helperText="Format: PDF, DOCX, XLSX, PPTX, ZIP, JPG, PNG, WEBP."
              >
                <label
                  className={`flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/70 hover:bg-violet-50 text-xs font-semibold text-violet-700 cursor-pointer transition-colors ${
                    uploading ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  {uploading ? (
                    <span className="w-4 h-4 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {uploading
                      ? 'Mengunggah berkas...'
                      : uploadedFile
                      ? `${uploadedFile.originalName} (${formatBytesLabel(uploadedFile.size)})`
                      : 'Pilih & Upload Berkas'}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.xlsx,.pptx,.zip"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                </label>
              </AdminField>

              <AdminField
                label="Atau Path / URL Berkas Manual"
                htmlFor="dl-manual-path"
                helperText="Otomatis terisi bila berkas diedit, atau isi tautan langsung dokumen."
              >
                <input
                  id="dl-manual-path"
                  type="text"
                  placeholder="/uploads/downloads/... atau https://..."
                  value={manualPath}
                  onChange={(e) => {
                    setManualPath(e.target.value);
                    if (e.target.value) setUploadedFile(null);
                  }}
                  className="mw-input font-mono text-xs"
                />
              </AdminField>
            </div>

            <AdminField label="Keterangan Dokumen (Opsional)" htmlFor="dl-desc">
              <input
                id="dl-desc"
                type="text"
                placeholder="Catatan singkat isi atau tahun terbit dokumen..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mw-input"
              />
            </AdminField>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-indigo-100/80">
              <AdminButton type="button" variant="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
                Batal
              </AdminButton>
              <AdminButton
                type="submit"
                disabled={saving || uploading || (!editingId && !uploadedFile && !manualPath.trim())}
              >
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Publikasikan Dokumen'}
              </AdminButton>
            </div>
          </form>
        </AdminGlassCard>
      )}

      <AdminFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari judul, nama berkas, atau keterangan dokumen..."
        activeFilter={catFilter}
        onFilterChange={(id) => {
          setCatFilter(id);
          setPage(1);
        }}
        totalShowing={filteredItems.length}
        filters={[
          { id: 'ALL', label: 'Semua', count: items.length },
          { id: 'pdf_documents', label: 'Dokumen PDF', count: items.filter((d) => d.category === 'pdf_documents').length },
          { id: 'project_assets', label: 'Aset Proyek', count: items.filter((d) => d.category === 'project_assets').length },
          { id: 'archive', label: 'Arsip ZIP', count: items.filter((d) => d.category === 'archive').length },
        ]}
      />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : loadError && items.length === 0 ? (
        <AdminErrorCard message={loadError} onRetry={load} />
      ) : filteredItems.length === 0 ? (
        <AdminEmptyState
          icon={FileSpreadsheet}
          title={items.length === 0 ? 'Belum Ada Dokumen' : 'Dokumen Tidak Ditemukan'}
          description="Unggah formulir, SK, kalender akademik, atau brosur agar bisa diunduh oleh pengunjung."
          action={
            items.length === 0 && (
              <AdminButton type="button" onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Unggah Dokumen Pertama
              </AdminButton>
            )
          }
        />
      ) : (
        <AdminGlassCard className="space-y-3">
          <div className="space-y-2.5">
            {paginatedItems.map((d) => {
              const downloadHref =
                d.storedName || String(d.filePath || '').startsWith('/admin-api/public/media/')
                  ? `/admin-api/public/downloads/${encodeURIComponent(d.id)}/file`
                  : resolveAssetUrl(d.filePath);

              return (
                <div
                  key={d.id}
                  className="mw-subcard p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-violet-200 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-teal-100/80 text-teal-700 flex items-center justify-center shrink-0 font-mono text-[11px] font-bold uppercase">
                      {String(d.fileType || 'DOC').slice(0, 4)}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge tone="sky">
                          {DOWNLOAD_CAT_LABELS[d.category] || d.category}
                        </AdminBadge>
                        {Number(d.fileSize) > 0 && (
                          <AdminBadge tone="slate">{formatBytesLabel(d.fileSize)}</AdminBadge>
                        )}
                        <AdminBadge tone="violet">
                          {Number(d.downloadCount || 0).toLocaleString('id-ID')} unduhan
                        </AdminBadge>
                      </div>
                      <h4 className="text-sm font-heading font-bold text-slate-900 truncate">
                        {d.title}
                      </h4>
                      <p className="text-[11px] font-mono text-slate-500 truncate">{d.fileName}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-indigo-50">
                    {downloadHref && (
                      <a
                        href={downloadHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Unduh / Uji Tautan Berkas"
                        aria-label="Unduh berkas"
                        className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] px-2 rounded-xl border bg-white/90 hover:bg-teal-50 border-indigo-100 text-teal-700 shadow-sm"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                    <AdminIconButton
                      type="button"
                      tone="neutral"
                      onClick={() => handleEdit(d)}
                      aria-label="Edit dokumen"
                      title="Edit Dokumen"
                    >
                      <Edit2 className="w-4 h-4" />
                    </AdminIconButton>
                    <AdminIconButton
                      type="button"
                      tone="danger"
                      onClick={() => setDeleteTarget(d)}
                      aria-label="Hapus dokumen"
                      title="Hapus Dokumen"
                    >
                      <Trash2 className="w-4 h-4" />
                    </AdminIconButton>
                  </div>
                </div>
              );
            })}
          </div>
          <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </AdminGlassCard>
      )}

      <AdminConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Dokumen Unduhan?"
        message={`Dokumen "${deleteTarget?.title || ''}" akan dihapus dari Pusat Unduhan publik beserta berkas tersimpannya (jika tidak direferensikan item lain).`}
        confirmLabel="Ya, Hapus Dokumen"
        loading={deleting}
      />
    </div>
  );
};
