'use client';

import { memo } from 'react';
import { usePageBuilderStore } from '../../store/page-builder-store';
import { usePageBuilder } from '../../hooks/use-page-builder';
import { EditorToolbar } from './EditorToolbar';
import { ComponentLibrarySidebar } from './ComponentLibrarySidebar';
import { EditorCanvas } from './EditorCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import { ThemeEditorPanel } from './ThemeEditorPanel';

export interface PageBuilderShellProps {
  documentId: string;
  profileId: string;
  username: string;
}

/**
 * Three-column visual editor layout:
 * [ Component Library ] [ Canvas ] [ Properties / Theme ]
 */
function PageBuilderShellInner({ documentId, profileId, username }: PageBuilderShellProps) {
  const activePanel = usePageBuilderStore((s) => s.activePanel);

  // Side-effects: autosave + realtime
  usePageBuilder();

  void documentId;
  void profileId;
  void username;

  return (
    <div className="flex h-[calc(100vh-0px)] flex-col bg-slate-950 text-white overflow-hidden">
      <EditorToolbar />

      <div className="flex flex-1 min-h-0">
        {/* Left — component palette */}
        <aside className="w-64 shrink-0 border-r border-slate-800 bg-slate-900 flex flex-col">
          <ComponentLibrarySidebar />
        </aside>

        {/* Center — canvas */}
        <main className="flex-1 min-w-0 flex flex-col bg-slate-950">
          <EditorCanvas />
        </main>

        {/* Right — properties / theme */}
        <aside className="w-80 shrink-0 border-l border-slate-800 bg-slate-900 flex flex-col">
          {activePanel === 'theme' ? <ThemeEditorPanel /> : <PropertiesPanel />}
        </aside>
      </div>
    </div>
  );
}

export const PageBuilderShell = memo(PageBuilderShellInner);
