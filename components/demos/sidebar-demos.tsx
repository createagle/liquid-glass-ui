'use client';

import * as React from 'react';
import {
  ChevronRightIcon,
  ClockIcon,
  CloudIcon,
  FileTextIcon,
  FolderIcon,
  HardDriveIcon,
  InboxIcon,
  LayersIcon,
  SettingsIcon,
  SparklesIcon,
  StarIcon,
  Trash2Icon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarFullWidthTrigger,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Switch } from '@/components/ui/switch';

export function SidebarLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [activeItem, setActiveItem] = React.useState('recents');
  const [query, setQuery] = React.useState('');
  const [tagsOpen, setTagsOpen] = React.useState(true);
  const [kitOpen, setKitOpen] = React.useState(false);
  const [iosOpen, setIosOpen] = React.useState(false);

  const favoriteItems = [
    { id: 'recents', label: 'Recents', icon: ClockIcon, badge: '12' },
    { id: 'airdrop', label: 'AirDrop', icon: SparklesIcon },
    { id: 'icloud', label: 'iCloud Drive', icon: CloudIcon, badge: '3' },
    { id: 'starred', label: 'Favorites', icon: StarIcon },
  ];

  const filteredFavorites = favoriteItems.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative h-full min-h-[380px] w-full overflow-hidden bg-background/30">
      <SidebarProvider className="h-full min-h-0">
        <Sidebar
          glass={glass}
          variant="floating"
          collapsible="icon"
          className="absolute"
        >
          <SidebarHeader>
            <div className="flex items-center gap-2 px-1.5 pt-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--liquid-blue) text-white shadow-xs group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:rounded-[10px]">
                <FolderIcon className="size-4" />
              </div>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-[13px] font-semibold text-foreground">
                  Finder
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  macOS 27 Sidebar
                </p>
              </div>
              <SidebarFullWidthTrigger className="ms-auto" />
            </div>
            <div className="group-data-[collapsible=icon]:hidden">
              <SidebarInput
                placeholder="Filter sidebar…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Favorites</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {filteredFavorites.map((item) => {
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          tooltip={item.label}
                          isActive={activeItem === item.id}
                          onClick={() => setActiveItem(item.id)}
                        >
                          <Icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                        {item.badge ? (
                          <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarSeparator />

            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip="Projects"
                      onClick={() => setTagsOpen((prev) => !prev)}
                    >
                      <LayersIcon />
                      <span>Projects</span>
                      <ChevronRightIcon
                        className={`ml-auto size-3.5 transition-transform duration-150 ${
                          tagsOpen ? 'rotate-90' : 'rtl:rotate-180'
                        }`}
                      />
                    </SidebarMenuButton>
                    <SidebarMenuSub open={tagsOpen}>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          onClick={() => setKitOpen((prev) => !prev)}
                        >
                          <span>Apple UI Kit 27</span>
                          <ChevronRightIcon
                            className={`ml-auto size-3.5 transition-transform duration-150 ${
                              kitOpen ? 'rotate-90' : 'rtl:rotate-180'
                            }`}
                          />
                        </SidebarMenuSubButton>
                        <SidebarMenuSub open={kitOpen}>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                              href="#kit-macos"
                              isActive={activeItem === 'kit-macos'}
                              onClick={(e) => {
                                e.preventDefault();
                                setActiveItem('kit-macos');
                              }}
                            >
                              <span>macOS 27 Spec</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                              onClick={() => setIosOpen((prev) => !prev)}
                            >
                              <span>iOS 27 Spec</span>
                              <ChevronRightIcon
                                className={`ml-auto size-3.5 transition-transform duration-150 ${
                                  iosOpen ? 'rotate-90' : 'rtl:rotate-180'
                                }`}
                              />
                            </SidebarMenuSubButton>
                            <SidebarMenuSub open={iosOpen}>
                              <SidebarMenuSubItem>
                                <SidebarMenuSubButton
                                  href="#kit-ios-touch"
                                  isActive={activeItem === 'kit-ios-touch'}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    setActiveItem('kit-ios-touch');
                                  }}
                                >
                                  <span>Touch &amp; Radii</span>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                              <SidebarMenuSubItem>
                                <SidebarMenuSubButton
                                  href="#kit-ios-drawer"
                                  isActive={activeItem === 'kit-ios-drawer'}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    setActiveItem('kit-ios-drawer');
                                  }}
                                >
                                  <span>Bottom Drawer</span>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            </SidebarMenuSub>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          href="#prototypes"
                          isActive={activeItem === 'prototypes'}
                          onClick={(e) => {
                            e.preventDefault();
                            setActiveItem('prototypes');
                          }}
                        >
                          <span>Prototypes</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          href="#exports"
                          isActive={activeItem === 'exports'}
                          onClick={(e) => {
                            e.preventDefault();
                            setActiveItem('exports');
                          }}
                        >
                          <span>Exports</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip="Trash"
                      isActive={activeItem === 'trash'}
                      onClick={() => setActiveItem('trash')}
                    >
                      <Trash2Icon />
                      <span>Trash</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Settings"
                  isActive={activeItem === 'settings'}
                  onClick={() => setActiveItem('settings')}
                >
                  <SettingsIcon />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset glass={glass} className="md:m-2.5 md:ms-0 md:rounded-[22px]">
          <header className="flex h-12 shrink-0 items-center justify-between border-b border-black/[0.06] px-3.5 dark:border-white/[0.08]">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span className="text-[13px] font-semibold text-foreground">
                Active: {activeItem}
              </span>
            </div>
            <Badge glass={glass} variant="secondary" dir="ltr">⌘B</Badge>
          </header>
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="text-[14px] font-semibold text-foreground">
              Finder Workspace
            </p>
            <p className="max-w-xs text-[12px] leading-relaxed text-muted-foreground">
              Press ⌘B or click the sidebar button to toggle the collapsed rail.
            </p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

