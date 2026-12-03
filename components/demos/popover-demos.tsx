'use client';

import * as React from 'react';
import {
  ChevronDownIcon,
  CompassIcon,
  SlidersHorizontalIcon,
  SunIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DrawerPageChevron } from '@/components/ui/drawer';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function PopoverLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [brightness, setBrightness] = React.useState(76);
  const [trueTone, setTrueTone] = React.useState(true);
  const [nightShift, setNightShift] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover>
        <PopoverTrigger
          render={
            <Button glass={glass} variant="secondary">
              <SunIcon />
              Display &amp; Brightness
            </Button>
          }
        />
        <PopoverContent glass={glass} className="w-80">
          <PopoverHeader>
            <PopoverTitle>Display &amp; Brightness</PopoverTitle>
            <PopoverDescription>
              Adjust display brightness and adaptive color settings.
            </PopoverDescription>
          </PopoverHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 rounded-2xl bg-black/[0.045] px-3.5 py-3 dark:bg-white/[0.07]">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-foreground">Brightness</span>
                <span className="tabular-nums text-muted-foreground">
                  {brightness}%
                </span>
              </div>
              <Slider
                glass={glass}
                value={brightness}
                onValueChange={(val) =>
                  setBrightness(Array.isArray(val) ? (val[0] ?? 76) : val)
                }
                min={10}
                max={100}
                step={1}
              />
            </div>

            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-2xl bg-black/[0.045] dark:divide-white/[0.08] dark:bg-white/[0.07]">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-foreground md:text-[13px]">
                    True Tone
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Automatically adapt to ambient lighting
                  </span>
                </div>
                <Switch glass={glass} checked={trueTone} onCheckedChange={setTrueTone} />
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-foreground md:text-[13px]">
                    Night Shift
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Shift display to warmer colors after sunset
                  </span>
                </div>
                <Switch glass={glass} checked={nightShift} onCheckedChange={setNightShift} />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <p className="text-xs text-muted-foreground">
        Brightness {brightness}% · True Tone {trueTone ? 'On' : 'Off'} · Night Shift {nightShift ? 'On' : 'Off'}
      </p>
    </div>
  );
}

export function PopoverAlignmentDemo({ glass = true }: { glass?: boolean }) {
  const placements = [
    { side: 'top' as const, label: 'Top', desc: 'Anchored above the trigger for bottom toolbars.' },
    { side: 'bottom' as const, label: 'Bottom', desc: 'Default placement for headers and navbars.' },
    { side: 'left' as const, label: 'Left', desc: 'Opens to the left to avoid obscuring side panels.' },
    { side: 'right' as const, label: 'Right', desc: 'Opens to the right for sidebar quick controls.' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {placements.map((item) => (
        <Popover key={item.side}>
          <PopoverTrigger
            render={
              <Button glass={glass} variant="secondary" size="sm">
                <CompassIcon />
                {item.label}
              </Button>
            }
          />
          <PopoverContent glass={glass} side={item.side} className="w-64">
            <PopoverHeader>
              <PopoverTitle>{item.label}</PopoverTitle>
              <PopoverDescription>{item.desc}</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

export function PopoverQuickFormDemo({ glass = true }: { glass?: boolean }) {
  const [width, setWidth] = React.useState('320');
  const [radius, setRadius] = React.useState('20');
  const [padding, setPadding] = React.useState('16');

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover>
        <PopoverTrigger
          render={
            <Button glass={glass} variant="outline">
              <SlidersHorizontalIcon />
              Layer Dimensions
            </Button>
          }
        />
        <PopoverContent glass={glass} align="start" className="w-76">
          <PopoverHeader>
            <PopoverTitle>Layer Dimensions</PopoverTitle>
            <PopoverDescription>
              Set card width, corner radius, and padding in pixels.
            </PopoverDescription>
          </PopoverHeader>

          <div className="grid gap-2.5">
            <label className="grid grid-cols-[4.5rem_1fr] items-center gap-2.5">
              <span className="text-xs font-medium text-foreground/80">Width</span>
              <Input
                size="sm"
                inputMode="numeric"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="tabular-nums"
              />
            </label>
            <label className="grid grid-cols-[4.5rem_1fr] items-center gap-2.5">
              <span className="text-xs font-medium text-foreground/80">Radius</span>
              <Input
                size="sm"
                inputMode="numeric"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="tabular-nums"
              />
            </label>
            <label className="grid grid-cols-[4.5rem_1fr] items-center gap-2.5">
              <span className="text-xs font-medium text-foreground/80">Padding</span>
              <Input
                size="sm"
                inputMode="numeric"
                value={padding}
                onChange={(e) => setPadding(e.target.value)}
                className="tabular-nums"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <PopoverClose
              render={<Button size="sm" variant="secondary" />}
            >
              Cancel
            </PopoverClose>
            <PopoverClose render={<Button size="sm" variant="default" />}>
              Done
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>

      <p className="text-xs tabular-nums text-muted-foreground">
        {width}px W · {radius}px radius · {padding}px padding
      </p>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function PopoverInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const [warmth, setWarmth] = React.useState(40);
  const [scheduled, setScheduled] = React.useState(true);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Display
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Display</PopoverTitle>
        </PopoverHeader>
        <Popover>
          <PopoverTrigger
            render={
              <Button variant="secondary" className="w-full justify-between">
                Night Shift
                <span className="ms-auto font-normal text-muted-foreground">
                  {scheduled ? 'Scheduled' : 'Off'}
                </span>
                <DrawerPageChevron>
                  <ChevronDownIcon className="opacity-70" />
                </DrawerPageChevron>
              </Button>
            }
          />
          <PopoverContent className="w-72">
            <PopoverHeader>
              <PopoverTitle>Night Shift</PopoverTitle>
            </PopoverHeader>
            <label className="flex items-center justify-between text-[15px] md:text-[13px]">
              Sunset to Sunrise
              <Switch checked={scheduled} onCheckedChange={setScheduled} />
            </label>
            <div className="flex flex-col gap-2 text-[15px] md:text-[13px]">
              Color Temperature
              <Slider
                aria-label="Color Temperature"
                value={warmth}
                onValueChange={(next) =>
                  setWarmth(Array.isArray(next) ? next[0] : next)
                }
              />
            </div>
          </PopoverContent>
        </Popover>
      </PopoverContent>
    </Popover>
  );
}
