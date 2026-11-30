import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { Provider } from '@/components/provider';
import { DEFAULT_LANGUAGE, HTML_LANG_MAP } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { cn } from '@/lib/utils';
import './global.css';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    default: 'Apple Liquid UI',
    template: '%s | Apple Liquid UI',
  },
  description: SITE_MESSAGES[DEFAULT_LANGUAGE].metaDescription,
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={HTML_LANG_MAP[DEFAULT_LANGUAGE]}
      className={cn('font-sans', geist.variable)}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen antialiased">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
