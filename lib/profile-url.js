/** Build public profile URL using site env or current origin. */
export function getProfileUrl(username) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || '';
  if (base) {
    return `${base.replace(/\/$/, '')}/${username}`;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/${username}`;
  }
  return `/${username}`;
}

export function isLikelyLocalUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return (
    url.includes('://localhost') ||
    url.includes('://127.0.0.1') ||
    url.includes('://0.0.0.0')
  );
}
