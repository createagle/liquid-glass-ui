'use client';

import * as React from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { normalizeLocale } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { LiquiBackdrop } from '@liqui-design/glass';
import { cn } from '@/lib/utils';
import {
  DEMO_REGISTRY,
  type DemoName,
  type DemoRegistryEntry,
} from '@/lib/demos';
import { PreviewScene, usePreviewSettings } from '@/components/preview-settings';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function PreviewFrameStage({ name }: { name: DemoName }) {
  const { backdrop } = usePreviewSettings();
  const entry: DemoRegistryEntry = DEMO_REGISTRY[name];
  const Demo = entry.component;
  const forceDark = backdrop === 'aurora';

  // The dark aurora backdrop forces dark mode for the whole preview document,
  // not only the stage: popovers, menus, toasts and drawers portal to <body>
  // and would otherwise keep light-mode tokens while the controls that open
  // them render dark. The theme provider may rewrite <html>'s class, so the
  // `dark` class is re-applied whenever it is removed.
  React.useLayoutEffect(() => {
    if (!forceDark) return;
    const root = document.documentElement;
    const apply = () => {
      if (!root.classList.contains('dark')) root.classList.add('dark');
      if (root.style.colorScheme !== 'dark') root.style.colorScheme = 'dark';
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
    return () => {
      observer.disconnect();
      // Hand control back to the theme provider: it marks light mode with a
      // `light` class, in which case the forced `dark` class is dropped
      if (root.classList.contains('light')) {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      }
    };
  }, [forceDark]);

  return (
    <LiquiBackdrop
      backdrop={<PreviewScene preset={backdrop} />}
      className={cn(
        'relative h-dvh w-full overflow-hidden',
        backdrop === 'aurora' && 'dark text-white'
      )}
    >
      <div
        data-preview-stage=""
        className="no-scrollbar relative z-10 size-full overflow-y-auto overscroll-contain"
      >
        {entry.glassCompare ? (
          <GlassCompareStage entry={entry} />
        ) : (
          <div
            className={cn(
              'flex w-full',
              entry.fullBleed
                ? 'h-full'
                : 'min-h-full items-center justify-center p-5'
            )}
          >
            <Demo />
          </div>
        )}
      </div>
    </LiquiBackdrop>
  );
}

type GlassVariant = 'glass' | 'opaque';

const GLASS_VARIANTS = [
  { value: 'glass', glass: true, label: 'Glass (Default)' },
  { value: 'opaque', glass: false, label: 'glass={false}' },
] as const;

/**
 * Every demo of a component with a `glass` prop lets the user switch between
 * the default Liquid Glass and `glass={false}` (100% opaque) via Tabs.
 */
function GlassCompareStage({ entry }: { entry: DemoRegistryEntry }) {
  const Demo = entry.component;
  const [variant, setVariant] = React.useState<GlassVariant>('glass');
  const isGlass = variant === 'glass';

  if (entry.fullBleed) {
    return (
      <section
        data-glass-variant={variant}
        className="relative flex h-dvh w-full flex-col"
      >
        <GlassVariantTabs
          value={variant}
          onValueChange={setVariant}
          className="absolute top-2 left-1/2 z-30 -translate-x-1/2"
        />
        <div className="flex min-h-0 w-full flex-1">
          <Demo glass={isGlass} />
        </div>
      </section>
    );
  }

  return (
    <section
      data-glass-variant={variant}
      className="flex min-h-full w-full flex-col items-center p-5"
    >
      <GlassVariantTabs
        value={variant}
        onValueChange={setVariant}
        className="sticky top-0 z-20 shrink-0 pb-4"
      />
      <div className="flex w-full min-w-0 flex-1 items-center justify-center">
        <Demo glass={isGlass} />
      </div>
    </section>
  );
}

function GlassVariantTabs({
  value,
  onValueChange,
  className,
}: {
  value: GlassVariant;
  onValueChange: (value: GlassVariant) => void;
  className?: string;
}) {
  const { locale } = useI18n();
  const t = SITE_MESSAGES[normalizeLocale(locale)].preview;
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as GlassVariant)}
      className={cn('gap-0', className)}
    >
      <TabsList
        aria-label={t.glassToggleAriaLabel}
        className="h-8 min-h-0! p-[3px] md:h-8 md:min-h-0!"
      >
        {GLASS_VARIANTS.map(({ value: tabValue, label }) => (
          <TabsTrigger
            key={tabValue}
            value={tabValue}
            className={cn(
              'h-full min-h-0! px-3 text-xs md:min-h-0! md:px-3 md:text-xs',
              tabValue === 'opaque' && 'font-mono text-[11px] md:text-[11px]'
            )}
          >
            {tabValue === 'glass' ? t.glassDefault : label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
