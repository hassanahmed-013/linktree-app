export const EMBED_TYPES = ['youtube', 'spotify', 'tiktok', 'soundcloud', 'twitch', 'twitter'];

export const EMBED_LABELS = {
  youtube: 'YouTube',
  spotify: 'Spotify',
  tiktok: 'TikTok',
  soundcloud: 'SoundCloud',
  twitch: 'Twitch',
  twitter: 'X / Twitter',
};

export function isEmbedType(type) {
  return EMBED_TYPES.includes(type);
}

/** Iframe layout hints for previews and public profile. */
export const EMBED_FRAME_CONFIG = {
  youtube: { aspectVideo: true },
  spotify: { height: 152 },
  tiktok: { height: 580 },
  soundcloud: { height: 166 },
  twitch: { aspectVideo: true },
  twitter: { height: 420 },
};
