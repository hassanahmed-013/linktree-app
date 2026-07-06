import type { BlockType, BlockPropsMap } from '../types/blocks';
import type { BlockStyles } from '../types/theme';
import type { LucideIcon } from 'lucide-react';
import {
  User,
  Type,
  MousePointerClick,
  Image,
  Video,
  Share2,
  Music,
  Youtube,
  Minus,
  ShoppingBag,
  Mail,
} from 'lucide-react';

export interface BlockDefinition<T extends BlockType = BlockType> {
  type: T;
  label: string;
  description: string;
  icon: LucideIcon;
  category: 'content' | 'media' | 'social' | 'commerce' | 'layout';
  defaultProps: BlockPropsMap[T];
  defaultStyles: BlockStyles;
  /** Default canvas size when dropped */
  defaultSize: { width: number; height: number };
  /** Phase 2: lazy component import path */
  componentPath?: string;
}

const baseStyles: BlockStyles = {
  opacity: 1,
  spacing: { paddingTop: 8, paddingRight: 8, paddingBottom: 8, paddingLeft: 8 },
};

/**
 * Central registry — add new block types here.
 * Renderers are wired in Phase 2 via `componentPath` lazy imports.
 */
export const BLOCK_REGISTRY: { [K in BlockType]: BlockDefinition<K> } = {
  profile: {
    type: 'profile',
    label: 'Profile',
    description: 'Avatar, name, and bio header',
    icon: User,
    category: 'content',
    defaultProps: { showAvatar: true, showBio: true, showUsername: true, avatarSize: 96 },
    defaultStyles: { ...baseStyles, spacing: { paddingTop: 16, paddingBottom: 16 } },
    defaultSize: { width: 320, height: 200 },
  },
  text: {
    type: 'text',
    label: 'Text',
    description: 'Headings and paragraphs',
    icon: Type,
    category: 'content',
    defaultProps: { content: 'Add your text here', tag: 'p', align: 'center' },
    defaultStyles: baseStyles,
    defaultSize: { width: 300, height: 48 },
  },
  button: {
    type: 'button',
    label: 'Button',
    description: 'Call-to-action link button',
    icon: MousePointerClick,
    category: 'content',
    defaultProps: { label: 'Click me', url: 'https://', openInNewTab: true },
    defaultStyles: baseStyles,
    defaultSize: { width: 280, height: 52 },
  },
  image: {
    type: 'image',
    label: 'Image',
    description: 'Photo or graphic',
    icon: Image,
    category: 'media',
    defaultProps: { src: '', alt: 'Image', objectFit: 'cover' },
    defaultStyles: { ...baseStyles, border: { radius: { base: 12 } } },
    defaultSize: { width: 300, height: 180 },
  },
  video: {
    type: 'video',
    label: 'Video',
    description: 'Embedded or uploaded video',
    icon: Video,
    category: 'media',
    defaultProps: { url: '', autoplay: false, muted: true, loop: false },
    defaultStyles: { ...baseStyles, border: { radius: { base: 16 } } },
    defaultSize: { width: 320, height: 200 },
  },
  'social-icons': {
    type: 'social-icons',
    label: 'Social Icons',
    description: 'Row of social links',
    icon: Share2,
    category: 'social',
    defaultProps: { icons: [], size: 28, style: 'filled' },
    defaultStyles: baseStyles,
    defaultSize: { width: 280, height: 48 },
  },
  spotify: {
    type: 'spotify',
    label: 'Spotify',
    description: 'Spotify embed player',
    icon: Music,
    category: 'media',
    defaultProps: { embedUrl: '', height: 152 },
    defaultStyles: baseStyles,
    defaultSize: { width: 320, height: 152 },
  },
  youtube: {
    type: 'youtube',
    label: 'YouTube',
    description: 'YouTube video embed',
    icon: Youtube,
    category: 'media',
    defaultProps: { videoId: '', autoplay: false },
    defaultStyles: { ...baseStyles, border: { radius: { base: 12 } } },
    defaultSize: { width: 320, height: 180 },
  },
  divider: {
    type: 'divider',
    label: 'Divider',
    description: 'Section separator line',
    icon: Minus,
    category: 'layout',
    defaultProps: { style: 'solid', thickness: 1 },
    defaultStyles: baseStyles,
    defaultSize: { width: 280, height: 24 },
  },
  'product-card': {
    type: 'product-card',
    label: 'Product Card',
    description: 'Sell a product or service',
    icon: ShoppingBag,
    category: 'commerce',
    defaultProps: {
      title: 'Product name',
      description: 'Short description',
      price: '$29',
      imageUrl: '',
      ctaLabel: 'Buy now',
      ctaUrl: 'https://',
    },
    defaultStyles: { ...baseStyles, border: { radius: { base: 16 } } },
    defaultSize: { width: 300, height: 220 },
  },
  'contact-form': {
    type: 'contact-form',
    label: 'Contact Form',
    description: 'Collect messages from visitors',
    icon: Mail,
    category: 'content',
    defaultProps: {
      fields: ['name', 'email', 'message'],
      submitLabel: 'Send message',
      successMessage: 'Thanks! We will be in touch.',
    },
    defaultStyles: { ...baseStyles, border: { radius: { base: 16 } } },
    defaultSize: { width: 320, height: 280 },
  },
};

export const BLOCK_LIST = Object.values(BLOCK_REGISTRY);

export function getBlockDefinition<T extends BlockType>(type: T): BlockDefinition<T> {
  return BLOCK_REGISTRY[type];
}

export function getBlocksByCategory(category: BlockDefinition['category']) {
  return BLOCK_LIST.filter((b) => b.category === category);
}
