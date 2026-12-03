'use client';

import * as React from 'react';
import {
  BluetoothIcon,
  CloudSunIcon,
  HeartIcon,
  MessageCircleIcon,
  MoreHorizontalIcon,
  PauseIcon,
  PlayIcon,
  RadioTowerIcon,
  SearchIcon,
  ShareIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SparklesIcon,
  WifiIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { HomeMessages } from '@/lib/home-messages';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  LiquidGlassAccentPicker,
  LiquidGlassTintSlider,
} from '@/components/ui/liquid-glass-provider';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

/** Vivid wallpaper so the glass has something to refract. */
export function HomeWallpaper({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(140deg,#c7dcff_0%,#f6d4ec_45%,#ffe2c4_100%)] dark:bg-[linear-gradient(140deg,#0b1533_0%,#2a1340_50%,#3a1a12_100%)]',
        className
      )}
    >
      <div className="absolute -top-24 -start-20 size-[26rem] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b9bff_0%,#0066ff_45%,transparent_70%)] opacity-90 blur-2xl dark:opacity-80" />
      <div className="absolute top-[10%] end-[-6rem] size-[30rem] rounded-full bg-[radial-gradient(circle_at_50%_50%,#ff5fa2_0%,#c13cff_45%,transparent_72%)] opacity-85 blur-2xl dark:opacity-70" />
      <div className="absolute bottom-[-10rem] start-[22%] size-[32rem] rounded-full bg-[radial-gradient(circle_at_50%_50%,#ffb340_0%,#ff6a2b_40%,transparent_70%)] opacity-85 blur-2xl dark:opacity-60" />
      <div className="absolute top-[34%] start-[38%] h-40 w-[28rem] -rotate-12 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#34d399] to-[#a3e635] opacity-70 blur-xl dark:opacity-55" />
      {/* Crisp shapes so refraction at the glass edges is visible */}
      <div className="absolute top-[14%] start-[30%] h-6 w-64 rotate-[18deg] rounded-full bg-gradient-to-r from-white/0 via-white/80 to-white/0 dark:via-white/30" />
      <div className="absolute end-[24%] bottom-[18%] h-5 w-72 -rotate-[24deg] rounded-full bg-gradient-to-r from-white/0 via-white/70 to-white/0 dark:via-white/25" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.22)_0px,rgba(255,255,255,0.22)_1.5px,transparent_1.5px,transparent_30px)] dark:bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.07)_0px,rgba(255,255,255,0.07)_1.5px,transparent_1.5px,transparent_30px)]" />
    </div>
  );
}

function NowPlayingCard({ t }: { t: HomeMessages['stage'] }) {
  const [playing, setPlaying] = React.useState(true);
  const [position, setPosition] = React.useState(38);
  const elapsed = Math.round((position / 100) * 214);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3.5">
        <div className="flex items-center gap-3">
          <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-[conic-gradient(from_210deg,#0088ff,#a855f7,#ff2d55,#ff9500,#0088ff)] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)]">
            <div className="absolute inset-[22%] rounded-full bg-white/25 backdrop-blur-sm" />
            <SparklesIcon className="relative size-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.nowPlaying}
            </p>
            <p className="truncate text-[15px] font-semibold tracking-tight">{t.track}</p>
            <p className="truncate text-[13px] text-muted-foreground">{t.artist}</p>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Slider
            value={position}
            onValueChange={(v) => setPosition(Array.isArray(v) ? (v[0] ?? 0) : v)}
            min={0}
            max={100}
            aria-label={t.nowPlaying}
          />
          <div className="flex justify-between text-[11px] font-medium text-muted-foreground tabular-nums">
            <span>{fmt(elapsed)}</span>
            <span dir="ltr">-{fmt(214 - elapsed)}</span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Previous">
            <SkipBackIcon className="fill-current" />
          </Button>
          <Button
            size="icon-lg"
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <PauseIcon className="fill-current" />
            ) : (
              <PlayIcon className="fill-current" />
            )}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next">
            <SkipForwardIcon className="fill-current" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ToggleRow({
  icon,
  label,
  color,
  defaultChecked,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
  defaultChecked?: boolean;
}) {
  const id = React.useId();
  return (
    <div className="flex items-center gap-3">
      <span
        className="grid size-7 shrink-0 place-items-center rounded-full text-white [&_svg]:size-3.5"
        style={{ background: color }}
      >
        {icon}
      </span>
      <label htmlFor={id} className="flex-1 text-[14px] font-medium md:text-[13px]">
        {label}
      </label>
      <Switch id={id} defaultChecked={defaultChecked} />
    </div>
  );
}

function ControlCenterCard({ t }: { t: HomeMessages['stage'] }) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-4">
        <p className="text-[15px] font-semibold tracking-tight">{t.controlCenter}</p>
        <div className="flex flex-col gap-3">
          <ToggleRow icon={<WifiIcon />} label={t.wifi} color="#0088ff" defaultChecked />
          <ToggleRow
            icon={<BluetoothIcon />}
            label={t.bluetooth}
            color="#0088ff"
            defaultChecked
          />
          <ToggleRow icon={<RadioTowerIcon />} label={t.airdrop} color="#34c759" />
        </div>
        <div className="h-px bg-black/[0.07] dark:bg-white/[0.09]" />
        <LiquidGlassTintSlider compact showLabel />
        <LiquidGlassAccentPicker compact showLabel />
      </CardContent>
    </Card>
  );
}

