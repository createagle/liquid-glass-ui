import type { Metadata } from 'next';
import { DocsPageView, getDocsPageMetadata } from '@/components/docs-page-view';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';
import { source } from '@/lib/source';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  return <DocsPageView lang={DEFAULT_LANGUAGE} slug={params.slug} />;
}

export async function generateStaticParams() {
  return source
    .generateParams('slug', 'lang')
    .filter((item) => item.lang === DEFAULT_LANGUAGE)
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<'/docs/[[...slug]]'>
): Promise<Metadata> {
  const params = await props.params;
  return getDocsPageMetadata({ lang: DEFAULT_LANGUAGE, slug: params.slug });
}
