'use client';

import * as React from 'react';
import { flushSync } from 'react-dom';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { useTheme } from 'fumadocs-ui/provider/base';
import { normalizeLocale } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import {
  LanguagesIcon,
  MonitorIcon,
  MoonIcon,
  RotateCcwIcon,
  SunIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { gitConfig } from '@/lib/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  isLiquidGlassAccentPreset,
  LIQUID_GLASS_ACCENTS,
  LIQUID_GLASS_DEFAULT_TINT,
  LiquidGlassAccentPicker,
  LiquidGlassConfig,
  LiquidGlassTintSlider,
  useLiquidGlass,
  useLiquidReducedMotion,
} from '@/components/ui/liquid-glass-provider';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export type BackdropPreset =
  | 'wallpaper'
  | 'motion'
  | 'editorial'
  | 'aurora'
  | 'clean';

export const BACKDROP_STORAGE_KEY = 'liquid-glass-ui:preview-backdrop';
export const BACKDROP_MESSAGE_TYPE = 'liquid-glass:set-backdrop';

export const REDUCE_MOTION_STORAGE_KEY = 'liquid-glass-ui:preview-reduce-motion';
export const REDUCE_MOTION_MESSAGE_TYPE = 'liquid-glass:set-reduce-motion';

export const BACKDROP_OPTIONS: ReadonlyArray<{
  value: BackdropPreset;
  label: string;
  swatchClass: string;
}> = [
  {
    value: 'wallpaper',
    label: 'Color Waves',
    swatchClass:
      'bg-[linear-gradient(135deg,#0088ff_0%,#f472b6_55%,#fb923c_100%)]',
  },
  {
    value: 'motion',
    label: 'Moving Pills',
    swatchClass:
      'bg-[linear-gradient(90deg,#ff375f_0_34%,#ffd60a_34%_67%,#0a84ff_67%)]',
  },
  {
    value: 'editorial',
    label: 'Editorial Grid',
    swatchClass:
      'bg-[linear-gradient(135deg,#e0f2fe_0%,#ffffff_50%,#ffe4e6_100%)] ring-1 ring-inset ring-sky-500/35',
  },
  {
    value: 'aurora',
    label: 'Dark Aurora',
    swatchClass:
      'bg-[linear-gradient(135deg,#09090b_0%,#4f46e5_55%,#10b981_100%)]',
  },
  {
    value: 'clean',
    label: 'Clean',
    swatchClass: 'bg-background ring-1 ring-inset ring-border',
  },
];

const VALID_PRESETS = new Set<BackdropPreset>([
  'wallpaper',
  'motion',
  'editorial',
  'aurora',
  'clean',
]);

export function isValidBackdropPreset(value: unknown): value is BackdropPreset {
  return typeof value === 'string' && VALID_PRESETS.has(value as BackdropPreset);
}

interface PreviewSettingsContextValue {
  backdrop: BackdropPreset;
  setBackdrop: (preset: BackdropPreset) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
}

const PreviewSettingsContext =
  React.createContext<PreviewSettingsContextValue | null>(null);

