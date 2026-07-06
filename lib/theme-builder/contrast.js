const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function expandHex(hex) {
  const h = hex.replace('#', '');
  if (h.length === 3) {
    return h
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return h;
}

function hexToRgb(hex) {
  if (!HEX_RE.test(hex)) return null;
  const full = expandHex(hex);
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function relativeLuminance({ r, g, b }) {
  const channels = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** WCAG contrast ratio between two hex colors. Returns null if not computable. */
export function contrastRatio(foreground, background) {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * @param {number | null} ratio
 * @returns {'good' | 'ok' | 'poor' | 'unknown'}
 */
export function contrastLevel(ratio) {
  if (ratio == null) return 'unknown';
  if (ratio >= 4.5) return 'good';
  if (ratio >= 3) return 'ok';
  return 'poor';
}

export function contrastLabel(level) {
  if (level === 'good') return 'Good contrast';
  if (level === 'ok') return 'Acceptable contrast';
  if (level === 'poor') return 'Low contrast — hard to read';
  return 'Contrast unknown (use hex colors)';
}
