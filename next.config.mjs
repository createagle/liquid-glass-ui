import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

const withMDX = createMDX();

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');

/** @type {import('next').NextConfig} */
const config = {
  basePath: basePath || undefined,
  reactStrictMode: true,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  turbopack: {
    resolveAlias: {
      // File preview: keep pdfjs-dist's optional native canvas out of the bundle.
      '@napi-rs/canvas': './components/blocks/file-preview/browser-canvas.ts',
    },
  },
};

/**
 * Static export only when building. With `output: 'export'` the dev server throws
 * "missing param in generateStaticParams()" for every URL a dynamic route did not
 * generate (`/nope` matches `[lang]`) instead of showing the 404 page; without it,
 * `dynamicParams = false` answers those URLs with the 404 page, as `out/` does.
 */
export default (phase) =>
  withMDX({ ...config, output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export' });
