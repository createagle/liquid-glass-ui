'use client';

import * as React from 'react';
import {
  AirplayIcon,
  ArrowUpDownIcon,
  BluetoothIcon,
  ChevronRightIcon,
  EyeIcon,
  PanelBottomOpenIcon,
  Share2Icon,
  SlidersHorizontalIcon,
  Trash2Icon,
  Volume2Icon,
  WifiIcon,
} from 'lucide-react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
                <WifiIcon className="size-4 text-(--liquid-blue)" />
                <span>Wi-Fi · Studio 5G</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-black/[0.04] px-3 py-2.5 dark:bg-white/[0.07]">
                <BluetoothIcon className="size-4 text-(--liquid-blue)" />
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

/** A list row that works as the trigger of any menu, popover or dialog. */
function Row({
  icon,
  title,
  value,
  ...props
}: Omit<React.ComponentProps<'button'>, 'title' | 'value'> & {
  icon: React.ReactNode;
  title: string;
  value?: string;
}) {
  return (
    <Item
      className="cursor-pointer rounded-none border-0 text-start not-first:border-t not-first:border-black/[0.06] focus-visible:ring-inset active:bg-black/[0.07] dark:not-first:border-white/[0.08] dark:active:bg-white/[0.09]"
      render={
        <button type="button" {...props}>
          <ItemMedia variant="icon">{icon}</ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
          </ItemContent>
          <ItemActions className="text-muted-foreground">
            {value}
            <ChevronRightIcon className="size-4 opacity-60 rtl:rotate-180" />
          </ItemActions>
        </button>
      }
    />
  );
}

const SORT_OPTIONS = ['Name', 'Date Added', 'Size'];
const FORMATS = ['HEIF', 'JPEG', 'RAW'];
const ALBUMS = ['Family', 'Favorites', 'Screenshots', 'Travel', 'Work'];

export function DrawerPagesDemo({ glass = true }: { glass?: boolean }) {
  const [sort, setSort] = React.useState(SORT_OPTIONS[0]);
  const [previews, setPreviews] = React.useState(true);
  const [size, setSize] = React.useState([60]);

  return (
    <Drawer>
      <DrawerTrigger
        render={
          <Button glass={glass} variant="secondary">
            <SlidersHorizontalIcon className="size-4" />
            Library Options
          </Button>
        }
      />
      <DrawerContent glass={glass}>
        <DrawerHeader>
          <DrawerTitle>Library Options</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-3">
            <Select defaultValue="HEIF">
              <SelectTrigger className="w-full" aria-label="Format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent title="Format">
                <SelectGroup>
                  {FORMATS.map((format) => (
                    <SelectItem key={format} value={format}>
                      {format}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Combobox items={ALBUMS} defaultValue="Travel">
              <ComboboxInput placeholder="Search albums" />
              <ComboboxContent mobileTitle="Album">
                <ComboboxEmpty>No albums found.</ComboboxEmpty>
                <ComboboxList>
                  {(album: string) => (
                    <ComboboxItem key={album} value={album}>
                      {album}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <Card size="sm" className="gap-0 py-0">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Row icon={<ArrowUpDownIcon />} title="Sort By" value={sort} />}
              />
              <DropdownMenuContent title="Sort By" align="end">
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  {SORT_OPTIONS.map((option) => (
                    <DropdownMenuRadioItem key={option} value={option} closeOnClick>
                      {option}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Popover>
              <PopoverTrigger render={<Row icon={<EyeIcon />} title="View" />} />
              <PopoverContent align="end">
                <PopoverHeader>
                  <PopoverTitle>View</PopoverTitle>
                  <PopoverDescription>Applies to every album.</PopoverDescription>
                </PopoverHeader>
                <label className="flex items-center justify-between text-[15px] md:text-[13px]">
                  Show Previews
                  <Switch checked={previews} onCheckedChange={setPreviews} />
                </label>
                <Slider
                  aria-label="Thumbnail size"
                  value={size}
                  onValueChange={(next) => setSize(Array.isArray(next) ? [...next] : [next])}
                />
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger render={<Row icon={<Share2Icon />} title="Share" />} />
              <DropdownMenuContent title="Share" align="end">
                <DropdownMenuItem>Copy Link</DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Export As</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem>PDF</DropdownMenuItem>
                    <DropdownMenuItem>Images</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog>
              <AlertDialogTrigger render={<Row icon={<Trash2Icon />} title="Empty Trash" />} />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Empty Trash?</AlertDialogTitle>
                  <AlertDialogDescription>
                    12 items will be deleted immediately.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction variant="destructive">Empty Trash</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </Card>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
