'use client';

import * as React from 'react';
import {
  BoldIcon,
  CopyIcon,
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
            <span>加粗</span>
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
            <span>斜体</span>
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
            <span>下划线</span>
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
          <TooltipContent glass={glass}>共享当前文档</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

export function TooltipPlacementsDemo({ glass = true }: { glass?: boolean }) {
  const sides = [
    { side: 'top' as const, label: '上方（Top）' },
    { side: 'bottom' as const, label: '下方（Bottom）' },
    { side: 'left' as const, label: '左侧（Left）' },
    { side: 'right' as const, label: '右侧（Right）' },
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
              来自{label}的液态玻璃提示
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
                聚焦搜索
              </Button>
            }
          />
          <TooltipContent glass={glass}>
            <span>打开 Spotlight 命令面板</span>
            <Kbd>⌘K</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button glass={glass} variant="secondary">
                <SparklesIcon className="size-4" />
                带箭头玻璃
              </Button>
            }
          />
          <TooltipContent glass={glass} showArrow>带方向箭头的液态玻璃提示</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
