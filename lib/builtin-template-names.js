/** Names inserted by migration 014 — hidden from users until admin removes them. */
export const BUILTIN_TEMPLATE_NAMES = [
  'Minimalist Pearl',
  'Midnight Velvet',
  'Amber Sunset',
  'Emerald Forest',
  'Ocean Sapphire',
  'Blush Creator',
  'Linktree Dark',
  'Frosted Glass',
  'Neon Pulse',
  'Royal Violet',
];

export function isBuiltinTemplate(name) {
  if (!name || typeof name !== 'string') return false;
  return BUILTIN_TEMPLATE_NAMES.includes(name.trim());
}

export function filterUserFacingTemplates(templates) {
  if (!Array.isArray(templates)) return [];
  return templates.filter((t) => t?.name && !isBuiltinTemplate(t.name));
}
