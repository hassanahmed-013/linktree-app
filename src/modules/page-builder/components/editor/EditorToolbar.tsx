'use client';

import { memo } from 'react';
import {
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  Pencil,
  Palette,
  Cloud,
  CloudOff,
  Loader2,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { usePageBuilderStore } from '../../store/page-builder-store';
import type { Breakpoint } from '../../types/editor';

const BREAKPOINTS: { id: Breakpoint; icon: typeof Monitor; label: string }[] = [
  { id: 'desktop', icon: Monitor, label: 'Desktop' },
  { id: 'tablet', icon: Tablet, label: 'Tablet' },
  { id: 'mobile', icon: Smartphone, label: 'Mobile' },
];

function EditorToolbarInner() {
  const undo = usePageBuilderStore((s) => s.undo);
  const redo = usePageBuilderStore((s) => s.redo);
  const canUndo = usePageBuilderStore((s) => s.canUndo());
  const canRedo = usePageBuilderStore((s) => s.canRedo());
  const breakpoint = usePageBuilderStore((s) => s.breakpoint);
  const setBreakpoint = usePageBuilderStore((s) => s.setBreakpoint);
  const editorMode = usePageBuilderStore((s) => s.editorMode);
  const setEditorMode = usePageBuilderStore((s) => s.setEditorMode);
  const activePanel = usePageBuilderStore((s) => s.activePanel);
  const setActivePanel = usePageBuilderStore((s) => s.setActivePanel);
  const isDirty = usePageBuilderStore((s) => s.isDirty);
  const isSaving = usePageBuilderStore((s) => s.isSaving);
  const isLive = usePageBuilderStore((s) => s.isLive);
  const saveError = usePageBuilderStore((s) => s.saveError);
  const lastSavedAt = usePageBuilderStore((s) => s.lastSavedAt);
  const document = usePageBuilderStore((s) => s.document);

  return (
    <header className="h-14 shrink-0 border-b border-slate-800 bg-slate-900 px-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-bold text-white truncate">{document.meta.title}</span>
        <Badge variant="muted">Editor</Badge>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} title="Undo">
          <Undo2 size={16} />
        </Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} title="Redo">
          <Redo2 size={16} />
        </Button>
      </div>

      <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-1">
        {BREAKPOINTS.map(({ id, icon: Icon, label }) => (
          <Button
            key={id}
            variant={breakpoint === id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setBreakpoint(id)}
            title={label}
            className="gap-1.5"
          >
            <Icon size={14} />
            <span className="hidden lg:inline">{label}</span>
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant={editorMode === 'edit' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setEditorMode('edit')}
        >
          <Pencil size={14} /> Edit
        </Button>
        <Button
          variant={editorMode === 'preview' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setEditorMode('preview')}
        >
          <Eye size={14} /> Preview
        </Button>
        <Button
          variant={activePanel === 'theme' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActivePanel(activePanel === 'theme' ? 'properties' : 'theme')}
        >
          <Palette size={14} /> Theme
        </Button>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        {isSaving ? (
          <span className="flex items-center gap-1 text-indigo-400">
            <Loader2 size={12} className="animate-spin" /> Saving…
          </span>
        ) : isDirty ? (
          <span className="flex items-center gap-1 text-amber-400">
            <CloudOff size={12} /> Unsaved
          </span>
        ) : (
          <span className="flex items-center gap-1 text-green-400">
            <Cloud size={12} /> Saved
          </span>
        )}
        {isLive && (
          <Badge variant="success">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse mr-1" />
            Live
          </Badge>
        )}
        {saveError && <Badge variant="warning">{saveError}</Badge>}
        {lastSavedAt && !isDirty && (
          <span className="hidden xl:inline text-slate-600">
            {new Date(lastSavedAt).toLocaleTimeString()}
          </span>
        )}
      </div>
    </header>
  );
}

export const EditorToolbar = memo(EditorToolbarInner);
