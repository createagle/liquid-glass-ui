'use client';

import * as React from 'react';
import {
  ArrowRightIcon,
  HeartIcon,
  PlayIcon,
  PlusIcon,
  RefreshCwIcon,
  SaveIcon,
  ShareIcon,
  SparklesIcon,
  Trash2Icon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  LiquidSurfaceBackdrop,
  OverGlass,
} from '@/components/ui/liquid-surface';

export function ButtonLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass}>
          <SparklesIcon />
          Get Started
        </Button>
        <Button glass={glass} variant="secondary">
          Learn More
          <ArrowRightIcon className="rtl:rotate-180" />
        </Button>
        <Button glass={glass} variant="destructive">
          <Trash2Icon />
          Delete Item
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass} variant="secondary" size="icon" aria-label="Play">
          <PlayIcon />
        </Button>
        <Button glass={glass} variant="secondary" size="icon" aria-label="Favorite">
          <HeartIcon />
        </Button>
        <Button glass={glass} variant="secondary" size="icon" aria-label="Share">
          <ShareIcon />
        </Button>
        <Button glass={glass} size="icon" aria-label="New">
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}

export function ButtonAllVariantsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex max-w-2xl flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass} variant="default">Default</Button>
        <Button glass={glass} variant="secondary">Secondary</Button>
        <Button glass={glass} variant="outline">Outline</Button>
        <Button glass={glass} variant="ghost">Ghost</Button>
        <Button glass={glass} variant="destructive">Destructive</Button>
        <Button glass={glass} variant="link">Link</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass} variant="default" disabled>
          Disabled
        </Button>
        <Button glass={glass} variant="secondary" disabled>
          Disabled
        </Button>
        <Button glass={glass} variant="destructive" disabled>
          Disabled
        </Button>
      </div>
    </div>
  );
}

export function ButtonSizesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass} variant="secondary" size="xs">
          XS
        </Button>
        <Button glass={glass} variant="secondary" size="sm">
          Small
        </Button>
        <Button glass={glass} variant="secondary" size="default">
          Default
        </Button>
        <Button glass={glass} variant="secondary" size="lg">
          Large
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass} variant="default" size="xs">
          XS
        </Button>
        <Button glass={glass} variant="default" size="sm">
          Small
        </Button>
        <Button glass={glass} variant="default" size="default">
          Default
        </Button>
        <Button glass={glass} variant="default" size="lg">
          Large
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button glass={glass} variant="secondary" size="icon-xs" aria-label="XS icon">
          <PlusIcon />
        </Button>
        <Button glass={glass} variant="secondary" size="icon-sm" aria-label="Small icon">
          <PlusIcon />
        </Button>
        <Button glass={glass} variant="secondary" size="icon" aria-label="Default icon">
          <PlusIcon />
        </Button>
        <Button glass={glass} variant="secondary" size="icon-lg" aria-label="Large icon">
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}

export function ButtonOverGlassDemo() {
  return (
    <div className="relative isolate flex flex-wrap items-center gap-2.5 rounded-full px-4 py-2.5 shadow-[0_18px_46px_-10px_var(--liquid-panel-shadow),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_22px_54px_-10px_rgba(0,0,0,0.6),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.2)]">
      <LiquidSurfaceBackdrop size="medium" radius="auto" bezel={16} />
      <OverGlass>
        <Button variant="default" glass size="sm">
          Apply Changes
        </Button>
        <Button variant="secondary" glass size="sm">
          Over-glass Button
        </Button>
        <Button glass variant="ghost" size="sm">
          Cancel
        </Button>
      </OverGlass>
    </div>
  );
}

export function ButtonLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [pending, setPending] = React.useState<string[]>([]);

  // Each action takes 2 seconds; while it runs, clicks on its button are ignored
  const run = (action: string) => {
    setPending((list) => [...list, action]);
    window.setTimeout(
      () => setPending((list) => list.filter((item) => item !== action)),
      2000
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button
        glass={glass}
        loading={pending.includes("save")}
        onClick={() => run("save")}
      >
        <SaveIcon />
        Save Changes
      </Button>
      <Button
        glass={glass}
        variant="secondary"
        loading={pending.includes("submit")}
        onClick={() => run("submit")}
      >
        Submit
      </Button>
      <Button
        glass={glass}
        variant="outline"
        size="icon"
        aria-label="Refresh"
        loading={pending.includes("refresh")}
        onClick={() => run("refresh")}
      >
        <RefreshCwIcon />
      </Button>
    </div>
  );
}
