'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { TEMPLATE_CATEGORIES, TEMPLATES } from '../../lib/marketing-data';
import TemplatePhonePreview from './TemplatePhonePreview';
import ApplyTemplateButton from './ApplyTemplateButton';

export default function TemplatesPageClient({ isLoggedIn }) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All templates';
  const [category, setCategory] = useState(
    TEMPLATE_CATEGORIES.includes(initialCategory) ? initialCategory : 'All templates'
  );

  useEffect(() => {
    const param = searchParams.get('category');
    if (param && TEMPLATE_CATEGORIES.includes(param)) {
      setCategory(param);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (category === 'All templates') return TEMPLATES;
    return TEMPLATES.filter((t) => t.category === category);
  }, [category]);

  return (
    <div className="flex flex-col lg:flex-row gap-10">
      <aside className="lg:w-64 shrink-0">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">
          Browse by category
        </p>
        <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 lg:sticky lg:top-28">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 btn-polish ${
                category === cat
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-purple-200 hover:shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1">
        <div className="flex items-center justify-between mb-8">
          <p className="text-sm text-slate-500">
            <span className="font-bold text-slate-900">{filtered.length}</span> template{filtered.length === 1 ? '' : 's'}
            {category !== 'All templates' && (
              <span> in <span className="text-purple-600 font-semibold">{category}</span></span>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filtered.map((template, i) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              className="group bg-white border border-slate-200/80 rounded-[1.75rem] p-6 flex flex-col items-center text-center hover:shadow-2xl hover:shadow-purple-900/8 hover:border-purple-200/80 transition-all duration-300"
            >
              <div className="group-hover:scale-[1.03] transition-transform duration-300">
                <TemplatePhonePreview template={template} />
              </div>
              <div className="space-y-1 mt-5 w-full">
                <h3 className="font-bold text-slate-900 text-lg">{template.name}</h3>
                <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">{template.category}</p>
              </div>
              <div className="mt-4 w-full">
                <ApplyTemplateButton themeKey={template.themeKey} isLoggedIn={isLoggedIn} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
