'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpenIcon, HouseIcon, SearchIcon } from 'lucide-react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';

import { HomeLayoutShell } from '@/components/home-layout-shell';
import { Button } from '@/components/ui/button';
import {
  localizeHref,
  resolveLocaleFromPathname,
  type AppLocale,
} from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { NOT_FOUND_MESSAGES } from '@/lib/not-found-messages';
import { appName } from '@/lib/shared';

const subscribe = () => () => {};

/**
 * One static `404.html` answers every missing URL, so the language comes from
 * the address in the browser (`/zh/...` → Chinese), not from the build.
 */
function useBrowserLocale(): AppLocale | null {
  // Not read: the build renders `/_not-found`. It re-renders the page on a
  // client navigation between missing URLs (a language switch in `next dev`)
  usePathname();
  return React.useSyncExternalStore(
    subscribe,
    () => resolveLocaleFromPathname(window.location.pathname),
    () => null
  );
}

export function NotFoundView() {
  const browserLocale = useBrowserLocale();
  const locale = browserLocale ?? 'en';
  const t = NOT_FOUND_MESSAGES[locale];
  const { setOpenSearch } = useSearchContext();
  const href = (path: string) => localizeHref(path, locale);

  // The static page was built in English; title and description follow the address too
  React.useEffect(() => {
    if (!browserLocale) return;
    const title = `${t.title} | ${appName}`;
    const description = SITE_MESSAGES[browserLocale].metaDescription;
    const apply = () => {
      if (document.title !== title) document.title = title;
      const meta = document.querySelector('meta[name="description"]');
      if (meta && meta.getAttribute('content') !== description) meta.setAttribute('content', description);
    };
    apply();
    // Next commits the built (English) metadata after this effect has run
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true, attributes: true });
    return () => observer.disconnect();
  }, [browserLocale, t.title]);

  return (
    // Remounted once the language is known: hydration keeps the English
    // attributes (aria-label, title) the page was built with, even where the
    // client renders another language, so they must be created afresh
    <HomeLayoutShell key={browserLocale ?? 'pending'} lang={locale}>
      {/* Without JavaScript the English page shows as built */}
      <noscript>
        <style>{'[data-not-found]{visibility:visible!important}'}</style>
      </noscript>
      {/* Hidden for the one render before the language is known, so English never flashes */}
      <main
        data-not-found=""
        className={
          'flex flex-1 flex-col items-center justify-center px-4 pt-16 pb-[calc(6rem+var(--app-bar-bottom,0px))] text-center md:pt-24 md:pb-24' +
          (browserLocale ? '' : ' invisible')
        }
      >
        <p
          dir="ltr"
          className="bg-linear-to-b from-(--liquid-blue) to-(--liquid-blue)/40 bg-clip-text text-[96px] leading-none font-bold tracking-tighter text-transparent tabular-nums md:text-[128px]"
        >
          404
        </p>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-balance md:text-3xl">
          {t.title}
        </h1>
        <p className="mt-3 max-w-md text-base text-pretty text-muted-foreground">
          {t.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button nativeButton={false} render={<Link href={href('/')} />}>
            <HouseIcon />
            {t.home}
          </Button>
          <Button variant="secondary" nativeButton={false} render={<Link href={href('/docs')} />}>
            <BookOpenIcon />
            {t.docs}
          </Button>
          <Button variant="secondary" onClick={() => setOpenSearch(true)}>
            <SearchIcon />
            {t.search}
          </Button>
        </div>
      </main>
    </HomeLayoutShell>
  );
}
