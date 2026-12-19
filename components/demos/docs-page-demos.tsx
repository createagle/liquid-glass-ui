'use client';

import * as React from 'react';
import { RotateCwIcon } from 'lucide-react';

import {
  ChapterSplit,
  ChapterSplitContent,
  ChapterSplitGroup,
  ChapterSplitItem,
  ChapterSplitList,
  ChapterSplitPager,
} from '@/components/blocks/chapter-split';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  type DocsPageTOCItem,
} from '@/components/blocks/docs-page';
import { Button } from '@/components/ui/button';

export function DocsPageLiquidHeroDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const rawId = React.useId();
  const id = (slug: string) => `${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}-${slug}`;

  const toc = React.useMemo<DocsPageTOCItem[]>(
    () => [
      { title: 'Overview', url: `#${id('overview')}`, depth: 2 },
      { title: 'Installation', url: `#${id('installation')}`, depth: 2 },
      { title: 'Usage in Your Project', url: `#${id('usage')}`, depth: 2 },
      {
        title: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>1. Wrap root with</span>
            <code className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[11.5px] dark:bg-white/[0.1]">
              LiquidGlassProvider
            </code>
          </span>
        ),
        url: `#${id('provider')}`,
        depth: 3,
      },
      {
        title: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>2. Adjust opacity via</span>
            <code className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[11.5px] dark:bg-white/[0.1]">
              useLiquidGlass()
            </code>
          </span>
        ),
        url: `#${id('hook')}`,
        depth: 3,
      },
      { title: 'Local Tint & Accent', url: `#${id('local-tint')}`, depth: 2 },
      { title: 'Global Settings & Overrides', url: `#${id('global-settings')}`, depth: 2 },
      { title: 'Custom Languages', url: `#${id('languages')}`, depth: 3 },
      { title: 'Scoped Settings', url: `#${id('scoped')}`, depth: 3 },
      { title: 'Message Keys', url: `#${id('messages')}`, depth: 3 },
      { title: 'API Reference', url: `#${id('api')}`, depth: 2 },
      { title: 'DocsPage Props', url: `#${id('api-props')}`, depth: 3 },
      { title: 'TOC Item Schema', url: `#${id('api-toc')}`, depth: 4 },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rawId]
  );

  return (
    <div
      ref={scrollRef}
      className="h-[420px] w-full overflow-y-auto rounded-[20px] border border-border/70 bg-background/90 px-4 pb-6 md:px-6 md:pt-5"
    >
      <DocsPage
        toc={toc}
        scrollContainer={scrollRef}
        tableOfContent={{ className: 'top-0 max-h-[372px]' }}
        footer={{
          previous: {
            title: 'Navigation Menu',
            description: 'Floating Liquid Glass navigation bar',
            url: `#${id('overview')}`,
          },
          next: {
            title: 'Sidebar',
            description: 'Collapsible application sidebar',
            url: `#${id('api')}`,
          },
        }}
      >
        <DocsTitle>Liquid Glass Architecture</DocsTitle>
        <DocsDescription>
          Sticky borderless outline sidebar on desktop with internal scrolling, and a vertical collapsible bar on mobile.
        </DocsDescription>

        <DocsBody>
          <section className="space-y-2">
            <h2 id={id('overview')} className="scroll-mt-4 text-[18px] font-semibold">
              Overview
            </h2>
            <p className="text-muted-foreground">
              Scroll inside this container to watch the curved rail highlight and moving indicator dot track visible headings on desktop. The sidebar stays pinned and scrolls independently when the outline grows tall.
            </p>
            <p className="text-muted-foreground">
              Switch to the mobile viewport to inspect the sticky collapsible header bar with a circular reading progress ring and active heading title.
            </p>
          </section>

          <section className="space-y-2">
            <h2 id={id('installation')} className="scroll-mt-4 text-[18px] font-semibold">
              Installation
            </h2>
            <p className="text-muted-foreground">
              Install DocsPage from the Shadcn Registry with zero external Fumadocs runtime dependencies. All 12 built-in locales are bundled directly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 id={id('usage')} className="scroll-mt-4 text-[18px] font-semibold">
              Usage in Your Project
            </h2>
            <p className="text-muted-foreground">
              Compose your document layout with DocsTitle, DocsDescription, and DocsBody while passing your heading array to the toc prop.
            </p>

            <h3 id={id('provider')} className="scroll-mt-4 text-[15px] font-semibold">
              1. Wrap root with LiquidGlassProvider
            </h3>
            <p className="text-muted-foreground">
              Placing LiquidGlassProvider at the application root propagates language, reduced motion, and accent color tokens across every page.
            </p>

            <h3 id={id('hook')} className="scroll-mt-4 text-[15px] font-semibold">
              2. Adjust opacity via useLiquidGlass()
            </h3>
            <p className="text-muted-foreground">
              Read or update global settings continuously via hooks while keeping documentation reading chrome clean and distraction-free.
            </p>
          </section>

          <section className="space-y-2">
            <h2 id={id('local-tint')} className="scroll-mt-4 text-[18px] font-semibold">
              Local Tint & Accent
            </h2>
            <p className="text-muted-foreground">
              The active rail segment, moving indicator dot, and active heading link automatically follow the current Apple accent color.
            </p>
          </section>

          <section className="space-y-3">
            <h2 id={id('global-settings')} className="scroll-mt-4 text-[18px] font-semibold">
              Global Settings & Overrides
            </h2>
            <p className="text-muted-foreground">
              Override locale, messages, or disableMotion globally on LiquidGlassProvider or per DocsPage instance.
            </p>

            <h3 id={id('languages')} className="scroll-mt-4 text-[15px] font-semibold">
              Custom Languages
            </h3>
            <p className="text-muted-foreground">
              Built-in translations cover 12 languages including RTL Arabic layout mirroring for the SVG rail and chevrons.
            </p>

            <h3 id={id('scoped')} className="scroll-mt-4 text-[15px] font-semibold">
              Scoped Settings
            </h3>
            <p className="text-muted-foreground">
              Wrap any subtree with LiquidGlassConfig to localize or disable motion for that region without affecting the rest of the app.
            </p>

            <h3 id={id('messages')} className="scroll-mt-4 text-[15px] font-semibold">
              Message Keys
            </h3>
            <p className="text-muted-foreground">
              Override labels under messages.docsPage for &quot;On this page&quot;, &quot;No headings&quot;, &quot;Previous&quot;, and &quot;Next&quot;.
            </p>
          </section>

          <section className="space-y-3">
            <h2 id={id('api')} className="scroll-mt-4 text-[18px] font-semibold">
              API Reference
            </h2>
            <p className="text-muted-foreground">
              All sub-components accept standard HTML attributes and can be composed manually or via the root DocsPage slots.
            </p>

            <h3 id={id('api-props')} className="scroll-mt-4 text-[15px] font-semibold">
              DocsPage Props
            </h3>
            <p className="text-muted-foreground">
              Configure desktop sidebar options via tableOfContent, mobile collapsible options via tableOfContentPopover, and custom scroll containers via scrollContainer.
            </p>

            <h4 id={id('api-toc')} className="scroll-mt-4 text-[14px] font-semibold">
              TOC Item Schema
            </h4>
            <p className="text-muted-foreground">
              Each entry defines a title, hash url, heading depth (2–4), and optional step badge rendered directly on the left rail.
            </p>
          </section>
        </DocsBody>
      </DocsPage>
    </div>
  );
}

