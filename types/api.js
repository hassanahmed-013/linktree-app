/**
 * @typedef {Object} ApiErrorResponse
 * @property {string} error
 * @property {Record<string, string[]>} [details]
 */

/**
 * @typedef {Object} TrackViewResponse
 * @property {boolean} success
 * @property {boolean} counted
 * @property {boolean} isUnique
 * @property {string|null} [reason]
 */

/**
 * @typedef {Object} TrackClickResponse
 * @property {boolean} success
 * @property {boolean} counted
 * @property {boolean} isUnique
 */

/**
 * @typedef {'daily' | 'weekly' | 'monthly'} ChartPeriod
 */

export {};
