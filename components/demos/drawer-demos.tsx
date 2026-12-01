'use client';

import * as React from 'react';
import {
  AirplayIcon,
  BluetoothIcon,
  PanelBottomOpenIcon,
  Share2Icon,
  SlidersHorizontalIcon,
  Volume2Icon,
  WifiIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function DrawerLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [volume, setVolume] = React.useState([68]);
  const [spatialAudio, setSpatialAudio] = React.useState(true);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Drawer>
        <DrawerTrigger
          render={
            <Button glass={glass} variant="secondary">
              <AirplayIcon className="size-4" />
              Audio Output
            </Button>
          }
        />
        <DrawerContent glass={glass}>
          <DrawerHeader>
            <DrawerTitle>AirPlay &amp; Audio</DrawerTitle>
            <DrawerDescription>
              Adjust output volume and spatial audio settings for connected devices.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-4 px-5 py-3">
            <div className="flex flex-col gap-2 rounded-2xl bg-black/[0.04] p-3.5 dark:bg-white/[0.07]">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <Volume2Icon className="size-3.5 text-muted-foreground" />
                  Output Volume
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {volume[0]}%
                </span>
              </div>
              <Slider
                glass={glass}
                value={volume}
                onValueChange={(v) => setVolume(Array.isArray(v) ? [...v] : [v])}
                min={0}
                max={100}
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-black/[0.04] px-3.5 py-3 dark:bg-white/[0.07]">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">
                  Personalized Spatial Audio
                </span>
                <span className="text-xs text-muted-foreground">
                  Head tracking and adaptive EQ
                </span>
              </div>
              <Switch
                glass={glass}
                checked={spatialAudio}
                onCheckedChange={setSpatialAudio}
              />
            </div>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="default">Done</Button>} />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DrawerDirectionsDemo({ glass = true }: { glass?: boolean }) {
  const directions = [
    { dir: 'down' as const, label: 'Bottom' },
    { dir: 'right' as const, label: 'Right' },
    { dir: 'left' as const, label: 'Left' },
    { dir: 'up' as const, label: 'Top' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {directions.map(({ dir, label }) => (
        <Drawer key={dir} swipeDirection={dir}>
          <DrawerTrigger
            render={
              <Button glass={glass} variant="secondary" size="sm">
                <PanelBottomOpenIcon className="size-3.5" />
                {label}
              </Button>
            }
          />
          <DrawerContent glass={glass}>
            <DrawerHeader>
              <DrawerTitle>{label} Drawer (swipeDirection=&quot;{dir}&quot;)</DrawerTitle>
              <DrawerDescription>
                Drag the handle to dismiss the drawer smoothly.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex flex-col gap-2 px-5 py-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2.5 rounded-xl bg-black/[0.04] px-3 py-2.5 dark:bg-white/[0.07]">
                <WifiIcon className="size-4 text-(--apple-blue)" />
                <span>Wi-Fi · Studio 5G</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-black/[0.04] px-3 py-2.5 dark:bg-white/[0.07]">
                <BluetoothIcon className="size-4 text-(--apple-blue)" />
                <span>Bluetooth · AirPods Pro</span>
              </div>
            </div>
            <DrawerFooter>
              <DrawerClose
                render={<Button variant="secondary">Close</Button>}
              />
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}

export function DrawerSnapPointsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Drawer snapPoints={[0.45, 0.85]}>
        <DrawerTrigger
          render={
            <Button glass={glass} variant="secondary">
              <SlidersHorizontalIcon className="size-4" />
              Open Snap Points Drawer
            </Button>
          }
        />
        <DrawerContent glass={glass}>
          <DrawerHeader>
            <DrawerTitle>Share &amp; Quick Actions</DrawerTitle>
            <DrawerDescription>
              Drag up to expand to 85% height or drag down to collapse.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-5 py-3">
            {[
              { title: 'AirDrop to MacBook Pro', desc: 'Nearby device ready' },
              { title: 'Copy Share Link', desc: 'Anyone with the link can view' },
              { title: 'Export High-Res PDF', desc: 'Includes vector layers' },
              { title: 'Add to Quick Note', desc: 'Syncs automatically with iCloud' },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between rounded-2xl bg-black/[0.04] px-3.5 py-3 dark:bg-white/[0.07]"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {item.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.desc}
                  </span>
                </div>
                <Share2Icon className="size-4 text-muted-foreground" />
              </div>
            ))}
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="default">Done</Button>} />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
