'use client';

import * as React from 'react';
import {
  CompassIcon,
  Gamepad2Icon,
  HomeIcon,
  LayersIcon,
  PlusIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  UserIcon,
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';

export function TabsLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <Tabs defaultValue="glass" className="w-full items-center">
        <TabsList glass={glass}>
          <TabsTrigger value="glass">
            <SparklesIcon />
            Liquid Glass
          </TabsTrigger>
          <TabsTrigger value="optics">
            <LayersIcon />
            Optics
          </TabsTrigger>
          <TabsTrigger value="motion">
            <SlidersHorizontalIcon />
            Motion
          </TabsTrigger>
        </TabsList>

        <TabsContent value="glass" className="w-full">
          <Card glass={glass} className="p-5 text-start gap-0">
            <p className="text-sm font-semibold text-foreground">
              Clean at Rest · Prismatic Droplet in Motion
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Stays crisp when idle; pressing and dragging lifts a translucent lens droplet with subtle chromatic edge refraction across tabs.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="optics" className="w-full">
          <Card glass={glass} className="p-5 text-start gap-0">
            <p className="text-sm font-semibold text-foreground">
              Inward SDF Refraction Map
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Samples inward along the rounded SDF contour and tapers cleanly at the edge to prevent corner artifacts and muddy contrast.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="motion" className="w-full">
          <Card glass={glass} className="p-5 text-start gap-0">
            <p className="text-sm font-semibold text-foreground">
              Velocity-Driven Squash &amp; Stretch
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Powered by Motion springs so the active pill stretches naturally along the drag direction and settles smoothly on release.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function TabsFloatingTabBarDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <div className="relative flex w-full flex-col justify-end overflow-hidden rounded-3xl border border-black/[0.06] bg-white px-5 pt-7 pb-5 shadow-xs dark:border-white/10 dark:bg-neutral-950">
        <div
          aria-hidden="true"
          className="mb-1 flex items-end justify-between gap-4 select-none"
        >
          <div className="space-y-1.5 text-start">
            <p className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Origin: A Visual Journey in Motion
            </p>
            <p className="text-xs text-neutral-400">
              2 hours ago · Featured Story
            </p>
          </div>
          <div className="h-16 w-32 shrink-0 rounded-2xl bg-[linear-gradient(135deg,#18181b_0%,#3f3f46_45%,#92400e_100%)] shadow-inner" />
        </div>

        <div className="-mt-7 flex justify-center">
          <Tabs defaultValue="home" className="items-center">
            <TabsList glass={glass} variant="tab-bar">
              <TabsTrigger value="home">
                <HomeIcon />
                <span>Home</span>
              </TabsTrigger>
              <TabsTrigger value="hot">
                <CompassIcon />
                <span>Explore</span>
              </TabsTrigger>
              <TabsTrigger value="create">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-neutral-800 text-white dark:bg-white dark:text-neutral-950">
                  <PlusIcon className="size-4" />
                </span>
              </TabsTrigger>
              <TabsTrigger value="library">
                <Gamepad2Icon />
                <span>Library</span>
              </TabsTrigger>
              <TabsTrigger value="me">
                <UserIcon />
                <span>Profile</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export function TabsSegmentedDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <Tabs defaultValue="day" className="items-center">
        <TabsList glass={glass} variant="default">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
          <TabsTrigger value="month">Month</TabsTrigger>
          <TabsTrigger value="year">Year</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}

export function TabsScrollableDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Tabs defaultValue="design" className="w-full max-w-md">
      <TabsList glass={glass} scrollable>
        <TabsTrigger value="design">Design</TabsTrigger>
        <TabsTrigger value="photography">Photography</TabsTrigger>
        <TabsTrigger value="illustration">Illustration</TabsTrigger>
        <TabsTrigger value="typography">Typography</TabsTrigger>
        <TabsTrigger value="animation">Animation</TabsTrigger>
        <TabsTrigger value="music">Music</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

export function TabsLineDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Card glass={glass} className="w-full max-w-md gap-0 p-5">
      <Tabs defaultValue="overview">
        <TabsList glass={glass} variant="line" className="w-full justify-start">
          <TabsTrigger value="overview" className="flex-none">
            Overview
          </TabsTrigger>
          <TabsTrigger value="specs" className="flex-none">
            Specs
          </TabsTrigger>
          <TabsTrigger value="api" className="flex-none">
            API
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-3 text-muted-foreground">
          Minimal underline tabs with a spring-animated Apple Blue indicator for settings and content panes.
        </TabsContent>
        <TabsContent value="specs" className="pt-3 text-muted-foreground">
          Uses 40px touch height on mobile and 36px compact height on desktop viewports.
        </TabsContent>
        <TabsContent value="api" className="pt-3 text-muted-foreground">
          Compatible with @base-ui/react/tabs and shadcn/ui controlled and uncontrolled APIs.
        </TabsContent>
      </Tabs>
    </Card>
  );
}

export function TabsVerticalDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="w-full max-w-lg">
      <Tabs
        defaultValue="appearance"
        orientation="vertical"
        className="items-stretch gap-4"
      >
        <TabsList glass={glass} className="w-40">
          <TabsTrigger value="appearance">
            <SparklesIcon />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="layout">
            <LayersIcon />
            Layout
          </TabsTrigger>
          <TabsTrigger value="prefs">
            <SettingsIcon />
            Advanced
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <Card glass={glass} className="h-full p-5 gap-0">
            <p className="text-sm font-semibold">Appearance &amp; Glass</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Vertical glass tabs with smooth vertical spring transitions between sections.
            </p>
          </Card>
        </TabsContent>
        <TabsContent value="layout">
          <Card glass={glass} className="h-full p-5 gap-0">
            <p className="text-sm font-semibold">Responsive Layout</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Adapts automatically across desktop and mobile viewports using Tailwind breakpoints.
            </p>
          </Card>
        </TabsContent>
        <TabsContent value="prefs">
          <Card glass={glass} className="h-full p-5 gap-0">
            <p className="text-sm font-semibold">Advanced Settings</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Respects prefers-reduced-motion and supports custom refraction and dispersion settings.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
