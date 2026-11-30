import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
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
      title: appName,
      url: localizeHref('/', locale),
    },
  };
}
