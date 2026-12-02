import type { ReactNode } from 'react';
import { SiteAppBar } from '@/components/site-app-bar';
import { DEFAULT_LANGUAGE, type AppLocale } from '@/lib/i18n';
import { HOME_MESSAGES } from '@/lib/home-messages';

export function HomeLayoutShell({
  lang = DEFAULT_LANGUAGE,
  children,
}: {
  lang?: AppLocale;
  children: ReactNode;
}) {
  const t = HOME_MESSAGES[lang];

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteAppBar lang={lang} nav={t.nav} moreLabel={t.stage.more} />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
