'use client';

import * as React from 'react';
import { ArrowUpToLineIcon, ChevronsUpIcon } from 'lucide-react';

import { BackToTop } from '@/components/ui/back-to-top';
import { Button } from '@/components/ui/button';

const RELEASES = [
  { version: '4.2', title: 'Refraction follows the scroll', color: 'bg-sky-500' },
  { version: '4.1', title: 'Clear to tinted, in one slider', color: 'bg-violet-500' },
  { version: '4.0', title: 'One material for every surface', color: 'bg-pink-500' },
  { version: '3.6', title: 'Sheets that swipe to dismiss', color: 'bg-orange-500' },
  { version: '3.5', title: 'Springs tuned for touch', color: 'bg-emerald-500' },
  { version: '3.4', title: 'Right-to-left layouts', color: 'bg-teal-500' },
  { version: '3.3', title: 'Charts in system colors', color: 'bg-indigo-500' },
  { version: '3.2', title: 'A calmer sidebar', color: 'bg-rose-500' },
  { version: '3.1', title: 'Search in every language', color: 'bg-amber-500' },
  { version: '3.0', title: 'Hello, Liquid Glass', color: 'bg-cyan-500' },
];

function ReleaseNotes() {
  return (
    <ul className="flex flex-col gap-3 p-4">
      {RELEASES.map((release) => (
        <li key={release.version} className="flex items-center gap-3 rounded-2xl bg-muted p-3">
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-[15px] font-semibold text-white ${release.color}`}
          >
            {release.version}
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-medium">{release.title}</span>
            <span className="block text-[13px] text-muted-foreground">
              What changed, and how to update your project.
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function BackToTopDemo({ glass = true }: { glass?: boolean }) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="relative w-full max-w-md overflow-clip rounded-3xl border bg-background">
      <div ref={scrollRef} tabIndex={0} aria-label="Release notes" role="region" className="h-96 overflow-y-auto">
        <ReleaseNotes />
      </div>
      <BackToTop scrollContainer={scrollRef} threshold={120} glass={glass} />
    </div>
  );
}

export function BackToTopCustomTriggerDemo({ glass = true }: { glass?: boolean }) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="relative w-full max-w-md overflow-clip rounded-3xl border bg-background">
      <div ref={scrollRef} tabIndex={0} aria-label="Release notes" role="region" className="h-96 overflow-y-auto">
        <ReleaseNotes />
      </div>

      {/* The default button with another look and your own content */}
      <BackToTop
        scrollContainer={scrollRef}
        threshold={120}
        glass={glass}
        variant="default"
        size="sm"
        className="start-4 end-auto"
      >
        <ArrowUpToLineIcon />
        Top
      </BackToTop>

      {/* Any element, with only its own styles */}
      <BackToTop
        scrollContainer={scrollRef}
        threshold={120}
        className="inset-x-0 mx-auto"
        render={
          <button className="flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg bg-linear-to-r from-violet-500 to-pink-500 px-3 text-[13px] font-semibold text-white outline-none transition-[filter] hover:brightness-110 focus-visible:ring-3 focus-visible:ring-pink-500/50 md:h-7">
            <ChevronsUpIcon className="size-4" />
            Back to top
          </button>
        }
      />

      {/* Another component: without children it gets the default arrow and label */}
      <BackToTop
        scrollContainer={scrollRef}
        threshold={120}
        glass={glass}
        render={<Button variant="outline" size="icon-sm" className="rounded-lg" />}
      />
    </div>
  );
}