export function SidebarInsetDemo({ glass = true }: { glass?: boolean }) {
  const [mailbox, setMailbox] = React.useState('inbox');

  const boxes = [
    { id: 'inbox', label: 'Inbox', icon: InboxIcon, count: '8' },
    { id: 'icloud', label: 'iCloud Archive', icon: CloudIcon, count: '24' },
    { id: 'disk', label: 'On My Mac', icon: HardDriveIcon },
  ];

  return (
    <div className="relative h-full min-h-[380px] w-full overflow-hidden bg-background/25">
      <SidebarProvider className="h-full min-h-0">
        <Sidebar
          glass={glass}
          variant="inset"
          collapsible="offcanvas"
          className="absolute"
        >
          <SidebarHeader>
            <div className="flex items-center justify-between ps-2 text-[13px] font-semibold text-foreground">
              Mail
              <SidebarFullWidthTrigger />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Mailboxes</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {boxes.map((box) => {
                    const Icon = box.icon;
                    return (
                      <SidebarMenuItem key={box.id}>
                        <SidebarMenuButton
                          isActive={mailbox === box.id}
                          onClick={() => setMailbox(box.id)}
                        >
                          <Icon />
                          <span>{box.label}</span>
                        </SidebarMenuButton>
                        {box.count ? (
                          <SidebarMenuBadge>{box.count}</SidebarMenuBadge>
                        ) : null}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset glass={glass}>
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-black/[0.06] px-3.5 dark:border-white/[0.08]">
            <SidebarTrigger />
            <span className="text-[13px] font-semibold">
              Inset Workspace · {mailbox}
            </span>
          </header>
          <div className="grid flex-1 grid-cols-1 gap-3 p-4 sm:grid-cols-2">
            {[
              'Liquid Glass Release Review Notes',
              'macOS 27 Sketch Kit Asset Sync',
              'Registry Build Pipeline Passed',
              'Mobile Drawer Touch Ergonomics Update',
            ].map((subject) => (
              <div
                key={subject}
                className="flex flex-col justify-between rounded-2xl bg-black/[0.04] p-3.5 dark:bg-white/[0.06]"
              >
                <span className="text-[13px] font-medium text-foreground">
                  {subject}
                </span>
                <span className="mt-2 text-[11px] text-muted-foreground">
                  Today 9:41 AM · Liquid Glass Team
                </span>
              </div>
            ))}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

export function SidebarRightDemo({ glass = true }: { glass?: boolean }) {
  const [snapGrid, setSnapGrid] = React.useState(true);
  const [livePreview, setLivePreview] = React.useState(true);

  return (
    <div className="relative h-full min-h-[380px] w-full overflow-hidden bg-background/25">
      <SidebarProvider className="h-full min-h-0">
        <SidebarInset glass={glass} className="md:m-2.5 md:me-0 md:rounded-[22px]">
          <header className="flex h-12 shrink-0 items-center justify-between border-b border-black/[0.06] px-4 dark:border-white/[0.08]">
            <span className="text-[13px] font-semibold">Canvas</span>
            <SidebarTrigger />
          </header>
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
            <Badge glass={glass}>Inspector (side=&quot;right&quot;)</Badge>
            <p className="max-w-xs text-[12px] text-muted-foreground">
              Toggle the right-hand inspector panel to adjust canvas properties.
            </p>
          </div>
        </SidebarInset>

        <Sidebar
          glass={glass}
          side="right"
          variant="floating"
          collapsible="offcanvas"
          className="absolute"
        >
          <SidebarHeader>
            <div className="flex items-center justify-between ps-2 text-[13px] font-semibold">
              Inspector
              <SidebarFullWidthTrigger />
            </div>
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Canvas Guides</SidebarGroupLabel>
              <SidebarGroupContent className="flex flex-col gap-2 px-2">
                <div className="flex items-center justify-between rounded-xl bg-black/[0.04] px-3 py-2.5 dark:bg-white/[0.07]">
                  <span className="text-[13px] font-medium">Snap to Grid</span>
                  <Switch glass={glass} checked={snapGrid} onCheckedChange={setSnapGrid} />
                </div>
                <div className="flex items-center justify-between rounded-xl bg-black/[0.04] px-3 py-2.5 dark:bg-white/[0.07]">
                  <span className="text-[13px] font-medium">Live Glass Preview</span>
                  <Switch
                    glass={glass}
                    checked={livePreview}
                    onCheckedChange={setLivePreview}
                  />
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}

export function SidebarDoubleDemo({ glass = true }: { glass?: boolean }) {
  const [file, setFile] = React.useState('Button.tsx');
  const [section, setSection] = React.useState('Variants');

  const files = ['Button.tsx', 'Card.tsx', 'Dialog.tsx', 'Sidebar.tsx'];
  const outline = ['Imports', 'Variants', 'Props', 'Component'];

  return (
    <div className="relative h-full min-h-[380px] w-full overflow-hidden bg-background/25">
      <SidebarProvider
        side="double"
        defaultWidth={{ left: 220, right: 200 }}
        className="h-full min-h-0"
      >
        <Sidebar glass={glass} side="left" variant="floating" className="absolute">
          <SidebarHeader>
            <div className="flex items-center justify-between ps-2 text-[13px] font-semibold">
              Explorer
              <SidebarFullWidthTrigger />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>components</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {files.map((name) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton
                        isActive={file === name}
                        onClick={() => setFile(name)}
                      >
                        <FileTextIcon />
                        <span>{name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset glass={glass}>
          <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-black/[0.06] px-3 dark:border-white/[0.08]">
            <div className="flex min-w-0 items-center gap-2">
              <SidebarTrigger side="left" />
              <span className="truncate text-[13px] font-semibold">{file}</span>
            </div>
            <SidebarTrigger side="right" />
          </header>
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-[14px] font-semibold">{section}</p>
            <div className="flex flex-wrap justify-center gap-2" dir="ltr">
              <Badge glass={glass} variant="secondary">⌘B</Badge>
              <Badge glass={glass} variant="secondary">⌘⌥B</Badge>
            </div>
          </div>
        </SidebarInset>

        <Sidebar glass={glass} side="right" variant="floating" className="absolute">
          <SidebarHeader>
            <div className="flex items-center justify-between ps-2 text-[13px] font-semibold">
              Outline
              <SidebarFullWidthTrigger />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>{file}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {outline.map((name) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton
                        isActive={section === name}
                        onClick={() => setSection(name)}
                      >
                        <span>{name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}
