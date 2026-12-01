import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { BrandLogo } from '@/components/brand-logo';
import {
  DEFAULT_LANGUAGE,
  localizeHref,
  type AppLocale,
} from './i18n';
import { appName } from './shared';

export function baseOptions(
  locale: AppLocale = DEFAULT_LANGUAGE
): BaseLayoutProps {
  return {
    i18n: false,
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-semibold">
          <BrandLogo className="size-6" />
          <span>{appName}</span>
        </span>
      ),
      url: localizeHref('/', locale),
    },
  };
}
