import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { SiteToolbarControls } from '@/components/preview-settings';
import { MobileSearchTrigger, SidebarSearchTrigger } from '@/components/search';
import { DEFAULT_LANGUAGE, type AppLocale } from '@/lib/i18n';

export function DocsLayoutShell({
  lang = DEFAULT_LANGUAGE,
  children,
}: {
  lang?: AppLocale;
  children: ReactNode;
}) {
  const options = baseOptions(lang);

  return (
    <DocsLayout
      tree={source.getPageTree(lang)}
      {...options}
      themeSwitch={{ enabled: false }}
      sidebar={{ footer: <SiteToolbarControls placement="sidebar" /> }}
      searchToggle={{
        components: {
          lg: <SidebarSearchTrigger />,
          sm: <MobileSearchTrigger />,
        },
      }}
    >
      {children}
    </DocsLayout>
  );
}