export function DocsPageClerkStyleDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const rawId = React.useId();
  const id = (slug: string) => `${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}-${slug}`;

  const toc = React.useMemo<DocsPageTOCItem[]>(
    () => [
      { title: 'Create Project', url: `#${id('step-1')}`, depth: 2, step: 1 },
      { title: 'Install Registry Item', url: `#${id('step-2')}`, depth: 2, step: 2 },
      { title: 'Configure Theme Tokens', url: `#${id('step-2-a')}`, depth: 3 },
      { title: 'Deploy Static Site', url: `#${id('step-3')}`, depth: 2, step: 3 },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rawId]
  );

  return (
    <div
      ref={scrollRef}
      className="h-[340px] w-full overflow-y-auto rounded-[20px] border border-border/70 bg-background/90 px-4 pb-6 md:px-6 md:pt-5"
    >
      <DocsPage
        toc={toc}
        scrollContainer={scrollRef}
        tableOfContent={{
          style: 'clerk',
          single: true,
          className: 'top-0 max-h-[296px]',
        }}
      >
        <DocsTitle>Quick Start Guide</DocsTitle>
        <DocsDescription>
          Clerk-style angled rail with numbered step markers and single-heading highlight mode.
        </DocsDescription>

        <DocsBody>
          <section className="space-y-2">
            <h2 id={id('step-1')} className="scroll-mt-4 text-[17px] font-semibold">
              1. Create Project
            </h2>
            <p className="text-muted-foreground">
              Initialize a Next.js or Vite workspace with Tailwind CSS v4 enabled. Verify that your global stylesheet imports the theme token layer.
            </p>
          </section>

          <section className="space-y-2">
            <h2 id={id('step-2')} className="scroll-mt-4 text-[17px] font-semibold">
              2. Install Registry Item
            </h2>
            <p className="text-muted-foreground">
              Add DocsPage via the Shadcn CLI. The CLI resolves collapsible and liquid-glass-provider automatically.
            </p>

            <h3 id={id('step-2-a')} className="scroll-mt-4 text-[15px] font-semibold">
              Configure Theme Tokens
            </h3>
            <p className="text-muted-foreground">
              Customize accent presets using CSS variables or LiquidGlassProvider props.
            </p>
          </section>

          <section className="space-y-2">
            <h2 id={id('step-3')} className="scroll-mt-4 text-[17px] font-semibold">
              3. Deploy Static Site
            </h2>
            <p className="text-muted-foreground">
              Build and export your documentation site with zero server runtime requirements.
            </p>
          </section>
        </DocsBody>
      </DocsPage>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  A docs site: ChapterSplit navigation + DocsPage in the content pane        */
/* -------------------------------------------------------------------------- */

interface SiteHeading {
  id: string;
  title: string;
  depth: 2 | 3;
  body: string[];
}

interface SitePage {
  slug: string;
  group: string;
  title: string;
  description: string;
  headings: SiteHeading[];
}

const SITE_PAGES: SitePage[] = [
  {
    slug: 'introduction',
    group: 'Getting Started',
    title: 'Introduction',
    description: 'What Liquid Glass UI is and how its pieces fit together.',
    headings: [
      { id: 'what', title: 'What it is', depth: 2, body: ['A component library that follows the macOS 27 and iOS 27 design kits. Every surface shares one glass material, so menus, sheets and controls change together when you move the transparency slider.', 'Components are copied into your project with the shadcn CLI, so you own the code and can change anything.'] },
      { id: 'principles', title: 'Principles', depth: 2, body: ['Glass is chosen with one `glass` prop. Layout follows the viewport: below 768 pixels you get the iPhone version of a component, above it the Mac one.'] },
      { id: 'material', title: 'One material', depth: 3, body: ['Panels, menus and controls all read the same transparency value. A control placed on a glass panel turns into a flat fill instead of stacking a second layer of glass.'] },
      { id: 'responsive', title: 'Two personalities', depth: 3, body: ['Selects become bottom sheets on phones, dialogs slide up from the bottom, and long lists push pages like a navigation stack.'] },
      { id: 'next-steps', title: 'Next steps', depth: 2, body: ['Install the base styles, wrap your app in the provider and add your first component. The pages on the left walk through each step.'] },
    ],
  },
  {
    slug: 'installation',
    group: 'Getting Started',
    title: 'Installation',
    description: 'Add the registry and install components with the shadcn CLI.',
    headings: [
      { id: 'registry', title: 'Register the registry', depth: 2, body: ['Run `shadcn registry add` once with the Liquid Glass URL. After that every component can be installed by name.'] },
      { id: 'styles', title: 'Base styles', depth: 2, body: ['The `liquid-glass` item adds the color, material and transparency tokens. Components fall back to the default transparency if you never add a provider.'] },
      { id: 'components', title: 'Adding components', depth: 2, body: ['Each component installs its own dependencies, including other components it uses. Blocks such as this docs page land in `components/blocks`.', 'Re-running the command updates a component in place; review the diff before committing.'] },
      { id: 'troubleshooting', title: 'Troubleshooting', depth: 3, body: ['If glass looks flat, check that WebGL2 is available. Without it the kernel falls back to an SVG filter and then to frosted glass.'] },
    ],
  },
  {
    slug: 'theming',
    group: 'Getting Started',
    title: 'Theming',
    description: 'Transparency, accent color and dark mode.',
    headings: [
      { id: 'transparency', title: 'Transparency', depth: 2, body: ['`tint` runs from 0 (clear) to 1 (tinted) and defaults to 0.75. Clear glass refracts strongly; tinted glass is calm and nearly opaque.'] },
      { id: 'accent', title: 'Accent color', depth: 2, body: ['Pick a system accent or any color. Buttons, selections, focus rings and progress follow it.'] },
      { id: 'scoped', title: 'Scoped settings', depth: 3, body: ['Wrap part of a page in `LiquidGlassConfig` to give it its own transparency or accent; overlays opened from inside keep the same look.'] },
      { id: 'dark', title: 'Dark mode', depth: 2, body: ['Add the `dark` class to any ancestor. Glass, fills and rim light all switch to their dark variants.'] },
    ],
  },
  {
    slug: 'button',
    group: 'Components',
    title: 'Button',
    description: 'Six semantic variants with an optional glass material.',
    headings: [
      { id: 'variants', title: 'Variants', depth: 2, body: ['`default`, `secondary`, `outline`, `ghost`, `destructive` and `link`. Glass is not a variant: pass `glass` to any of them.'] },
      { id: 'sizes', title: 'Sizes', depth: 2, body: ['Sizes follow the Mac controls on desktop and grow to 44-point touch targets on phones.'] },
      { id: 'groups', title: 'Button groups', depth: 3, body: ['Put several buttons in a `ButtonGroup` to share one glass capsule; the buttons inside flatten automatically.'] },
      { id: 'accessibility', title: 'Accessibility', depth: 2, body: ['Icon-only buttons need an `aria-label`. Pressed toggles use `aria-pressed`.'] },
    ],
  },
  {
    slug: 'dialog',
    group: 'Components',
    title: 'Dialog',
    description: 'A centered panel on desktop, a bottom sheet on phones.',
    headings: [
      { id: 'anatomy', title: 'Anatomy', depth: 2, body: ['Trigger, content, header, footer and close button, the same parts as shadcn/ui.'] },
      { id: 'phones', title: 'On phones', depth: 2, body: ['Below 768 pixels the dialog becomes a bottom sheet you can swipe down to dismiss.'] },
      { id: 'nested', title: 'Nested menus', depth: 3, body: ['Menus opened inside the sheet become its next page instead of stacking a second sheet.'] },
    ],
  },
  {
    slug: 'docs-page',
    group: 'Blocks',
    title: 'DocsPage',
    description: 'This very layout: a table of contents beside the article.',
    headings: [
      { id: 'layout', title: 'Layout', depth: 2, body: ['Wide enough, the outline sits beside the article. Narrower than `breakpoint` — measured on the page itself — it collapses into a bar with a reading-progress ring.'] },
      { id: 'scroll-container', title: 'Scroll containers', depth: 2, body: ['Here the page scrolls inside the content pane of ChapterSplit, so its `scrollRef` is passed to `scrollContainer`. Headings are tracked inside that pane and clicking an entry scrolls it.'] },
      { id: 'sticky-bar', title: 'The sticky bar', depth: 3, body: ['The collapsed bar sticks to the top of the pane. If the scroll container has top padding, the bar subtracts it so no gap is left above.'] },
      { id: 'footer', title: 'Footer links', depth: 2, body: ['Use the built-in previous / next links, or render your own pager at the end of the article like this demo does.'] },
    ],
  },
];

const SITE_GROUPS = [...new Set(SITE_PAGES.map((page) => page.group))];

/** Renders `code` spans in the sample text. */
function withCode(text: string) {
  return text.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? (
      <code key={i} dir="ltr" className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[0.9em] dark:bg-white/[0.1]">
        {part}
      </code>
    ) : (
      part
    )
  );
}

