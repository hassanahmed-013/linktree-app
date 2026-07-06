'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { LINK_CATEGORIES } from '../../../lib/links';
import LinkIcon from '../../../components/LinkIcon';
import { Link2, Plus, Trash2, Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LinkPresetsAdminClient({ initialPresets }) {
  const router = useRouter();
  const supabase = createClient();
  const [presets, setPresets] = useState(initialPresets);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('link');
  const [defaultUrl, setDefaultUrl] = useState('https://');
  const [category, setCategory] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const resetForm = () => {
    setName('');
    setSlug('');
    setIcon('link');
    setDefaultUrl('https://');
    setCategory('general');
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!cleanName || !cleanSlug) {
      toast.error('Name and slug are required.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('link_presets')
        .insert({
          name: cleanName,
          slug: cleanSlug,
          icon: icon.trim() || 'link',
          default_url: defaultUrl.trim() || 'https://',
          category,
          sort_order: presets.length,
        })
        .select()
        .single();
      if (error) throw error;
      setPresets([...presets, data]);
      resetForm();
      toast.success('Link preset created.');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to create preset.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (preset) => {
    setEditingId(preset.id);
    setEditForm({
      name: preset.name,
      slug: preset.slug,
      icon: preset.icon,
      default_url: preset.default_url,
      category: preset.category,
      is_enabled: preset.is_enabled,
      sort_order: preset.sort_order,
    });
  };

  const handleSaveEdit = async (presetId) => {
    try {
      const { data, error } = await supabase
        .from('link_presets')
        .update({
          name: editForm.name.trim(),
          slug: editForm.slug.trim().toLowerCase(),
          icon: editForm.icon.trim() || 'link',
          default_url: editForm.default_url.trim(),
          category: editForm.category,
          is_enabled: editForm.is_enabled,
          sort_order: Number(editForm.sort_order) || 0,
        })
        .eq('id', presetId)
        .select()
        .single();
      if (error) throw error;
      setPresets(presets.map((p) => (p.id === presetId ? data : p)));
      setEditingId(null);
      toast.success('Preset updated.');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Update failed.');
    }
  };

  const handleToggle = async (preset) => {
    const next = !preset.is_enabled;
    setPresets(presets.map((p) => (p.id === preset.id ? { ...p, is_enabled: next } : p)));
    const { error } = await supabase.from('link_presets').update({ is_enabled: next }).eq('id', preset.id);
    if (error) {
      toast.error('Failed to update status.');
      setPresets(presets.map((p) => (p.id === preset.id ? { ...p, is_enabled: !next } : p)));
    }
  };

  const handleDelete = async (preset) => {
    if (!confirm(`Delete preset "${preset.name}"?`)) return;
    setDeletingId(preset.id);
    try {
      const { error } = await supabase.from('link_presets').delete().eq('id', preset.id);
      if (error) throw error;
      setPresets(presets.filter((p) => p.id !== preset.id));
      toast.success('Preset deleted.');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Link2 size={22} className="text-indigo-400" />
          Link Library Manager
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage official link presets users can add with one click.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-300">Create Preset</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
            }}
            placeholder="Display name (e.g. GitHub)"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="slug (e.g. github)"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
            required
          />
          <input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="Icon key (e.g. github)"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
          />
          <input
            value={defaultUrl}
            onChange={(e) => setDefaultUrl(e.target.value)}
            placeholder="Default URL"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm sm:col-span-2"
          >
            {LINK_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-xl disabled:opacity-50"
        >
          {submitting ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
          Add Preset
        </button>
      </form>

      <div className="space-y-3">
        {presets.map((preset) => (
          <div key={preset.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            {editingId === preset.id ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  value={editForm.slug}
                  onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  value={editForm.icon}
                  onChange={(e) => setEditForm({ ...editForm, icon: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <input
                  value={editForm.default_url}
                  onChange={(e) => setEditForm({ ...editForm, default_url: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <select
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                >
                  {LINK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={editForm.sort_order}
                  onChange={(e) => setEditForm({ ...editForm, sort_order: e.target.value })}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
                />
                <div className="sm:col-span-2 flex gap-2 justify-end">
                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 text-xs bg-slate-800 rounded-lg">Cancel</button>
                  <button type="button" onClick={() => handleSaveEdit(preset.id)} className="px-3 py-1.5 text-xs bg-indigo-600 rounded-lg font-semibold">Save</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <LinkIcon name={preset.icon} size={20} className="text-indigo-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm">{preset.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{preset.default_url}</div>
                    <div className="text-[10px] text-slate-600 uppercase mt-0.5">{preset.category}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => handleToggle(preset)} title={preset.is_enabled ? 'Disable' : 'Enable'}>
                    {preset.is_enabled ? (
                      <ToggleRight size={22} className="text-green-400" />
                    ) : (
                      <ToggleLeft size={22} className="text-slate-600" />
                    )}
                  </button>
                  <button type="button" onClick={() => startEdit(preset)} className="text-xs px-2 py-1 bg-slate-800 rounded-lg">Edit</button>
                  <button
                    type="button"
                    onClick={() => handleDelete(preset)}
                    disabled={deletingId === preset.id}
                    className="text-red-400 hover:text-red-300 p-1"
                  >
                    {deletingId === preset.id ? <Loader2 className="animate-spin" size={14} /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
