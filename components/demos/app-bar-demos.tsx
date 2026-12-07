'use client';

import * as React from 'react';
import {
  BookMarkedIcon,
  BookOpenIcon,
  HouseIcon,
  LogOutIcon,
  MoonIcon,
  PaletteIcon,
  SearchIcon,
  SettingsIcon,
  TagIcon,
  UserIcon,
} from 'lucide-react';

import { AppBar, AppBarTab, type AppBarItem } from '@/components/blocks/app-bar';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const ITEMS: AppBarItem[] = [
  { href: '/', label: 'Home', icon: <HouseIcon /> },
  { href: '/courses', label: 'Courses', icon: <BookOpenIcon /> },
  { href: '/learning', label: 'Learning', icon: <BookMarkedIcon />, featured: true, show: 'mobile' },
  { href: '/showcase', label: 'Showcase', icon: <PaletteIcon /> },
  { href: '/pricing', label: 'Pricing', icon: <TagIcon />, show: 'desktop' },
];

// Stands in for a router: a Next.js app passes `linkComponent={Link}` and `pathname={usePathname()}`.
const NavigateContext = React.createContext<(href: string) => void>(() => {});

function DemoLink({
  href,
  onClick,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const navigate = React.useContext(NavigateContext);
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        navigate(href);
      }}
      {...props}
    />
  );
}

function AccountMenu({ trigger }: { trigger: React.ReactElement }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <SettingsIcon />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <LogOutIcon />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppBarLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [pathname, setPathname] = React.useState('/');
  const title = ITEMS.find((item) => item.href === pathname)?.label;

  return (
    <NavigateContext.Provider value={setPathname}>
      <div className="size-full pt-12">
        {/* This page scrolls in its own container, so the container makes room for the tab bar */}
        <div className="size-full overflow-y-auto pb-(--app-bar-bottom)">
          <AppBar
            glass={glass}
            items={ITEMS}
            pathname={pathname}
            linkComponent={DemoLink}
            reserveSpace={false}
            brand={<span className="text-[17px] font-semibold tracking-tight">Atelier</span>}
            actions={
              <>
                <Button variant="ghost" size="icon" aria-label="Search">
                  <SearchIcon />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Appearance">
                  <MoonIcon />
                </Button>
                <AccountMenu
                  trigger={
                    <Button variant="secondary" size="icon" aria-label="Account">
                      <UserIcon />
                    </Button>
                  }
                />
              </>
            }
            tabBarEnd={<AccountMenu trigger={<AppBarTab icon={<UserIcon />} label="Me" />} />}
          />

          <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 md:px-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              <Drawer>
                <DrawerTrigger render={<Button glass={glass} size="sm" />}>Open Drawer</DrawerTrigger>
                <DrawerContent glass={glass}>
                  <DrawerHeader className="pb-10">
                    <DrawerTitle>Bottom Drawer</DrawerTitle>
                    <DrawerDescription>
                      The tab bar slides away while a bottom drawer is open.
                    </DrawerDescription>
                  </DrawerHeader>
                </DrawerContent>
              </Drawer>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {Array.from({ length: 24 }, (_, index) => (
                <Card key={index} glass={glass} size="sm">
                  <CardHeader>
                    <CardTitle>Lesson {index + 1}</CardTitle>
                    <CardDescription>
                      Scroll to the end: the last card stops above the tab bar.
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
    </NavigateContext.Provider>
  );
}
