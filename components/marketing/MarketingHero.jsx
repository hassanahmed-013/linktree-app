import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function MarketingHero({
  eyebrow,
  title,
  description,
  cta,
  ctaHref = '/register',
  secondaryCta,
  secondaryHref,
  dark = false,
  stats,
}) {
  return (
    <div className={`relative rounded-[2rem] md:rounded-[2.5rem] overflow-hidden mb-14 md:mb-16 ${
      dark
        ? 'bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white'
        : 'bg-gradient-to-br from-white via-purple-50/30 to-lime-50/40 border border-slate-200/80 shadow-xl shadow-slate-900/5'
    }`}>
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-lime-400 rounded-full blur-3xl" />
      </div>

      <div className="relative px-8 py-12 md:px-14 md:py-16">
        {eyebrow && (
          <p className={`text-xs font-bold uppercase tracking-widest mb-4 ${
            dark ? 'text-purple-300' : 'text-purple-600'
          }`}>
            {eyebrow}
          </p>
        )}
        <h1 className={`text-3xl md:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.1] max-w-3xl ${
          dark ? 'text-white' : 'text-slate-900'
        }`}>
          {title}
        </h1>
        {description && (
          <p className={`mt-5 text-base md:text-lg leading-relaxed max-w-2xl ${
            dark ? 'text-slate-300' : 'text-slate-600'
          }`}>
            {description}
          </p>
        )}

        {(cta || secondaryCta) && (
          <div className="flex flex-wrap gap-3 mt-8">
            {cta && (
              <Link
                href={ctaHref}
                className={`inline-flex items-center gap-2 font-bold px-6 py-3 rounded-full btn-polish ${
                  dark
                    ? 'bg-white text-slate-900 hover:bg-slate-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {cta} <ArrowRight size={18} />
              </Link>
            )}
            {secondaryCta && (
              <Link
                href={secondaryHref || '#'}
                className={`inline-flex items-center gap-2 font-semibold px-6 py-3 rounded-full border btn-polish ${
                  dark
                    ? 'border-white/30 text-white hover:bg-white/10'
                    : 'border-slate-300 text-slate-700 hover:bg-white'
                }`}
              >
                {secondaryCta}
              </Link>
            )}
          </div>
        )}

        {stats && stats.length > 0 && (
          <div className={`flex flex-wrap gap-8 md:gap-12 mt-10 pt-8 border-t ${
            dark ? 'border-white/10' : 'border-slate-200/80'
          }`}>
            {stats.map((s) => (
              <div key={s.label}>
                <p className={`text-2xl md:text-3xl font-extrabold ${dark ? 'text-white' : 'text-slate-900'}`}>
                  {s.value}
                </p>
                <p className={`text-sm mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
