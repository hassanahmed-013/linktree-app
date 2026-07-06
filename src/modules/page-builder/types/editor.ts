/**
 * Responsive breakpoint identifiers.
 * Layout + style overrides are keyed by these values.
 */
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';

export const BREAKPOINTS: Breakpoint[] = ['desktop', 'tablet', 'mobile'];

export const BREAKPOINT_WIDTHS: Record<Breakpoint, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
};

/** Value that can differ per breakpoint (mobile-first fallback chain). */
export type ResponsiveValue<T> = {
  desktop?: T;
  tablet?: T;
  mobile?: T;
  /** Base value used when breakpoint-specific value is absent */
  base?: T;
};

export function resolveResponsive<T>(
  value: ResponsiveValue<T> | T | undefined,
  breakpoint: Breakpoint,
  fallback: T
): T {
  if (value === undefined) return fallback;
  if (typeof value !== 'object' || value === null || !('base' in value || 'desktop' in value)) {
    return value as T;
  }
  const rv = value as ResponsiveValue<T>;
  const chain: Breakpoint[] =
    breakpoint === 'mobile' ? ['mobile', 'tablet', 'desktop'] :
    breakpoint === 'tablet' ? ['tablet', 'desktop', 'mobile'] :
    ['desktop', 'tablet', 'mobile'];

  for (const bp of chain) {
    if (rv[bp] !== undefined) return rv[bp] as T;
  }
  return rv.base ?? fallback;
}

export type EditorMode = 'edit' | 'preview';

export interface EditorViewport {
  breakpoint: Breakpoint;
  zoom: number;
  mode: EditorMode;
}

export interface SaveStatus {
  isDirty: boolean;
  isSaving: boolean;
  lastSavedAt: string | null;
  saveError: string | null;
}

export interface SyncStatus {
  isLive: boolean;
  remoteVersion: number | null;
}
