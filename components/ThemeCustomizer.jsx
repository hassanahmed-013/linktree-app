'use client';

import {
  DEFAULT_THEME_SETTINGS,
  FONT_FAMILIES,
  BUTTON_RADIUS_OPTIONS,
  AVATAR_RADIUS_OPTIONS,
  BUTTON_STYLE_OPTIONS,
  ANIMATION_OPTIONS,
} from '../lib/theme-settings';

const GRADIENT_PRESETS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #090d16 0%, #110d29 100%)',
  'linear-gradient(to right, #0f172a, #1e3a8a)',
  'linear-gradient(to right, #ea580c, #f43f5e)',
  'linear-gradient(to right, #064e3b, #047857)',
];

export default function ThemeCustomizer({ settings, onChange }) {
  const s = { ...DEFAULT_THEME_SETTINGS, ...settings };

  const update = (patch) => onChange({ ...s, ...patch });

  return (
    <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-4">
      <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Advanced Theme</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Mode</label>
          <select
            value={s.mode}
            onChange={(e) => update({ mode: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Font</label>
          <select
            value={s.fontFamily}
            onChange={(e) => update({ fontFamily: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            {Object.keys(FONT_FAMILIES).map((key) => (
              <option key={key} value={key}>{key}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Background Type</label>
        <div className="grid grid-cols-3 gap-2">
          {['color', 'gradient', 'image'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => update({ bgType: type })}
              className={`py-1.5 text-[10px] font-bold rounded-lg border capitalize ${
                s.bgType === type ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300' : 'border-slate-800 text-slate-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {s.bgType === 'color' && (
        <div className="flex items-center gap-2">
          <input type="color" value={s.bgColor} onChange={(e) => update({ bgColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer" />
          <span className="text-[11px] font-mono text-slate-400">{s.bgColor}</span>
        </div>
      )}

      {s.bgType === 'gradient' && (
        <div className="space-y-2">
          <input
            value={s.bgGradient}
            onChange={(e) => update({ bgGradient: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] font-mono"
          />
          <div className="flex flex-wrap gap-1.5">
            {GRADIENT_PRESETS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => update({ bgGradient: g })}
                className="w-8 h-8 rounded border border-slate-700"
                style={{ background: g }}
                title="Apply gradient"
              />
            ))}
          </div>
        </div>
      )}

      {s.bgType === 'image' && (
        <input
          value={s.bgImage}
          onChange={(e) => update({ bgImage: e.target.value })}
          placeholder="https://example.com/bg.jpg"
          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
        />
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Button Radius</label>
          <select
            value={s.buttonRadius}
            onChange={(e) => update({ buttonRadius: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            {BUTTON_RADIUS_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Profile Shape</label>
          <select
            value={s.avatarRadius}
            onChange={(e) => update({ avatarRadius: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            {AVATAR_RADIUS_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Button Style</label>
          <select
            value={s.buttonStyle}
            onChange={(e) => update({ buttonStyle: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            {BUTTON_STYLE_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-semibold text-slate-500 mb-1">Link Layout</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: 'stack', label: 'Stacked' },
            { key: 'free', label: 'Free position' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => update({ layoutMode: opt.key })}
              className={`py-1.5 text-[10px] font-bold rounded-lg border ${
                s.layoutMode === opt.key
                  ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                  : 'border-slate-800 text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {s.layoutMode === 'free' && (
          <p className="text-[10px] text-slate-500 mt-1.5">
            Drag link buttons in the live preview on the right, then save your profile.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <input type="color" value={s.buttonColor || '#000000'} onChange={(e) => update({ buttonColor: e.target.value })} className="w-7 h-7 rounded cursor-pointer" />
          <span className="text-[10px] text-slate-500">Button Color</span>
        </div>
        <div className="flex items-center gap-2">
          <input type="color" value={s.buttonTextColor || '#ffffff'} onChange={(e) => update({ buttonTextColor: e.target.value })} className="w-7 h-7 rounded cursor-pointer" />
          <span className="text-[10px] text-slate-500">Button Text</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Animation</label>
          <select
            value={s.animation}
            onChange={(e) => update({ animation: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            {ANIMATION_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer mt-5">
          <input
            type="checkbox"
            checked={s.shadow}
            onChange={(e) => update({ shadow: e.target.checked })}
            className="rounded"
          />
          Button Shadow
        </label>
      </div>
    </div>
  );
}
