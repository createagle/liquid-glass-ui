'use client';

import * as React from 'react';
import SearchDialog from '@/components/search';
import { PreviewSettingsProvider } from '@/components/preview-settings';
import { LiquidGlassProvider } from '@/components/ui/liquid-glass-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  HTML_LANG_MAP,
  i18nUI,
  resolveLocaleFromPathname,
} from '@/lib/i18n';
import { COMPONENT_LOCALES } from '@/lib/locales';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { usePathname } from 'next/navigation';

export function Provider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = resolveLocaleFromPathname(pathname);

  // Standalone demo viewport embedded by the docs device-frame iframes: docs search (⌘K / Ctrl+K)
  // belongs to the host page only, so the iframe must not mount its own search dialog / hotkey.
  const isPreviewRoute = pathname?.startsWith('/preview/') ?? false;

  React.useEffect(() => {
    document.documentElement.lang = HTML_LANG_MAP[locale];
  }, [locale]);

  return (
    <LiquidGlassProvider locales={COMPONENT_LOCALES[locale]}>
      <RootProvider
        i18n={i18nUI.provider(locale)}
        search={isPreviewRoute ? { enabled: false } : { SearchDialog }}
      >
        <PreviewSettingsProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </PreviewSettingsProvider>
      </RootProvider>
    </LiquidGlassProvider>
  );
}
