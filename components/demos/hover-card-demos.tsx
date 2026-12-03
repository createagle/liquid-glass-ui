'use client';

import * as React from 'react';
import {
  CalendarIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  SparklesIcon,
  StarIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';

export function HoverCardLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <HoverCard>
        <HoverCardTrigger
          render={
            <Button glass={glass} variant="secondary">
              <SparklesIcon className="size-4 text-(--liquid-blue)" />
              @liquid-glass/ui
            </Button>
          }
        />
        <HoverCardContent glass={glass} className="w-80">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-(--liquid-blue)/15 text-(--liquid-blue) dark:bg-(--liquid-blue)/22">
              <SparklesIcon className="size-5" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-semibold text-foreground">
                  Liquid Glass UI
                </span>
                <Badge glass={glass} size="sm">v27</Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Responsive macOS 27 &amp; iOS 27 Liquid Glass component library built on shadcn/ui and Tailwind v4.
              </p>
              <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CalendarIcon className="size-3" />
                  Updated Nov 2026
                </span>
                <span className="inline-flex items-center gap-1">
                  <StarIcon className="size-3 text-[#FF9500]" />
                  23 components
                </span>
              </div>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function HoverCardProfileDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
      <span>Maintained by</span>
      <HoverCard>
        <HoverCardTrigger
          render={
            <Button
              glass={glass}
              variant="link"
              className="h-auto p-0 font-medium text-foreground underline-offset-4"
            >
              Design Systems Team
            </Button>
          }
        />
        <HoverCardContent glass={glass} side="top" className="w-72">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-full bg-linear-to-br from-[#007AFF] to-[#5856D6] text-xs font-semibold text-white">
                DS
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground">
                  Design Systems Team
                </span>
                <span className="text-xs text-muted-foreground">
                  @liquid-glass-core
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Focused on optical refraction, adaptive touch ergonomics, and seamless shadcn Registry distribution.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <GitBranchIcon className="size-3.5" />
              <span>master · Static export ready</span>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
      <span>in sync with Apple design guidelines.</span>
    </div>
  );
}

export function HoverCardLinkPreviewDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <HoverCard>
        <HoverCardTrigger
          render={
            <Button glass={glass} variant="secondary" size="sm">
              <ExternalLinkIcon className="size-3.5" />
              Preview Optical Spec
            </Button>
          }
        />
        <HoverCardContent glass={glass} side="right" className="w-76">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-heading text-xs font-semibold uppercase tracking-wide text-(--liquid-blue)">
                Liquid Glass Optics
              </span>
              <Badge glass={glass} variant="secondary" size="sm">
                SDF Lens
              </Badge>
            </div>
            <p className="text-sm font-medium text-foreground">
              Refracted edges with crisp center legibility
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Renders real SVG displacement refraction via LiquidSurfaceBackdrop and transitions smoothly with --liquid-glass-tint.
            </p>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