export function DocsPageChapterSplitDemo({ glass = true }: { glass?: boolean }) {
  const [slug, setSlug] = React.useState('introduction');
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const prefix = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const page = SITE_PAGES.find((item) => item.slug === slug)!;
  const index = SITE_PAGES.indexOf(page);
  const previous = SITE_PAGES[index - 1];
  const next = SITE_PAGES[index + 1];
  const anchor = (heading: SiteHeading) => `${prefix}-${page.slug}-${heading.id}`;
  const toc: DocsPageTOCItem[] = page.headings.map((heading) => ({
    title: heading.title,
    url: `#${anchor(heading)}`,
    depth: heading.depth,
  }));

  return (
    <ChapterSplit glass={glass} className="h-[640px] w-full md:h-[560px]">
      <ChapterSplitList title="Documentation">
        {SITE_GROUPS.map((group) => (
          <ChapterSplitGroup key={group} label={group}>
            {SITE_PAGES.filter((item) => item.group === group).map((item) => (
              <ChapterSplitItem
                key={item.slug}
                active={item.slug === slug}
                title={item.title}
                onClick={() => setSlug(item.slug)}
              />
            ))}
          </ChapterSplitGroup>
        ))}
      </ChapterSplitList>

      {/* The pane's scrolling body is the DocsPage scroll container. */}
      <ChapterSplitContent title={page.title} scrollKey={page.slug} scrollRef={scrollRef}>
        <DocsPage
          key={page.slug}
          toc={toc}
          scrollContainer={scrollRef}
          // The pane is narrower than the window: switch layouts on the page's own width.
          breakpoint={640}
          articleClassName="px-5 pt-3 pb-4 md:px-6"
          tableOfContent={{ className: 'top-0 max-h-[480px] pt-3 pe-3' }}
          breadcrumb={
            <div className="text-[13px] text-muted-foreground md:text-[12px]">
              {page.group} <span aria-hidden="true">›</span> {page.title}
            </div>
          }
        >
          <DocsDescription>{page.description}</DocsDescription>
          <DocsBody>
            {page.headings.map((heading) => {
              const Heading = heading.depth === 2 ? 'h2' : 'h3';
              return (
                <section key={heading.id} className="space-y-2">
                  <Heading
                    id={anchor(heading)}
                    className={
                      heading.depth === 2
                        ? 'scroll-mt-14 text-[18px] font-semibold'
                        : 'scroll-mt-14 text-[15px] font-semibold'
                    }
                  >
                    {heading.title}
                  </Heading>
                  {heading.body.map((paragraph) => (
                    <p key={paragraph.slice(0, 24)} className="text-muted-foreground">
                      {withCode(paragraph)}
                    </p>
                  ))}
                </section>
              );
            })}
          </DocsBody>
          {/* Inside DocsPage the pager ends the article (beside the outline), not the whole pane;
              the article already has side padding, so drop the pager's own. */}
          <ChapterSplitPager
            className="mt-2 px-0 md:px-0"
            previous={previous && { title: previous.title, onSelect: () => setSlug(previous.slug) }}
            next={next && { title: next.title, onSelect: () => setSlug(next.slug) }}
          />
        </DocsPage>
      </ChapterSplitContent>
    </ChapterSplit>
  );
}

