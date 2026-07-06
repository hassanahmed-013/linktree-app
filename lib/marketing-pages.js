export const PRODUCT_FEATURES = [
  {
    icon: 'link',
    title: 'Link-in-bio page',
    description: 'One beautiful page for every link you share — socials, videos, stores, and more.',
  },
  {
    icon: 'share',
    title: 'Social icons',
    description: 'Display Instagram, YouTube, LinkedIn, and other platforms in a clean icon row.',
  },
  {
    icon: 'chart',
    title: 'Click analytics',
    description: 'Track profile views and link clicks so you know what your audience loves.',
  },
  {
    icon: 'palette',
    title: 'Custom themes',
    description: 'Pick from polished presets or customize button styles to match your brand.',
  },
  {
    icon: 'qr',
    title: 'QR code sharing',
    description: 'Bridge offline and online — share your page with a scannable QR code.',
  },
];

export const LEARN_GUIDES = [
  {
    id: 'first-link',
    title: 'How to add your first link',
    summary: 'Set up your profile and publish your first link in minutes.',
    content:
      'Sign up for a free account, open your dashboard, and use the Add Link form. Give your link a title, paste the URL, and hit save. Toggle it on to make it visible on your public page. Share your LinkHub URL in your bio and you are live.',
  },
  {
    id: 'analytics',
    title: 'Understanding your analytics',
    summary: 'Learn what profile views and click counts mean for your growth.',
    content:
      'The Analytics tab in your dashboard shows daily profile views and per-link click counts. Use this data to see which links perform best, then reorder or highlight top performers. Check back weekly to spot trends.',
  },
  {
    id: 'themes',
    title: 'Choosing a good theme',
    summary: 'Match your page look to your brand and audience.',
    content:
      'Visit Templates to preview themes before applying. Dark themes work well for creators and music; light themes suit brands and local businesses. After applying a theme, open Design in your dashboard to fine-tune your avatar and button style.',
  },
  {
    id: 'audience',
    title: 'Growing your audience',
    summary: 'Turn one link into more traffic across every platform.',
    content:
      'Put your LinkHub URL in every bio — Instagram, TikTok, YouTube, email signature. Use featured links for your most important offer. Add social icons so visitors can follow you everywhere. Share your QR code at events or on print materials.',
  },
];

export const PRICING_TIERS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Start your link-in-bio page.',
    features: ['1 profile page', 'Unlimited links', 'Basic analytics', 'Standard themes'],
    cta: 'Get Started Free',
    href: '/register',
    highlighted: false,
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$5',
    period: '/month',
    description: 'For new creators.',
    features: ['Everything in Free', 'Custom themes', 'QR download', 'Social icons'],
    cta: 'Start Starter',
    href: '/register',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$12',
    period: '/month',
    description: 'Grow with insights.',
    features: ['Everything in Starter', 'Premium templates', 'Advanced analytics', 'Remove branding'],
    cta: 'Try Pro',
    href: '/register',
    highlighted: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$25',
    period: '/month',
    description: 'For teams and brands.',
    features: ['Everything in Pro', 'Team access', 'API access', 'Priority support'],
    cta: 'Go Premium',
    href: '/register',
    highlighted: false,
  },
];
