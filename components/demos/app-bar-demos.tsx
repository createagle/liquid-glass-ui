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
  ShareIcon,
  TableOfContentsIcon,
  TagIcon,
  UserIcon,
} from 'lucide-react';

import {
  AppBar,
  AppBarAccessory,
  AppBarAction,
  AppBarTab,
  useAppBarActions,
  type AppBarItem,
} from '@/components/blocks/app-bar';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsPageToc,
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tree } from '@/components/ui/tree';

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

const ARTICLE_ITEMS: AppBarItem[] = [
  ...ITEMS,
  { href: '/search', label: 'Search', icon: <SearchIcon />, detached: true },
];

interface CourseNode {
  /** The address of an article, or the name of a chapter. */
  id: string;
  label: string;
  children?: CourseNode[];
}

const COURSE: CourseNode[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    children: [
      { id: '/courses/designing-with-glass', label: 'Designing with Glass' },
      { id: '/courses/light-and-depth', label: 'Light and Depth' },
      { id: '/courses/keeping-text-readable', label: 'Keeping Text Readable' },
    ],
  },
  {
    id: 'practice',
    label: 'In Practice',
    children: [
      { id: '/courses/bars-and-menus', label: 'Bars and Menus' },
      { id: '/courses/motion-and-touch', label: 'Motion and Touch' },
      { id: '/courses/testing-on-devices', label: 'Testing on Devices' },
    ],
  },
];
const ARTICLES = COURSE.flatMap((chapter) => chapter.children ?? []);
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

const CONTROL =
  'flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-full px-2.5 text-start font-medium outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 focus-visible:ring-inset';

/** The chapters of the course and their articles; on phones all in one list, too. */
function CourseTree({ pathname, onSelect }: { pathname: string; onSelect?: () => void }) {
  const navigate = React.useContext(NavigateContext);
  return (
    <Tree
      mobileLayout="outline"
      aria-label="Course"
      data={COURSE}
      selectedId={pathname}
      getSelectable={(node) => !node.children}
      showSelectedCheck={false}
      onSelect={(href) => {
        onSelect?.();
        navigate(href);
      }}
    />
  );
}

/** The course for the AppBar: the same as in its column, in a popover (a drawer on phones). */
function CourseMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<button type="button" aria-label="Course" className={CONTROL} />}>
        <TableOfContentsIcon className="size-[18px] shrink-0" />
        <span className="min-w-0 flex-1 truncate">
          {ARTICLES.find((article) => article.id === pathname)?.label}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        // From the edge of the glass, which is 6px around the trigger
        alignOffset={-6}
        sideOffset={12}
        mobileTitle="Course"
        aria-label="Course"
        className="w-60 md:p-2"
      >
        <CourseTree pathname={pathname} onSelect={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}

/** The table of contents for the AppBar: the same as in its column, in a popover (a drawer on phones). */
function ArticleToc() {
  const [open, setOpen] = React.useState(false);
  const items = useDocsPageTOCState();
  const index = items.findLastIndex((item) => item.active);
  const progress = (index + 1) / Math.max(1, items.length);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<button type="button" aria-label="On this page" className={CONTROL} />}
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
        <span
          className="shrink-0 pe-1 text-[12px] text-muted-foreground tabular-nums max-md:hidden"
          dir="ltr"
        >
          {Math.max(1, index + 1)} / {items.length}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        // From the edge of the glass, which is 6px around the trigger
        alignOffset={-6}
        sideOffset={12}
        aria-label="On this page"
        className="w-60"
      >
        <DocsPageToc
          className="static flex max-h-[min(24rem,60dvh)] w-full p-0 lg:w-full"
          onItemClick={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  );
}

