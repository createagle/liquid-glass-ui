import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import {
  isPrefixedLocale,
  PREFIXED_LANGUAGES,
} from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';

export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LANGUAGES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) return {};
  return {
    description: SITE_MESSAGES[lang].metaDescription,
  };
}

export default async function LangLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  if (!isPrefixedLocale(lang)) notFound();
  return children;
}
