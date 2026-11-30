'use client';

import * as React from 'react';
import { LiquiBackdrop } from '@liqui-design/glass';
import { cn } from '@/lib/utils';
import {
  DEMO_REGISTRY,
  type DemoName,
  type DemoRegistryEntry,
} from '@/lib/demos';
import { PreviewScene, usePreviewSettings } from '@/components/preview-settings';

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

const GLASS_VARIANTS = [
  { glass: true, label: '玻璃（默认）' },
  { glass: false, label: 'glass={false}' },
] as const;

/**
 * Every demo of a component with a `glass` prop is shown twice: the default
 * Liquid Glass and `glass={false}` (100% opaque). Side by side when the stage
 * is wide enough for both, stacked otherwise; full-bleed demos always stack,
 * each copy filling one viewport height.
 */
function GlassCompareStage({ entry }: { entry: DemoRegistryEntry }) {
  const Demo = entry.component;

  if (entry.fullBleed) {
    return (
      <div className="flex w-full flex-col">
        {GLASS_VARIANTS.map(({ glass, label }) => (
          <section
            key={label}
            data-glass-variant={glass ? 'glass' : 'opaque'}
            className="relative flex h-dvh w-full shrink-0 flex-col"
          >
            <GlassVariantLabel className="absolute top-3 left-1/2 z-20 -translate-x-1/2">
              {label}
            </GlassVariantLabel>
            <div className="flex min-h-0 w-full flex-1">
              <Demo glass={glass} />
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'grid min-h-full w-full content-center items-center gap-x-8 gap-y-10 p-5',
        entry.glassCompareLayout === 'stack'
          ? 'grid-cols-1'
          : 'grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))]'
      )}
    >
      {GLASS_VARIANTS.map(({ glass, label }) => (
        <section
          key={label}
          data-glass-variant={glass ? 'glass' : 'opaque'}
          className="flex min-w-0 flex-col items-center gap-3"
        >
          <GlassVariantLabel>{label}</GlassVariantLabel>
          <div className="flex w-full min-w-0 items-center justify-center">
            <Demo glass={glass} />
          </div>
        </section>
      ))}
    </div>
  );
}

function GlassVariantLabel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'rounded-full bg-black/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground/60 dark:bg-white/[0.1]',
        className
      )}
    >
      {children}
    </span>
  );
}
