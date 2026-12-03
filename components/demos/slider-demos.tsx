'use client';

import * as React from 'react';
import {
  SunIcon,
  SunMediumIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';

export function SliderLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [volume, setVolume] = React.useState(62);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <Card glass={glass} className="w-full p-5 gap-0">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">Output Volume</span>
          <span className="tabular-nums text-xs font-medium text-muted-foreground">
            {volume}%
          </span>
        </div>

        <div className="flex items-center gap-3">
          {volume === 0 ? (
            <VolumeXIcon className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <Volume1Icon className="size-4 shrink-0 text-muted-foreground" />
          )}

          <Slider
            glass={glass}
            value={volume}
            onValueChange={(val) =>
              setVolume(Array.isArray(val) ? (val[0] ?? 0) : val)
            }
            min={0}
            max={100}
            aria-label="Output Volume"
          />

          <Volume2Icon className="size-4 shrink-0 text-muted-foreground" />
        </div>
      </Card>
    </div>
  );
}

export function SliderTicksDemo({ glass = true }: { glass?: boolean }) {
  const [speed, setSpeed] = React.useState(6);

  return (
    <Card glass={glass} className="w-full max-w-md p-5 gap-0">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">Tracking Speed</span>
        <span className="tabular-nums text-xs text-muted-foreground">
          Level {speed} / 10
        </span>
      </div>

      <Slider
        glass={glass}
        value={speed}
        onValueChange={(val) =>
          setSpeed(Array.isArray(val) ? (val[0] ?? 1) : val)
        }
        min={1}
        max={10}
        step={1}
        ticks
        aria-label="Tracking Speed"
      />

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Slow</span>
        <span>Default</span>
        <span>Fast</span>
      </div>
    </Card>
  );
}

export function SliderRangeDemo({ glass = true }: { glass?: boolean }) {
  const [range, setRange] = React.useState<number[]>([25, 78]);

  return (
    <Card glass={glass} className="w-full max-w-md p-5 gap-0">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">Color Temperature Range</span>
        <span className="tabular-nums text-xs font-medium text-(--liquid-blue)">
          {range[0]}% – {range[1]}%
        </span>
      </div>

      <Slider
        glass={glass}
        value={range}
        onValueChange={(val) => {
          if (Array.isArray(val) && val.length >= 2) {
            setRange([val[0], val[1]]);
          }
        }}
        min={0}
        max={100}
        aria-label="Color Temperature Range"
      />
    </Card>
  );
}

export function SliderControlCenterDemo({ glass = true }: { glass?: boolean }) {
  const [brightness, setBrightness] = React.useState(76);
  const [sound, setSound] = React.useState(48);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Card glass={glass} className="p-4 gap-0">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">Display</span>
          <span className="tabular-nums text-xs text-muted-foreground">
            {brightness}%
          </span>
        </div>
        <div className="flex items-center gap-3">
          <SunMediumIcon className="size-4 shrink-0 text-muted-foreground" />
          <Slider
            glass={glass}
            size="lg"
            value={brightness}
            onValueChange={(val) =>
              setBrightness(Array.isArray(val) ? (val[0] ?? 0) : val)
            }
            aria-label="Display Brightness"
          />
          <SunIcon className="size-4 shrink-0 text-foreground" />
        </div>
      </Card>

      <Card glass={glass} className="p-4 gap-0">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">Sound</span>
          <span className="tabular-nums text-xs text-muted-foreground">
            {sound}%
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Volume1Icon className="size-4 shrink-0 text-muted-foreground" />
          <Slider
            glass={glass}
            size="lg"
            value={sound}
            onValueChange={(val) =>
              setSound(Array.isArray(val) ? (val[0] ?? 0) : val)
            }
            aria-label="Sound"
          />
          <Volume2Icon className="size-4 shrink-0 text-foreground" />
        </div>
      </Card>
    </div>
  );
}
