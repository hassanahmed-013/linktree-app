import type { ResponsiveValue } from './editor';

export interface ColorStop {
  color: string;
  position: number;
}

export interface GradientConfig {
  type: 'linear' | 'radial';
  angle?: number;
  stops: ColorStop[];
}

export interface TypographyConfig {
  fontFamily: string;
  fontSize: ResponsiveValue<number>;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
}

export interface ShadowConfig {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
}

export interface AnimationConfig {
  type: 'none' | 'fade-in' | 'slide-up' | 'scale-in' | 'pulse';
  duration: number;
  delay: number;
  easing: string;
}

export interface SpacingConfig {
  paddingTop: number;
  paddingRight: number;
  paddingBottom: number;
  paddingLeft: number;
  marginTop: number;
  marginRight: number;
  marginBottom: number;
  marginLeft: number;
  gap: number;
}

export interface BorderConfig {
  width: number;
  style: 'none' | 'solid' | 'dashed' | 'dotted';
  color: string;
  radius: ResponsiveValue<number>;
}

export interface BlockStyles {
  backgroundColor?: string;
  backgroundGradient?: GradientConfig;
  color?: string;
  typography?: Partial<TypographyConfig>;
  spacing?: Partial<SpacingConfig>;
  border?: Partial<BorderConfig>;
  shadow?: ShadowConfig | null;
  opacity?: number;
  animation?: AnimationConfig;
}

export interface ButtonTheme {
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  shadow: ShadowConfig | null;
  hoverScale: number;
}

export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseFontSize: number;
    scaleRatio: number;
  };
  background: {
    type: 'solid' | 'gradient' | 'image';
    color?: string;
    gradient?: GradientConfig;
    imageUrl?: string;
    overlayOpacity?: number;
  };
  buttons: ButtonTheme;
  spacing: {
    pagePadding: ResponsiveValue<number>;
    blockGap: ResponsiveValue<number>;
    sectionGap: ResponsiveValue<number>;
  };
}

export const DEFAULT_THEME: ThemeConfig = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#22d3ee',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f8fafc',
    textMuted: '#94a3b8',
  },
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
    baseFontSize: 16,
    scaleRatio: 1.25,
  },
  background: {
    type: 'gradient',
    gradient: {
      type: 'linear',
      angle: 160,
      stops: [
        { color: '#0f172a', position: 0 },
        { color: '#1e1b4b', position: 50 },
        { color: '#0f172a', position: 100 },
      ],
    },
  },
  buttons: {
    backgroundColor: '#6366f1',
    textColor: '#ffffff',
    borderRadius: 9999,
    borderWidth: 0,
    borderColor: 'transparent',
    shadow: { x: 0, y: 4, blur: 14, spread: 0, color: 'rgba(99,102,241,0.35)' },
    hoverScale: 1.02,
  },
  spacing: {
    pagePadding: { base: 24, mobile: 16 },
    blockGap: { base: 16, mobile: 12 },
    sectionGap: { base: 32, mobile: 24 },
  },
};