export function PreviewSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [backdrop, setBackdropState] =
    React.useState<BackdropPreset>('wallpaper');
  const [reduceMotion, setReduceMotionState] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BACKDROP_STORAGE_KEY);
      if (isValidBackdropPreset(saved)) {
        setBackdropState(saved);
      }
      setReduceMotionState(
        window.localStorage.getItem(REDUCE_MOTION_STORAGE_KEY) === 'true'
      );
    } catch {
      // Ignore storage access restrictions
    }

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === BACKDROP_STORAGE_KEY &&
        isValidBackdropPreset(event.newValue)
      ) {
        setBackdropState(event.newValue);
      }
      if (event.key === REDUCE_MOTION_STORAGE_KEY) {
        setReduceMotionState(event.newValue === 'true');
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: unknown; preset?: unknown; reduceMotion?: unknown }
        | null
        | undefined;
      if (
        data &&
        data.type === BACKDROP_MESSAGE_TYPE &&
        isValidBackdropPreset(data.preset)
      ) {
        setBackdropState(data.preset);
      }
      if (data?.type === REDUCE_MOTION_MESSAGE_TYPE) {
        setReduceMotionState(data.reduceMotion === true);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const setBackdrop = React.useCallback((preset: BackdropPreset) => {
    setBackdropState(preset);
    try {
      window.localStorage.setItem(BACKDROP_STORAGE_KEY, preset);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setReduceMotion = React.useCallback((reduce: boolean) => {
    setReduceMotionState(reduce);
    try {
      window.localStorage.setItem(REDUCE_MOTION_STORAGE_KEY, String(reduce));
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const value = React.useMemo(
    () => ({ backdrop, setBackdrop, reduceMotion, setReduceMotion }),
    [backdrop, setBackdrop, reduceMotion, setReduceMotion]
  );

  return (
    <PreviewSettingsContext.Provider value={value}>
      <LiquidGlassConfig disableMotion={reduceMotion}>{children}</LiquidGlassConfig>
    </PreviewSettingsContext.Provider>
  );
}

export function usePreviewSettings() {
  const ctx = React.useContext(PreviewSettingsContext);
  if (!ctx) {
    return {
      backdrop: 'wallpaper' as BackdropPreset,
      setBackdrop: () => {},
      reduceMotion: false,
      setReduceMotion: () => {},
    };
  }
  return ctx;
}

const PILL_COLORS = [
  '#ff375f',
  '#ffd60a',
  '#bf5af2',
  '#0a84ff',
  '#ff6b35',
  '#30d158',
];

/** Rows of coloured pills sliding past: glass bends what moves behind it, frame by frame. */
function MovingPills() {
  const reduceMotion = useLiquidReducedMotion();
  return (
    <div
      dir="ltr"
      className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden bg-[#f2f2f7] dark:bg-[#111113]"
    >
      {[0, 1, 2, 3, 4].map((row) => (
        <div
          key={row}
          className="flex w-max shrink-0 animate-[preview-pills_36s_linear_infinite]"
          style={{
            animationDirection: row % 2 ? 'reverse' : 'normal',
            animationDelay: `${row * -5}s`,
            animationPlayState: reduceMotion ? 'paused' : undefined,
          }}
        >
          {/* Two equal halves: the row starts over where the second one begins */}
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="me-3 h-14 w-28 shrink-0 rounded-full"
              style={{
                backgroundColor: PILL_COLORS[(i + row * 2) % PILL_COLORS.length],
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function PreviewScene({ preset }: { preset: BackdropPreset }) {
  if (preset === 'clean') {
    return <div className="pointer-events-none absolute inset-0 bg-background" />;
  }

  if (preset === 'motion') return <MovingPills />;

  if (preset === 'editorial') {
    const editorialLines = [
      'LIQUID GLASS · REFRACTION · 27 · OPTICAL LENS · MACOS & IOS',
      'SQUIRCLE SDF · REAL DISPLACEMENT · SPECULAR RIM · BACKDROP BLUR',
      'APPLE DESIGN SYSTEM · CLEAR TO TINTED · ADAPTIVE TRANSLUCENCY',
      'CHROMATIC DISPERSION · EDGE BEZEL · CONTINUOUS CURVATURE · UI',
      'LIQUID GLASS · REFRACTION · 27 · OPTICAL LENS · MACOS & IOS',
      'SQUIRCLE SDF · REAL DISPLACEMENT · SPECULAR RIM · BACKDROP BLUR',
      'APPLE DESIGN SYSTEM · CLEAR TO TINTED · ADAPTIVE TRANSLUCENCY',
      'CHROMATIC DISPERSION · EDGE BEZEL · CONTINUOUS CURVATURE · UI',
      'LIQUID GLASS · REFRACTION · 27 · OPTICAL LENS · MACOS & IOS',
      'SQUIRCLE SDF · REAL DISPLACEMENT · SPECULAR RIM · BACKDROP BLUR',
    ];

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-sky-50 via-white to-rose-50 dark:from-slate-950 dark:via-neutral-950 dark:to-indigo-950">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(0,136,255,0.14)_0px,rgba(0,136,255,0.14)_2px,transparent_2px,transparent_28px),repeating-linear-gradient(0deg,rgba(255,56,60,0.1)_0px,rgba(255,56,60,0.1)_2px,transparent_2px,transparent_28px)]" />
        <div className="absolute top-6 left-10 size-28 rounded-full bg-gradient-to-tr from-sky-400 to-cyan-300 opacity-80" />
        <div className="absolute right-12 bottom-6 size-32 rounded-full bg-gradient-to-tr from-rose-500 to-amber-300 opacity-75" />
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col justify-between gap-2.5 p-4 font-semibold tracking-tight text-neutral-900/22 select-none dark:text-white/22"
        >
          {editorialLines.map((line, index) => (
            <div key={index} className="flex flex-col gap-1">
              <p
                className={cn(
                  'whitespace-nowrap leading-none',
                  index % 3 === 0
                    ? 'text-3xl sm:text-4xl'
                    : index % 3 === 1
                      ? 'text-right text-2xl sm:text-3xl text-neutral-900/26 dark:text-white/26'
                      : 'text-xl sm:text-2xl tracking-wide'
                )}
              >
                {line}
              </p>
              <p className="truncate font-mono text-[11px] font-medium tracking-widest text-neutral-900/24 uppercase dark:text-white/24">
                {index % 2 === 0
                  ? 'Liquid Glass · Optical Refraction · macOS 27 & iOS 27 · Continuous Curvature · Adaptive Tint · Specular Rim · Displacement Map · Liquid Glass UI'
                  : 'blur(6px–30px) · saturate(180%) · refractionGain(0.4–1.6) · SDF Bezel · Over-Glass · Dynamic Tint 0.0 → 1.0'}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (preset === 'aurora') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-neutral-950">
        <div className="absolute -top-12 left-[8%] h-56 w-72 rotate-[-12deg] rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-fuchsia-500 opacity-80 blur-2xl" />
        <div className="absolute right-[6%] -bottom-10 h-56 w-80 rotate-[10deg] rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500 opacity-70 blur-2xl" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(125deg,rgba(255,255,255,0.16)_0px,rgba(255,255,255,0.16)_1.5px,transparent_1.5px,transparent_24px)]" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(135deg,#dbeafe_0%,#fce7f3_48%,#e0f2fe_100%)] dark:bg-[linear-gradient(135deg,#0f172a_0%,#1e1b4b_50%,#082f49_100%)]">
      <div className="absolute -top-10 left-[4%] h-44 w-72 rotate-[-14deg] rounded-full bg-gradient-to-r from-[#0088ff] via-[#38bdf8] to-[#2dd4bf] opacity-85 blur-md" />
      <div className="absolute top-[18%] right-[4%] h-40 w-72 rotate-[18deg] rounded-full bg-gradient-to-r from-[#ff383c] via-[#f472b6] to-[#fb923c] opacity-80 blur-md" />
      <div className="absolute -bottom-12 left-[26%] h-40 w-80 rotate-[-6deg] rounded-full bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#ec4899] opacity-75 blur-md" />
      <div className="absolute top-[8%] left-[38%] h-20 w-44 rotate-[11deg] rounded-full bg-gradient-to-r from-[#facc15] via-[#fb923c] to-[#f43f5e] opacity-85 blur-[3px]" />
      <div className="absolute top-[42%] -left-8 h-24 w-52 rotate-[24deg] rounded-full bg-gradient-to-r from-[#10b981] via-[#22d3ee] to-[#3b82f6] opacity-80 blur-[3px]" />
      <div className="absolute top-[46%] left-[32%] h-18 w-48 rotate-[-16deg] rounded-full bg-gradient-to-r from-[#ec4899] via-[#f97316] to-[#fde047] opacity-80 blur-[2px]" />
      <div className="absolute top-[54%] right-[14%] h-22 w-48 rotate-[-22deg] rounded-full bg-gradient-to-r from-[#8b5cf6] via-[#38bdf8] to-[#34d399] opacity-85 blur-[3px]" />
      <div className="absolute bottom-[14%] left-[8%] h-16 w-40 rotate-[-10deg] rounded-full bg-gradient-to-r from-[#fb7185] via-[#c084fc] to-[#60a5fa] opacity-85 blur-[2px]" />
      <div className="absolute right-[6%] -bottom-6 h-24 w-52 rotate-[14deg] rounded-full bg-gradient-to-r from-[#14b8a6] via-[#a3e635] to-[#facc15] opacity-80 blur-[3px]" />
      <div className="absolute top-[28%] left-[18%] h-12 w-28 rotate-[32deg] rounded-full bg-gradient-to-r from-[#06b6d4] to-[#6366f1] opacity-85 blur-[1.5px]" />
      <div className="absolute bottom-[28%] right-[30%] h-12 w-32 rotate-[19deg] rounded-full bg-gradient-to-r from-[#f43f5e] to-[#fbbf24] opacity-85 blur-[1.5px]" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.28)_0px,rgba(255,255,255,0.28)_2px,transparent_2px,transparent_36px)] dark:bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.1)_0px,rgba(255,255,255,0.1)_2px,transparent_2px,transparent_36px)]" />
    </div>
  );
}

const noopSubscribe = () => () => {};

const TOOLBAR_ICON_TRIGGER_CLASS =
  'size-8 rounded-full text-muted-foreground shadow-none transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.09] md:size-8';

interface ToolbarMenuProps {
  side?: 'top' | 'bottom';
  align?: 'start' | 'end';
  /** Replaces the round icon button, e.g. with a list row. */
  trigger?: React.ReactElement;
}

export function GlobalBackdropPicker({
  side = 'top',
  align = 'start',
  trigger,
}: ToolbarMenuProps = {}) {
  const { locale } = useI18n();
  const t = SITE_MESSAGES[normalizeLocale(locale)].preview;
  const { backdrop, setBackdrop, reduceMotion, setReduceMotion } =
    usePreviewSettings();
  const reduceMotionId = React.useId();
  const { tint, accent, resetTint, resetAccent } = useLiquidGlass();

  const activeBackdrop =
    BACKDROP_OPTIONS.find((item) => item.value === backdrop) ??
    BACKDROP_OPTIONS[0];
  const accentSwatchColor = isLiquidGlassAccentPreset(accent)
    ? LIQUID_GLASS_ACCENTS[accent].light
    : accent;

  const isDefault =
    backdrop === 'wallpaper' &&
    !reduceMotion &&
    Math.abs(tint - LIQUID_GLASS_DEFAULT_TINT) <= 0.01 &&
    accent === 'blue';

  const handleReset = () => {
    setBackdrop('wallpaper');
    setReduceMotion(false);
    resetTint();
    resetAccent();
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          trigger ?? (
            <Button
              glass={false}
              variant="ghost"
              size="icon-sm"
              aria-label={t.themeTriggerAriaLabel}
              title={t.themeTitle}
              className={TOOLBAR_ICON_TRIGGER_CLASS}
            />
          )
        }
      >
        {trigger ? undefined : (
          <span
            className="flex shrink-0 items-center -space-x-1"
            aria-hidden="true"
          >
            <span
              className={cn(
                'size-3 rounded-full ring-1.5 ring-fd-card',
                activeBackdrop.swatchClass
              )}
            />
            <span
              className="size-3 rounded-full ring-1.5 ring-fd-card"
              style={{ backgroundColor: accentSwatchColor }}
            />
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        className="w-[310px] gap-4"
      >
        <PopoverHeader
          trailing={
            !isDefault ? (
              <Button
                glass={false}
                variant="secondary"
                size="xs"
                onClick={handleReset}
                aria-label={t.resetAriaLabel}
                title={t.resetTitle}
                className="shrink-0"
              >
                <RotateCcwIcon className="size-3" />
                <span>{t.reset}</span>
              </Button>
            ) : null
          }
        >
          <PopoverTitle>{t.themeTitle}</PopoverTitle>
          <PopoverDescription>{t.themeDescription}</PopoverDescription>
        </PopoverHeader>

        <LiquidGlassAccentPicker label={t.accentLabel} />

        {/* The panel is opaque like the sidebar it opens from; its thumbs are still lenses */}
        <LiquidGlassConfig glass>
          <LiquidGlassTintSlider label={t.tintLabel} showDescription />
        </LiquidGlassConfig>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              {t.backdropLabel}
            </span>
            <Badge
              variant="secondary"
              glass={false}
              size="sm"
              className="text-muted-foreground"
            >
              {t.backdrops[activeBackdrop.value]}
            </Badge>
          </div>
          <ToggleGroup
            spacing={1.5}
            value={[backdrop]}
            // Always one choice: pressing the current one again keeps it
            onValueChange={([next]) => {
              if (next) setBackdrop(next as BackdropPreset);
            }}
            aria-label={t.backdropGroupAriaLabel}
            className="grid w-full grid-cols-2 *:last:odd:col-span-2"
          >
            {BACKDROP_OPTIONS.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                variant="outline"
                // `aspect-auto` + padding: element-only children would count as icon-only
                className="aspect-auto min-w-0 justify-start gap-2 px-3 text-[14px] md:h-8 md:gap-2 md:px-2.5 md:text-[12px]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-4 shrink-0 rounded-full shadow-xs',
                    option.swatchClass
                  )}
                />
                <span className="truncate">{t.backdrops[option.value]}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor={reduceMotionId}
            className="text-sm font-medium text-foreground"
          >
            {t.reduceMotionLabel}
          </label>
          <Switch
            glass
            id={reduceMotionId}
            checked={reduceMotion}
            onCheckedChange={setReduceMotion}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function LanguageDropdown({
  side = 'top',
  align = 'start',
  trigger,
}: ToolbarMenuProps) {
  const { locale, locales, onChange } = useI18n();
  const currentLocale = normalizeLocale(locale);
  const t = SITE_MESSAGES[currentLocale].preview;

  if (!locales || locales.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          trigger ?? (
            <Button
              glass={false}
              variant="ghost"
              size="icon-sm"
              aria-label={t.languageAriaLabel}
              title={t.languageTitle}
              className={TOOLBAR_ICON_TRIGGER_CLASS}
            />
          )
        }
      >
        {trigger ? undefined : (
          <LanguagesIcon className="size-4" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        title={t.languageTitle}
        side={side}
        align={align}
        sideOffset={8}
        className="max-h-80 min-w-36"
      >
        <DropdownMenuRadioGroup
          value={currentLocale}
          onValueChange={(next) => {
            if (typeof next === 'string' && next !== currentLocale) {
              onChange?.(next);
            }
          }}
        >
          {locales.map((item) => (
            <DropdownMenuRadioItem key={item.locale} value={item.locale} closeOnClick>
              {item.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ColorModeDropdown({
  side = 'top',
  align = 'end',
  trigger,
}: ToolbarMenuProps) {
  const { locale } = useI18n();
  const t = SITE_MESSAGES[normalizeLocale(locale)].preview;
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const handleThemeChange = (nextTheme: string) => {
    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      typeof document.startViewTransition === 'function'
    ) {
      document.startViewTransition(() => flushSync(() => setTheme(nextTheme)));
    } else {
      setTheme(nextTheme);
    }
  };

  const activeMode = mounted ? (theme ?? 'system') : 'system';
  const TriggerIcon = !mounted
    ? SunIcon
    : resolvedTheme === 'dark'
      ? MoonIcon
      : SunIcon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          trigger ?? (
            <Button
              glass={false}
              variant="ghost"
              size="icon-sm"
              aria-label={t.colorModeAriaLabel}
              title={t.colorModeTitle}
              className={TOOLBAR_ICON_TRIGGER_CLASS}
            />
          )
        }
      >
        {trigger ? undefined : (
          <TriggerIcon className="size-4" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        title={t.colorModeTitle}
        side={side}
        align={align}
        sideOffset={8}
        className="min-w-36"
      >
        <DropdownMenuRadioGroup
          value={activeMode}
          onValueChange={(next) => {
            if (typeof next === 'string') {
              handleThemeChange(next);
            }
          }}
        >
          <DropdownMenuRadioItem value="light" closeOnClick>
            <SunIcon className="size-4" />
            <span>{t.colorModeLight}</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark" closeOnClick>
            <MoonIcon className="size-4" />
            <span>{t.colorModeDark}</span>
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system" closeOnClick>
            <MonitorIcon className="size-4" />
            <span>{t.colorModeSystem}</span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const GITHUB_URL = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

export function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function SiteToolbarControls({
  placement = 'sidebar',
  className,
}: {
  placement?: 'sidebar' | 'header';
  className?: string;
}) {
  const { locale } = useI18n();
  const t = SITE_MESSAGES[normalizeLocale(locale)].preview;
  const isHeader = placement === 'header';
  const menuSide = isHeader ? 'bottom' : 'top';

  return (
    <div
      data-slot="site-toolbar-controls"
      className={cn(
        'flex items-center justify-between gap-2',
        !isHeader &&
          'w-full md:border-t md:border-black/[0.06] md:pt-2.5 md:dark:border-white/[0.08]',
        className
      )}
    >
      <Button
        glass={false}
        variant="ghost"
        size="sm"
        nativeButton={false}
        aria-label={t.githubAriaLabel}
        title="GitHub"
        className="h-8 gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground shadow-none transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.09] md:h-8 md:px-2.5 md:text-xs"
        render={
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" />
        }
      >
        <GithubIcon className="size-4 shrink-0" />
        <span className={cn(isHeader && 'max-sm:sr-only')}>GitHub</span>
      </Button>
      <div className="flex items-center gap-1">
        <LanguageDropdown side={menuSide} align="end" />
        <GlobalBackdropPicker side={menuSide} align="end" />
        <ColorModeDropdown side={menuSide} align="end" />
      </div>
    </div>
  );
}

export function SidebarFooterControls() {
  return <SiteToolbarControls placement="sidebar" />;
}
