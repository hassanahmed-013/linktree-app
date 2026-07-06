'use client';

import { useRef, useCallback, useState, useLayoutEffect } from 'react';
import { Rnd } from 'react-rnd';
import { ensureLinkPositions } from '../../lib/theme-settings';
import { isEmbedType, EMBED_LABELS } from '../../lib/embed-types';
import LinkIcon from '../LinkIcon';

function percentFromPx(px, total) {
  if (!total) return 0;
  return Math.round((px / total) * 1000) / 10;
}

function pxFromPercent(pct, total) {
  return (pct / 100) * total;
}

export default function DraggablePreviewLinks({
  links,
  previewTheme,
  buttonClassName,
  layoutMode,
  linkPositions,
  onLinkPositionsChange,
}) {
  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 258, height: 280 });

  const activeLinks = links.filter((l) => l.is_active);
  const buttonLinks = activeLinks.filter((l) => !isEmbedType(l.type));
  const embedLinks = activeLinks.filter((l) => isEmbedType(l.type));

  const positions = ensureLinkPositions(
    buttonLinks.map((l) => l.id),
    linkPositions
  );

  useLayoutEffect(() => {
    if (layoutMode !== 'free') return undefined;
    const el = canvasRef.current;
    if (!el) return undefined;

    const update = () => {
      setCanvasSize({ width: el.clientWidth || 258, height: el.clientHeight || 280 });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [layoutMode, buttonLinks.length]);

  const handleDragStop = useCallback(
    (linkId, _e, d) => {
      const { width, height } = canvasSize;
      const current = positions[linkId] || { w: 92 };
      onLinkPositionsChange({
        ...positions,
        [linkId]: {
          x: percentFromPx(d.x, width),
          y: percentFromPx(d.y, height),
          w: current.w,
        },
      });
    },
    [onLinkPositionsChange, positions, canvasSize]
  );

  const renderButtonStyle = (link) => {
    const isFeat = link.is_featured || link.type === 'featured';
    if (isFeat) {
      return {
        border: `1.5px solid ${previewTheme.button}`,
        color: previewTheme.text,
        backgroundColor: `${previewTheme.button}22`,
        boxShadow: previewTheme.shadow ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
      };
    }
    if (previewTheme.buttonStyle === 'outline') {
      return {
        border: `1.5px solid ${previewTheme.button}`,
        color: previewTheme.button,
        backgroundColor: 'transparent',
      };
    }
    return {
      backgroundColor: previewTheme.button,
      color: previewTheme.buttonText,
      boxShadow: previewTheme.shadow ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
    };
  };

  const renderEmbed = (link) => {
    if (!isEmbedType(link.type)) return null;
    const label = EMBED_LABELS[link.type] || 'Embed';
    return (
      <div key={link.id}>
        <div className="text-[8px] opacity-60 font-semibold truncate mb-0.5">{link.title}</div>
        <div className="w-full rounded-lg bg-slate-900 flex items-center justify-center p-2 text-[8px] text-slate-500 border border-current/10 gap-1.5 font-bold uppercase tracking-wider min-h-[36px]">
          {label} embed
        </div>
      </div>
    );
  };

  if (activeLinks.length === 0) {
    return (
      <div className="space-y-2 opacity-25 mt-3">
        {['Your first link', 'Another link', 'One more link'].map((t) => (
          <div
            key={t}
            className={`w-full py-2 px-3 text-center text-[10px] font-semibold ${buttonClassName}`}
            style={{ backgroundColor: previewTheme.button, color: previewTheme.buttonText }}
          >
            {t}
          </div>
        ))}
      </div>
    );
  }

  if (layoutMode === 'free') {
    return (
      <div className="w-full mt-2 flex-1 flex flex-col min-h-0">
        <p className="text-[8px] text-indigo-300/90 mb-1.5 text-center font-semibold">
          Drag buttons anywhere in the box below
        </p>
        <div
          ref={canvasRef}
          className="relative w-full h-[280px] rounded-lg border-2 border-dashed border-indigo-400/40 bg-black/5 touch-none"
        >
          {buttonLinks.map((link) => {
            const pos = positions[link.id];
            const widthPx = pxFromPercent(pos.w, canvasSize.width);
            const xPx = pxFromPercent(pos.x, canvasSize.width);
            const yPx = pxFromPercent(pos.y, canvasSize.height);

            return (
              <Rnd
                key={link.id}
                bounds="parent"
                size={{ width: widthPx, height: 36 }}
                position={{ x: xPx, y: yPx }}
                onDragStop={(_e, d) => handleDragStop(link.id, _e, d)}
                enableResizing={false}
                dragHandleClassName="preview-link-drag"
                className="z-10"
              >
                <div
                  className={`preview-link-drag w-full h-full px-2 flex items-center justify-center gap-1 text-[10px] font-semibold truncate shadow-sm cursor-grab active:cursor-grabbing ${buttonClassName}`}
                  style={renderButtonStyle(link)}
                >
                  {link.icon && <LinkIcon name={link.icon} size={10} />}
                  {link.title}
                </div>
              </Rnd>
            );
          })}
        </div>
        {embedLinks.length > 0 && (
          <div className="w-full space-y-2 mt-2 shrink-0">{embedLinks.map(renderEmbed)}</div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-2 mt-3 flex-1">
      {activeLinks.map((link) => {
        const embed = renderEmbed(link);
        if (embed) return embed;
        return (
          <div
            key={link.id}
            className={`w-full py-2 px-3 flex items-center justify-center gap-1 text-[10px] font-semibold truncate shadow-sm ${buttonClassName}`}
            style={renderButtonStyle(link)}
          >
            {link.icon && <LinkIcon name={link.icon} size={10} />}
            {link.title}
          </div>
        );
      })}
      {activeLinks.length < 3 &&
        Array.from({ length: 3 - activeLinks.length }).map((_, i) => (
          <div
            key={`ghost-${i}`}
            className={`w-full py-2 px-3 text-center text-[10px] font-semibold opacity-10 ${buttonClassName}`}
            style={{ backgroundColor: previewTheme.button, color: previewTheme.buttonText }}
          >
            Add a link
          </div>
        ))}
    </div>
  );
}
