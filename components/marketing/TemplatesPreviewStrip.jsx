import Link from 'next/link';
import TemplatePhonePreview from './TemplatePhonePreview';
import ApplyTemplateButton from './ApplyTemplateButton';
import { templateToPreview } from '../../lib/platform-templates';
import { LayoutTemplate } from 'lucide-react';

export default function TemplatesPreviewStrip({ isLoggedIn, userIsPremium = false, initialTemplates = [] }) {
  const preview = initialTemplates.slice(0, 3).map((tpl) => templateToPreview(tpl));

  return (
    <section id="templates" className="bg-slate-900 border-t border-slate-800 py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div className="space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">
              Templates for every creator
            </h2>
            <p className="text-slate-400 text-sm md:text-base max-w-xl">
              Admin-curated themes with live previews. Apply any template to your profile in one click.
            </p>
          </div>
          <Link
            href="/templates"
            className="text-sm font-semibold text-purple-400 hover:text-purple-300 border border-purple-500/40 px-5 py-2.5 rounded-full transition-all shrink-0"
          >
            View all templates →
          </Link>
        </div>

        {preview.length === 0 ? (
          <div className="text-center py-16 bg-slate-950 border border-dashed border-slate-800 rounded-3xl">
            <LayoutTemplate size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500 text-sm">Templates will appear here once added in the admin panel.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {preview.map((template) => (
              <div
                key={template.id}
                className="bg-slate-950 border border-slate-800 rounded-3xl p-6 flex flex-col items-center space-y-4"
              >
                <TemplatePhonePreview template={template} compact />
                <h3 className="font-bold text-white">{template.name}</h3>
                <ApplyTemplateButton
                  themeKey={template.themeKey}
                  isLoggedIn={isLoggedIn}
                  isPremiumTemplate={template.isPremium}
                  userIsPremium={userIsPremium}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
