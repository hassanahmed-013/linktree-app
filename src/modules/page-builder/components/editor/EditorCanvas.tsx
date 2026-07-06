'use client';

import { memo, useCallback } from 'react';
import { Rnd } from 'react-rnd';
import { usePageBuilderStore } from '../../store/page-builder-store';
import { resolveResponsive, BREAKPOINT_WIDTHS } from '../../types/editor';
import { getBlockDefinition } from '../../registry/block-registry';
import type { PageBlock } from '../../types/blocks';

function BlockPlaceholder({ block }: { block: PageBlock }) {
  const def = getBlockDefinition(block.type);
  const Icon = def.icon;

  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-2 p-3 pointer-events-none">
      <Icon size={20} className="text-indigo-400" />
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{def.label}</span>
      <span className="text-[9px] text-slate-600 text-center line-clamp-2">
        Phase 2 renderer
      </span>
    </div>
  );
}

function CanvasBlock({ block }: { block: PageBlock }) {
  const breakpoint = usePageBuilderStore((s) => s.breakpoint);
  const selectedBlockId = usePageBuilderStore((s) => s.selectedBlockId);
  const editorMode = usePageBuilderStore((s) => s.editorMode);
  const selectBlock = usePageBuilderStore((s) => s.selectBlock);
  const updateBlock = usePageBuilderStore((s) => s.updateBlock);

  const layout = resolveResponsive(
    block.layout,
    breakpoint,
    { x: 0, y: 0, width: 280, height: 48, rotation: 0, zIndex: block.order }
  );

  const isSelected = selectedBlockId === block.id;
  const isPreview = editorMode === 'preview';

  const onDragStop = useCallback(
    (_e: unknown, d: { x: number; y: number }) => {
      updateBlock(block.id, {
        layout: {
          ...block.layout,
          [breakpoint]: { ...layout, x: d.x, y: d.y },
        },
      });
    },
    [block.id, block.layout, breakpoint, layout, updateBlock]
  );

  const onResizeStop = useCallback(
    (
      _e: unknown,
      _dir: unknown,
      ref: HTMLElement,
      _delta: unknown,
      position: { x: number; y: number }
    ) => {
      updateBlock(block.id, {
        layout: {
          ...block.layout,
          [breakpoint]: {
            ...layout,
            x: position.x,
            y: position.y,
            width: ref.offsetWidth,
            height: ref.offsetHeight,
          },
        },
      });
    },
    [block.id, block.layout, breakpoint, layout, updateBlock]
  );

  return (
    <Rnd
      size={{ width: layout.width, height: layout.height }}
      position={{ x: layout.x, y: layout.y }}
      onDragStop={onDragStop}
      onResizeStop={onResizeStop}
      disableDragging={isPreview || block.locked}
      enableResizing={!isPreview && !block.locked}
      bounds="parent"
      className={`!flex ${isSelected && !isPreview ? 'z-20' : 'z-10'}`}
      style={{ zIndex: layout.zIndex }}
      onMouseDown={() => !isPreview && selectBlock(block.id)}
    >
      <div
        className={`h-full w-full rounded-xl border-2 transition-shadow ${
          isSelected && !isPreview
            ? 'border-indigo-500 shadow-lg shadow-indigo-500/20 bg-slate-900/90'
            : 'border-slate-700/80 bg-slate-900/60 hover:border-slate-600'
        }`}
        style={{
          opacity: block.styles.opacity ?? 1,
          transform: layout.rotation ? `rotate(${layout.rotation}deg)` : undefined,
        }}
      >
        <BlockPlaceholder block={block} />
      </div>
    </Rnd>
  );
}

function EditorCanvasInner() {
  const document = usePageBuilderStore((s) => s.document);
  const breakpoint = usePageBuilderStore((s) => s.breakpoint);
  const selectBlock = usePageBuilderStore((s) => s.selectBlock);

  const canvasWidth = resolveResponsive(document.canvas.maxWidth, breakpoint, BREAKPOINT_WIDTHS[breakpoint]);
  const minHeight = resolveResponsive(document.canvas.minHeight, breakpoint, 600);

  return (
    <div
      className="flex-1 overflow-auto p-8 flex justify-center"
      onMouseDown={() => selectBlock(null)}
      style={{
        background: document.theme.colors.background,
      }}
    >
      <div
        className="relative shrink-0 rounded-2xl border border-slate-800 shadow-2xl transition-all duration-300"
        style={{
          width: canvasWidth,
          minHeight,
          background: document.theme.background.type === 'solid'
            ? document.theme.background.color
            : undefined,
        }}
      >
        {/* Grid guides — Phase 3 */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] bg-[size:20px_20px]" />

        {document.blocks.map((block) => (
          <CanvasBlock key={block.id} block={block} />
        ))}

        {document.blocks.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
            Add components from the left panel
          </div>
        )}
      </div>
    </div>
  );
}

export const EditorCanvas = memo(EditorCanvasInner);
