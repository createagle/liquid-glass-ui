'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type * as PageTree from 'fumadocs-core/page-tree';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  ChevronRightIcon,
  LayoutGridIcon,
} from 'lucide-react';
import { cn } from 'cn';

import { isRtlLocale, normalizeLocale, type AppLocale } from '@/lib/i18n';
import {
  getBlockIcon,
  getCategoryIcon,
  getComponentIcon,
  getOverviewIcon,
  type DocsIcon,
} from '@/lib/docs-icons';
import { BrandLogo } from '@/components/brand-logo';
import { SiteToolbarControls } from '@/components/preview-settings';
import { MobileSearchTrigger, SidebarSearchTrigger } from '@/components/search';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { LiquidGlassConfig } from '@/components/ui/liquid-glass-provider';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';

const OVERVIEW_LABEL: Record<AppLocale, string> = {
  en: 'Overview',
  zh: '概览',
  'zh-TW': '概覽',
  ja: '概要',
  ko: '개요',
  es: 'Resumen',
  fr: 'Aperçu',
  de: 'Übersicht',
  pt: 'Visão geral',
  ru: 'Обзор',
  it: 'Panoramica',
  ar: 'نظرة عامة',
};

function normalizePath(url: string) {
  return url.length > 1 && url.endsWith('/') ? url.slice(0, -1) : url;
}

type SidebarIcon = DocsIcon;

/**
 * Turns `---Name---` separators (and the pages after them) into collapsible
 * category folders, so a long flat list becomes a second-level menu without
 * moving any files or changing URLs. Pages before the first separator (e.g.
 * the section overview) stay top-level.
 */
function groupBySeparators(nodes: PageTree.Node[]): PageTree.Node[] {
  const result: PageTree.Node[] = [];
  let current: PageTree.Folder | null = null;

  for (const [idx, node] of nodes.entries()) {
    if (node.type === 'separator') {
      current = {
        type: 'folder',
        $id: node.$id ?? `category-${idx}`,
        name: node.name ?? '',
        children: [],
      };
      result.push(current);
    } else if (current) {
      current.children.push(node);
    } else {
      result.push(node);
    }
  }

  return result;
}

function isFolderActive(folder: PageTree.Folder, pathname: string): boolean {
  if (folder.index && normalizePath(folder.index.url) === pathname) return true;
  return folder.children.some((child) => {
    if (child.type === 'page') return normalizePath(child.url) === pathname;
    if (child.type === 'folder') return isFolderActive(child, pathname);
    return false;
  });
}

