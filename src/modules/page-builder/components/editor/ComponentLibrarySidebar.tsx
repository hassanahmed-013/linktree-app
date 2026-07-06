'use client';

import { memo } from 'react';
import { ScrollArea } from '@/src/components/ui/scroll-area';
import { Separator } from '@/src/components/ui/separator';
import { BLOCK_LIST } from '../../registry/block-registry';
import { usePageBuilderStore } from '../../store/page-builder-store';
import type { BlockDefinition } from '../../registry/block-registry';

const CATEGORIES = [
  { id: 'content', label: 'Content' },
  { id: 'media', label: 'Media' },
  { id: 'social', label: 'Social' },
  { id: 'commerce', label: 'Commerce' },
  { id: 'layout', label: 'Layout' },
] as const;

function BlockPaletteItem({ def }: { def: BlockDefinition }) {
  const addBlock = usePageBuilderStore((s) => s.addBlock);
  const Icon = def.icon;

  return (
    <button
      type="button"
      onClick={() => addBlock(def.type)}
      className="w-full flex items-start gap-3 p-3 rounded-xl border border-slate-800 bg-slate-950 hover:border-indigo-500/50 hover:bg-slate-900 transition-colors text-left group"
    >
      <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:scale-105 transition-transform">
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-bold text-white">{def.label}</div>
        <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{def.description}</div>
      </div>
    </button>
  );
}

function ComponentLibrarySidebarInner() {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-sm font-bold text-white">Components</h2>
        <p className="text-[10px] text-slate-500 mt-1">Click to add to canvas</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {CATEGORIES.map((cat) => {
            const blocks = BLOCK_LIST.filter((b) => b.category === cat.id);
            if (blocks.length === 0) return null;
            return (
              <div key={cat.id}>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1 mb-2">
                  {cat.label}
                </p>
                <div className="space-y-2">
                  {blocks.map((def) => (
                    <BlockPaletteItem key={def.type} def={def} />
                  ))}
                </div>
                <Separator className="mt-4" />
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

export const ComponentLibrarySidebar = memo(ComponentLibrarySidebarInner);
