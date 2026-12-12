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
import {
  BACKDROP_STORAGE_KEY,
  isValidBackdropPreset,
  type BackdropPreset,
} from '@/lib/backdrop';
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
    label: 'Drifting Pills',
    swatchClass:
      'bg-[linear-gradient(135deg,#0088ff_0%,#f472b6_55%,#fb923c_100%)]',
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

interface PreviewSettingsContextValue {
  /** `false` until the saved settings have been read: the pages are exported without them. */
  ready: boolean;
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
  const [ready, setReady] = React.useState(false);

  // Before the first frame React draws, so the default is never seen in between
  React.useLayoutEffect(() => {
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
    setReady(true);
  }, []);

  React.useEffect(() => {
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
    () => ({ ready, backdrop, setBackdrop, reduceMotion, setReduceMotion }),
    [ready, backdrop, setBackdrop, reduceMotion, setReduceMotion]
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
      ready: true,
      backdrop: 'wallpaper' as BackdropPreset,
      setBackdrop: () => {},
      reduceMotion: false,
      setReduceMotion: () => {},
    };
  }
  return ctx;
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
