import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type * as PageTree from 'fumadocs-core/page-tree';
import { createRelativeLink } from 'fumadocs-ui/mdx';

import { source } from '@/lib/source';
import { getMDXComponents } from '@/components/mdx';
import {
  DocsPageActions,
  DocsPageFooterClient,
} from '@/components/docs-page-actions';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  type DocsPageNavLink,
} from '@/components/blocks/docs-page';
import { docsRoute, getPageImagePath, gitConfig, withBasePath } from '@/lib/shared';
import { DEFAULT_LANGUAGE, type AppLocale } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';

function flattenTreePages(nodes: PageTree.Node[]): PageTree.Item[] {
  const pages: PageTree.Item[] = [];
  for (const node of nodes) {
    if (node.type === 'page') {
      pages.push(node);
    } else if (node.type === 'folder') {
      if (node.index) pages.push(node.index);
      pages.push(...flattenTreePages(node.children));
    }
  }
  return pages;
}

function findNeighbourLinks(
  tree: PageTree.Root,
  currentUrl: string
): { previous?: DocsPageNavLink; next?: DocsPageNavLink } {
  const pages = flattenTreePages(tree.children);
  const idx = pages.findIndex((item) => item.url === currentUrl);
  if (idx === -1) return {};
  const prev = pages[idx - 1];
  const next = pages[idx + 1];
  return {
    previous: prev ? { title: prev.name, url: prev.url } : undefined,
    next: next ? { title: next.name, url: next.url } : undefined,
  };
}

export async function DocsPageView({
  lang = DEFAULT_LANGUAGE,
  slug,
}: {
  lang?: AppLocale;
  slug?: string[];
}) {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const markdownUrl = withBasePath(`/llms.mdx${page.url}.md`);
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${encodeURI(page.path)}`;
  const { previous, next } = findNeighbourLinks(
    source.getPageTree(lang),
    page.url
  );

  return (
    <DocsPage
      toc={toc}
      full={page.data.full}
      footer={false}
      // Page width (not viewport) at which the TOC column appears: TOC ≈ 300px
      // incl. gap, so the article keeps ≥ ~640px. With the 16rem sidebar open
      // that is a ≥ 1280px window; narrower pages get the collapsible TOC bar.
      breakpoint={960}
      // Full-bleed TOC bar: cancel the page padding (px-4 py-6 / md:px-8
      // md:py-10) so it is flush with the top and sides even before scrolling,
      // and pad its contents back to line up with the article text. With the
      // sidebar collapsed on desktop, the floating sidebar/search pill
      // (fixed at top-4 start-4, 38px tall) shares the bar's row.
      tableOfContentPopover={{
        className: [
          '-mx-4 -mt-6 md:-mx-8 md:-mt-10',
          '[&_[data-slot=docs-page-toc-popover-trigger]]:px-4 md:[&_[data-slot=docs-page-toc-popover-trigger]]:px-8',
          '[&_[data-slot=docs-page-toc-popover-content]>div]:px-4 md:[&_[data-slot=docs-page-toc-popover-content]>div]:px-8',
          'md:group-has-data-[state=collapsed]/sidebar-wrapper:[&_[data-slot=docs-page-toc-popover-surface]]:pt-[15px]',
          'md:group-has-data-[state=collapsed]/sidebar-wrapper:[&_[data-slot=docs-page-toc-popover-trigger]]:ps-24!',
        ].join(' '),
      }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsPageActions markdownUrl={markdownUrl} githubUrl={githubUrl} />
      <DocsBody className="prose max-w-none flex-1">
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
      <DocsPageFooterClient previous={previous} next={next} />
    </DocsPage>
  );
}

export function getDocsPageMetadata({
  lang = DEFAULT_LANGUAGE,
  slug,
}: {
  lang?: AppLocale;
  slug?: string[];
}): Metadata {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    ...pageMetadata({
      lang,
      path: [docsRoute, ...page.slugs].join('/'),
      image: getPageImagePath(page).path,
    }),
  };
}
