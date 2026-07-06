/** @typedef {'solid' | 'gradient'} BackgroundType */

/**
 * @param {{ type: BackgroundType, solid?: string, gradientFrom?: string, gradientTo?: string, gradientAngle?: number }} config
 */
export function compileBackground(config) {
  if (config?.type === 'gradient') {
    const from = config.gradientFrom || '#0f172a';
    const to = config.gradientTo || '#1e3a8a';
    const angle = Number(config.gradientAngle) || 135;
    return `linear-gradient(${angle}deg, ${from} 0%, ${to} 100%)`;
  }
  return config?.solid?.trim() || '#ffffff';
}

/**
 * Best-effort parse of stored CSS back into builder fields.
 * @param {string} css
 * @param {string} [backgroundType]
 * @param {object} [backgroundConfig]
 */
export function parseBackground(css, backgroundType, backgroundConfig) {
  if (backgroundConfig && typeof backgroundConfig === 'object' && Object.keys(backgroundConfig).length > 0) {
    return {
      type: backgroundConfig.type === 'gradient' ? 'gradient' : 'solid',
      solid: backgroundConfig.solid || '#ffffff',
      gradientFrom: backgroundConfig.gradientFrom || '#0f172a',
      gradientTo: backgroundConfig.gradientTo || '#1e3a8a',
      gradientAngle: Number(backgroundConfig.gradientAngle) || 135,
    };
  }

  const value = String(css || '').trim();
  if (backgroundType === 'gradient' || value.startsWith('linear-gradient')) {
    const match = value.match(
      /linear-gradient\(\s*(\d+)deg\s*,\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))\s*0%\s*,\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))\s*100%\s*\)/i
    );
    if (match) {
      return {
        type: 'gradient',
        gradientFrom: match[2],
        gradientTo: match[3],
        gradientAngle: Number(match[1]) || 135,
        solid: '#ffffff',
      };
    }
    return {
      type: 'gradient',
      gradientFrom: '#0f172a',
      gradientTo: '#1e3a8a',
      gradientAngle: 135,
      solid: '#ffffff',
    };
  }

  return {
    type: 'solid',
    solid: value || '#ffffff',
    gradientFrom: '#0f172a',
    gradientTo: '#1e3a8a',
    gradientAngle: 135,
  };
}

export function backgroundConfigFromForm(bg) {
  return {
    type: bg.type,
    solid: bg.solid,
    gradientFrom: bg.gradientFrom,
    gradientTo: bg.gradientTo,
    gradientAngle: bg.gradientAngle,
  };
}
