import { trackProfileView, trackLinkClick } from '../lib/analytics';

/** Record a profile view via trusted server write client. */
export async function recordProfileView(writeClient, options) {
  return trackProfileView(writeClient, options);
}

/** Record a link click via trusted server write client. */
export async function recordLinkClick(writeClient, options) {
  return trackLinkClick(writeClient, options);
}
