'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BlocksIcon,
  BookOpenIcon,
  ChevronRightIcon,
  EllipsisIcon,
  HouseIcon,
  LanguagesIcon,
  LayoutGridIcon,
  PaletteIcon,
  SearchIcon,
  SunMoonIcon,
} from 'lucide-react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { useSearchContext } from 'fumadocs-ui/contexts/search';

import { BrandLogo } from '@/components/brand-logo';
import {
  ColorModeDropdown,
  GITHUB_URL,
  GithubIcon,
  GlobalBackdropPicker,
  LanguageDropdown,
  SiteToolbarControls,
} from '@/components/preview-settings';
import { MobileSearchTrigger } from '@/components/search';
import { AppBar, AppBarTab, type AppBarItem } from '@/components/blocks/app-bar';
import { Card } from '@/components/ui/card';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item';
import type { HomeMessages } from '@/lib/home-messages';
import { localizeHref, normalizeLocale, type AppLocale } from '@/lib/i18n';
import { SITE_MESSAGES } from '@/lib/locales';
import { appName } from '@/lib/shared';
import { cn } from '@/lib/utils';

/** Landing page navigation: top bar on desktop, tab bar with a "More" drawer on phones. */
export function SiteAppBar({
  lang,
  nav,
  moreLabel,
}: {
  lang: AppLocale;
  nav: HomeMessages['nav'];
  moreLabel: string;
}) {
  const href = (path: string) => localizeHref(path, lang);
  const items: AppBarItem[] = [
    { href: href('/'), label: nav.home, icon: <HouseIcon />, show: 'mobile', exact: true },
    { href: href('/docs'), label: nav.docs, icon: <BookOpenIcon />, show: 'mobile' },
    { href: href('/docs'), label: nav.quickStart, show: 'desktop' },
    { href: href('/docs/components'), label: nav.components, icon: <LayoutGridIcon /> },
    { href: href('/docs/blocks'), label: nav.blocks, icon: <BlocksIcon /> },
  ];

  return (
    <AppBar
      items={items}
      pathname={usePathname()}
      linkComponent={Link}
      messages={{ label: nav.label }}
      brand={
        <Link
          href={href('/')}
          className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground"
        >
          <BrandLogo className="size-6 shrink-0" />
          <span className="whitespace-nowrap">{appName}</span>
        </Link>
      }
      actions={
        <>
          <MobileSearchTrigger />
          <SiteToolbarControls placement="header" />
        </>
      }
      tabBarEnd={<MoreDrawer label={moreLabel} />}
    />
  );
}

/** Everything the desktop bar keeps at its end, as an iOS grouped list. */
function MoreDrawer({ label }: { label: string }) {
  const { locale, locales } = useI18n();
  const { setOpenSearch } = useSearchContext();
  const currentLocale = normalizeLocale(locale);
  const t = SITE_MESSAGES[currentLocale];
  const [open, setOpen] = React.useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<AppBarTab icon={<EllipsisIcon />} label={label} />} />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{label}</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Card size="sm" className="gap-0 py-0">
            <MoreRow
              icon={<SearchIcon />}
              title={t.search.triggerAriaLabel}
              onClick={() => {
                setOpen(false);
                setOpenSearch(true);
              }}
            />
            <LanguageDropdown
              trigger={
                <MoreRow
                  icon={<LanguagesIcon />}
                  title={t.preview.languageTitle}
                  value={locales?.find((item) => item.locale === currentLocale)?.name}
                />
              }
            />
            <GlobalBackdropPicker
              trigger={<MoreRow icon={<PaletteIcon />} title={t.preview.themeTitle} />}
            />
            <ColorModeDropdown
              trigger={<MoreRow icon={<SunMoonIcon />} title={t.preview.colorModeTitle} />}
            />
            <Item
              className={ROW}
              render={<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" />}
            >
              <MoreRowContent icon={<GithubIcon className="size-5" />} title="GitHub" />
            </Item>
          </Card>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

const ROW =
  'rounded-none border-0 not-first:border-t not-first:border-black/[0.06] focus-visible:ring-inset dark:not-first:border-white/[0.08]';

interface MoreRowContentProps {
  icon: React.ReactNode;
  title: string;
  /** Current setting, before the chevron. */
  value?: string;
}

function MoreRow({
  icon,
  title,
  value,
  ...props
}: MoreRowContentProps & Omit<React.ComponentProps<'button'>, 'title' | 'value'>) {
  return (
    <Item
      className={cn(ROW, 'cursor-pointer text-start active:bg-black/[0.07] dark:active:bg-white/[0.09]')}
      render={
        // Content inside the button: as a menu trigger, `props` carries its own (empty) children
        <button type="button" {...props}>
          <MoreRowContent icon={icon} title={title} value={value} />
        </button>
      }
    />
  );
}

function MoreRowContent({ icon, title, value }: MoreRowContentProps) {
  return (
    <>
      <ItemMedia variant="icon">{icon}</ItemMedia>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
      </ItemContent>
      <ItemActions className="text-muted-foreground">
        {value}
        <ChevronRightIcon aria-hidden="true" className="size-4 opacity-60 rtl:rotate-180" />
      </ItemActions>
    </>
  );
}
