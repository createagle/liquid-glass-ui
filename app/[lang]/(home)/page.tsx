import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HomeView } from '@/components/home-view';
import { isPrefixedLocale } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { homeImageRoute } from '@/lib/shared';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) return {};
  return pageMetadata({ lang, path: '/', image: homeImageRoute });
}

export default async function LangHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return <HomeView lang={lang} />;
}