function NestedFolderItem({
  folder,
  pathname,
  icon: FolderItemIcon,
  getChildIcon,
}: {
  folder: PageTree.Folder;
  pathname: string;
  /** Icon shown before the folder name. */
  icon?: SidebarIcon;
  /** Icon for each child page (by URL). */
  getChildIcon?: (url: string) => SidebarIcon | null;
}) {
  const { setOpenMobile } = useSidebar();
  const hasActiveChild = React.useMemo(
    () => isFolderActive(folder, pathname),
    [folder, pathname]
  );
  const [open, setOpen] = React.useState(folder.defaultOpen ?? hasActiveChild);

  React.useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger
          render={
            <SidebarMenuButton
              isActive={hasActiveChild && !open}
              className="justify-between"
            />
          }
        >
          {FolderItemIcon ? <FolderItemIcon /> : null}
          <span>{folder.name}</span>
          <ChevronRightIcon
            className={cn(
              'ms-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 rtl:rotate-180',
              open && 'rotate-90 rtl:rotate-90'
            )}
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub open={open}>
            {folder.index ? (
              <SidebarMenuSubItem>
                <SidebarMenuSubButton
                  isActive={normalizePath(folder.index.url) === pathname}
                  render={
                    <Link
                      href={folder.index.url}
                      onClick={() => setOpenMobile(false)}
                    />
                  }
                >
                  <span>{folder.index.name}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ) : null}
            {folder.children.map((child, idx) => {
              if (child.type === 'page') {
                const ChildIcon = getChildIcon?.(child.url) ?? null;
                return (
                  <SidebarMenuSubItem key={child.$id ?? `${child.url}-${idx}`}>
                    <SidebarMenuSubButton
                      isActive={normalizePath(child.url) === pathname}
                      render={
                        <Link
                          href={child.url}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      {ChildIcon ? <ChildIcon /> : null}
                      <span>{child.name}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                );
              }
              return null;
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

interface SidebarSection {
  key: string;
  label: React.ReactNode;
  kind: 'overview' | 'components' | 'blocks' | 'folder';
  indexItem?: PageTree.Item;
  nodes: PageTree.Node[];
}

function buildSidebarSections(
  tree: PageTree.Root,
  overviewLabel: string
): SidebarSection[] {
  const sections: SidebarSection[] = [];
  const overviewNodes: PageTree.Node[] = [];

  for (const node of tree.children) {
    if (node.type === 'page') {
      overviewNodes.push(node);
    }
  }

  if (overviewNodes.length > 0) {
    sections.push({
      key: 'overview',
      label: overviewLabel,
      kind: 'overview',
      nodes: overviewNodes,
    });
  }

  for (const [idx, node] of tree.children.entries()) {
    if (node.type !== 'folder') continue;
    const firstUrl =
      node.index?.url ??
      node.children.find((c): c is PageTree.Item => c.type === 'page')?.url ??
      '';
    const kind: SidebarSection['kind'] = firstUrl.includes('/components')
      ? 'components'
      : firstUrl.includes('/blocks')
        ? 'blocks'
        : 'folder';

    sections.push({
      key: node.$id ?? `${kind}-${idx}`,
      label: node.name,
      kind,
      indexItem: node.index,
      nodes: node.children,
    });
  }

  return sections;
}

function SidebarTreeNav({ tree }: { tree: PageTree.Root }) {
  const pathname = normalizePath(usePathname() ?? '/');
  const { locale } = useI18n();
  const { setOpenMobile } = useSidebar();
  const overviewLabel = OVERVIEW_LABEL[normalizeLocale(locale)];

  const sections = React.useMemo(
    () => buildSidebarSections(tree, overviewLabel),
    [overviewLabel, tree]
  );

  return (
    <>
      {sections.map((section, sectionIndex) => (
          <React.Fragment key={section.key}>
            {sectionIndex > 0 ? <SidebarSeparator className="my-1" /> : null}
            <SidebarGroup>
              <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.indexItem ? (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={
                          normalizePath(section.indexItem.url) === pathname
                        }
                        render={
                          <Link
                            href={section.indexItem.url}
                            onClick={() => setOpenMobile(false)}
                          />
                        }
                      >
                        <LayoutGridIcon />
                        <span>{overviewLabel}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ) : null}

                  {groupBySeparators(section.nodes).map((node, idx) => {
                    if (node.type === 'page') {
                      const normalizedUrl = normalizePath(node.url);
                      const active = normalizedUrl === pathname;
                      // Section index pages (components / blocks overview)
                      const isSectionIndex =
                        (section.kind === 'components' &&
                          normalizedUrl.endsWith('/components')) ||
                        (section.kind === 'blocks' &&
                          normalizedUrl.endsWith('/blocks'));
                      const Icon =
                        section.kind === 'overview'
                          ? getOverviewIcon(node.url)
                          : section.kind === 'blocks'
                            ? getBlockIcon(node.url)
                            : section.kind === 'components'
                              ? getComponentIcon(node.url)
                              : null;

                      return (
                        <SidebarMenuItem key={node.$id ?? `${node.url}-${idx}`}>
                          <SidebarMenuButton
                            isActive={active}
                            render={
                              <Link
                                href={node.url}
                                onClick={() => setOpenMobile(false)}
                              />
                            }
                          >
                            {Icon ? <Icon /> : null}
                            <span>
                              {isSectionIndex ? overviewLabel : node.name}
                            </span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    }

                    if (node.type === 'folder') {
                      return (
                        <NestedFolderItem
                          key={node.$id ?? `folder-${idx}`}
                          folder={node}
                          pathname={pathname}
                          icon={
                            section.kind === 'components'
                              ? getCategoryIcon(
                                  node.children.find(
                                    (child): child is PageTree.Item =>
                                      child.type === 'page'
                                  )?.url
                                )
                              : undefined
                          }
                          getChildIcon={
                            section.kind === 'components'
                              ? getComponentIcon
                              : section.kind === 'blocks'
                                ? getBlockIcon
                                : undefined
                          }
                        />
                      );
                    }

                    return null;
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </React.Fragment>
      ))}
    </>
  );
}

function DesktopCollapsedControls() {
  const { isMobile, state } = useSidebar();
  if (isMobile || state !== 'collapsed') return null;

  return (
    <ButtonGroup className="fixed start-4 top-4 z-30 hidden md:flex">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      <MobileSearchTrigger />
    </ButtonGroup>
  );
}

export function DocsSidebarNav({
  tree,
  homeHref,
  brandName,
  children,
}: {
  tree: PageTree.Root;
  homeHref: string;
  brandName: string;
  children: React.ReactNode;
}) {
  const { locale } = useI18n();
  const mobileSide = isRtlLocale(normalizeLocale(locale)) ? 'left' : 'right';

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(16rem + max(0px, (100vw - 1536px) / 2))',
        } as React.CSSProperties
      }
    >
      <Sidebar
        variant="sidebar"
        mobileSide={mobileSide}
        glass={false}
        collapsible="offcanvas"
        resizable={false}
      >
        <div className="flex h-full w-full flex-col md:ms-auto md:w-64 md:ps-[env(safe-area-inset-left)] md:rtl:ps-[env(safe-area-inset-right)]">
          <SidebarHeader className="gap-2.5 border-b border-black/[0.06] p-3 dark:border-white/[0.08]">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={homeHref}
                className="inline-flex min-w-0 items-center gap-2 px-1 py-0.5 text-[15px] font-semibold tracking-tight text-foreground"
              >
                <BrandLogo className="size-6 shrink-0" />
                <span className="truncate">{brandName}</span>
              </Link>
              <SidebarTrigger
                glass={false}
                className="hidden shrink-0 text-muted-foreground hover:text-foreground md:inline-flex"
              />
            </div>
            <SidebarSearchTrigger />
          </SidebarHeader>

          <SidebarContent className="px-1 py-2">
            <SidebarTreeNav tree={tree} />
          </SidebarContent>

          <SidebarFooter className="p-3 pt-2">
            <SiteToolbarControls placement="sidebar" />
          </SidebarFooter>
        </div>
      </Sidebar>

      <DesktopCollapsedControls />

      {/* Not `SidebarInset`: that is a surface, on which every control turns flat. This is the page
          itself (the colour of the sidebar), so glass on it, like the Tabs above each preview, is
          drawn as anywhere else on a page. */}
      <main className="relative isolate flex w-full min-w-0 flex-1 flex-col bg-background dark:bg-[rgb(22_22_26)]">
        <LiquidGlassConfig glass={false}>
          {/* Mobile sticky top header (< 768px) */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md md:hidden">
            <Link
              href={homeHref}
              className="inline-flex min-w-0 items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground"
            >
              <BrandLogo className="size-6 shrink-0" />
              <span className="truncate">{brandName}</span>
            </Link>
            <div className="flex shrink-0 items-center gap-1">
              <MobileSearchTrigger />
              <SidebarTrigger glass={false} />
            </div>
          </header>

          <div className="flex w-full max-w-[1280px] flex-1 flex-col px-4 py-6 md:px-8 md:py-10 group-has-data-[state=collapsed]/sidebar-wrapper:mx-auto [--docs-toc-top:3.5rem] md:[--docs-toc-top:2rem] md:[--docs-toc-popover-top:0px]">
            {children}
          </div>
        </LiquidGlassConfig>
      </main>
    </SidebarProvider>
  );
}
