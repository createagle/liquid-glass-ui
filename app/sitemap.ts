import type { MetadataRoute } from 'next';

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, localizeHref } from '@/lib/i18n';
import { absoluteUrl, languageAlternates } from '@/lib/metadata';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', ...source.getPages(DEFAULT_LANGUAGE).map((page) => page.url)];

  return paths.flatMap((path) => {
    const languages = languageAlternates(path);
    return SUPPORTED_LANGUAGES.map((locale) => ({
      url: absoluteUrl(localizeHref(path, locale)),
      alternates: { languages },
    }));
  });
}
