import { HomeLayoutShell } from '@/components/home-layout-shell';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';

export default function Layout({ children }: LayoutProps<'/'>) {
  return <HomeLayoutShell lang={DEFAULT_LANGUAGE}>{children}</HomeLayoutShell>;
}
