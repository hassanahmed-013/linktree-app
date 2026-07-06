'use client';

import { memo } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/src/components/ui/scroll-area';
import { Label } from '@/src/components/ui/label';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Separator } from '@/src/components/ui/separator';
import { usePageBuilderStore } from '../../store/page-builder-store';
import { getBlockDefinition } from '../../registry/block-registry';

function PropertiesPanelInner() {
  const selectedBlockId = usePageBuilderStore((s) => s.selectedBlockId);
  const document = usePageBuilderStore((s) => s.document);
  const updateBlockProps = usePageBuilderStore((s) => s.updateBlockProps);
  const updateBlockStyles = usePageBuilderStore((s) => s.updateBlockStyles);
  const duplicateBlock = usePageBuilderStore((s) => s.duplicateBlock);
  const deleteBlock = usePageBuilderStore((s) => s.deleteBlock);

  const block = document.blocks.find((b) => b.id === selectedBlockId);

  if (!block) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 text-center">
        <p className="text-sm text-slate-400">Select a block on the canvas</p>
        <p className="text-[10px] text-slate-600 mt-2">Edit content, styles, and layout here</p>
      </div>
    );
  }

  const def = getBlockDefinition(block.type);
  const props = block.props as unknown as Record<string, unknown>;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">{def.label}</h2>
          <p className="text-[10px] text-slate-500">Block properties</p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => duplicateBlock(block.id)} title="Duplicate">
            <Copy size={14} />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => deleteBlock(block.id)} title="Delete">
            <Trash2 size={14} className="text-red-400" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Generic prop editor — Phase 3 adds per-type forms */}
          {Object.entries(props).map(([key, value]) => {
            if (typeof value === 'object') return null;
            return (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={`prop-${key}`}>{key}</Label>
                <Input
                  id={`prop-${key}`}
                  value={String(value ?? '')}
                  onChange={(e) => updateBlockProps(block.id, { [key]: e.target.value })}
                />
              </div>
            );
          })}

          <Separator />

          <div className="space-y-1.5">
            <Label htmlFor="opacity">Opacity</Label>
            <Input
              id="opacity"
              type="number"
              min={0}
              max={1}
              step={0.05}
              value={block.styles.opacity ?? 1}
              onChange={(e) =>
                updateBlockStyles(block.id, { opacity: parseFloat(e.target.value) || 1 })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bg-color">Background</Label>
            <Input
              id="bg-color"
              type="color"
              value={block.styles.backgroundColor ?? '#1e293b'}
              onChange={(e) => updateBlockStyles(block.id, { backgroundColor: e.target.value })}
              className="h-10 p-1"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="text-color">Text color</Label>
            <Input
              id="text-color"
              type="color"
              value={block.styles.color ?? '#f8fafc'}
              onChange={(e) => updateBlockStyles(block.id, { color: e.target.value })}
              className="h-10 p-1"
            />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

export const PropertiesPanel = memo(PropertiesPanelInner);
