'use client';

import { usePageBuilderStore } from '../store/page-builder-store';
import { useAutosave } from './use-autosave';
import { useRealtimeSync } from './use-realtime-sync';

/**
 * Bootstraps editor side-effects: autosave + realtime sync.
 * Call once inside PageBuilderShell.
 */
export function usePageBuilder() {
  useAutosave();
  useRealtimeSync();

  return {
    document: usePageBuilderStore((s) => s.document),
    selectedBlockId: usePageBuilderStore((s) => s.selectedBlockId),
    breakpoint: usePageBuilderStore((s) => s.breakpoint),
    editorMode: usePageBuilderStore((s) => s.editorMode),
    isDirty: usePageBuilderStore((s) => s.isDirty),
    isSaving: usePageBuilderStore((s) => s.isSaving),
    lastSavedAt: usePageBuilderStore((s) => s.lastSavedAt),
    saveError: usePageBuilderStore((s) => s.saveError),
    isLive: usePageBuilderStore((s) => s.isLive),
    activePanel: usePageBuilderStore((s) => s.activePanel),
    canUndo: usePageBuilderStore((s) => s.canUndo()),
    canRedo: usePageBuilderStore((s) => s.canRedo()),
    actions: {
      selectBlock: usePageBuilderStore((s) => s.selectBlock),
      addBlock: usePageBuilderStore((s) => s.addBlock),
      deleteBlock: usePageBuilderStore((s) => s.deleteBlock),
      duplicateBlock: usePageBuilderStore((s) => s.duplicateBlock),
      undo: usePageBuilderStore((s) => s.undo),
      redo: usePageBuilderStore((s) => s.redo),
      setBreakpoint: usePageBuilderStore((s) => s.setBreakpoint),
      setEditorMode: usePageBuilderStore((s) => s.setEditorMode),
      setActivePanel: usePageBuilderStore((s) => s.setActivePanel),
      updateBlockProps: usePageBuilderStore((s) => s.updateBlockProps),
      updateBlockStyles: usePageBuilderStore((s) => s.updateBlockStyles),
      updateTheme: usePageBuilderStore((s) => s.updateTheme),
    },
  };
}