function Article({
  title,
  scrollRef,
  children,
}: {
  title: string;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const prefix = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const toc = React.useMemo(
    () => SECTIONS.map((section, index) => ({ title: section, url: `#${prefix}-${index}`, depth: 2 })),
    [prefix]
  );

  return (
    <DocsPage
      toc={toc}
      scrollContainer={scrollRef}
      // Without room for the column, the table of contents is on the AppBar instead
      tableOfContent={{ className: 'w-52! max-xl:hidden!' }}
      tableOfContentPopover={{ enabled: false }}
      className="[--docs-toc-top:5.5rem]"
    >
      {children}
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription>
        Wide enough, the course and the table of contents are beside the article. With less room
        they move to the bar, and scrolling down brings them together in its middle.
      </DocsDescription>
      <DocsBody>
        {SECTIONS.map((section, index) => (
          <section key={section} className="space-y-3 pb-4">
            <h2 id={`${prefix}-${index}`} className="scroll-mt-24 text-[18px] font-semibold">
              {section}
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

/** Any other page of the site: without an accessory, the bar is on its own. */
function OtherPage({ glass, pathname }: { glass: boolean; pathname: string }) {
  const navigate = React.useContext(NavigateContext);
  return (
    <Card glass={glass} className="w-full">
      <CardHeader>
        <CardTitle>{ARTICLE_ITEMS.find((item) => item.href === pathname)?.label}</CardTitle>
        <CardDescription>This page has no accessory, so the bar is on its own.</CardDescription>
        <Button glass={glass} className="mt-3 w-fit" onClick={() => navigate(ARTICLES[0].id)}>
          Open the Article
        </Button>
      </CardHeader>
    </Card>
  );
}

export function AppBarAccessoryDemo({ glass = true }: { glass?: boolean }) {
  const [pathname, setPathname] = React.useState(ARTICLES[0].id);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const article = ARTICLES.find((item) => item.id === pathname);
  // As a router does with a new page
  React.useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <NavigateContext.Provider value={setPathname}>
      <div className="size-full pt-12">
        <div ref={scrollRef} className="size-full overflow-y-auto pb-(--app-bar-bottom)">
          <AppBar
            glass={glass}
            items={ARTICLE_ITEMS}
            pathname={pathname}
            linkComponent={DemoLink}
            reserveSpace={false}
            brand={<span className="text-[17px] font-semibold tracking-tight">Atelier</span>}
          />
          <main className="mx-auto flex w-full max-w-6xl items-start gap-8 px-4 py-4 md:px-6">
            {article ? (
              <>
                {/* Wide pages have a column for each, narrow ones a piece of glass on the bar */}
                <nav aria-label="Course" className="sticky top-22 w-52 shrink-0 max-xl:hidden">
                  <CourseTree pathname={pathname} />
                </nav>
                <Article key={pathname} title={article.label} scrollRef={scrollRef}>
                  <AppBarAccessory placement="center-start" media="(width < 80rem)">
                    <CourseMenu pathname={pathname} />
                  </AppBarAccessory>
                  <AppBarAccessory placement="center-end" media="(width < 80rem)">
                    <ArticleToc />
                  </AppBarAccessory>
                </Article>
              </>
            ) : (
              <OtherPage glass={glass} pathname={pathname} />
            )}
          </main>
        </div>
      </div>
    </NavigateContext.Provider>
  );
}

const LESSONS = ['Light at the Edge', 'Depth and Layers', 'Choosing a Tint', 'Motion'];

/** Links by their `href`, actions by the `name` of their `AppBarAction`. */
const CHOICES = [
  { name: '/', label: 'Home' },
  { name: '/showcase', label: 'Showcase' },
  // The phone tab bar does not have these
  { name: '/pricing', label: 'Pricing', className: 'max-md:hidden' },
  { name: 'share', label: 'Share', className: 'max-md:hidden' },
  { name: 'appearance', label: 'Appearance', className: 'max-md:hidden' },
];

export function AppBarSlotsDemo({ glass = true }: { glass?: boolean }) {
  const [pathname, setPathname] = React.useState('/courses');
  const [lesson, setLesson] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  // Usually in the component of a page, while the AppBar is in the layout
  const [kept, setKept] = React.useState(['share', 'appearance']);
  useAppBarActions(
    Object.fromEntries(CHOICES.map(({ name }) => [name, kept.includes(name)]))
  );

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
              <>
                <AppBarAction show="open">
                  <Button variant="secondary">
                    <ShareIcon />
                    Share
                  </Button>
                </AppBarAction>
                <AppBarAction show="minimized" name="share">
                  <Button variant="ghost" size="icon" aria-label="Share">
                    <ShareIcon />
                  </Button>
                </AppBarAction>
                <AppBarAction name="appearance">
                  <Button variant="ghost" size="icon" aria-label="Appearance">
                    <MoonIcon />
                  </Button>
                </AppBarAction>
              </>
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold tracking-tight">Living with Glass</h2>
              <ToggleGroup
                glass={glass}
                multiple
                value={kept}
                onValueChange={setKept}
                aria-label="At the end of the minimized bar"
              >
                {CHOICES.map(({ name, label, className }) => (
                  <ToggleGroupItem key={name} value={name} className={className}>
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <p className="text-[14px] text-muted-foreground">
              This page chooses what stays at the end of the bar. Pick some above and scroll down.
            </p>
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
