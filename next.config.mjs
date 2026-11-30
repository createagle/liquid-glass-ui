import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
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

export default withMDX(config);
