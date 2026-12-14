'use client';

import * as React from 'react';
import { PauseIcon, PlayIcon, RotateCcwIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { GlassText } from '@/components/ui/glass-text';

export function GlassTextLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <GlassText glass={glass} className="text-xl font-semibold md:text-2xl">
        Monday, December 14
      </GlassText>
      <GlassText
        glass={glass}
        className="[font-family:ui-rounded,'SF_Pro_Rounded',var(--font-sans)] text-[112px] leading-none tracking-tight md:text-[168px]"
      >
        9:41
      </GlassText>
    </div>
  );
}

export function GlassTextHeadingDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="max-w-2xl text-center">
      <GlassText
        glass={glass}
        render={<h2 />}
        className="text-5xl leading-[1.05] font-extrabold tracking-tight text-balance md:text-7xl"
      >
        Clarity in every layer
      </GlassText>
      <p className="mt-4 text-base text-foreground/70">
        Still an ordinary heading: it wraps, can be selected and is read out.
      </p>
    </div>
  );
}

export function GlassTextSizesDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 leading-none">
      <GlassText glass={glass} className="text-8xl font-black tracking-tight">
        Liquid
      </GlassText>
      <GlassText glass={glass} className="text-6xl font-extrabold tracking-tight">
        Liquid
      </GlassText>
      <GlassText glass={glass} className="text-4xl">
        Liquid
      </GlassText>
      <GlassText glass={glass} className="text-2xl font-semibold">
        Liquid
      </GlassText>
    </div>
  );
}

export function GlassTextColorsDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-6xl leading-none font-extrabold tracking-tight md:text-7xl">
      <GlassText glass={glass} className="font-[inherit] text-white">
        Ice
      </GlassText>
      <GlassText glass={glass} className="font-[inherit] text-(--liquid-blue)">
        Sky
      </GlassText>
      <GlassText glass={glass} className="font-[inherit] text-(--liquid-green)">
        Mint
      </GlassText>
      <GlassText glass={glass} className="font-[inherit] text-(--liquid-red)">
        Coral
      </GlassText>
    </div>
  );
}

export function GlassTextTimerDemo({ glass = true }: { glass?: boolean }) {
  const [seconds, setSeconds] = React.useState(0);
  const [running, setRunning] = React.useState(true);

  React.useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const part = (value: number) => String(value).padStart(2, '0');

  return (
    <div className="flex flex-col items-center gap-6">
      <GlassText
        glass={glass}
        role="timer"
        className="[font-family:ui-rounded,'SF_Pro_Rounded',var(--font-sans)] text-7xl leading-none tabular-nums md:text-9xl"
      >
        {part(Math.floor(seconds / 60))}:{part(seconds % 60)}
      </GlassText>
      <ButtonGroup glass={glass}>
        <Button variant="ghost" onClick={() => setRunning((value) => !value)}>
          {running ? <PauseIcon /> : <PlayIcon />}
          {running ? 'Pause' : 'Start'}
        </Button>
        <Button variant="ghost" onClick={() => setSeconds(0)}>
          <RotateCcwIcon />
          Reset
        </Button>
      </ButtonGroup>
    </div>
  );
}

export function GlassTextOnCardDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <Card glass={glass}>
        <CardHeader>
          <CardTitle>Cupertino</CardTitle>
          <CardDescription>On a glass surface</CardDescription>
        </CardHeader>
        <CardContent>
          <GlassText className="text-7xl leading-none tracking-tight">72°</GlassText>
        </CardContent>
      </Card>
      <Card glass={glass}>
        <CardHeader>
          <CardTitle>Cupertino</CardTitle>
          <CardDescription>surface=&quot;default&quot;</CardDescription>
        </CardHeader>
        <CardContent>
          <GlassText surface="default" className="text-7xl leading-none tracking-tight">
            72°
          </GlassText>
        </CardContent>
      </Card>
    </div>
  );
}
