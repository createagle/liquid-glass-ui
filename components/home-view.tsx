import Link from 'next/link';
import { SparklesIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DEFAULT_LANGUAGE,
  localizeHref,
  type AppLocale,
} from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';

export function HomeView({ lang = DEFAULT_LANGUAGE }: { lang?: AppLocale }) {
  const t = SITE_MESSAGES[lang].home;

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(at_20%_25%,oklch(0.86_0.15_245/0.35)_0px,transparent_52%),radial-gradient(at_80%_20%,oklch(0.84_0.17_320/0.32)_0px,transparent_48%),radial-gradient(at_50%_85%,oklch(0.86_0.14_195/0.3)_0px,transparent_54%)] dark:bg-[radial-gradient(at_20%_25%,oklch(0.42_0.2_255/0.35)_0px,transparent_52%),radial-gradient(at_80%_20%,oklch(0.42_0.22_325/0.32)_0px,transparent_48%),radial-gradient(at_50%_85%,oklch(0.4_0.16_195/0.28)_0px,transparent_54%)]"
      />
      <div className="mx-auto max-w-2xl space-y-6">
        <Badge variant="secondary" size="lg" className="gap-1.5">
          <SparklesIcon className="text-(--apple-blue)" />
          {t.badge}
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Apple Liquid UI
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          {t.description}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            glass
            size="lg"
            nativeButton={false}
            render={<Link href={localizeHref('/docs/components/button', lang)} />}
          >
            <SparklesIcon />
            {t.primaryCta}
          </Button>
          <Button
            variant="secondary"
            glass
            size="lg"
            nativeButton={false}
            render={<Link href={localizeHref('/docs', lang)} />}
          >
            {t.secondaryCta}
          </Button>
        </div>
      </div>
    </main>
  );
}
