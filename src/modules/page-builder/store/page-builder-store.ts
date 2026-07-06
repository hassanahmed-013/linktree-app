import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { PageDocument } from '../types/document';
import type { PageBlock, BlockType } from '../types/blocks';
import type { Breakpoint, EditorMode } from '../types/editor';
import type { ThemeConfig } from '../types/theme';
import type { BlockStyles } from '../types/theme';
import { createBlock } from '../registry/defaults';
import { nanoid } from 'nanoid';

const MAX_HISTORY = 50;

export interface PageBuilderState {
  // ── Persisted document ──────────────────────────────────────────────
  documentId: string | null;
  profileId: string;
  username: string;
  document: PageDocument;
  remoteVersion: number;

  // ── History (undo / redo) ───────────────────────────────────────────
  past: PageDocument[];
  future: PageDocument[];

  // ── Editor UI ───────────────────────────────────────────────────────
  selectedBlockId: string | null;
  hoveredBlockId: string | null;
  breakpoint: Breakpoint;
  editorMode: EditorMode;
  zoom: number;
  activePanel: 'properties' | 'theme';

  // ── Sync ────────────────────────────────────────────────────────────
  isDirty: boolean;
  isSaving: boolean;
  lastSavedAt: string | null;
  saveError: string | null;
  isLive: boolean;

  // ── Actions ───────────────────────────────────────────────────────────
  init: (payload: {
    documentId: string | null;
    profileId: string;
    username: string;
    document: PageDocument;
    remoteVersion?: number;
  }) => void;

  setDocument: (doc: PageDocument, options?: { recordHistory?: boolean }) => void;
  updateTheme: (patch: Partial<ThemeConfig>) => void;

  selectBlock: (id: string | null) => void;
  hoverBlock: (id: string | null) => void;
  setBreakpoint: (bp: Breakpoint) => void;
  setEditorMode: (mode: EditorMode) => void;
  setZoom: (zoom: number) => void;
  setActivePanel: (panel: 'properties' | 'theme') => void;

  addBlock: (type: BlockType) => void;
  updateBlock: (id: string, patch: Partial<PageBlock>) => void;
  updateBlockStyles: (id: string, styles: Partial<BlockStyles>) => void;
  updateBlockProps: (id: string, props: Record<string, unknown>) => void;
  reorderBlocks: (orderedIds: string[]) => void;
  duplicateBlock: (id: string) => void;
  deleteBlock: (id: string) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  markDirty: () => void;
  markClean: (savedAt?: string) => void;
  setSaving: (saving: boolean) => void;
  setSaveError: (error: string | null) => void;
  setLive: (live: boolean) => void;
  applyRemoteDocument: (doc: PageDocument, version: number) => void;
}

function cloneDocument(doc: PageDocument): PageDocument {
  return structuredClone(doc);
}

function pushHistory(state: PageBuilderState, snapshot: PageDocument) {
  state.past.push(cloneDocument(snapshot));
  if (state.past.length > MAX_HISTORY) state.past.shift();
  state.future = [];
}

