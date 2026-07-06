export default function MarketingBackground({ variant = 'light' }) {
  const isDark = variant === 'dark';

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div
        className={`absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full blur-3xl opacity-40 ${
          isDark ? 'bg-purple-900/30' : 'bg-purple-200/60'
        }`}
      />
      <div
        className={`absolute top-1/3 -left-32 w-[400px] h-[400px] rounded-full blur-3xl opacity-30 ${
          isDark ? 'bg-indigo-900/20' : 'bg-lime-200/50'
        }`}
      />
      <div
        className={`absolute bottom-0 right-1/4 w-[350px] h-[350px] rounded-full blur-3xl opacity-25 ${
          isDark ? 'bg-rose-900/20' : 'bg-amber-100/80'
        }`}
      />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `radial-gradient(${isDark ? '#334155' : '#cbd5e1'} 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}
