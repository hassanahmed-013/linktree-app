import { getTheme } from './themes';

export const DEFAULT_THEME_SETTINGS = {
  mode: 'light',
  bgType: 'color',
  bgColor: '#ffffff',
  bgGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  bgImage: '',
  fontFamily: 'inter',
  buttonRadius: 'rounded-full',
  avatarRadius: 'rounded-full',
  buttonStyle: 'solid',
  buttonColor: '',
  buttonTextColor: '',
  shadow: true,
  animation: 'fade',
  layoutMode: 'stack',
  linkPositions: {},
};

export const FONT_FAMILIES = {
  inter: 'Inter, system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
};

export const BUTTON_RADIUS_OPTIONS = [
  { key: 'rounded-full', label: 'Pill' },
  { key: 'rounded-xl', label: 'Soft' },
  { key: 'rounded-none', label: 'Square' },
];

export const AVATAR_RADIUS_OPTIONS = [
  { key: 'rounded-full', label: 'Circle' },
  { key: 'rounded-2xl', label: 'Rounded' },
  { key: 'rounded-lg', label: 'Soft square' },
  { key: 'rounded-none', label: 'Square' },
];

/** Default % positions inside the free-layout canvas (x, y, w). */
export function ensureLinkPositions(linkIds, existing = {}) {
  const positions = { ...existing };
  linkIds.forEach((id, index) => {
    if (!positions[id]) {
      positions[id] = { x: 4, y: 6 + index * 14, w: 92 };
    }
  });
  Object.keys(positions).forEach((id) => {
    if (!linkIds.includes(id)) delete positions[id];
  });
  return positions;
}

export function getFreeLayoutMinHeight(linkPositions) {
  const values = Object.values(linkPositions || {});
  if (!values.length) return 220;
  const maxY = Math.max(...values.map((p) => (p.y || 0) + 12));
  return Math.max(220, Math.ceil((maxY / 100) * 400) + 48);
}

export const BUTTON_STYLE_OPTIONS = [
  { key: 'solid', label: 'Solid' },
  { key: 'outline', label: 'Outline' },
  { key: 'glass', label: 'Glass' },
];

export const ANIMATION_OPTIONS = [
  { key: 'none', label: 'None' },
  { key: 'fade', label: 'Fade' },
  { key: 'slide', label: 'Slide' },
];

export function parseThemeSettings(raw) {
  if (!raw) {
    return { ...DEFAULT_THEME_SETTINGS };
  }
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ...DEFAULT_THEME_SETTINGS };
    }
  }
  if (typeof parsed !== 'object') {
    return { ...DEFAULT_THEME_SETTINGS };
  }
  return { ...DEFAULT_THEME_SETTINGS, ...parsed };
}

function deriveTemplateColors(activeTemplate) {
  if (!activeTemplate) return null;

  let buttonBg = activeTemplate.button_color;
  let buttonText = activeTemplate.button_text_color;

  if (!buttonBg || !buttonText) {
    const derived = deriveButtonColorsFromText(activeTemplate.text_color);
    buttonBg = derived.button;
    buttonText = derived.buttonText;
  }

  return {
    bg: activeTemplate.background_css,
    text: activeTemplate.text_color,
    button: buttonBg,
    buttonText,
    glass: activeTemplate.is_glass === true,
    neon: activeTemplate.is_neon === true,
    button_class: activeTemplate.button_class,
  };
}

function deriveButtonColorsFromText(textColor) {
  if (textColor === '#111111' || textColor === '#000000') {
    return { button: '#000000', buttonText: '#ffffff' };
  }
  if (textColor === '#f1f5f9' || textColor === '#ffffff') {
    return { button: '#ffffff', buttonText: '#0f172a' };
  }
  return { button: '#7c3aed', buttonText: '#ffffff' };
}

/**
 * Resolve final profile appearance from theme string, template, custom colors, and theme_settings.
 */
export function resolveProfileAppearance({
  themeStr,
  activeTemplate = null,
  customColors = null,
  themeSettings = null,
  buttonStyle = 'rounded',
}) {
  const settings = parseThemeSettings(themeSettings);
  let base;

  if (customColors) {
    base = { ...customColors };
  } else if (activeTemplate) {
    base = deriveTemplateColors(activeTemplate) || getTheme(themeStr);
  } else {
    base = getTheme(themeStr);
  }

  let bg = base.bg;
  if (settings.bgType === 'color' && settings.bgColor) {
    bg = settings.bgColor;
  } else if (settings.bgType === 'gradient' && settings.bgGradient) {
    bg = settings.bgGradient;
  } else if (settings.bgType === 'image' && settings.bgImage) {
    bg = `url(${settings.bgImage}) center/cover no-repeat`;
  }

  const button = settings.buttonColor || base.button;
  const buttonText = settings.buttonTextColor || base.buttonText;

  const radiusMap = { rounded: 'rounded-full', soft: 'rounded-xl', square: 'rounded-none' };
  const buttonRadius = settings.buttonRadius || radiusMap[buttonStyle] || 'rounded-full';

  return {
    ...base,
    bg,
    text: base.text,
    button,
    buttonText,
    fontFamily: FONT_FAMILIES[settings.fontFamily] || FONT_FAMILIES.inter,
    buttonRadius,
    avatarRadius: settings.avatarRadius || 'rounded-full',
    buttonStyle: settings.buttonStyle,
    shadow: settings.shadow,
    animation: settings.animation,
    layoutMode: settings.layoutMode || 'stack',
    linkPositions: settings.linkPositions || {},
    mode: settings.mode,
    bgType: settings.bgType,
    bgImage: settings.bgType === 'image' ? settings.bgImage : '',
  };
}

export function getButtonAppearance(appearance, isFeatured = false) {
  const { button, buttonText, text, buttonStyle, shadow } = appearance;

  if (isFeatured) {
    return {
      border: `2px solid ${button}`,
      color: text,
      backgroundColor: `${button}1A`,
      boxShadow: shadow ? '0 4px 14px rgba(0,0,0,0.12)' : 'none',
    };
  }

  if (buttonStyle === 'outline') {
    return {
      border: `2px solid ${button}`,
      color: button,
      backgroundColor: 'transparent',
      boxShadow: shadow ? '0 4px 14px rgba(0,0,0,0.08)' : 'none',
    };
  }

  if (buttonStyle === 'glass' || appearance.glass) {
    return {
      backgroundColor: 'rgba(255, 255, 255, 0.08)',
      color: buttonText || '#ffffff',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      backdropFilter: 'blur(12px)',
      boxShadow: shadow ? '0 4px 14px rgba(0,0,0,0.15)' : 'none',
    };
  }

  if (appearance.neon) {
    return {
      backgroundColor: '#000000',
      color: buttonText || '#00ffcc',
      border: '2px solid #00ffcc',
      boxShadow: shadow ? '0 0 12px rgba(0, 255, 204, 0.4)' : 'none',
    };
  }

  return {
    backgroundColor: button,
    color: buttonText,
    boxShadow: shadow ? '0 4px 14px rgba(0,0,0,0.12)' : 'none',
  };
}
