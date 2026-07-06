import type { ResponsiveValue, Breakpoint } from './editor';
import type { BlockStyles } from './theme';

/** All supported block types — extend this union when adding blocks. */
export type BlockType =
  | 'profile'
  | 'text'
  | 'button'
  | 'image'
  | 'video'
  | 'social-icons'
  | 'spotify'
  | 'youtube'
  | 'divider'
  | 'product-card'
  | 'contact-form';

export interface BlockLayout {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

export type BreakpointLayout = ResponsiveValue<BlockLayout>;

/** Type-specific content payloads */
export interface ProfileBlockProps {
  showAvatar: boolean;
  showBio: boolean;
  showUsername: boolean;
  avatarSize: number;
}

export interface TextBlockProps {
  content: string;
  tag: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  align: 'left' | 'center' | 'right';
}

export interface ButtonBlockProps {
  label: string;
  url: string;
  openInNewTab: boolean;
  icon?: string;
}

export interface ImageBlockProps {
  src: string;
  alt: string;
  objectFit: 'cover' | 'contain' | 'fill';
  linkUrl?: string;
}

export interface VideoBlockProps {
  url: string;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
}

export interface SocialIconsBlockProps {
  icons: Array<{ platform: string; url: string }>;
  size: number;
  style: 'filled' | 'outline' | 'minimal';
}

export interface SpotifyBlockProps {
  embedUrl: string;
  height: number;
}

export interface YouTubeBlockProps {
  videoId: string;
  autoplay: boolean;
}

export interface DividerBlockProps {
  style: 'solid' | 'dashed' | 'gradient';
  thickness: number;
}

export interface ProductCardBlockProps {
  title: string;
  description: string;
  price: string;
  imageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface ContactFormBlockProps {
  fields: Array<'name' | 'email' | 'message'>;
  submitLabel: string;
  successMessage: string;
}

/** Maps block type → props shape */
export interface BlockPropsMap {
  profile: ProfileBlockProps;
  text: TextBlockProps;
  button: ButtonBlockProps;
  image: ImageBlockProps;
  video: VideoBlockProps;
  'social-icons': SocialIconsBlockProps;
  spotify: SpotifyBlockProps;
  youtube: YouTubeBlockProps;
  divider: DividerBlockProps;
  'product-card': ProductCardBlockProps;
  'contact-form': ContactFormBlockProps;
}

export interface PageBlock<T extends BlockType = BlockType> {
  id: string;
  type: T;
  order: number;
  layout: BreakpointLayout;
  styles: BlockStyles;
  props: BlockPropsMap[T];
  locked?: boolean;
  hidden?: Partial<Record<Breakpoint, boolean>>;
}

export type AnyPageBlock = {
  [K in BlockType]: PageBlock<K>;
}[BlockType];
