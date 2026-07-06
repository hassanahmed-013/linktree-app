export function extractYoutubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export function extractSpotifyEmbedUrl(url) {
  if (!url) return null;
  const regExp = /open\.spotify\.com\/(track|playlist|album|artist|episode|show)\/([a-zA-Z0-9]+)/;
  const match = url.match(regExp);
  if (match) {
    const type = match[1];
    const id = match[2];
    return `https://open.spotify.com/embed/${type}/${id}`;
  }
  return null;
}

export function extractTiktokVideoId(url) {
  if (!url) return null;
  const match =
    url.match(/tiktok\.com\/@[\w.]+\/video\/(\d+)/i) ||
    url.match(/tiktok\.com\/.*\/video\/(\d+)/i);
  return match ? match[1] : null;
}

export function extractTiktokEmbedUrl(url) {
  const id = extractTiktokVideoId(url);
  return id ? `https://www.tiktok.com/embed/v2/${id}` : null;
}

export function extractSoundcloudEmbedUrl(url) {
  if (!url || !/soundcloud\.com/i.test(url)) return null;
  const normalized = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
  return `https://w.soundcloud.com/player/?url=${encodeURIComponent(normalized)}&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true`;
}

export function extractTwitchEmbedUrl(url, parent = 'localhost') {
  if (!url) return null;

  let match = url.match(/clips\.twitch\.tv\/([\w-]+)/i);
  if (match) return `https://clips.twitch.tv/embed?clip=${match[1]}&parent=${parent}`;

  match = url.match(/twitch\.tv\/[\w]+\/clip\/([\w-]+)/i);
  if (match) return `https://clips.twitch.tv/embed?clip=${match[1]}&parent=${parent}`;

  match = url.match(/twitch\.tv\/videos\/(\d+)/i);
  if (match) return `https://player.twitch.tv/?video=v${match[1]}&parent=${parent}`;

  match = url.match(/twitch\.tv\/([\w]+)\/?(?:\?.*)?$/i);
  if (match) {
    const channel = match[1].toLowerCase();
    if (!['www', 'clips', 'videos', 'directory', 'p', 'settings'].includes(channel)) {
      return `https://player.twitch.tv/?channel=${match[1]}&parent=${parent}`;
    }
  }

  return null;
}

export function extractTwitterTweetId(url) {
  if (!url) return null;
  const match = url.match(/(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/i);
  return match ? match[1] : null;
}

export function extractTwitterEmbedUrl(url) {
  const id = extractTwitterTweetId(url);
  return id ? `https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=dark` : null;
}

export function getEmbedSrc(type, url, options = {}) {
  const parent = options.parent || 'localhost';

  switch (type) {
    case 'youtube': {
      const id = extractYoutubeId(url);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    case 'spotify':
      return extractSpotifyEmbedUrl(url);
    case 'tiktok':
      return extractTiktokEmbedUrl(url);
    case 'soundcloud':
      return extractSoundcloudEmbedUrl(url);
    case 'twitch':
      return extractTwitchEmbedUrl(url, parent);
    case 'twitter':
      return extractTwitterEmbedUrl(url);
    default:
      return null;
  }
}

export function validateEmbedUrl(type, url) {
  return !!getEmbedSrc(type, url, { parent: 'localhost' });
}
