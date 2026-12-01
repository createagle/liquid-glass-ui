import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { SiteToolbarControls } from '@/components/preview-settings';
import { MobileSearchTrigger } from '@/components/search';
import {
  DEFAULT_LANGUAGE,
  localizeHref,
  type AppLocale,
} from '@/lib/i18n';
import { HOME_MESSAGES } from '@/lib/home-messages';
import { appName } from '@/lib/shared';

export function HomeLayoutShell({
  lang = DEFAULT_LANGUAGE,
  children,
}: {
  lang?: AppLocale;
  children: ReactNode;
}) {
  const t = HOME_MESSAGES[lang].nav;
  const links = [
    { href: '/docs', label: t.quickStart },
    { href: '/docs/components', label: t.components },
    { href: '/docs/blocks', label: t.blocks },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href={localizeHref('/', lang)}
            className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground"
          >
            <BrandLogo className="size-6 shrink-0" />
            <span className="whitespace-nowrap">{appName}</span>
          </Link>

          <nav
            aria-label={t.label}
            className="me-auto hidden items-center gap-1 md:flex"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={localizeHref(link.href, lang)}
                className="rounded-full px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-black/[0.06] hover:text-foreground focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40 focus-visible:outline-none dark:hover:bg-white/[0.09]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <MobileSearchTrigger />
            <SiteToolbarControls placement="header" />
          </div>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
