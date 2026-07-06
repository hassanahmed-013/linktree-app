import { nanoid } from 'nanoid';
import type { BlockType, PageBlock } from '../types/blocks';
import type { PageDocument } from '../types/document';
import { DEFAULT_THEME } from '../types/theme';
import { PAGE_DOCUMENT_SCHEMA_VERSION } from '../types/document';
import { getBlockDefinition } from './block-registry';

export function createEmptyDocument(meta?: Partial<PageDocument['meta']>): PageDocument {
  return {
    schemaVersion: PAGE_DOCUMENT_SCHEMA_VERSION,
    meta: {
      title: meta?.title ?? 'My Page',
      description: meta?.description ?? '',
    },
    theme: structuredClone(DEFAULT_THEME),
    canvas: {
      maxWidth: { desktop: 480, tablet: 420, mobile: 390 },
      minHeight: { base: 600 },
      align: 'center',
    },
    blocks: [],
  };
}

export function createBlock(type: BlockType, order: number, yOffset = 0): PageBlock {
  const def = getBlockDefinition(type);
  return {
    id: nanoid(),
    type,
    order,
    layout: {
      base: {
        x: 0,
        y: yOffset,
        width: def.defaultSize.width,
        height: def.defaultSize.height,
        rotation: 0,
        zIndex: order,
      },
    },
    styles: structuredClone(def.defaultStyles),
    props: structuredClone(def.defaultProps),
  } as PageBlock;
}

/** Starter template with profile + button */
export function createStarterDocument(username: string): PageDocument {
  const doc = createEmptyDocument({
    title: `${username}'s Page`,
    description: 'Built with LinkHub Page Builder',
  });
  doc.blocks = [
    createBlock('profile', 0, 0),
    createBlock('button', 1, 220),
    createBlock('social-icons', 2, 290),
  ];
  return doc;
}
