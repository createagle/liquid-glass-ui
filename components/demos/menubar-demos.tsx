'use client';

import * as React from 'react';
import {
  CopyIcon,
  FilePlus2Icon,
  FolderOpenIcon,
  Maximize2Icon,
  PrinterIcon,
  Redo2Icon,
  SaveIcon,
  ScissorsIcon,
  Share2Icon,
  SparklesIcon,
  Undo2Icon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@/components/ui/menubar';

export function MenubarLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [showStatusBar, setShowStatusBar] = React.useState(true);
  const [showPathBar, setShowPathBar] = React.useState(false);
  const [layoutMode, setLayoutMode] = React.useState('columns');
  const [lastAction, setLastAction] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-4">
      <Menubar glass={glass}>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent title="File" className="w-60 md:w-56">
            <MenubarGroup>
              <MenubarLabel>Document</MenubarLabel>
              <MenubarItem onClick={() => setLastAction('Created new document')}>
                <FilePlus2Icon />
                New Document
                <MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onClick={() => setLastAction('Opened recent project')}>
                <FolderOpenIcon />
                Open…
                <MenubarShortcut>⌘O</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onClick={() => setLastAction('Saved changes')}>
                <SaveIcon />
                Save
                <MenubarShortcut>⌘S</MenubarShortcut>
              </MenubarItem>
            </MenubarGroup>

            <MenubarSeparator />

            <MenubarGroup>
              <MenubarSub>
                <MenubarSubTrigger>
                  <Share2Icon />
                  Share &amp; Export
                </MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onClick={() => setLastAction('Shared via AirDrop')}>
                    AirDrop
                  </MenubarItem>
                  <MenubarItem onClick={() => setLastAction('Exported as PDF')}>
                    Export as PDF…
                  </MenubarItem>
                  <MenubarItem onClick={() => setLastAction('Copied collaboration link')}>
                    Copy Collaboration Link
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarItem onClick={() => setLastAction('Opened print preview')}>
                <PrinterIcon />
                Print…
                <MenubarShortcut>⌘P</MenubarShortcut>
              </MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent title="Edit" className="w-60 md:w-52">
            <MenubarGroup>
              <MenubarItem onClick={() => setLastAction('Undid last action')}>
                <Undo2Icon />
                Undo
                <MenubarShortcut>⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onClick={() => setLastAction('Redid action')}>
                <Redo2Icon />
                Redo
                <MenubarShortcut>⇧⌘Z</MenubarShortcut>
              </MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarItem onClick={() => setLastAction('Cut selection')}>
                <ScissorsIcon />
                Cut
                <MenubarShortcut>⌘X</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onClick={() => setLastAction('Copied selection')}>
                <CopyIcon />
                Copy
                <MenubarShortcut>⌘C</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>
                <SparklesIcon />
                Rewrite (No selection)
              </MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent title="View Options" className="w-60 md:w-56">
            <MenubarGroup>
              <MenubarLabel>Layout</MenubarLabel>
              <MenubarRadioGroup
                value={layoutMode}
                onValueChange={(value) => {
                  const next = String(value);
                  setLayoutMode(next);
                  setLastAction(`View mode: ${next}`);
                }}
              >
                <MenubarRadioItem value="icons">Icons</MenubarRadioItem>
                <MenubarRadioItem value="list">List</MenubarRadioItem>
                <MenubarRadioItem value="columns">Columns</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarGroup>

            <MenubarSeparator />

            <MenubarGroup>
              <MenubarLabel>Interface</MenubarLabel>
              <MenubarCheckboxItem
                checked={showStatusBar}
                onCheckedChange={(checked) => {
                  const next = Boolean(checked);
                  setShowStatusBar(next);
                  setLastAction(next ? 'Status bar shown' : 'Status bar hidden');
                }}
              >
                Show Status Bar
              </MenubarCheckboxItem>
              <MenubarCheckboxItem
                checked={showPathBar}
                onCheckedChange={(checked) => {
                  const next = Boolean(checked);
                  setShowPathBar(next);
                  setLastAction(next ? 'Path bar shown' : 'Path bar hidden');
                }}
              >
                Show Path Bar
              </MenubarCheckboxItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>Window</MenubarTrigger>
          <MenubarContent title="Window" className="w-56 md:w-48">
            <MenubarItem onClick={() => setLastAction('Minimized window')}>
              Minimize
              <MenubarShortcut>⌘M</MenubarShortcut>
            </MenubarItem>
            <MenubarItem onClick={() => setLastAction('Entered full screen')}>
              <Maximize2Icon />
              Enter Full Screen
              <MenubarShortcut>⌃⌘F</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>

      {lastAction ? (
        <Badge glass={glass} variant="secondary" className="h-auto max-w-full py-1 text-center font-normal whitespace-normal text-muted-foreground">
          {lastAction}
        </Badge>
      ) : null}
    </div>
  );
}

export function MenubarCompactDemo({ glass = true }: { glass?: boolean }) {
  const [fontFamily, setFontFamily] = React.useState('sf-pro');
  const [bold, setBold] = React.useState(true);
  const [italic, setItalic] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-1.5">
        <Menubar glass={glass}>
          <MenubarMenu>
            <MenubarTrigger>Format</MenubarTrigger>
            <MenubarContent title="Text Format" className="w-56 md:w-52">
              <MenubarGroup>
                <MenubarLabel>Style</MenubarLabel>
                <MenubarCheckboxItem
                  checked={bold}
                  onCheckedChange={(v) => setBold(Boolean(v))}
                >
                  Bold
                </MenubarCheckboxItem>
                <MenubarCheckboxItem
                  checked={italic}
                  onCheckedChange={(v) => setItalic(Boolean(v))}
                >
                  Italic
                </MenubarCheckboxItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarGroup>
                <MenubarLabel>Font Family</MenubarLabel>
                <MenubarRadioGroup
                  value={fontFamily}
                  onValueChange={(v) => setFontFamily(String(v))}
                >
                  <MenubarRadioItem value="sf-pro">SF Pro</MenubarRadioItem>
                  <MenubarRadioItem value="sf-mono">SF Mono</MenubarRadioItem>
                  <MenubarRadioItem value="new-york">New York</MenubarRadioItem>
                </MenubarRadioGroup>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>Align</MenubarTrigger>
            <MenubarContent title="Text Alignment" className="w-52 md:w-44">
              <MenubarItem>Align Left</MenubarItem>
              <MenubarItem>Center</MenubarItem>
              <MenubarItem>Align Right</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
    </div>
  );
}
