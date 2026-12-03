'use client';

import * as React from 'react';
import {
  CopyIcon,
  EllipsisIcon,
  MenuIcon,
  SearchIcon,
  ShareIcon,
  SparklesIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  LiquidGlassConfig,
  LiquidGlassTintSlider,
} from '@/components/ui/liquid-glass-provider';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function LiquidGlassSettingsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="relative overflow-hidden rounded-[26px] border border-black/[0.08] bg-neutral-900 shadow-lg dark:border-white/12">
        <div className="relative h-44 overflow-hidden bg-[linear-gradient(180deg,#60a5fa_0%,#93c5fd_42%,#365314_44%,#1a2e05_100%)] p-4">
          <div className="absolute -top-6 end-[-10%] h-36 w-56 rounded-full bg-[linear-gradient(135deg,#f8fafc_0%,#cbd5e1_50%,#0284c7_100%)] opacity-90 shadow-inner" />
          <div className="absolute end-0 bottom-0 start-0 h-16 bg-[radial-gradient(ellipse_at_bottom,#14532d_0%,#052e16_75%,transparent_100%)] opacity-95" />

          <div className="relative z-10 flex items-center gap-2">
            <Button
              variant="secondary"
              glass
              size="icon"
              aria-label="Share"
            >
              <ShareIcon />
            </Button>
            <Button
              variant="secondary"
              glass
              size="icon"
              aria-label="More actions"
            >
              <EllipsisIcon />
            </Button>
            <Button
              variant="secondary"
              glass
              size="icon"
              aria-label="Copy"
            >
              <CopyIcon />
            </Button>
            <div className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 start-3.5 z-10 size-4 -translate-y-1/2 text-(--lq-text-dim) md:start-3 md:size-3.5" />
              <Input
                placeholder="Search"
                aria-label="Search"
                className="ps-10 md:ps-8.5"
              />
            </div>
          </div>
        </div>

        <div className="dark relative bg-neutral-900 px-5 pt-4 pb-5 text-start text-white">
          <p className="text-lg font-semibold tracking-tight">
            Welcome to Apple Park
          </p>
          <p className="mt-0.5 text-sm text-white/60">Cupertino, California</p>
          <p className="mt-2 text-xs leading-relaxed text-white/55">
            Explore the architecture and natural landscape of Apple Park with layered glass controls.
          </p>

          <div className="mt-4 flex items-center gap-2.5">
            <Button
              variant="secondary"
              glass
              size="icon"
              aria-label="Menu"
            >
              <MenuIcon />
            </Button>
            <div className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 start-3.5 z-10 size-4 -translate-y-1/2 text-white/65 md:start-3 md:size-3.5" />
              <Input
                placeholder="Search content & controls"
                aria-label="Search content and controls"
                className="ps-10 text-white placeholder:text-white/65 md:ps-8.5"
              />
            </div>
          </div>
        </div>
      </div>

      <Card size="sm" className="w-full">
        <CardContent>
          <LiquidGlassTintSlider showDescription />
        </CardContent>
      </Card>
    </div>
  );
}

function ScopedCompareCard({ label }: { label: string }) {
  return (
    <Card size="sm" className="w-full">
      <CardContent className="flex flex-col items-center gap-3 py-2">
        <Badge variant="secondary" size="sm" glass={false}>
          {label}
        </Badge>
        <Tabs defaultValue="glass">
          <TabsList glass>
            <TabsTrigger value="glass">Liquid</TabsTrigger>
            <TabsTrigger value="optics">Optics</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <Button variant="secondary" glass size="sm">
            Secondary
          </Button>
          {/* Portaled to <body>, yet keeps the local tint and accent */}
          <Popover>
            <PopoverTrigger
              render={
                <Button glass size="sm">
                  <SparklesIcon />
                  Overlay
                </Button>
              }
            />
            <PopoverContent className="w-56">
              <PopoverHeader>
                <PopoverTitle>{label}</PopoverTitle>
                <PopoverDescription>
                  Overlays opened here keep the local tint and accent.
                </PopoverDescription>
              </PopoverHeader>
              <Button size="sm">Accent</Button>
            </PopoverContent>
          </Popover>
        </div>
      </CardContent>
    </Card>
  );
}

export function LiquidGlassScopedCompareDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 md:grid-cols-2">
      <LiquidGlassConfig tint="clear">
        <ScopedCompareCard label='tint="clear"' />
      </LiquidGlassConfig>
      <LiquidGlassConfig tint="tinted" accent="purple">
        <ScopedCompareCard label='tint="tinted" accent="purple"' />
      </LiquidGlassConfig>
    </div>
  );
}

function ConfigPager(props: React.ComponentProps<typeof Pagination>) {
  return (
    <Pagination className="mx-0 w-auto justify-start" {...props}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" onClick={(e) => e.preventDefault()} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" isActive onClick={(e) => e.preventDefault()}>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" onClick={(e) => e.preventDefault()} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

function ConfigRow({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
      <code className="w-56 shrink-0 text-xs text-foreground/60">{label}</code>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function LiquidGlassConfigDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <ConfigRow label="<LiquidGlassProvider> (global)">
        <ConfigPager />
      </ConfigRow>
      <ConfigRow label={'<Pagination locale="ja">'}>
        <ConfigPager locale="ja" />
      </ConfigRow>
      <ConfigRow label={'<Pagination locale="de">'}>
        <ConfigPager locale="de" />
      </ConfigRow>
      <ConfigRow label="<Pagination messages={…}>">
        <ConfigPager messages={{ previous: 'Back', next: 'Onward' }} />
      </ConfigRow>
      <ConfigRow label="<LiquidGlassConfig glass={false}>">
        <LiquidGlassConfig glass={false}>
          <Button variant="secondary" size="sm">
            Opaque
          </Button>
          <Button size="sm">Opaque</Button>
          <Button variant="secondary" size="sm" glass>
            glass (own prop wins)
          </Button>
        </LiquidGlassConfig>
      </ConfigRow>
      <ConfigRow label="glass={false} scope → <Card glass> + overlay">
        <LiquidGlassConfig glass={false}>
          <Card size="sm" glass className="w-auto">
            <CardContent className="py-1">
              <Popover>
                <PopoverTrigger
                  render={
                    <Button variant="secondary" size="sm">
                      Overlay (glass)
                    </Button>
                  }
                />
                <PopoverContent className="w-56">
                  <PopoverHeader>
                    <PopoverTitle>Glass from the Card</PopoverTitle>
                    <PopoverDescription>
                      The Card&apos;s own glass reaches what it opens, even in an
                      opaque region.
                    </PopoverDescription>
                  </PopoverHeader>
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>
        </LiquidGlassConfig>
      </ConfigRow>
      <ConfigRow label="<LiquidGlassConfig disableMotion>">
        <LiquidGlassConfig disableMotion>
          <Button variant="secondary" size="sm">
            No motion
          </Button>
          <Button variant="secondary" size="sm" disableMotion={false}>
            motion (own prop wins)
          </Button>
        </LiquidGlassConfig>
      </ConfigRow>
    </div>
  );
}
