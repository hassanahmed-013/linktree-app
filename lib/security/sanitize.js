const HTML_TAG_REGEX = /<[^>]*>/g;
const SCRIPT_REGEX = /javascript:/gi;
const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Strip HTML tags, control characters, and javascript: URIs from user text. */
export function sanitizeText(value, maxLength = 500) {
  if (value == null) return '';
  if (typeof value !== 'string') return '';

  return value
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(HTML_TAG_REGEX, '')
    .replace(SCRIPT_REGEX, '')
    .trim()
    .slice(0, maxLength);
}

/** Allow only http(s) URLs; returns empty string when invalid. */
export function sanitizeUrl(value, maxLength = 2048) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, maxLength);
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.toString();
  } catch {
    return '';
  }
}

/** Sanitize common profile fields before public display or persistence. */
export function sanitizeProfileFields(profile = {}) {
  return {
    ...profile,
    display_name: sanitizeText(profile.display_name, 80),
    bio: sanitizeText(profile.bio, 500),
    username: typeof profile.username === 'string' ? profile.username.toLowerCase().trim().slice(0, 30) : profile.username,
  };
}
