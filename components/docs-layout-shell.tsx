import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { DocsSidebarNav } from '@/components/docs-sidebar-nav';
import { DEFAULT_LANGUAGE, localizeHref, type AppLocale } from '@/lib/i18n';
import { appName } from '@/lib/shared';

export function DocsLayoutShell({
  lang = DEFAULT_LANGUAGE,
  children,
}: {
  lang?: AppLocale;
  children: ReactNode;
}) {
  const tree = source.getPageTree(lang);

  return (
    <DocsSidebarNav
      tree={tree}
      homeHref={localizeHref('/', lang)}
      brandName={appName}
    >
      {children}
    </DocsSidebarNav>
  );
}
