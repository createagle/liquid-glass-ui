import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import { Provider } from '@/components/provider';
import { BACKDROP_SCRIPT } from '@/lib/backdrop';
import { DEFAULT_LANGUAGE, HTML_LANG_MAP } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { siteUrl } from '@/lib/shared';
import { cn } from '@/lib/utils';
import './global.css';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Liquid Glass UI',
    template: '%s | Liquid Glass UI',
  },
  description: SITE_MESSAGES[DEFAULT_LANGUAGE].metaDescription,
};

// Edge to edge, so `env(safe-area-inset-*)` has values: drawers, sheets and tab bars clear the home indicator.
export const viewport: Viewport = { viewportFit: 'cover' };

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={HTML_LANG_MAP[DEFAULT_LANGUAGE]}
      className={cn('font-sans', geist.variable)}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BACKDROP_SCRIPT }} />
      </head>
      <body className="flex flex-col min-h-screen antialiased">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
