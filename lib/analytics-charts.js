/** @typedef {'daily' | 'weekly' | 'monthly'} ChartPeriod */

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDayKey(date) {
  return date.toISOString().split('T')[0];
}

function formatWeekKey(date) {
  return formatDayKey(startOfWeek(date));
}

function formatMonthKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function labelForKey(key, period) {
  if (period === 'daily') {
    const d = new Date(`${key}T00:00:00`);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  if (period === 'weekly') {
    const d = new Date(`${key}T00:00:00`);
    return `Wk ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  }
  const [y, m] = key.split('-');
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
}

function bucketKeys(period) {
  const keys = [];
  const now = new Date();

  if (period === 'daily') {
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      keys.push(formatDayKey(d));
    }
    return keys;
  }

  if (period === 'weekly') {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      keys.push(formatWeekKey(d));
    }
    return keys;
  }

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(formatMonthKey(d));
  }
  return keys;
}

function eventBucketKey(createdAt, period) {
  const d = new Date(createdAt);
  if (period === 'daily') return formatDayKey(d);
  if (period === 'weekly') return formatWeekKey(d);
  return formatMonthKey(d);
}

/**
 * Build time-series chart rows for views, unique visitors, clicks, and CTR.
 */
export function buildAnalyticsTimeSeries(analyticsRows = [], period = 'daily') {
  const keys = bucketKeys(period);
  const buckets = Object.fromEntries(
    keys.map((key) => [key, { views: 0, clicks: 0, visitorHashes: new Set(), clickerHashes: new Set() }])
  );

  (analyticsRows || []).forEach((event) => {
    if (!event.created_at) return;
    const key = eventBucketKey(event.created_at, period);
    if (!(key in buckets)) return;

    if (event.event_type === 'view') {
      buckets[key].views += 1;
      if (event.visitor_hash) buckets[key].visitorHashes.add(event.visitor_hash);
    }
    if (event.event_type === 'click') {
      buckets[key].clicks += 1;
      if (event.visitor_hash) buckets[key].clickerHashes.add(event.visitor_hash);
    }
  });

  return keys.map((key) => {
    const b = buckets[key];
    const uniqueVisitors = b.visitorHashes.size;
    const ctr = b.views > 0 ? Number(((b.clicks / b.views) * 100).toFixed(2)) : 0;
    return {
      key,
      label: labelForKey(key, period),
      views: b.views,
      uniqueVisitors,
      clicks: b.clicks,
      ctr,
    };
  });
}

function periodStartDate(period) {
  const now = new Date();
  if (period === 'daily') {
    const d = new Date(now);
    d.setDate(d.getDate() - 29);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  if (period === 'weekly') {
    const d = new Date(now);
    d.setDate(d.getDate() - 11 * 7);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  return new Date(now.getFullYear(), now.getMonth() - 11, 1);
}

function eventsInPeriod(analyticsRows, period) {
  const start = periodStartDate(period);
  return (analyticsRows || []).filter((e) => e.created_at && new Date(e.created_at) >= start);
}

export function computePeriodTotals(analyticsRows = [], period = 'daily') {
  const series = buildAnalyticsTimeSeries(analyticsRows, period);
  const views = series.reduce((s, r) => s + r.views, 0);
  const clicks = series.reduce((s, r) => s + r.clicks, 0);
  const inPeriod = eventsInPeriod(analyticsRows, period);
  const uniqueVisitors = new Set(
    inPeriod.filter((e) => e.event_type === 'view' && e.visitor_hash).map((e) => e.visitor_hash)
  ).size;
  const ctr = views > 0 ? Number(((clicks / views) * 100).toFixed(2)) : 0;
  return { views, clicks, uniqueVisitors, ctr };
}

export function computeCTR(views, clicks) {
  if (!views) return 0;
  return Number(((clicks / views) * 100).toFixed(2));
}
