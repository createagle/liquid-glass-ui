import { source } from '@/lib/source';
import { notFound } from 'next/navigation';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';
import { brandOgImage } from '@/lib/og-image';
import { getPageImagePath } from '@/lib/shared';

export const revalidate = false;

export async function GET(
  _req: Request,
  { params }: RouteContext<'/og/docs/[...slug]'>
) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1), DEFAULT_LANGUAGE);
  if (!page) notFound();

  return brandOgImage({
    title: page.data.title,
    description: page.data.description,
  });
}

export function generateStaticParams() {
  return source.getPages(DEFAULT_LANGUAGE).map((page) => ({
    slug: getPageImagePath(page).segments,
  }));
}
