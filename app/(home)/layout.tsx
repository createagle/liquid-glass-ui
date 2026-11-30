import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';
import { baseOptions } from '@/lib/layout.shared';
import { SiteToolbarControls } from '@/components/preview-settings';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <HomeLayout
      {...baseOptions(DEFAULT_LANGUAGE)}
      themeSwitch={{
        enabled: true,
        component: <SiteToolbarControls placement="header" />,
      }}
    >
      {children}
    </HomeLayout>
  );
}
