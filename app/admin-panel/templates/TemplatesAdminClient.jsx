'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import {
  Palette,
  Plus,
  Trash2,
  Loader2,
  Sparkles,
  Copy,
  Pencil,
  X,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ThemeLivePreview from '../../../components/admin/ThemeLivePreview';
import ThemeBackgroundPicker from '../../../components/admin/ThemeBackgroundPicker';
import { BUILTIN_TEMPLATE_NAMES, isBuiltinTemplate } from '../../../lib/builtin-template-names';
import { TABLES } from '../../../lib/database/tables';
import { slugifyName, themeRowToLegacy } from '../../../lib/database/theme-mapper';
import {
  BORDER_RADIUS_PRESETS,
  THEME_STATUS_OPTIONS,
  createEmptyThemeForm,
  formToPreviewTemplate,
  formToThemePayload,
  legacyTemplateToForm,
  validateThemeForm,
} from '../../../lib/theme-builder/form-state';

const PRESET_GRADIENTS = [
  { name: 'Linktree Dark', type: 'solid', solid: '#0d0d1a', text: '#ffffff', button: '#ffffff', buttonText: '#0d0d1a' },
  { name: 'Pearl Clean', type: 'solid', solid: '#ffffff', text: '#111111', button: '#000000', buttonText: '#ffffff' },
  {
    name: 'Ocean Mist',
    type: 'gradient',
    gradientFrom: '#0f172a',
    gradientTo: '#1e3a8a',
    gradientAngle: 90,
    text: '#ffffff',
    button: '#6366f1',
    buttonText: '#ffffff',
  },
  {
    name: 'Warm Sunset',
    type: 'gradient',
    gradientFrom: '#fff7ed',
    gradientTo: '#fed7aa',
    gradientAngle: 135,
    text: '#431407',
    button: '#ea580c',
    buttonText: '#ffffff',
  },
];

