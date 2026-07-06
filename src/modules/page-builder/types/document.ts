import type { ThemeConfig } from './theme';
import type { PageBlock } from './blocks';
import type { ResponsiveValue } from './editor';

export const PAGE_DOCUMENT_SCHEMA_VERSION = 1 as const;

export interface PageMeta {
  title: string;
  description: string;
}

export interface CanvasConfig {
  maxWidth: ResponsiveValue<number>;
  minHeight: ResponsiveValue<number>;
  align: 'left' | 'center' | 'right';
}

export interface PageDocument {
  schemaVersion: typeof PAGE_DOCUMENT_SCHEMA_VERSION;
  meta: PageMeta;
  theme: ThemeConfig;
  canvas: CanvasConfig;
  blocks: PageBlock[];
}

/** Row stored in Supabase `profile_documents` */
export interface PageDocumentRow {
  id: string;
  profile_id: string;
  username: string;
  document: PageDocument;
  document_version: number;
  schema_version: number;
  is_published: boolean;
  published_document: PageDocument | null;
  updated_at: string;
  created_at: string;
}

/** JSON preset for template gallery */
export interface PageBuilderTemplate {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  document: PageDocument;
  category: string;
  is_premium: boolean;
  is_enabled: boolean;
  sort_order: number;
}
