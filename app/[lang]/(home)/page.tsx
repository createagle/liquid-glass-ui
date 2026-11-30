import { notFound } from 'next/navigation';
import { HomeView } from '@/components/home-view';
import { isPrefixedLocale } from '@/lib/i18n';

export default async function LangHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return <HomeView lang={lang} />;
}
