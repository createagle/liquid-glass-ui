import { DEFAULT_LANGUAGE } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { brandOgImage } from '@/lib/og-image';
import { appName } from '@/lib/shared';

export const dynamic = 'force-static';

export function GET() {
  return brandOgImage({
    title: appName,
    description: SITE_MESSAGES[DEFAULT_LANGUAGE].metaDescription,
  });
}