function NotificationCard({ t }: { t: HomeMessages['stage'] }) {
  return (
    <Card size="sm">
      <CardContent className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-gradient-to-b from-[#5cf777] to-[#0ebe3c] text-white shadow-sm">
          <MessageCircleIcon className="size-5 fill-current" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t.notificationApp}
            </p>
            <p className="text-[11px] text-muted-foreground">{t.notificationTime}</p>
          </div>
          <p className="text-[14px] font-semibold md:text-[13px]">{t.notificationTitle}</p>
          <p className="text-[14px] leading-snug text-foreground/80 md:text-[13px]">
            {t.notificationBody}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function WeatherCard({ t }: { t: HomeMessages['stage'] }) {
  const hours = [
    { h: '10', v: 21 },
    { h: '11', v: 22 },
    { h: '12', v: 24 },
    { h: '13', v: 25 },
    { h: '14', v: 24 },
  ];
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[15px] font-semibold tracking-tight">{t.weatherCity}</p>
            <p className="text-[44px] leading-none font-light tracking-tighter tabular-nums">
              23°
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 pt-1">
            <CloudSunIcon className="size-7 text-[#ff9500]" />
            <p className="text-[12px] text-muted-foreground">{t.weatherCondition}</p>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1 text-center text-[12px] tabular-nums">
          {hours.map((x) => (
            <div key={x.h} className="flex flex-col items-center gap-1">
              <span className="text-muted-foreground">{x.h}</span>
              <span
                className="w-1.5 rounded-full bg-gradient-to-t from-[#ffcc00] to-[#ff9500]"
                style={{ height: `${(x.v - 18) * 4}px` }}
              />
              <span className="font-medium">{x.v}°</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function HomeStage({ t }: { t: HomeMessages['stage'] }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[32px] border border-black/[0.06] shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] md:rounded-[40px] dark:border-white/[0.08]">
      <HomeWallpaper />

      <div className="relative grid gap-4 p-4 sm:p-6 md:grid-cols-3 md:gap-5 md:p-8 lg:p-10">
        {/* Column 1 */}
        <div className="flex flex-col gap-4 md:gap-5">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 start-3.5 z-10 size-4 -translate-y-1/2 text-(--lq-text-dim) md:start-3 md:size-3.5" />
              <Input
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="ps-10 md:ps-8.5"
              />
            </div>
            <Button variant="secondary" size="icon" aria-label={t.more}>
              <MoreHorizontalIcon />
            </Button>
          </div>
          <NowPlayingCard t={t} />
          <div className="hidden md:block">
            <NotificationCard t={t} />
          </div>
        </div>

        {/* Column 2 */}
        <div className="flex flex-col gap-4 md:gap-5">
          <ControlCenterCard t={t} />
        </div>

        {/* Column 3 */}
        <div className="flex flex-col gap-4 md:gap-5">
          <Tabs defaultValue="day" className="items-stretch">
            <TabsList className="w-full">
              <TabsTrigger value="day" className="flex-1">
                {t.segments[0]}
              </TabsTrigger>
              <TabsTrigger value="week" className="flex-1">
                {t.segments[1]}
              </TabsTrigger>
              <TabsTrigger value="month" className="flex-1">
                {t.segments[2]}
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="hidden md:block">
            <WeatherCard t={t} />
          </div>
          <div className="flex items-center justify-between gap-2">
            <ButtonGroup>
              <Button variant="ghost" size="icon" aria-label={t.share}>
                <ShareIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label={t.favorite}>
                <HeartIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label={t.more}>
                <MoreHorizontalIcon />
              </Button>
            </ButtonGroup>
            <Button>
              <SparklesIcon />
              Liquid Glass
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
