'use client';

import { memo } from 'react';
import { ScrollArea } from '@/src/components/ui/scroll-area';
import { Label } from '@/src/components/ui/label';
import { Input } from '@/src/components/ui/input';
import { usePageBuilderStore } from '../../store/page-builder-store';

function ThemeEditorPanelInner() {
  const theme = usePageBuilderStore((s) => s.document.theme);
  const updateTheme = usePageBuilderStore((s) => s.updateTheme);
  const setActivePanel = usePageBuilderStore((s) => s.setActivePanel);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Theme</h2>
            <p className="text-[10px] text-slate-500">Global page styling</p>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('properties')}
            className="text-[10px] text-indigo-400 hover:underline"
          >
            Back to properties
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-5">
          <section className="space-y-3">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Colors</p>
            {(
              [
                ['primary', 'Primary'],
                ['secondary', 'Secondary'],
                ['accent', 'Accent'],
                ['background', 'Background'],
                ['surface', 'Surface'],
                ['text', 'Text'],
                ['textMuted', 'Muted text'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <Label>{label}</Label>
                <Input
                  type="color"
                  value={theme.colors[key]}
                  onChange={(e) =>
                    updateTheme({ colors: { ...theme.colors, [key]: e.target.value } })
                  }
                  className="h-10 p-1"
                />
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Typography</p>
            <div className="space-y-1.5">
              <Label>Heading font</Label>
              <Input
                value={theme.typography.headingFont}
                onChange={(e) =>
                  updateTheme({ typography: { ...theme.typography, headingFont: e.target.value } })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Body font</Label>
              <Input
                value={theme.typography.bodyFont}
                onChange={(e) =>
                  updateTheme({ typography: { ...theme.typography, bodyFont: e.target.value } })
                }
              />
            </div>
          </section>

          <section className="space-y-3">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Buttons</p>
            <div className="space-y-1.5">
              <Label>Button background</Label>
              <Input
                type="color"
                value={theme.buttons.backgroundColor}
                onChange={(e) =>
                  updateTheme({ buttons: { ...theme.buttons, backgroundColor: e.target.value } })
                }
                className="h-10 p-1"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Button text</Label>
              <Input
                type="color"
                value={theme.buttons.textColor}
                onChange={(e) =>
                  updateTheme({ buttons: { ...theme.buttons, textColor: e.target.value } })
                }
                className="h-10 p-1"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Border radius</Label>
              <Input
                type="number"
                value={theme.buttons.borderRadius}
                onChange={(e) =>
                  updateTheme({
                    buttons: { ...theme.buttons, borderRadius: parseInt(e.target.value, 10) || 0 },
                  })
                }
              />
            </div>
          </section>
        </div>
      </ScrollArea>
    </div>
  );
}

export const ThemeEditorPanel = memo(ThemeEditorPanelInner);
