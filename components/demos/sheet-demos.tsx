'use client';

import * as React from 'react';
import {
  InfoIcon,
  LayersIcon,
  PanelRightIcon,
  SlidersHorizontalIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function SheetLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [name, setName] = React.useState('Liquid Glass Canvas');
  const [refraction, setRefraction] = React.useState([72]);
  const [autoSync, setAutoSync] = React.useState(true);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Sheet>
        <SheetTrigger
          render={
            <Button glass={glass} variant="secondary">
              <PanelRightIcon className="size-4" />
              Open Inspector
            </Button>
          }
        />
        <SheetContent glass={glass} side="right">
          <SheetHeader>
            <SheetTitle>Document Inspector</SheetTitle>
            <SheetDescription>
              Configure canvas name, refraction strength, and cloud sync.
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Canvas Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2 rounded-2xl bg-black/[0.04] p-3.5 dark:bg-white/[0.07]">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>Edge Refraction</span>
                <span className="tabular-nums text-muted-foreground">
                  {refraction[0]}%
                </span>
              </div>
              <Slider
                glass={glass}
                value={refraction}
                onValueChange={(v) =>
                  setRefraction(Array.isArray(v) ? [...v] : [v])
                }
                min={0}
                max={100}
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-black/[0.04] px-3.5 py-3 dark:bg-white/[0.07]">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">Auto-Sync iCloud</span>
                <span className="text-xs text-muted-foreground">
                  Save version snapshots automatically
                </span>
              </div>
              <Switch glass={glass} checked={autoSync} onCheckedChange={setAutoSync} />
            </div>
          </div>
          <SheetFooter>
            <SheetClose
              render={<Button variant="secondary">Cancel</Button>}
            />
            <SheetClose render={<Button variant="default">Save Changes</Button>} />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SheetSidesDemo({ glass = true }: { glass?: boolean }) {
  const sides = [
    { side: 'right' as const, label: 'Right' },
    { side: 'left' as const, label: 'Left' },
    { side: 'bottom' as const, label: 'Bottom' },
    { side: 'top' as const, label: 'Top' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {sides.map(({ side, label }) => (
        <Sheet key={side}>
          <SheetTrigger
            render={
              <Button glass={glass} variant="secondary" size="sm">
                <LayersIcon className="size-3.5" />
                {label}
              </Button>
            }
          />
          <SheetContent glass={glass} side={side}>
            <SheetHeader>
              <SheetTitle>{label} Sheet</SheetTitle>
              <SheetDescription>
                Slides in from the {side} edge of the viewport.
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-wrap gap-2 px-5">
              <Badge glass={glass}>macOS 27</Badge>
              <Badge glass={glass} variant="secondary">iOS 27</Badge>
              <Badge glass={glass} variant="outline">Liquid Surface</Badge>
            </div>
            <SheetFooter>
              <SheetClose render={<Button variant="default">Got It</Button>} />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

export function SheetInspectorDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Sheet>
        <SheetTrigger
          render={
            <Button glass={glass} variant="secondary">
              <InfoIcon className="size-4" />
              File Details
            </Button>
          }
        />
        <SheetContent glass={glass} side="right">
          <SheetHeader>
            <SheetTitle>Apple_UI_Kit_27.sketch</SheetTitle>
            <SheetDescription>Design System Source · 207.8 MB</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-2 px-5 text-sm">
            {[
              ['Format', 'Sketch Document'],
              ['Color Space', 'Display P3'],
              ['Modified', 'Today 2:32 PM'],
              ['Access', 'Can Edit (Team)'],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between rounded-xl bg-black/[0.04] px-3.5 py-2.5 dark:bg-white/[0.07]"
              >
                <span className="text-muted-foreground">{k}</span>
                <span className="font-medium text-foreground">{v}</span>
              </div>
            ))}
          </div>
          <SheetFooter>
            <SheetClose
              render={
                <Button variant="secondary">
                  <SlidersHorizontalIcon className="size-3.5" />
                  Close Panel
                </Button>
              }
            />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
