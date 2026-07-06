/**
 * Client-side analytics helpers: fingerprint + persistent visitor id + local dedup.
 */

export const VISITOR_ID_STORAGE_KEY = 'lh_visitor_id';
export const LOCAL_VIEW_PREFIX = 'lh_pv_';
export const LOCAL_VIEW_TTL_MS = 24 * 60 * 60 * 1000;
/** Minimum time page must stay visible before counting a view */
export const MIN_VISIBLE_MS = 2000;

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Stable per-browser visitor id (stored in localStorage). */
export function getOrCreateVisitorId() {
  if (typeof window === 'undefined') return '';

  let id = safeStorageGet(VISITOR_ID_STORAGE_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    safeStorageSet(VISITOR_ID_STORAGE_KEY, id);
  }
  return id;
}

/**
 * Lightweight browser fingerprint for view deduplication.
 * Combined server-side with IP + visitor id into visitor_hash.
 */
export function generateBrowserFingerprint() {
  if (typeof window === 'undefined') return '';

  const parts = [
    navigator.language || '',
    screen.width,
    screen.height,
    screen.colorDepth,
    Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    navigator.hardwareConcurrency || 0,
    navigator.maxTouchPoints || 0,
  ];

  return parts.join('|');
}

/** True if this browser already counted a view for username in the last 24h. */
export function hasRecentLocalView(username) {
  if (typeof window === 'undefined' || !username) return false;

  const raw = safeStorageGet(`${LOCAL_VIEW_PREFIX}${username}`);
  if (!raw) return false;

  try {
    const { at } = JSON.parse(raw);
    return typeof at === 'number' && Date.now() - at < LOCAL_VIEW_TTL_MS;
  } catch {
    return false;
  }
}

/** Mark username as viewed locally for 24h dedup (after server confirms count). */
export function markRecentLocalView(username) {
  if (!username) return;
  safeStorageSet(
    `${LOCAL_VIEW_PREFIX}${username}`,
    JSON.stringify({ at: Date.now() })
  );
}
