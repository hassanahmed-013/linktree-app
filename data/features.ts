import type { LucideIcon } from 'lucide-react';
import {
  Link,
  BarChart3,
  LayoutTemplate,
  Palette,
  ShieldCheck,
  QrCode,
  Share2,
  Mail,
  Settings2,
  Zap,
} from 'lucide-react';

export interface ProductFeature {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  badge: string;
  href: string;
  /** Optional footnote (e.g. Supabase Realtime attribution) */
  footnote?: string;
}

export const PRODUCT_FEATURES: ProductFeature[] = [
  {
    id: 'dynamic-links',
    icon: Link,
    title: 'Dynamic Links',
    description:
      'Create unlimited links, edit them instantly, reorder with drag & drop, and organize everything from one dashboard.',
    badge: 'Core Feature',
    href: '/dashboard#links',
  },
  {
    id: 'analytics',
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description:
      'Track profile views, unique visitors, link clicks, CTR, and engagement instantly using Supabase Realtime.',
    badge: 'Realtime',
    footnote: 'Powered by Supabase Realtime.',
    href: '/dashboard#analytics',
  },
  {
    id: 'templates',
    icon: LayoutTemplate,
    title: 'Professional Templates',
    description:
      'Choose from beautiful free and premium templates to customize your public profile.',
    badge: 'Premium',
    href: '/templates',
  },
  {
    id: 'theme',
    icon: Palette,
    title: 'Theme Customization',
    description:
      'Customize colors, gradients, fonts, buttons, backgrounds and layouts with live preview.',
    badge: 'Popular',
    href: '/dashboard#design',
  },
  {
    id: 'security',
    icon: ShieldCheck,
    title: 'Security & Moderation',
    description:
      'Advanced moderation, domain blacklist, spam protection, abuse detection and secure authentication.',
    badge: 'Secure',
    href: '/settings',
  },
  {
    id: 'qr-code',
    icon: QrCode,
    title: 'QR Code Sharing',
    description:
      'Generate and download QR codes for your profile to share anywhere instantly.',
    badge: 'New',
    href: '/dashboard',
  },
  {
    id: 'social',
    icon: Share2,
    title: 'Social Integrations',
    description:
      'Connect GitHub, LinkedIn, Instagram, YouTube, Discord, WhatsApp, Facebook, Twitter, TikTok and more.',
    badge: 'Popular',
    href: '/dashboard#social-links',
  },
  {
    id: 'contact',
    icon: Mail,
    title: 'Contact & Email',
    description:
      'Allow visitors to contact you directly using Email, WhatsApp or custom contact buttons.',
    badge: 'Business',
    href: '/settings#public-profile',
  },
  {
    id: 'admin',
    icon: Settings2,
    title: 'Admin Dashboard',
    description:
      'Powerful admin tools including user management, analytics, moderation, template management and premium control.',
    badge: 'Admin',
    href: '/admin-panel',
  },
  {
    id: 'performance',
    icon: Zap,
    title: 'Lightning Performance',
    description:
      'Built with Next.js and Supabase for instant loading, global delivery and real-time synchronization.',
    badge: 'Fast',
    href: '/products',
  },
];
