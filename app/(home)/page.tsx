import type { Metadata } from 'next';
import { HomeView } from '@/components/home-view';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { homeImageRoute } from '@/lib/shared';

export const metadata: Metadata = pageMetadata({
  lang: DEFAULT_LANGUAGE,
  path: '/',
  image: homeImageRoute,
});

export default function HomePage() {
  return <HomeView lang={DEFAULT_LANGUAGE} />;
}
