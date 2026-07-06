'use client';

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
          onChange={(e) => onChange(e.target.value)}
          maxLength={7}
          className="w-full bg-transparent border-0 text-xs font-mono text-white focus:outline-none uppercase"
        />
      </div>
    </div>
  );
}

export default function ThemeBackgroundPicker({ form, onChange }) {
  const set = (patch) => onChange({ ...form, ...patch });

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-slate-400">Background</label>
      <div className="flex gap-2">
        {[
          { id: 'solid', label: 'Solid' },
          { id: 'gradient', label: 'Gradient' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => set({ backgroundType: opt.id })}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              form.backgroundType === opt.id
                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {form.backgroundType === 'solid' ? (
        <ColorField label="Background color" value={form.solid} onChange={(solid) => set({ solid })} />
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <ColorField label="Color A" value={form.gradientFrom} onChange={(gradientFrom) => set({ gradientFrom })} />
            <ColorField label="Color B" value={form.gradientTo} onChange={(gradientTo) => set({ gradientTo })} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              Direction — {form.gradientAngle}°
            </label>
            <input
              type="range"
              min={0}
              max={360}
              value={form.gradientAngle}
              onChange={(e) => set({ gradientAngle: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}
