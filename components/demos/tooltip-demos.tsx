'use client';

import * as React from 'react';
import {
  BoldIcon,
  ItalicIcon,
  SearchIcon,
  ShareIcon,
  SparklesIcon,
  UnderlineIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function TooltipLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <TooltipProvider delay={150}>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary" size="icon">
                <BoldIcon className="size-4" />
              </Button>
            }
          />
          <TooltipContent glass={glass}>
            <span>Bold</span>
            <Kbd>⌘B</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary" size="icon">
                <ItalicIcon className="size-4" />
              </Button>
            }
          />
          <TooltipContent glass={glass}>
            <span>Italic</span>
            <Kbd>⌘I</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary" size="icon">
                <UnderlineIcon className="size-4" />
              </Button>
            }
          />
          <TooltipContent glass={glass}>
            <span>Underline</span>
            <Kbd>⌘U</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary" size="icon">
                <ShareIcon className="size-4" />
              </Button>
            }
          />
          <TooltipContent glass={glass}>Share document</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

export function TooltipPlacementsDemo({ glass = true }: { glass?: boolean }) {
  const sides = [
    { side: 'top' as const, label: 'Top' },
    { side: 'bottom' as const, label: 'Bottom' },
    { side: 'left' as const, label: 'Left' },
    { side: 'right' as const, label: 'Right' },
  ];

  return (
    <TooltipProvider delay={120}>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {sides.map(({ side, label }) => (
          <Tooltip key={side}>
            <TooltipTrigger
              render={
                <Button glass={glass} variant="secondary" size="sm">
                  {label}
                </Button>
              }
            />
            <TooltipContent glass={glass} side={side}>
              Tooltip on {side}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

export function TooltipShortcutDemo({ glass = true }: { glass?: boolean }) {
  return (
    <TooltipProvider delay={120}>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary">
                <SearchIcon className="size-4" />
                Focus Search
              </Button>
            }
          />
          <TooltipContent glass={glass}>
            <span>Open Spotlight</span>
            <Kbd>⌘K</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary">
                <SparklesIcon className="size-4" />
                With Arrow
              </Button>
            }
          />
          <TooltipContent glass={glass} showArrow>Tooltip with directional arrow</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
