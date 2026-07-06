export default function TemplatePhonePreview({ template, compact = false }) {
  const links = template.links?.slice(0, 4) || [];
  const radiusValue = template.border_radius || template.button_class || 'rounded-full';
  const usePxRadius = String(radiusValue).endsWith('px');
  const btnRadius = usePxRadius ? '' : radiusValue;
  const btnRadiusStyle = usePxRadius ? { borderRadius: radiusValue } : {};

  const isGlass =
    template.isGlass === true ||
    template.themeKey === 'glassmorphism' ||
    template.name?.toLowerCase().includes('glass') ||
    template.name?.toLowerCase().includes('frosted');

  const isNeon =
    template.isNeon === true ||
    template.themeKey === 'neon' ||
    template.name?.toLowerCase().includes('neon') ||
    template.name?.toLowerCase().includes('matrix');

  const buttonStyle = isGlass
    ? {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        color: '#ffffff',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(12px)',
        ...btnRadiusStyle,
      }
    : isNeon
      ? {
          backgroundColor: '#000000',
          color: template.buttonText || '#00ffcc',
          border: '2px solid #00ffcc',
          boxShadow: '0 0 8px rgba(0, 255, 204, 0.3)',
          ...btnRadiusStyle,
        }
      : {
          backgroundColor: template.button,
          color: template.buttonText,
          ...btnRadiusStyle,
        };

  return (
    <div
      className={`relative mx-auto overflow-hidden shadow-2xl ${compact ? 'w-full max-w-[200px] rounded-[2rem]' : 'w-full max-w-[240px] rounded-[2.5rem]'}`}
      style={{ background: template.bg }}
    >
      <div
        className={`${compact ? 'p-4 pt-8 pb-6' : 'p-5 pt-10 pb-8'} flex flex-col items-center text-center space-y-3`}
      >
        <div
          className={`${compact ? 'w-12 h-12' : 'w-14 h-14'} rounded-full flex items-center justify-center text-xs font-bold uppercase shrink-0`}
          style={{ backgroundColor: template.avatar || template.button, color: '#fff' }}
        >
          {template.displayName?.slice(0, 2) || 'LH'}
        </div>
        <div className="space-y-1 w-full">
          <p className={`font-bold ${compact ? 'text-xs' : 'text-sm'}`} style={{ color: template.text }}>
            {template.displayName}
          </p>
          <p
            className={`${compact ? 'text-[9px]' : 'text-[10px]'} leading-snug opacity-80 line-clamp-2`}
            style={{ color: template.text }}
          >
            {template.bio}
          </p>
        </div>
        <div className="w-full space-y-1.5 pt-1">
          {links.map((link) => (
            <div
              key={link}
              className={`w-full ${compact ? 'h-6 text-[8px]' : 'h-7 text-[9px]'} ${btnRadius} flex items-center justify-center font-semibold truncate px-2`}
              style={buttonStyle}
            >
              {link}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
