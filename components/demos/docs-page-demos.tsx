'use client';

import * as React from 'react';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  type DocsPageTOCItem,
} from '@/components/ui/docs-page';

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
