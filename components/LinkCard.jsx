import { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical, MousePointerClick, Edit2, Trash2, X, Loader2, Star } from 'lucide-react';
import LinkIcon from './LinkIcon';
import { linkToFormState, LINK_CATEGORIES } from '../lib/links';

export default function LinkCard({
  link,
  isNew = false,
  deletingLink = false,
  editingLinkId,
  onToggleActive,
  onDelete,
  onEdit,
  onCancelEdit,
  onSaveEdit,
  savingLink,
}) {
  const [form, setForm] = useState(() => linkToFormState(link));

  useEffect(() => {
    if (editingLinkId === link.id) {
      setForm(linkToFormState(link));
    }
  }, [editingLinkId, link]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.6 : 1,
  };

  const isEditing = editingLinkId === link.id;
  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  if (isEditing) {
    return (
      <motion.form
        layout
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={(e) => onSaveEdit(e, form)}
        className="bg-slate-900 border-2 border-indigo-600 rounded-xl p-4 space-y-3"
      >
        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
          <h4 className="text-xs font-bold text-indigo-400">Edit Link</h4>
          <button type="button" onClick={onCancelEdit} className="text-slate-500 hover:text-white">
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Title</label>
            <input type="text" required value={form.title} onChange={(e) => set('title', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">URL</label>
            <input type="text" required value={form.url} onChange={(e) => set('url', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Icon</label>
            <input type="text" value={form.icon} onChange={(e) => set('icon', e.target.value)} placeholder="github, globe..." className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Category</label>
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white">
              {LINK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Type</label>
            <select value={form.type} onChange={(e) => set('type', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white">
              <option value="link">Standard Link</option>
              <option value="youtube">YouTube</option>
              <option value="spotify">Spotify</option>
              <option value="tiktok">TikTok</option>
              <option value="soundcloud">SoundCloud</option>
              <option value="twitch">Twitch</option>
              <option value="twitter">X / Twitter</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Schedule Start</label>
            <input type="datetime-local" value={form.schedule_start} onChange={(e) => set('schedule_start', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] text-white" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Schedule End</label>
            <input type="datetime-local" value={form.schedule_end} onChange={(e) => set('schedule_end', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] text-white" />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-400 mb-1">Expires</label>
            <input type="datetime-local" value={form.expires_at} onChange={(e) => set('expires_at', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] text-white" />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} className="rounded" />
            Featured
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={form.open_new_tab} onChange={(e) => set('open_new_tab', e.target.checked)} className="rounded" />
            Open in new tab
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} className="rounded" />
            Enabled
          </label>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancelEdit} disabled={savingLink} className="px-3 py-1.5 bg-slate-850 text-slate-200 rounded-lg text-xs font-semibold">Cancel</button>
          <button type="submit" disabled={savingLink} className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-650 text-white rounded-lg text-xs font-semibold disabled:opacity-50">
            {savingLink ? <><Loader2 className="animate-spin" size={14} /> Saving...</> : 'Save Changes'}
          </button>
        </div>
      </motion.form>
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={isNew ? { opacity: 0, y: -12 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-slate-900 border border-slate-850 rounded-xl p-4 flex items-center justify-between gap-4 group hover:border-slate-800 transition-colors"
    >
      <button type="button" className="text-slate-600 hover:text-slate-400 cursor-grab active:cursor-grabbing p-1 shrink-0" {...attributes} {...listeners}>
        <GripVertical size={18} />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {link.icon && <LinkIcon name={link.icon} size={14} className="text-indigo-400 shrink-0" />}
          <span className="font-semibold text-white truncate text-sm">{link.title}</span>
          {(link.is_featured || link.type === 'featured') && (
            <Star size={12} className="text-amber-400 shrink-0" fill="currentColor" />
          )}
          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-950 text-slate-400 font-semibold uppercase shrink-0">
            {link.category || link.type}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 truncate mt-0.5">{link.url}</p>
        <div className="flex items-center gap-3 mt-2 text-slate-400 text-xs">
          <span className="flex items-center gap-1 font-medium bg-slate-950 px-2 py-0.5 rounded-md border border-slate-850 text-[10px]">
            <MousePointerClick size={12} className="text-indigo-400" />
            {link.clicks || 0}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button type="button" onClick={() => onToggleActive(link)} className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${link.is_active ? 'bg-indigo-650' : 'bg-slate-800'}`}>
          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${link.is_active ? 'translate-x-4' : 'translate-x-0'}`} />
        </button>
        <button type="button" onClick={() => onEdit(link)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
          <Edit2 size={14} />
        </button>
        <button type="button" onClick={() => onDelete(link.id)} disabled={deletingLink} className="p-1.5 rounded-lg hover:bg-slate-800 text-red-400 disabled:opacity-50">
          {deletingLink ? <Loader2 className="animate-spin" size={14} /> : <Trash2 size={14} />}
        </button>
      </div>
    </motion.div>
  );
}
