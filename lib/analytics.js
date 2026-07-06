import { createHash } from 'crypto';
import { TABLES } from './database/tables';

export const VISITOR_COOKIE_PREFIX = 'pv_';
export const VISITOR_DEDUP_HOURS = 24;

/** Build a stable cookie name per profile (safe for cookie headers). */
export function cookieNameForProfile(username) {
  const slug = username.toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 64);
  return `${VISITOR_COOKIE_PREFIX}${slug}`;
}

/** Extract client IP from common proxy headers. */
export function getClientIp(headerSource) {
  const forwarded = headerSource.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return (
    headerSource.get('x-real-ip') ||
    headerSource.get('cf-connecting-ip') ||
    headerSource.get('x-vercel-forwarded-for') ||
    '0.0.0.0'
  );
}

export function isPrefetchRequest(headerSource) {
  return (
    headerSource.get('x-middleware-prefetch') === '1' ||
    headerSource.get('purpose') === 'prefetch' ||
    headerSource.get('x-next-router-prefetch') === '1' ||
    headerSource.get('sec-purpose') === 'prefetch'
  );
}

export function getDeviceFromUserAgent(userAgent = '') {
  if (/tablet/i.test(userAgent)) return 'tablet';
  if (/mobile/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

/** Parse a simple browser name from the user-agent string. */
export function getBrowserFromUserAgent(userAgent = '') {
  const ua = userAgent;
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/Firefox\//i.test(ua)) return 'Firefox';
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
  if (/MSIE|Trident/i.test(ua)) return 'IE';
  return 'Other';
}

/** Sanitize referrer URL for storage (truncate, strip credentials). */
export function sanitizeReferrer(referrer) {
  if (!referrer || typeof referrer !== 'string') return null;
  const trimmed = referrer.trim().slice(0, 2048);
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return `${url.origin}${url.pathname}${url.search}`.slice(0, 2048);
  } catch {
    return trimmed.slice(0, 2048);
  }
}

/**
 * Hash IP + user agent + optional browser fingerprint + stable visitor id + username.
 * IP is hashed — never stored in plain text.
 */
export function createVisitorHash(ip, userAgent, fingerprint, username, visitorId = '') {
  const payload = [ip, userAgent, fingerprint || '', visitorId || '', username].join('|');
  return createHash('sha256').update(payload).digest('hex');
}

/** Detect common bots, crawlers, and headless fetchers. */
export function isBotUserAgent(userAgent = '') {
  if (!userAgent || userAgent.length < 5) return true;
  return /bot|crawler|spider|crawling|slurp|archiver|curl\/|wget\/|python-requests|go-http|java\/|headlesschrome|phantomjs|selenium|puppeteer|playwright|googlebot|bingbot|yandex|baiduspider|duckduckbot|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|preview|prerender|lighthouse|pagespeed|gtmetrix|uptimerobot|pingdom|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic/i.test(
    userAgent
  );
}

const dedupSince = () => {
  const since = new Date();
  since.setHours(since.getHours() - VISITOR_DEDUP_HOURS);
  return since.toISOString();
};

/** True if this visitor already generated a view in the last 24 hours. */
export async function hasRecentView(supabase, username, visitorHash) {
  const { data } = await supabase
    .from(TABLES.analyticsEvents)
    .select('id')
    .eq('username', username)
    .eq('visitor_hash', visitorHash)
    .eq('event_type', 'view')
    .gte('created_at', dedupSince())
    .limit(1)
    .maybeSingle();

  return !!data;
}

/** True if this visitor_hash has never been recorded for the profile. */
export async function isFirstTimeVisitor(supabase, username, visitorHash) {
  const { data } = await supabase
    .from(TABLES.analyticsEvents)
    .select('id')
    .eq('username', username)
    .eq('visitor_hash', visitorHash)
    .eq('event_type', 'view')
    .limit(1)
    .maybeSingle();

  return !data;
}

/** True if this visitor_hash has never clicked any link on the profile. */
export async function isFirstTimeClicker(supabase, username, visitorHash) {
  const { data } = await supabase
    .from(TABLES.analyticsEvents)
    .select('id')
    .eq('username', username)
    .eq('visitor_hash', visitorHash)
    .eq('event_type', 'click')
    .limit(1)
    .maybeSingle();

  return !data;
}

/**
 * Record a link click with full analytics metadata.
 * Total clicks increment on every event; unique clicks track first-time clickers.
 */
export async function trackLinkClick(supabase, options) {
  const {
    headers: headerSource,
    linkId,
    username,
    fingerprint,
    referrer,
  } = options;

  if (!linkId || !username) {
    return { counted: false, reason: 'invalid_input' };
  }

  if (isPrefetchRequest(headerSource)) {
    return { counted: false, reason: 'prefetch' };
  }

  const userAgent = headerSource.get('user-agent') || '';
  const country = headerSource.get('x-vercel-ip-country') || 'Unknown';
  const ip = getClientIp(headerSource);
  const visitorHash = createVisitorHash(ip, userAgent, fingerprint, username);
  const isUnique = await isFirstTimeClicker(supabase, username, visitorHash);
  const device = getDeviceFromUserAgent(userAgent);
  const browser = getBrowserFromUserAgent(userAgent);
  const headerReferrer = headerSource.get('referer') || headerSource.get('referrer');
  const storedReferrer = sanitizeReferrer(referrer || headerReferrer);

  const { data: profileRow } = await supabase
    .from(TABLES.profiles)
    .select('id')
    .eq('username', username)
    .maybeSingle();

  if (!profileRow?.id) {
    return { counted: false, reason: 'profile_not_found' };
  }

  const { error } = await supabase.from(TABLES.analyticsEvents).insert({
    link_id: linkId,
    profile_id: profileRow.id,
    username,
    event_type: 'click',
    device,
    country,
    country_code: country,
    browser,
    referrer: storedReferrer,
    visitor_hash: visitorHash,
    is_unique: isUnique,
  });

  if (error) {
    throw error;
  }

  return { counted: true, isUnique, visitorHash };
}

/**
 * Record a profile view with 24h deduplication via atomic DB RPC.
 * Only call from /api/track-view when a real browser opens /username.
 */
export async function trackProfileView(supabase, options) {
  const {
    headers: headerSource,
    username,
    fingerprint,
    visitorId,
    profileId,
    viewerUserId,
    cookieStore,
  } = options;

  if (!username || typeof username !== 'string') {
    return { counted: false, reason: 'invalid_username' };
  }

  if (isPrefetchRequest(headerSource)) {
    return { counted: false, reason: 'prefetch' };
  }

  const userAgent = headerSource.get('user-agent') || '';

  if (isBotUserAgent(userAgent)) {
    return { counted: false, reason: 'bot' };
  }

  if (viewerUserId && profileId && viewerUserId === profileId) {
    return { counted: false, reason: 'owner' };
  }

  const country = headerSource.get('x-vercel-ip-country') || 'Unknown';
  const ip = getClientIp(headerSource);
  const visitorHash = createVisitorHash(ip, userAgent, fingerprint, username, visitorId);
  const cookieName = cookieNameForProfile(username);

  const existingCookie = cookieStore.get(cookieName)?.value;
  if (existingCookie === visitorHash) {
    return { counted: false, reason: 'cookie_dedup', visitorHash };
  }

  const device = getDeviceFromUserAgent(userAgent);

  const { data, error } = await supabase.rpc('record_profile_view', {
    p_username: username,
    p_visitor_hash: visitorHash,
    p_device: device,
    p_country: country,
  });

  if (error) {
    const missingRpc =
      error.code === '42883' ||
      error.code === 'PGRST202' ||
      /record_profile_view/i.test(error.message || '');
    if (missingRpc) {
      return trackProfileViewDirect(supabase, {
        username,
        visitorHash,
        device,
        country,
        cookieName,
      });
    }
    throw error;
  }

  const result = data || {};

  if (!result.counted) {
    const shouldSetCookie =
      result.reason === 'recent_view' && result.visitor_hash;
    return {
      counted: false,
      reason: result.reason || 'deduped',
      visitorHash: result.visitor_hash || visitorHash,
      cookieName: shouldSetCookie ? cookieName : undefined,
      setCookie: shouldSetCookie,
    };
  }

  return {
    counted: true,
    isUnique: result.is_unique === true,
    visitorHash,
    cookieName,
    setCookie: true,
  };
}

/** Direct insert fallback when record_profile_view RPC is not migrated yet. */
async function trackProfileViewDirect(supabase, {
  username,
  visitorHash,
  device,
  country,
  cookieName,
}) {
  if (await hasRecentView(supabase, username, visitorHash)) {
    return {
      counted: false,
      reason: 'recent_view',
      visitorHash,
      cookieName,
      setCookie: true,
    };
  }

  const isUnique = await isFirstTimeVisitor(supabase, username, visitorHash);

  const { data: profileRow } = await supabase
    .from(TABLES.profiles)
    .select('id')
    .eq('username', username)
    .maybeSingle();

  if (!profileRow?.id) {
    return { counted: false, reason: 'profile_not_found' };
  }

  const { error } = await supabase.from(TABLES.analyticsEvents).insert({
    profile_id: profileRow.id,
    username,
    event_type: 'view',
    device,
    country,
    country_code: country,
    visitor_hash: visitorHash,
    is_unique: isUnique,
  });

  if (error) {
    throw error;
  }

  return {
    counted: true,
    isUnique,
    visitorHash,
    cookieName,
    setCookie: true,
  };
}

/** Aggregate view and click stats from analytics rows (e.g. dashboard 30-day window). */
export function aggregateViewStats(analyticsRows = []) {
  const views = analyticsRows.filter((e) => e.event_type === 'view');
  const clicks = analyticsRows.filter((e) => e.event_type === 'click');
  const uniqueVisitors = new Set(
    views.filter((v) => v.visitor_hash).map((v) => v.visitor_hash)
  ).size;
  const uniqueClickers = new Set(
    clicks.filter((c) => c.visitor_hash).map((c) => c.visitor_hash)
  ).size;

  return {
    totalViews: views.length,
    totalClicks: clicks.length,
    uniqueVisitors,
    uniqueClicks: uniqueClickers,
  };
}

/** Build daily view buckets for the last 30 days. */
export function buildDailyViewStats(analyticsRows = [], days = 30) {
  const statsMap = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    statsMap[d.toISOString().split('T')[0]] = 0;
  }

  analyticsRows.forEach((event) => {
    if (event.event_type === 'view' && event.created_at) {
      const dateStr = event.created_at.split('T')[0];
      if (dateStr in statsMap) {
        statsMap[dateStr]++;
      }
    }
  });

  return Object.entries(statsMap).map(([date, views]) => ({ date, views }));
}
