export const LINK_CATEGORIES = [
  'general',
  'social',
  'professional',
  'media',
  'commerce',
];

export function formatLinkUrl(url) {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** Whether a link should appear on the public profile right now. */
export function isLinkPubliclyVisible(link, now = new Date()) {
  if (!link?.is_active) return false;

  const ts = now.getTime();

  if (link.expires_at) {
    const expires = new Date(link.expires_at).getTime();
    if (!Number.isNaN(expires) && expires < ts) return false;
  }

  if (link.schedule_start) {
    const start = new Date(link.schedule_start).getTime();
    if (!Number.isNaN(start) && start > ts) return false;
  }

  if (link.schedule_end) {
    const end = new Date(link.schedule_end).getTime();
    if (!Number.isNaN(end) && end < ts) return false;
  }

  return true;
}

export function filterPublicLinks(links, now = new Date()) {
  return (links || []).filter((link) => isLinkPubliclyVisible(link, now));
}

export function buildLinkInsertPayload(profileId, fields, order) {
  return {
    profile_id: profileId,
    title: fields.title?.trim(),
    url: formatLinkUrl(fields.url),
    type: fields.is_featured ? 'featured' : (fields.type || 'link'),
    icon: fields.icon || null,
    category: fields.category || 'general',
    is_featured: !!fields.is_featured,
    open_new_tab: fields.open_new_tab !== false,
    is_active: fields.is_active !== false,
    schedule_start: fields.schedule_start || null,
    schedule_end: fields.schedule_end || null,
    expires_at: fields.expires_at || null,
    order,
  };
}

export function buildLinkUpdatePayload(fields) {
  const payload = {
    title: fields.title?.trim(),
    url: formatLinkUrl(fields.url),
    type: fields.is_featured ? 'featured' : (fields.type || 'link'),
    icon: fields.icon || null,
    category: fields.category || 'general',
    is_featured: !!fields.is_featured,
    open_new_tab: fields.open_new_tab !== false,
    is_active: fields.is_active !== false,
    schedule_start: fields.schedule_start || null,
    schedule_end: fields.schedule_end || null,
    expires_at: fields.expires_at || null,
  };
  return payload;
}

/** Convert DB link row to edit form state. */
export function linkToFormState(link) {
  return {
    title: link.title || '',
    url: link.url || '',
    type: link.type === 'featured' ? 'link' : (link.type || 'link'),
    icon: link.icon || '',
    category: link.category || 'general',
    is_featured: link.is_featured || link.type === 'featured',
    open_new_tab: link.open_new_tab !== false,
    is_active: link.is_active !== false,
    schedule_start: link.schedule_start ? link.schedule_start.slice(0, 16) : '',
    schedule_end: link.schedule_end ? link.schedule_end.slice(0, 16) : '',
    expires_at: link.expires_at ? link.expires_at.slice(0, 16) : '',
  };
}

export function toIsoOrNull(datetimeLocal) {
  if (!datetimeLocal) return null;
  const d = new Date(datetimeLocal);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
