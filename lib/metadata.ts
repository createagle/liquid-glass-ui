import type { Metadata } from 'next';

import {
  DEFAULT_LANGUAGE,
  HTML_LANG_MAP,
  SUPPORTED_LANGUAGES,
  localizeHref,
  type AppLocale,
} from '@/lib/i18n';
import { appName, siteUrl, withBasePath } from '@/lib/shared';

/** Absolute public URL of a site path. */
export function absoluteUrl(path: string): string {
  return `${siteUrl}${withBasePath(path)}`;
}

/** `hreflang` → URL of every translation. `path` has no locale prefix (`/docs/components/button`). */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      SUPPORTED_LANGUAGES.map((locale) => [
        HTML_LANG_MAP[locale],
        absoluteUrl(localizeHref(path, locale)),
      ])
    ),
    'x-default': absoluteUrl(localizeHref(path, DEFAULT_LANGUAGE)),
  };
}

/**
 * Canonical URL, translations and share card of a page. Next.js replaces `alternates` and
 * `openGraph` as a whole instead of merging them with the layout's, so every page sets them here.
 */
export function pageMetadata({
  lang,
  path,
  image,
}: {
  lang: AppLocale;
  /** Without locale prefix */
  path: string;
  /** Site path of the share image, without `basePath` */
  image: string;
}): Metadata {
  const url = absoluteUrl(localizeHref(path, lang));

  return {
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: 'website',
      siteName: appName,
      url,
      images: { url: absoluteUrl(image), width: 1200, height: 630 },
    },
  };
}
