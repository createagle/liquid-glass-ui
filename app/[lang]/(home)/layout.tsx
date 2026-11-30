import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { isPrefixedLocale } from '@/lib/i18n';
import { baseOptions } from '@/lib/layout.shared';
import { SiteToolbarControls } from '@/components/preview-settings';

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return (
    <HomeLayout
      {...baseOptions(lang)}
      themeSwitch={{
        enabled: true,
        component: <SiteToolbarControls placement="header" />,
      }}
    >
      {children}
    </HomeLayout>
  );
}
