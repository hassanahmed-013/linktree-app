import {
  Github,
  Linkedin,
  Instagram,
  Twitter,
  Youtube,
  Facebook,
  Globe,
  FileText,
  MessageCircle,
  MessageSquare,
  BookOpen,
  Palette,
  Circle,
  Music,
  Music2,
  Send,
  Link2,
  Mail,
  ExternalLink,
} from 'lucide-react';

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  twitter: Twitter,
  youtube: Youtube,
  facebook: Facebook,
  globe: Globe,
  'file-text': FileText,
  'message-circle': MessageCircle,
  'message-square': MessageSquare,
  'book-open': BookOpen,
  palette: Palette,
  circle: Circle,
  music: Music,
  'music-2': Music2,
  send: Send,
  link: Link2,
  mail: Mail,
  'external-link': ExternalLink,
};

export function getLinkIconComponent(iconName) {
  if (!iconName) return Link2;
  return ICON_MAP[iconName.toLowerCase()] || Link2;
}

export default function LinkIcon({ name, size = 16, className = '', style }) {
  const Icon = getLinkIconComponent(name);
  return <Icon size={size} className={className} style={style} />;
}
