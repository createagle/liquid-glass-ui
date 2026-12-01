import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { HomeLayoutShell } from '@/components/home-layout-shell';
import { isPrefixedLocale } from '@/lib/i18n';

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return <HomeLayoutShell lang={lang}>{children}</HomeLayoutShell>;
}
