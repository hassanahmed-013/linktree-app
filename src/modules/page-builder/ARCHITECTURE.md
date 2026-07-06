# Page Builder — System Architecture

Premium visual page builder module for the LinkHub SaaS platform.
Designed for **Next.js App Router**, **TypeScript**, **Zustand**, **Supabase**, **dnd-kit**, and **react-rnd**.

> **Note:** The host app currently runs Next.js 14. This module is TypeScript-first and
> Next.js 15-ready. Upgrade the root `next` package when you move to production on v15.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         app/dashboard/editor                            │
│  Server: auth + load PageDocument from Supabase                         │
│  Client: <PageBuilderShell />                                           │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
   ComponentLibrary          EditorCanvas              PropertiesPanel
   (block palette)           (dnd-kit + rnd)           (style editor)
          │                         │                         │
          └─────────────────────────┼─────────────────────────┘
                                    ▼
                         Zustand PageBuilderStore
                    (document · history · editor UI · sync)
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
   Block Registry            Autosave (2s)            Realtime Sync
   (extensible types)        page_documents           Supabase channel
```

---

## Folder Structure

```
src/
├── components/ui/              # shadcn-style primitives (Button, Tabs, …)
└── modules/page-builder/
    ├── ARCHITECTURE.md         # This file
    ├── index.ts                # Public API barrel
    ├── types/                  # TypeScript contracts
    │   ├── document.ts         # PageDocument, PageBlock, layout
    │   ├── blocks.ts           # BlockType union + prop interfaces
    │   ├── theme.ts            # ThemeConfig, typography, colors
    │   └── editor.ts           # Breakpoints, editor UI types
    ├── registry/
    │   ├── block-registry.ts   # Component registry (add new blocks here)
    │   └── defaults.ts         # Default document + block factories
    ├── store/
    │   └── page-builder-store.ts   # Zustand store + undo/redo
    ├── hooks/
    │   ├── use-page-builder.ts     # Store selectors
    │   ├── use-autosave.ts         # 2s debounced persist
    │   └── use-realtime-sync.ts    # Cross-session sync
    ├── services/
    │   └── page-document.service.ts  # Supabase CRUD
    └── components/editor/
        ├── PageBuilderShell.tsx      # 3-column layout shell
        ├── EditorToolbar.tsx         # Undo/redo, breakpoint, save status
        ├── ComponentLibrarySidebar.tsx
        ├── EditorCanvas.tsx
        ├── PropertiesPanel.tsx
        └── ThemeEditorPanel.tsx

app/dashboard/editor/
├── page.tsx                  # Server entry (auth + initial document)
└── EditorPageClient.tsx      # Client wrapper

supabase/migrations/
└── 016_page_builder_documents.sql
```

---

## Data Model (JSON Document)

Pages are stored as **JSON documents** in `page_documents.document` (JSONB).
No HTML is persisted — the public profile renderer reads JSON and renders React components.

```ts
PageDocument {
  schemaVersion: 1
  meta: { title, description }
  theme: ThemeConfig          // global colors, fonts, spacing, buttons
  canvas: CanvasConfig        // background, max-width per breakpoint
  blocks: PageBlock[]         // ordered, positioned components
}
```

Each `PageBlock` carries:

| Field | Purpose |
|-------|---------|
| `id` | Stable UUID |
| `type` | Registry key (`profile`, `button`, …) |
| `order` | Stack order for list DnD |
| `layout` | Per-breakpoint x/y/width/height/rotation |
| `styles` | Colors, typography, spacing, shadow, animation |
| `props` | Type-specific content (URL, text, embed ID, …) |

---

## State Management (Zustand)

Single store with slices (logical, not separate files yet):

| Slice | Responsibility |
|-------|----------------|
| **document** | `PageDocument` source of truth |
| **history** | `past[]` / `future[]` for undo/redo (max 50 steps) |
| **editor** | selection, breakpoint, zoom, preview mode |
| **sync** | dirty flag, saving, lastSavedAt, realtime status |

**Rules:**

- Document mutations push to history (debounced 300ms batching for drag).
- Autosave runs every **2 seconds** when `isDirty === true`.
- Realtime applies remote patches only when local store is not dirty.

---

## Component Registry

Add a new block type in **one place**:

1. Add type to `types/blocks.ts`
2. Register in `registry/block-registry.ts` with `defaultProps`, `defaultStyles`, `icon`, `label`
3. Add renderer in Phase 2 (`components/blocks/`)

---

## Implementation Phases

| Phase | Scope |
|-------|-------|
| **1 (current)** | Architecture, schema, store, editor shell, registry skeleton |
| **2** | Block renderers + canvas DnD (dnd-kit sortable) |
| **3** | Resize/rotate (react-rnd), properties panel bindings |
| **4** | Theme editor, responsive overrides, animations |
| **5** | Templates, publish flow, public JSON renderer |
| **6** | Realtime polish, performance, lazy block loading |

---

## Performance Guidelines

- `React.memo` on canvas blocks; select granular Zustand slices.
- Lazy-load heavy blocks (Video, Spotify, Product Card).
- Debounce style slider updates; commit on pointer-up for history.
- Virtualize block list when > 30 blocks (Phase 6).

---

## Security

- RLS: users CRUD own `page_documents`; public read published snapshot only.
- Validate document JSON with Zod before save (Phase 2).
- Service role never exposed to editor client.
