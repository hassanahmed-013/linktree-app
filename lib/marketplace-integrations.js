import { Youtube, Music, Music2, Radio, Twitter } from 'lucide-react';
import {
  extractYoutubeId,
  extractSpotifyEmbedUrl,
  extractTiktokEmbedUrl,
  extractSoundcloudEmbedUrl,
  extractTwitchEmbedUrl,
  extractTwitterEmbedUrl,
} from './utils';

function twitchParent() {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }
  return 'localhost';
}

export const EMBED_INTEGRATIONS = [
  {
    id: 'youtube',
    type: 'youtube',
    title: 'YouTube Video Embeds',
    description:
      'Display your latest videos or live streams directly on your profile. Visitors can watch without leaving your page.',
    icon: Youtube,
    placeholder: 'https://www.youtube.com/watch?v=...',
    defaultTitle: 'My YouTube Video',
    invalidMessage: 'Paste a valid YouTube video or Shorts URL.',
    validate: (url) => !!extractYoutubeId(url),
    getPreview: (url) => {
      const id = extractYoutubeId(url);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    },
    bullets: [
      'Standard videos and Shorts URLs',
      'Responsive 16:9 player on your profile',
      'Updates on your page instantly after you add',
    ],
    cardGradient: 'from-slate-900 to-slate-950 border-slate-800',
    borderHover: 'hover:border-red-500/30',
    glowColor: '#ef4444',
    iconBg: 'bg-red-500/10',
    iconColor: 'text-red-500',
    badgeClass: 'border-red-500/30 text-red-300 bg-red-500/10',
    buttonClass: 'bg-red-600 hover:bg-red-500 text-white',
  },
  {
    id: 'spotify',
    type: 'spotify',
    title: 'Spotify Playlist Embeds',
    description:
      'Promote tracks, albums, playlists, or podcasts. Visitors listen in the official Spotify player on your profile.',
    icon: Music,
    placeholder: 'https://open.spotify.com/playlist/...',
    defaultTitle: 'My Spotify Playlist',
    invalidMessage: 'Paste a valid Spotify track, album, playlist, or artist URL.',
    validate: (url) => !!extractSpotifyEmbedUrl(url),
    getPreview: (url) => extractSpotifyEmbedUrl(url),
    bullets: [
      'Track, album, playlist, and artist links',
      'Official interactive Spotify widget',
      'Great for musicians and podcasters',
    ],
    cardGradient: 'from-slate-900 to-slate-950 border-slate-800',
    borderHover: 'hover:border-emerald-500/30',
    glowColor: '#10b981',
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    badgeClass: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
  },
  {
    id: 'tiktok',
    type: 'tiktok',
    title: 'TikTok Video Embeds',
    description:
      'Show your TikTok videos inline on your profile. Perfect for creators who want visitors to watch Shorts without leaving your page.',
    icon: Music2,
    placeholder: 'https://www.tiktok.com/@user/video/...',
    defaultTitle: 'My TikTok Video',
    invalidMessage: 'Paste a valid TikTok video URL.',
    validate: (url) => !!extractTiktokEmbedUrl(url),
    getPreview: (url) => extractTiktokEmbedUrl(url),
    bullets: [
      'Official TikTok embed player',
      'Great for Shorts and viral clips',
      'Adds instantly to your public profile',
    ],
    cardGradient: 'from-slate-900 to-slate-950 border-slate-800',
    borderHover: 'hover:border-cyan-500/30',
    glowColor: '#06b6d4',
    iconBg: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
    badgeClass: 'border-cyan-500/30 text-cyan-300 bg-cyan-500/10',
    buttonClass: 'bg-cyan-600 hover:bg-cyan-500 text-white',
  },
  {
    id: 'soundcloud',
    type: 'soundcloud',
    title: 'SoundCloud Track Embeds',
    description:
      'Embed tracks and playlists with the official SoundCloud player. Let fans listen directly on your link page.',
    icon: Music2,
    placeholder: 'https://soundcloud.com/artist/track',
    defaultTitle: 'My SoundCloud Track',
    invalidMessage: 'Paste a valid SoundCloud track or playlist URL.',
    validate: (url) => !!extractSoundcloudEmbedUrl(url),
    getPreview: (url) => extractSoundcloudEmbedUrl(url),
    bullets: [
      'Tracks and playlists supported',
      'Interactive waveform player',
      'Ideal for musicians and DJs',
    ],
    cardGradient: 'from-slate-900 to-slate-950 border-slate-800',
    borderHover: 'hover:border-orange-500/30',
    glowColor: '#f97316',
    iconBg: 'bg-orange-500/10',
    iconColor: 'text-orange-400',
    badgeClass: 'border-orange-500/30 text-orange-300 bg-orange-500/10',
    buttonClass: 'bg-orange-600 hover:bg-orange-500 text-white',
  },
  {
    id: 'twitch',
    type: 'twitch',
    title: 'Twitch Clip & Stream Embeds',
    description:
      'Embed Twitch clips, VODs, or your live channel. Streamers can showcase highlights right on their bio page.',
    icon: Radio,
    placeholder: 'https://www.twitch.tv/...',
    defaultTitle: 'My Twitch Clip',
    invalidMessage: 'Paste a valid Twitch clip, video, or channel URL.',
    validate: (url) => !!extractTwitchEmbedUrl(url, twitchParent()),
    getPreview: (url) => extractTwitchEmbedUrl(url, twitchParent()),
    bullets: [
      'Clips, videos, and live channels',
      'Official Twitch player embed',
      'Built for gamers and streamers',
    ],
    cardGradient: 'from-slate-900 to-slate-950 border-slate-800',
    borderHover: 'hover:border-purple-500/30',
    glowColor: '#a855f7',
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-400',
    badgeClass: 'border-purple-500/30 text-purple-300 bg-purple-500/10',
    buttonClass: 'bg-purple-600 hover:bg-purple-500 text-white',
  },
  {
    id: 'twitter',
    type: 'twitter',
    title: 'X / Twitter Post Embeds',
    description:
      'Embed a tweet or thread on your profile. Share announcements, launches, or viral posts inline.',
    icon: Twitter,
    placeholder: 'https://x.com/user/status/...',
    defaultTitle: 'My Tweet',
    invalidMessage: 'Paste a valid X or Twitter post URL.',
    validate: (url) => !!extractTwitterEmbedUrl(url),
    getPreview: (url) => extractTwitterEmbedUrl(url),
    bullets: [
      'Single tweet embeds',
      'Works with x.com and twitter.com links',
      'Keeps visitors on your page',
    ],
    cardGradient: 'from-slate-900 to-slate-950 border-slate-800',
    borderHover: 'hover:border-sky-500/30',
    glowColor: '#0ea5e9',
    iconBg: 'bg-sky-500/10',
    iconColor: 'text-sky-400',
    badgeClass: 'border-sky-500/30 text-sky-300 bg-sky-500/10',
    buttonClass: 'bg-sky-600 hover:bg-sky-500 text-white',
  },
];
