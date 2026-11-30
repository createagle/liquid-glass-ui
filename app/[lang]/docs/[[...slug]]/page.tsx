import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsPageView, getDocsPageMetadata } from '@/components/docs-page-view';
import { isPrefixedLocale } from '@/lib/i18n';
import { source } from '@/lib/source';

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return <DocsPageView lang={lang} slug={slug} />;
}

export async function generateStaticParams() {
  return source
    .generateParams('slug', 'lang')
    .filter((item) => isPrefixedLocale(item.lang))
    .map(({ lang, slug }) => ({ lang, slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return getDocsPageMetadata({ lang, slug });
}
