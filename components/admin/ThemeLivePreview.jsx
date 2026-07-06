'use client';

import TemplatePhonePreview from '../marketing/TemplatePhonePreview';
import { contrastLabel, contrastLevel, contrastRatio } from '../../lib/theme-builder/contrast';
import { borderRadiusStyle } from '../../lib/theme-builder/form-state';

function ContrastBadge({ ratio }) {
  const level = contrastLevel(ratio);
  const colors = {
    good: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    ok: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    poor: 'text-red-400 bg-red-500/10 border-red-500/20',
    unknown: 'text-slate-500 bg-slate-800 border-slate-700',
  };

  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${colors[level]}`}>
      {ratio != null ? `${ratio.toFixed(1)}:1 — ${contrastLabel(level)}` : contrastLabel(level)}
    </span>
  );
}

export default function ThemeLivePreview({ template, form }) {
  const bgSample = form.backgroundType === 'gradient' ? form.gradientFrom : form.solid;
  const textRatio = contrastRatio(form.textColor, bgSample);
  const buttonRatio = contrastRatio(form.buttonTextColor, form.buttonColor);

  const buttonStyle = form.isGlass
    ? {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        color: form.buttonTextColor,
        border: '1px solid rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(12px)',
        ...borderRadiusStyle(form.borderRadiusPx),
      }
    : form.isNeon
      ? {
          backgroundColor: '#000000',
          color: form.buttonTextColor || '#00ffcc',
          border: '2px solid #00ffcc',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.35)',
          ...borderRadiusStyle(form.borderRadiusPx),
        }
      : {
          backgroundColor: form.buttonColor,
          color: form.buttonTextColor,
          ...borderRadiusStyle(form.borderRadiusPx),
        };

  return (
    <div className="space-y-4">
      <div className="text-center space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Live Preview</p>
        <p className="text-[11px] text-slate-500">Updates instantly as you edit</p>
      </div>

      <div className="flex justify-center">
        <TemplatePhonePreview template={template} />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Button preview</p>
        <button type="button" className="w-full py-2.5 text-sm font-semibold transition-all" style={buttonStyle}>
          Visit Website
        </button>
        <div className="space-y-2 pt-1">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500">Text on background</span>
            <ContrastBadge ratio={textRatio} />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500">Button label on button</span>
            <ContrastBadge ratio={buttonRatio} />
          </div>
        </div>
      </div>
    </div>
  );
}
