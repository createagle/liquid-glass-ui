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
      </div>
    </LiquiBackdrop>
  );
}