export function DocsPageLoadingDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = React.useState(false);
  const rawId = React.useId();
  const id = (slug: string) => `${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}-${slug}`;

  // Stand-in for a request: the page content arrives after 1.5 s
  const load = React.useCallback(() => {
    setLoaded(false);
    const timer = window.setTimeout(() => setLoaded(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(load, [load]);

  const toc: DocsPageTOCItem[] = loaded
    ? [
        { title: 'Requirements', url: `#${id('requirements')}`, depth: 2 },
        { title: 'Install the Styles', url: `#${id('styles')}`, depth: 2 },
        { title: 'Add a Component', url: `#${id('component')}`, depth: 2 },
      ]
    : [];

  return (
    <div className="flex w-full flex-col items-start gap-4">
      <Button size="sm" variant="outline" loading={!loaded} onClick={load}>
        <RotateCwIcon />
        Reload
      </Button>
      <div
        ref={scrollRef}
        className="h-[420px] w-full overflow-y-auto rounded-[20px] border border-border/70 bg-background/90 px-4 pb-6 md:px-6 md:pt-5"
      >
        <DocsPage
          loading={!loaded}
          toc={toc}
          scrollContainer={scrollRef}
          tableOfContent={{ className: 'top-0 max-h-[372px]' }}
        >
          {/* The title comes from the navigation, so it shows right away */}
          <DocsTitle>Installation</DocsTitle>
          <DocsDescription>
            {loaded ? 'Add Liquid Glass UI to an existing Next.js project in three steps.' : null}
          </DocsDescription>
          <DocsBody>
            {loaded ? (
              <>
                <section className="space-y-2">
                  <h2 id={id('requirements')} className="scroll-mt-4 text-[18px] font-semibold">
                    Requirements
                  </h2>
                  <p className="text-muted-foreground">
                    React 19, Tailwind CSS 4 and a project already set up for shadcn/ui.
                  </p>
                </section>
                <section className="space-y-2">
                  <h2 id={id('styles')} className="scroll-mt-4 text-[18px] font-semibold">
                    Install the Styles
                  </h2>
                  <p className="text-muted-foreground">
                    The liquid-glass item brings the color, material and tint tokens every
                    component reads. Install it once, before the first component.
                  </p>
                </section>
                <section className="space-y-2">
                  <h2 id={id('component')} className="scroll-mt-4 text-[18px] font-semibold">
                    Add a Component
                  </h2>
                  <p className="text-muted-foreground">
                    Each component installs from the registry with its dependencies, ready to
                    import from your components folder.
                  </p>
                </section>
              </>
            ) : null}
          </DocsBody>
        </DocsPage>
      </div>
    </div>
  );
}
