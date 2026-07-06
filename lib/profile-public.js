import { sanitizeProfileFields } from './security/sanitize';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidPublicEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

/**
 * Strip public email from profile unless the user has explicitly enabled it.
 * Never includes auth account email — only the optional public_email field.
 */
export function sanitizePublicProfile(profile) {
  if (!profile) return profile;

  const sanitized = sanitizeProfileFields(profile);
  const enabled = sanitized.public_email_enabled === true;
  const email = typeof sanitized.public_email === 'string' ? sanitized.public_email.trim() : '';

  const { public_email_enabled, public_email, ...rest } = sanitized;

  return {
    ...rest,
    public_email: enabled && email && isValidPublicEmail(email) ? email : null,
  };
}