function ColorField({ label, value, onChange }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000';
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 mb-1.5">{label}</label>
      <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1">
        <input
          type="color"
          value={safe}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-7 bg-transparent border-0 rounded cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          maxLength={7}
          className="w-full bg-transparent border-0 text-xs font-mono text-white focus:outline-none"
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    draft: 'bg-slate-800 text-slate-400 border-slate-700',
    published: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    archived: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };
  return (
    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${styles[status] || styles.draft}`}>
      {status || 'draft'}
    </span>
  );
}

export default function TemplatesAdminClient({ initialTemplates }) {
  const router = useRouter();
  const supabase = createClient();

  const [templates, setTemplates] = useState(initialTemplates);
  const [form, setForm] = useState(createEmptyThemeForm());
  const [editingId, setEditingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [duplicatingId, setDuplicatingId] = useState(null);
  const [removingPresets, setRemovingPresets] = useState(false);

  const previewTemplate = formToPreviewTemplate(form);
  const presetCount = templates.filter((t) => isBuiltinTemplate(t.name)).length;

  const updateForm = (patch) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      if (patch.name !== undefined && !slugTouched && !editingId) {
        next.slug = slugifyName(patch.name);
      }
      return next;
    });
  };

  const resetForm = () => {
    setForm(createEmptyThemeForm());
    setEditingId(null);
    setSlugTouched(false);
  };

  const loadForEdit = (tpl) => {
    setForm(legacyTemplateToForm(tpl));
    setEditingId(tpl.id);
    setSlugTouched(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errors = validateThemeForm(form, templates, editingId);
    if (errors.length) {
      toast.error(errors[0]);
      return;
    }

    const payload = formToThemePayload(form);
    setSubmitting(true);
    try {
      if (editingId) {
        const { data, error } = await supabase
          .from(TABLES.themes)
          .update(payload)
          .eq('id', editingId)
          .select()
          .single();
        if (error) throw error;
        const legacy = themeRowToLegacy(data);
        setTemplates(templates.map((t) => (t.id === editingId ? legacy : t)));
        toast.success(`Theme "${payload.name}" updated.`);
      } else {
        const { data, error } = await supabase.from(TABLES.themes).insert(payload).select().single();
        if (error) throw error;
        const legacy = themeRowToLegacy(data);
        setTemplates([legacy, ...templates]);
        toast.success(`Theme "${payload.name}" created.`);
        resetForm();
      }
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to save theme.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async () => {
    const publishForm = { ...form, status: 'published' };
    const errors = validateThemeForm(publishForm, templates, editingId);
    if (errors.length) {
      toast.error(errors[0]);
      return;
    }
    const payload = formToThemePayload(publishForm);
    setSubmitting(true);
    try {
      if (editingId) {
        const { data, error } = await supabase
          .from(TABLES.themes)
          .update(payload)
          .eq('id', editingId)
          .select()
          .single();
        if (error) throw error;
        setTemplates(templates.map((t) => (t.id === editingId ? themeRowToLegacy(data) : t)));
      } else {
        const { data, error } = await supabase.from(TABLES.themes).insert(payload).select().single();
        if (error) throw error;
        setTemplates([themeRowToLegacy(data), ...templates]);
        resetForm();
      }
      setForm(publishForm);
      toast.success(`"${payload.name}" published.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to publish theme.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDuplicate = async (tpl) => {
    setDuplicatingId(tpl.id);
    try {
      let copyName = `${tpl.name} Copy`;
      let i = 2;
      while (templates.some((t) => t.name.toLowerCase() === copyName.toLowerCase())) {
        copyName = `${tpl.name} Copy ${i++}`;
      }
      const base = legacyTemplateToForm(tpl);
      const payload = formToThemePayload({
        ...base,
        name: copyName,
        slug: slugifyName(copyName),
        status: 'draft',
      });
      const { data, error } = await supabase.from(TABLES.themes).insert(payload).select().single();
      if (error) throw error;
      setTemplates([themeRowToLegacy(data), ...templates]);
      toast.success(`Duplicated as "${copyName}".`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to duplicate theme.');
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleDeleteTemplate = async (templateId, templateName) => {
    if (
      !confirm(
        `Permanently delete "${templateName}"? Users on this theme will fall back to a default layout.`
      )
    ) {
      return;
    }
    setDeletingId(templateId);
    try {
      const { error } = await supabase.from(TABLES.themes).delete().eq('id', templateId);
      if (error) throw error;
      setTemplates(templates.filter((t) => t.id !== templateId));
      if (editingId === templateId) resetForm();
      toast.success(`Theme "${templateName}" deleted.`);
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to delete theme.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleRemoveAllPresets = async () => {
    const presetTemplates = templates.filter((t) => isBuiltinTemplate(t.name));
    if (!presetTemplates.length) {
      toast.success('No auto-installed presets left.');
      return;
    }
    if (
      !confirm(
        `Remove ${presetTemplates.length} auto-installed preset templates?\n\nYour custom themes will stay.`
      )
    ) {
      return;
    }
    setRemovingPresets(true);
    try {
      const { data: toDelete } = await supabase
        .from(TABLES.themes)
        .select('id')
        .in('name', BUILTIN_TEMPLATE_NAMES);
      const ids = (toDelete || []).map((t) => t.id);
      if (!ids.length) {
        toast.success('No auto-installed presets left.');
        return;
      }
      const { error } = await supabase.from(TABLES.themes).delete().in('id', ids);
      if (error) throw error;
      setTemplates(templates.filter((t) => !isBuiltinTemplate(t.name)));
      toast.success('Preset templates removed.');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to remove presets.');
    } finally {
      setRemovingPresets(false);
    }
  };

  const applyPreset = (preset) => {
    updateForm({
      backgroundType: preset.type,
      solid: preset.solid || '#ffffff',
      gradientFrom: preset.gradientFrom || '#0f172a',
      gradientTo: preset.gradientTo || '#1e3a8a',
      gradientAngle: preset.gradientAngle || 135,
      textColor: preset.text,
      buttonColor: preset.button,
      buttonTextColor: preset.buttonText,
      isGlass: !!preset.glass,
      isNeon: !!preset.neon,
    });
    toast.success(`Applied ${preset.name}`);
  };

  return (
    <div className="p-6 sm:p-8 flex-1 text-white max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
          <Palette size={22} className="text-indigo-400" />
          Theme Builder
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Create and publish themes — changes preview instantly as you edit.
        </p>
        {presetCount > 0 && (
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10">
            <p className="text-xs text-amber-100/90 flex-1">
              {presetCount} legacy preset{presetCount === 1 ? '' : 's'} still in the database.
            </p>
            <button
              type="button"
              onClick={handleRemoveAllPresets}
              disabled={removingPresets}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold disabled:opacity-50"
            >
              {removingPresets ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              Remove presets
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-8 items-start">
        {/* Form + list */}
        <div className="space-y-8 min-w-0">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <h2 className="text-base font-bold flex items-center gap-2 text-indigo-400">
                {editingId ? <Pencil size={18} /> : <Plus size={18} />}
                {editingId ? 'Edit Theme' : 'Create Theme'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <X size={14} /> Cancel edit
                </button>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              {/* Basic */}
              <section className="space-y-4">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Basic</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Theme Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => updateForm({ name: e.target.value })}
                      placeholder="Lavender Glow"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        updateForm({ slug: slugifyName(e.target.value) });
                      }}
                      placeholder="lavender-glow"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Description</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => updateForm({ description: e.target.value })}
                    placeholder="Short tagline for the gallery"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => updateForm({ status: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      {THEME_STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">Sort Order</label>
                    <input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) => updateForm({ sortOrder: e.target.value })}
                      min={0}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer self-end pb-2">
                    <input
                      type="checkbox"
                      checked={form.isPremium}
                      onChange={(e) => updateForm({ isPremium: e.target.checked })}
                      className="rounded"
                    />
                    <Sparkles size={12} className="text-purple-400" /> Premium
                  </label>
                </div>
              </section>

              {/* Appearance */}
              <section className="space-y-4 border-t border-slate-800 pt-6">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Appearance</h3>
                <ThemeBackgroundPicker form={form} onChange={setForm} />
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_GRADIENTS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="px-2 py-1 rounded text-[10px] font-semibold bg-slate-950 border border-slate-800 hover:border-slate-600"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <ColorField label="Text color" value={form.textColor} onChange={(textColor) => updateForm({ textColor })} />
                <div className="grid grid-cols-2 gap-4">
                  <ColorField
                    label="Button color"
                    value={form.buttonColor}
                    onChange={(buttonColor) => updateForm({ buttonColor })}
                  />
                  <ColorField
                    label="Button text color"
                    value={form.buttonTextColor}
                    onChange={(buttonTextColor) => updateForm({ buttonTextColor })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2">
                    Border radius — {BORDER_RADIUS_PRESETS.find((p) => p.value === form.borderRadiusPx)?.label || `${form.borderRadiusPx}px`}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={1}
                    value={Math.max(0, BORDER_RADIUS_PRESETS.findIndex((p) => p.value === form.borderRadiusPx))}
                    onChange={(e) =>
                      updateForm({ borderRadiusPx: BORDER_RADIUS_PRESETS[Number(e.target.value)].value })
                    }
                    className="w-full accent-indigo-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    {BORDER_RADIUS_PRESETS.map((p) => (
                      <span key={p.value}>{p.label}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isGlass}
                      onChange={(e) => updateForm({ isGlass: e.target.checked })}
                      className="rounded"
                    />
                    Glass effect
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isNeon}
                      onChange={(e) => updateForm({ isNeon: e.target.checked })}
                      className="rounded"
                    />
                    Neon effect
                  </label>
                </div>
              </section>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl disabled:opacity-50 text-sm"
                >
                  {submitting ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : editingId ? (
                    <Save size={16} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {editingId ? 'Save Changes' : 'Create Theme'}
                </button>
                {form.status !== 'published' && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handlePublish}
                    className="px-4 py-2.5 rounded-xl border border-emerald-500/30 text-emerald-400 text-sm font-semibold hover:bg-emerald-500/10 disabled:opacity-50"
                  >
                    Publish
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Theme list */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-sm text-slate-300 uppercase tracking-wider">
              All Themes ({templates.length})
            </h2>
            {templates.length === 0 ? (
              <p className="text-center py-12 text-slate-500 text-sm">No themes yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className={`bg-slate-950 border rounded-2xl p-4 space-y-3 transition-colors ${
                      editingId === tpl.id ? 'border-indigo-500' : 'border-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <div
                      className="w-full aspect-[2/1] rounded-xl border border-slate-800"
                      style={{ background: tpl.background_css }}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm truncate">{tpl.name}</h3>
                        <p className="text-[10px] font-mono text-slate-500 truncate">{tpl.slug || slugifyName(tpl.name)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <StatusBadge status={tpl.status || (tpl.is_enabled ? 'published' : 'draft')} />
                        {tpl.is_premium && (
                          <span className="text-[9px] text-purple-400 flex items-center gap-0.5">
                            <Sparkles size={9} /> Premium
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 pt-1 border-t border-slate-900">
                      <button
                        type="button"
                        onClick={() => loadForEdit(tpl)}
                        className="flex-1 text-xs py-1.5 rounded-lg bg-slate-900 hover:bg-indigo-500/10 text-slate-300 hover:text-indigo-300 flex items-center justify-center gap-1"
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(tpl)}
                        disabled={duplicatingId === tpl.id}
                        className="flex-1 text-xs py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center justify-center gap-1"
                      >
                        {duplicatingId === tpl.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Copy size={12} />
                        )}
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(tpl.id, tpl.name)}
                        disabled={deletingId === tpl.id}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400"
                      >
                        {deletingId === tpl.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky live preview */}
        <div className="xl:sticky xl:top-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <ThemeLivePreview template={previewTemplate} form={form} />
          </div>
        </div>
      </div>
    </div>
  );
}
