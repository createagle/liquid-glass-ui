import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Liquid Glass UI';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
export const homeImageRoute = '/og/home.png';

/** Public site origin, used for absolute links handed to external services. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://liquid-glass-ui.createagle.top'
).replace(/\/+$/, '');

export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');

export function withBasePath(path: string): string {
  if (!basePath) return path;
  return `${basePath}${path.startsWith('/') ? path : `/${path}`}`;
}

export const gitConfig = {
  user: 'createagle',
  repo: 'liquid-glass-ui',
  branch: 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

/** Share image of a docs page, without `basePath`. */
export function getPageImagePath(page: { slugs: string[] }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, path: getImageUrl(segments) };
}
