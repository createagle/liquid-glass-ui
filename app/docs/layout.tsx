import { DocsLayoutShell } from '@/components/docs-layout-shell';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return <DocsLayoutShell lang={DEFAULT_LANGUAGE}>{children}</DocsLayoutShell>;
}
