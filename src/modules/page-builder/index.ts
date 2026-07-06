// Page Builder — public module API
export { PageBuilderShell } from './components/editor/PageBuilderShell';
export { usePageBuilder } from './hooks/use-page-builder';
export { usePageBuilderStore } from './store/page-builder-store';
export { BLOCK_REGISTRY, BLOCK_LIST, getBlockDefinition } from './registry/block-registry';
export { createEmptyDocument, createStarterDocument, createBlock } from './registry/defaults';
export type { PageDocument, PageDocumentRow, PageBuilderTemplate } from './types/document';
export type { PageBlock, BlockType, BlockPropsMap } from './types/blocks';
export type { ThemeConfig, BlockStyles } from './types/theme';
export type { Breakpoint, ResponsiveValue } from './types/editor';
