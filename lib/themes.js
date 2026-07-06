/** Minimal fallback for custom JSON themes only — presets live in platform_templates. */
export const DEFAULT_THEME = {
  bg: '#ffffff',
  text: '#111111',
  button: '#000000',
  buttonText: '#ffffff',
};

/** @deprecated Use platform_templates from database. Kept for custom JSON parsing only. */
export const THEMES = { default: DEFAULT_THEME };

export function getTheme(themeStr) {
  if (!themeStr) return DEFAULT_THEME;
  if (themeStr.trim().startsWith('{')) {
    try {
      return JSON.parse(themeStr);
    } catch {
      return DEFAULT_THEME;
    }
  }
  return DEFAULT_THEME;
}
