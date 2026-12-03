'use client';

import * as React from 'react';
import {
  AppWindowIcon,
  CopyIcon,
  EyeIcon,
  FileCode2Icon,
  FolderInputIcon,
  Grid3x3Icon,
  LayersIcon,
  LockIcon,
  PencilIcon,
  RulerIcon,
  StarIcon,
  Trash2Icon,
} from 'lucide-react';
import {
  ContextMenu,
  ContextMenuButton,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

export function ContextMenuLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [starred, setStarred] = React.useState(false);
  const [lastAction, setLastAction] = React.useState<string | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger
          render={<Card glass={glass} />}
          className="w-full cursor-context-menu gap-0 p-5 text-start"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--liquid-blue)/14 text-(--liquid-blue)">
                <LayersIcon className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  Apple Liquid Glass 27.fig
                </p>
                <p className="text-xs text-muted-foreground">
                  42.8 MB · Modified 10:24 AM
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {starred ? (
                <StarIcon className="size-4 fill-amber-400 text-amber-400" />
              ) : null}
              <ContextMenuButton />
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-foreground/15 bg-black/[0.03] px-3 py-2 text-center text-xs text-muted-foreground max-md:hidden dark:bg-white/[0.05]">
            Right-click here
          </div>
        </ContextMenuTrigger>

        <ContextMenuContent glass={glass} title="Apple Liquid Glass 27.fig" className="w-60 md:w-56">
          <ContextMenuGroup>
            <ContextMenuItem onClick={() => setLastAction('Opening Quick Look')}>
              <EyeIcon />
              Quick Look
              <ContextMenuShortcut>Space</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => setLastAction('Renaming file')}>
              <PencilIcon />
              Rename
              <ContextMenuShortcut>↩</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => setLastAction('Copied file')}>
              <CopyIcon />
              Copy
              <ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuGroup>
            <ContextMenuSub>
              <ContextMenuSubTrigger>
                <FolderInputIcon />
                Open With
              </ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem
                  onClick={() => setLastAction('Opened with Figma')}
                >
                  <LayersIcon />
                  Figma (Default)
                </ContextMenuItem>
                <ContextMenuItem
                  onClick={() => setLastAction('Opened with Sketch')}
                >
                  <AppWindowIcon />
                  Sketch
                </ContextMenuItem>
                <ContextMenuItem
                  onClick={() => setLastAction('Opened in Browser Preview')}
                >
                  <FileCode2Icon />
                  Browser Preview
                </ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuItem
              onClick={() => {
                setStarred((prev) => !prev);
                setLastAction(starred ? 'Removed from Favorites' : 'Added to Favorites');
              }}
            >
              <StarIcon />
              {starred ? 'Remove from Favorites' : 'Add to Favorites'}
            </ContextMenuItem>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuItem
            variant="destructive"
            onClick={() => setLastAction('Moved to Trash')}
          >
            <Trash2Icon />
            Move to Trash
            <ContextMenuShortcut>⌘⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {lastAction ? (
        <p className="rounded-full bg-background/70 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-md">
          {lastAction}
        </p>
      ) : null}
    </div>
  );
}

export function ContextMenuViewOptionsDemo({ glass = true }: { glass?: boolean }) {
  const [showGrid, setShowGrid] = React.useState(true);
  const [showRulers, setShowRulers] = React.useState(false);
  const [locked, setLocked] = React.useState(false);
  const [zoom, setZoom] = React.useState('100');

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger
          openOnTap
          render={<Card glass={glass} />}
          className="h-44 w-full cursor-context-menu items-center justify-center gap-0 p-5 text-center"
        >
          {showGrid ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-1"
              style={{
                backgroundImage:
                  'radial-gradient(circle, currentColor 0.75px, transparent 0.75px)',
                backgroundSize: '16px 16px',
              }}
            />
          ) : null}
          {showRulers ? (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 flex h-4 items-center justify-around border-b border-foreground/10 bg-background/40 text-[9px] text-muted-foreground">
                <span>0</span>
                <span>100</span>
                <span>200</span>
                <span>300</span>
              </div>
              <div className="pointer-events-none absolute inset-y-0 start-0 flex w-4 flex-col items-center justify-around border-e border-foreground/10 bg-background/40 text-[9px] text-muted-foreground">
                <span>0</span>
                <span>80</span>
                <span>160</span>
              </div>
            </>
          ) : null}

          <Badge glass={glass} variant="secondary">
            {locked ? (
              <LockIcon data-icon="inline-start" className="text-(--liquid-blue)" />
            ) : null}
            Canvas · {zoom}%
          </Badge>
        </ContextMenuTrigger>

        <ContextMenuContent glass={glass} title="Canvas Options" className="w-60 md:w-52">
          <ContextMenuGroup>
            <ContextMenuLabel>Guides</ContextMenuLabel>
            <ContextMenuCheckboxItem
              checked={showGrid}
              onCheckedChange={(checked) => setShowGrid(Boolean(checked))}
            >
              <Grid3x3Icon />
              Show Grid
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem
              checked={showRulers}
              onCheckedChange={(checked) => setShowRulers(Boolean(checked))}
            >
              <RulerIcon />
              Show Rulers
            </ContextMenuCheckboxItem>
            <ContextMenuCheckboxItem
              checked={locked}
              onCheckedChange={(checked) => setLocked(Boolean(checked))}
            >
              <LockIcon />
              Lock Canvas
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuGroup>
            <ContextMenuLabel>Zoom</ContextMenuLabel>
            <ContextMenuRadioGroup
              value={zoom}
              onValueChange={(value) => setZoom(String(value))}
            >
              <ContextMenuRadioItem value="75">75%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="100">100% (Actual Size)</ContextMenuRadioItem>
              <ContextMenuRadioItem value="150">150%</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function ContextMenuInDrawerDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Recent Files
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Recent Files</PopoverTitle>
        </PopoverHeader>
        <div className="flex flex-col divide-y divide-black/[0.06] overflow-hidden rounded-2xl bg-black/[0.04] dark:divide-white/[0.08] dark:bg-white/[0.07]">
          {['Poster.sketch', 'Icons.fig', 'Layout.tsx'].map((file) => (
            <ContextMenu key={file}>
              <ContextMenuTrigger className="flex min-h-11 items-center gap-2.5 px-3.5 text-[15px] md:min-h-9 md:text-[13px]">
                <FileCode2Icon className="size-4 text-muted-foreground" />
                {file}
                <ContextMenuButton className="-me-1.5 ms-auto" />
              </ContextMenuTrigger>
              <ContextMenuContent title={file} className="w-52">
                <ContextMenuItem>
                  <EyeIcon />
                  Quick Look
                </ContextMenuItem>
                <ContextMenuItem>
                  <CopyIcon />
                  Copy
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive">
                  <Trash2Icon />
                  Remove from List
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
