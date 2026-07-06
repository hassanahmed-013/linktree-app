'use client';

import TemplatePhonePreview from '../../components/marketing/TemplatePhonePreview';
import ApplyTemplateButton from '../../components/marketing/ApplyTemplateButton';
import { templateToGalleryPreset } from '../../lib/platform-templates';
import { LayoutTemplate } from 'lucide-react';

export default function TemplatesClient({ isLoggedIn, userIsPremium = false, initialTemplates = [] }) {
  const displayPresets = initialTemplates.map((tpl) => templateToGalleryPreset(tpl));

  return (
    <>
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-3">Templates</p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">Theme gallery</h1>
        <p className="text-slate-400 mt-4 text-lg leading-relaxed">
          Every theme is curated by our team. Pick a look and apply it to your profile in one click.
        </p>
      </div>

      {displayPresets.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 border border-dashed border-slate-700 rounded-3xl">
          <LayoutTemplate size={40} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-sm">No templates available yet. Check back soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayPresets.map((preset) => (
            <div
              key={preset.key}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col items-center text-center hover:border-purple-500/40 transition-colors"
            >
              <TemplatePhonePreview template={preset.preview} />
              <h2 className="font-bold text-white text-lg mt-5">{preset.name}</h2>
              <p className="text-slate-500 text-sm mt-1">{preset.tagline}</p>
              <div className="mt-5 w-full">
                <ApplyTemplateButton
                  themeKey={preset.key}
                  isLoggedIn={isLoggedIn}
                  isPremiumTemplate={preset.isPremium}
                  userIsPremium={userIsPremium}
                  className="w-full"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
