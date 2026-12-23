'use client';

import * as React from 'react';
import {
  BookMarkedIcon,
  BookmarkIcon,
  BookOpenIcon,
  HouseIcon,
  LogOutIcon,
  MoonIcon,
  PaletteIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  SettingsIcon,
  TagIcon,
  UserIcon,
} from 'lucide-react';

import {
  AppBar,
  AppBarAccessory,
  AppBarTab,
  type AppBarItem,
} from '@/components/blocks/app-bar';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  useDocsPageTOCState,
} from '@/components/blocks/docs-page';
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
  DropdownMenuLabel,
  DropdownMenuGroup,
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

const ARTICLE_PATH = '/courses/liquid-glass';
const ARTICLE_TITLE = 'Designing with Glass';
const ARTICLE_ITEMS: AppBarItem[] = [
  ...ITEMS,
  { href: '/search', label: 'Search', icon: <SearchIcon />, detached: true },
];
const SECTIONS = [
  'Why Glass',
  'Light at the Edge',
  'Depth and Layers',
  'Choosing a Tint',
  'Motion',
  'Legibility',
  'Accessibility',
  'Checklist',
];

/** The table of contents: a row above the tab bar or below the top bar, only its ring once minimized. */
function ArticleToc() {
  const items = useDocsPageTOCState();
  const index = items.findLastIndex((item) => item.active);
  const progress = (index + 1) / Math.max(1, items.length);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Table of contents"
            className="flex h-full cursor-pointer items-center gap-2.5 rounded-full px-2.5 text-start font-medium outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 focus-visible:ring-inset"
          />
        }
      >
        <svg viewBox="0 0 18 18" className="size-[18px] shrink-0 -rotate-90" aria-hidden="true">
          <circle cx="9" cy="9" r="7.5" fill="none" strokeWidth="2.5" className="stroke-foreground/15" />
          <circle
            cx="9"
            cy="9"
            r="7.5"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${progress} 1`}
            className="stroke-(--liquid-blue) transition-[stroke-dasharray] duration-300"
          />
        </svg>
        <span className="min-w-0 flex-1 truncate">
          {items[index]?.original.title ?? 'On This Page'}
        </span>
        <span className="shrink-0 pe-1 text-[12px] text-muted-foreground tabular-nums" dir="ltr">
          {Math.max(1, index + 1)} / {items.length}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={12}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>On This Page</DropdownMenuLabel>
          {items.map((item) => (
            <DropdownMenuItem
              key={item.id}
              onClick={() =>
                document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {item.original.title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Article({
  scrollRef,
  children,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const prefix = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const toc = React.useMemo(
    () => SECTIONS.map((title, index) => ({ title, url: `#${prefix}-${index}`, depth: 2 })),
    [prefix]
  );

  return (
    <DocsPage
      toc={toc}
      scrollContainer={scrollRef}
      // The table of contents is on the AppBar instead
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      className="mx-auto max-w-3xl"
    >
      {children}
      <DocsTitle>{ARTICLE_TITLE}</DocsTitle>
      <DocsDescription>
        Scroll down: the bar folds into the current page, and the title and the table of contents
        join it in one row. Click the current page to open the bar again.
      </DocsDescription>
      <DocsBody>
        {SECTIONS.map((title, index) => (
          <section key={title} className="space-y-3 pb-4">
            <h2 id={`${prefix}-${index}`} className="scroll-mt-24 text-[18px] font-semibold">
              {title}
            </h2>
            <p>
              Glass belongs to the layer that floats above the content: bars, menus and the controls
              people reach for. It bends what passes behind it, so the page stays present while the
              control stays readable.
            </p>
            <p>
              Keep it to one layer. Glass on glass has nothing left to bend, and the edge that tells
              the two apart is gone. Whatever sits on a glass surface is drawn flat instead.
            </p>
          </section>
        ))}
      </DocsBody>
    </DocsPage>
  );
}

export function AppBarAccessoryDemo({ glass = true }: { glass?: boolean }) {
  const [pathname, setPathname] = React.useState(ARTICLE_PATH);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const page = ARTICLE_ITEMS.find((item) => item.href === pathname);

  return (
    <NavigateContext.Provider value={setPathname}>
      <div className="size-full pt-12">
        <div
          key={pathname}
          ref={scrollRef}
          className="size-full overflow-y-auto pb-(--app-bar-bottom)"
        >
          <AppBar
            glass={glass}
            items={ARTICLE_ITEMS}
            pathname={pathname}
            linkComponent={DemoLink}
            reserveSpace={false}
            brand={<span className="text-[17px] font-semibold tracking-tight">Atelier</span>}
          />
          <main className="mx-auto w-full max-w-6xl px-4 py-4 md:px-6">
            {pathname === ARTICLE_PATH ? (
              <Article scrollRef={scrollRef}>
                <AppBarAccessory title={ARTICLE_TITLE}>
                  <ArticleToc />
                </AppBarAccessory>
              </Article>
            ) : (
              <Card glass={glass}>
                <CardHeader>
                  <CardTitle>{page?.label}</CardTitle>
                  <CardDescription>
                    This page has no accessory, so the bar is on its own.
                  </CardDescription>
                  <Button
                    glass={glass}
                    className="mt-3 w-fit"
                    onClick={() => setPathname(ARTICLE_PATH)}
                  >
                    Open the Article
                  </Button>
                </CardHeader>
              </Card>
            )}
          </main>
        </div>
      </div>
    </NavigateContext.Provider>
  );
}

const LESSONS = ['Light at the Edge', 'Depth and Layers', 'Choosing a Tint', 'Motion'];

export function AppBarSlotsDemo({ glass = true }: { glass?: boolean }) {
  const [pathname, setPathname] = React.useState('/courses');
  const [lesson, setLesson] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  return (
    <NavigateContext.Provider value={setPathname}>
      <div className="size-full pt-12">
        <div className="size-full overflow-y-auto pb-(--app-bar-bottom)">
          <AppBar
            glass={glass}
            items={ITEMS}
            pathname={pathname}
            linkComponent={DemoLink}
            reserveSpace={false}
            brand={<span className="text-[17px] font-semibold tracking-tight">Atelier</span>}
            actions={
              <Button variant="ghost" size="icon" aria-label="Appearance">
                <MoonIcon />
              </Button>
            }
          />

          <AppBarAccessory className="gap-2.5 pe-2.5">
            <span
              aria-hidden="true"
              className="size-[38px] shrink-0 rounded-full bg-linear-to-br from-sky-400 to-indigo-500"
            />
            <span className="min-w-0 flex-1 truncate font-medium">{LESSONS[lesson % 4]}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </Button>
          </AppBarAccessory>
          <AppBarAccessory placement="end">
            <AppBarTab
              icon={<BookmarkIcon className={saved ? 'fill-current' : undefined} />}
              label="Save Course"
              active={saved}
              aria-pressed={saved}
              onClick={() => setSaved(!saved)}
            />
          </AppBarAccessory>

          <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 md:px-6">
            <h2 className="text-2xl font-bold tracking-tight">Living with Glass</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {Array.from({ length: 24 }, (_, index) => (
                <Card key={index} glass={glass} size="sm">
                  <CardHeader>
                    <CardTitle>{LESSONS[index % 4]}</CardTitle>
                    <CardDescription>Lesson {index + 1}</CardDescription>
                    <Button
                      glass={glass}
                      size="sm"
                      className="mt-2 w-fit"
                      onClick={() => {
                        setLesson(index);
                        setPlaying(true);
                      }}
                    >
                      <PlayIcon />
                      Play
                    </Button>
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