export const usePageBuilderStore = create<PageBuilderState>()(
  immer((set, get) => ({
    documentId: null,
    profileId: '',
    username: '',
    document: { schemaVersion: 1, meta: { title: '', description: '' }, theme: {} as ThemeConfig, canvas: { maxWidth: {}, minHeight: {}, align: 'center' }, blocks: [] },
    remoteVersion: 0,

    past: [],
    future: [],

    selectedBlockId: null,
    hoveredBlockId: null,
    breakpoint: 'desktop',
    editorMode: 'edit',
    zoom: 1,
    activePanel: 'properties',

    isDirty: false,
    isSaving: false,
    lastSavedAt: null,
    saveError: null,
    isLive: false,

    init: (payload) =>
      set((state) => {
        state.documentId = payload.documentId;
        state.profileId = payload.profileId;
        state.username = payload.username;
        state.document = cloneDocument(payload.document);
        state.remoteVersion = payload.remoteVersion ?? 0;
        state.past = [];
        state.future = [];
        state.isDirty = false;
        state.selectedBlockId = null;
      }),

    setDocument: (doc, options) =>
      set((state) => {
        if (options?.recordHistory !== false) {
          pushHistory(state, state.document);
        }
        state.document = cloneDocument(doc);
        state.isDirty = true;
      }),

    updateTheme: (patch) =>
      set((state) => {
        pushHistory(state, state.document);
        Object.assign(state.document.theme, patch);
        state.isDirty = true;
      }),

    selectBlock: (id) => set((state) => { state.selectedBlockId = id; }),
    hoverBlock: (id) => set((state) => { state.hoveredBlockId = id; }),
    setBreakpoint: (bp) => set((state) => { state.breakpoint = bp; }),
    setEditorMode: (mode) => set((state) => { state.editorMode = mode; }),
    setZoom: (zoom) => set((state) => { state.zoom = zoom; }),
    setActivePanel: (panel) => set((state) => { state.activePanel = panel; }),

    addBlock: (type) =>
      set((state) => {
        pushHistory(state, state.document);
        const order = state.document.blocks.length;
        const lastY = state.document.blocks.reduce((max, b) => {
          const y = b.layout.base?.y ?? 0;
          const h = b.layout.base?.height ?? 0;
          return Math.max(max, y + h);
        }, 0);
        state.document.blocks.push(createBlock(type, order, lastY + 16));
        state.selectedBlockId = state.document.blocks[state.document.blocks.length - 1].id;
        state.isDirty = true;
      }),

    updateBlock: (id, patch) =>
      set((state) => {
        const idx = state.document.blocks.findIndex((b) => b.id === id);
        if (idx === -1) return;
        pushHistory(state, state.document);
        Object.assign(state.document.blocks[idx], patch);
        state.isDirty = true;
      }),

    updateBlockStyles: (id, styles) =>
      set((state) => {
        const block = state.document.blocks.find((b) => b.id === id);
        if (!block) return;
        pushHistory(state, state.document);
        block.styles = { ...block.styles, ...styles };
        state.isDirty = true;
      }),

    updateBlockProps: (id, props) =>
      set((state) => {
        const block = state.document.blocks.find((b) => b.id === id);
        if (!block) return;
        pushHistory(state, state.document);
        block.props = { ...block.props, ...props } as PageBlock['props'];
        state.isDirty = true;
      }),

    reorderBlocks: (orderedIds) =>
      set((state) => {
        pushHistory(state, state.document);
        const map = new Map(state.document.blocks.map((b) => [b.id, b]));
        state.document.blocks = orderedIds
          .map((id, order) => {
            const block = map.get(id);
            if (!block) return null;
            return { ...block, order };
          })
          .filter(Boolean) as PageBlock[];
        state.isDirty = true;
      }),

    duplicateBlock: (id) =>
      set((state) => {
        const source = state.document.blocks.find((b) => b.id === id);
        if (!source) return;
        pushHistory(state, state.document);
        const copy = cloneDocument({ ...state.document, blocks: [source] }).blocks[0];
        copy.id = nanoid();
        copy.order = state.document.blocks.length;
        if (copy.layout.base) copy.layout.base.y += 24;
        state.document.blocks.push(copy);
        state.selectedBlockId = copy.id;
        state.isDirty = true;
      }),

    deleteBlock: (id) =>
      set((state) => {
        pushHistory(state, state.document);
        state.document.blocks = state.document.blocks.filter((b) => b.id !== id);
        if (state.selectedBlockId === id) state.selectedBlockId = null;
        state.isDirty = true;
      }),

    undo: () =>
      set((state) => {
        if (state.past.length === 0) return;
        state.future.unshift(cloneDocument(state.document));
        state.document = state.past.pop()!;
        state.isDirty = true;
      }),

    redo: () =>
      set((state) => {
        if (state.future.length === 0) return;
        state.past.push(cloneDocument(state.document));
        state.document = state.future.shift()!;
        state.isDirty = true;
      }),

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    markDirty: () => set((state) => { state.isDirty = true; }),
    markClean: (savedAt) =>
      set((state) => {
        state.isDirty = false;
        state.isSaving = false;
        state.saveError = null;
        state.lastSavedAt = savedAt ?? new Date().toISOString();
      }),
    setSaving: (saving) => set((state) => { state.isSaving = saving; }),
    setSaveError: (error) => set((state) => { state.saveError = error; state.isSaving = false; }),
    setLive: (live) => set((state) => { state.isLive = live; }),

    applyRemoteDocument: (doc, version) =>
      set((state) => {
        if (state.isDirty || version <= state.remoteVersion) return;
        state.document = cloneDocument(doc);
        state.remoteVersion = version;
      }),
  }))
);
