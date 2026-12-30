'use client';

import * as React from 'react';
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { Skeleton, SkeletonText } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function ProgressLiquidHeroDemo() {
  const [value, setValue] = React.useState(24);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setValue((v) => (v >= 100 ? 8 : Math.min(100, v + 9)));
    }, 900);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Progress value={value}>
        <ProgressLabel>Downloading macOS 27</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={62} size="sm">
        <ProgressLabel>iCloud Storage</ProgressLabel>
        <ProgressValue>{() => '124 GB / 200 GB'}</ProgressValue>
      </Progress>
      <Progress value={null}>
        <ProgressLabel>Preparing update…</ProgressLabel>
      </Progress>
    </div>
  );
}

export function SpinnerDemo() {
  const [loading, setLoading] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-6">
        <Spinner className="size-3.5" />
        <Spinner />
        <Spinner className="size-8 md:size-8" />
        <Spinner className="text-(--liquid-blue)" />
      </div>
      <Button
        disabled={loading}
        onClick={() => {
          setLoading(true);
          window.setTimeout(() => setLoading(false), 2000);
        }}
      >
        {loading ? <Spinner className="text-current" aria-label="Submitting" /> : null}
        {loading ? 'Submitting…' : 'Submit'}
      </Button>
    </div>
  );
}

export function SkeletonDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-full md:size-9" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
      </div>
      <Card glass={glass} className="w-full">
        <CardHeader>
          <CardTitle>Loading Album…</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-square rounded-[12px]" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function SkeletonShimmerDemo() {
  const [loading, setLoading] = React.useState(true);
  const switchId = React.useId();

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center gap-2">
        <Switch id={switchId} checked={loading} onCheckedChange={setLoading} />
        <Label htmlFor={switchId}>Loading</Label>
      </div>
      <Card className="w-full">
        <CardContent className="grid grid-cols-2 gap-2">
          {['from-sky-400 to-indigo-500', 'from-amber-300 to-rose-500'].map((colors) =>
            loading ? (
              <Skeleton key={colors} shimmer className="aspect-video rounded-[12px]" />
            ) : (
              <div
                key={colors}
                className={`aspect-video rounded-[12px] bg-linear-to-br ${colors}`}
              />
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function SkeletonTextDemo() {
  const [loading, setLoading] = React.useState(true);
  const switchId = React.useId();

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center gap-2">
        <Switch id={switchId} checked={loading} onCheckedChange={setLoading} />
        <Label htmlFor={switchId}>Loading</Label>
      </div>
      <article className="flex flex-col gap-1.5">
        <h3 className="text-[20px] leading-snug font-semibold">
          {loading ? <SkeletonText className="w-[8em]" /> : 'Morning Briefing'}
        </h3>
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {loading ? (
            <SkeletonText lines={3} />
          ) : (
            'Light rain clears by 10 AM. Your first meeting moved to 11:30, and the package from Apple is out for delivery today.'
          )}
        </p>
      </article>
    </div>
  );
}
