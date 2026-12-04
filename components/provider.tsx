'use client';

import * as React from 'react';
import { DynamicFavicon } from '@/components/dynamic-favicon';
import SearchDialog from '@/components/search';
import { PreviewSettingsProvider } from '@/components/preview-settings';
import { DirectionProvider } from '@/components/ui/direction';
import {
  LIQUID_GLASS_LOCALE_MESSAGE_TYPE,
  LiquidGlassProvider,
} from '@/components/ui/liquid-glass-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  HTML_LANG_MAP,
  i18nUI,
  isRtlLocale,
  normalizeLocale,
  resolveLocaleFromPathname,
  type AppLocale,
} from '@/lib/i18n';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { usePathname } from 'next/navigation';

export function Provider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const routeLocale = resolveLocaleFromPathname(pathname);

  // Standalone demo viewport embedded by the docs device-frame iframes: docs search (⌘K / Ctrl+K)
  // belongs to the host page only, so the iframe must not mount its own search dialog / hotkey.
  const isPreviewRoute = pathname?.startsWith('/preview/') ?? false;

  // In standalone preview iframes (`/preview/[name]`), there is no locale URL prefix;
  // read the parent docs page's locale immediately and keep listening for postMessage updates.
  const [iframeLocale, setIframeLocale] = React.useState<AppLocale | null>(null);
  React.useEffect(() => {
    if (!isPreviewRoute) return;
    try {
      if (window.parent && window.parent !== window) {
        setIframeLocale(resolveLocaleFromPathname(window.parent.location.pathname));
      }
    } catch {
      // Ignore cross-origin parent access
    }
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: unknown; locale?: unknown } | null;
      if (
        data?.type === LIQUID_GLASS_LOCALE_MESSAGE_TYPE &&
        typeof data.locale === 'string'
      ) {
        setIframeLocale(normalizeLocale(data.locale));
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isPreviewRoute]);

  const locale = isPreviewRoute ? (iframeLocale ?? routeLocale) : routeLocale;
  const dir = isRtlLocale(locale) ? 'rtl' : 'ltr';

  React.useEffect(() => {
    document.documentElement.lang = HTML_LANG_MAP[locale];
    document.documentElement.dir = dir;
  }, [dir, locale]);

  return (
    <DirectionProvider direction={dir}>
      <LiquidGlassProvider locale={locale}>
        {/* RootProvider mounts its own Base UI DirectionProvider, which would reset it to `ltr` */}
        <RootProvider
          dir={dir}
          i18n={i18nUI.provider(locale)}
          search={isPreviewRoute ? { enabled: false } : { SearchDialog }}
        >
          {!isPreviewRoute && <DynamicFavicon />}
          <PreviewSettingsProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </PreviewSettingsProvider>
        </RootProvider>
      </LiquidGlassProvider>
    </DirectionProvider>
  );
}
