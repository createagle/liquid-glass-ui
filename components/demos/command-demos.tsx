'use client';

import * as React from 'react';
import {
  CalculatorIcon,
  CalendarIcon,
  CreditCardIcon,
  FileTextIcon,
  FolderOpenIcon,
  MoonIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  UserIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import { DrawerPageChevron } from '@/components/ui/drawer';
import { Kbd } from '@/components/ui/kbd';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

export function CommandLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [lastAction, setLastAction] = React.useState<string | null>(null);

  const runAction = (label: string) => {
    setLastAction(`Executed: ${label}`);
    setOpen(false);
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <Button
        glass={glass}
        variant="secondary"
        className="w-full justify-between px-3.5 text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <SearchIcon className="size-4 shrink-0" />
          <span className="truncate">Search apps, docs, or settings…</span>
        </span>
        <Kbd className="hidden md:inline-flex">⌘J</Kbd>
      </Button>
      {lastAction ? (
        <p className="text-center text-xs text-muted-foreground">{lastAction}</p>
      ) : null}

      <CommandDialog glass={glass} open={open} onOpenChange={setOpen} shortcut="j">
        <Command>
          <CommandInput placeholder="Search apps, docs, or settings…" />
          <CommandList>
            <CommandEmpty>No matching commands</CommandEmpty>
            <CommandGroup heading="Suggestions">
              <CommandItem onSelect={() => runAction('Calendar')}>
                <CalendarIcon />
                <span>Calendar</span>
                <CommandShortcut>⌘1</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runAction('Calculator')}>
                <CalculatorIcon />
                <span>Calculator</span>
                <CommandShortcut>⌘2</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runAction('Toggle Liquid Glass')}>
                <SparklesIcon />
                <span>Toggle Liquid Glass</span>
                <CommandShortcut>⇧⌘L</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Settings">
              <CommandItem onSelect={() => runAction('Profile')}>
                <UserIcon />
                <span>Profile</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runAction('Billing')}>
                <CreditCardIcon />
                <span>Billing</span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => runAction('System Settings')}>
                <SettingsIcon />
                <span>System Settings</span>
                <CommandShortcut>⌘,</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  );
}

export function CommandDialogDemo({ glass = true }: { glass?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <Button glass={glass} variant="secondary" onClick={() => setOpen(true)}>
        <SearchIcon className="size-4" />
        <span>Quick Open File</span>
        <Kbd className="ms-1 hidden md:inline-flex">⇧⌘K</Kbd>
      </Button>
      {selected && (
        <span className="text-xs text-muted-foreground">
          Last run: {selected}
        </span>
      )}
      <CommandDialog
        glass={glass}
        open={open}
        onOpenChange={setOpen}
        shortcut="shift+k"
        title="Quick Open"
      >
        <Command>
          <CommandInput placeholder="Type a file name or action…" />
          <CommandList>
            <CommandEmpty>No results found</CommandEmpty>
            <CommandGroup heading="Recent Files">
              <CommandItem
                onSelect={() => {
                  setSelected('Apple_UI_Kit_27.sketch');
                  setOpen(false);
                }}
              >
                <FileTextIcon />
                <span>Apple_UI_Kit_27.sketch</span>
                <CommandShortcut>↵</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  setSelected('component-guidelines.md');
                  setOpen(false);
                }}
              >
                <FolderOpenIcon />
                <span>component-guidelines.md</span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Quick Controls">
              <CommandItem
                onSelect={() => {
                  setSelected('Toggle Appearance');
                  setOpen(false);
                }}
              >
                <MoonIcon />
                <span>Toggle Appearance</span>
                <CommandShortcut>⇧⌘D</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  setSelected('Open System Settings');
                  setOpen(false);
                }}
              >
                <SettingsIcon />
                <span>Open System Settings</span>
                <CommandShortcut>⌘,</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function CommandInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [action, setAction] = React.useState('Calculator');

  const choose = (app: string) => {
    setAction(app);
    setOpen(false);
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Action Button
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-72">
        <PopoverHeader>
          <PopoverTitle>Action Button</PopoverTitle>
        </PopoverHeader>
        <p className="text-[15px] text-muted-foreground md:text-[13px]">
          Opens <span className="font-medium text-foreground">{action}</span>
        </p>
        <Button
          variant="secondary"
          className="w-full justify-between"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <span className="inline-flex items-center gap-2">
            <SearchIcon />
            Choose an App
          </span>
          <DrawerPageChevron>{null}</DrawerPageChevron>
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen} title="Choose an App">
          <Command>
            <CommandInput placeholder="Search apps" />
            <CommandList>
              <CommandEmpty>No apps found</CommandEmpty>
              <CommandGroup heading="Apps">
                <CommandItem onSelect={() => choose('Calculator')}>
                  <CalculatorIcon />
                  Calculator
                </CommandItem>
                <CommandItem onSelect={() => choose('Calendar')}>
                  <CalendarIcon />
                  Calendar
                </CommandItem>
                <CommandItem onSelect={() => choose('Files')}>
                  <FolderOpenIcon />
                  Files
                </CommandItem>
                <CommandItem onSelect={() => choose('Settings')}>
                  <SettingsIcon />
                  Settings
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </PopoverContent>
    </Popover>
  );
}

const REMOTE_DOCS = [
  { id: 'doc-1', title: 'Liquid Glass Material Tokens', category: 'Foundations' },
  { id: 'doc-2', title: 'DataTable 26 Filter Types', category: 'Blocks' },
  { id: 'doc-3', title: 'Combobox Async Search & Fallback', category: 'Components' },
  { id: 'doc-4', title: 'RTL & 12-Locale i18n Guide', category: 'Guides' },
  { id: 'doc-5', title: 'DrawerPage Mobile Navigation', category: 'Patterns' },
];

export function CommandAsyncDemo({ glass = true }: { glass?: boolean }) {
  const [results, setResults] = React.useState(REMOTE_DOCS);
  const [loading, setLoading] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);

  const handleSearch = async (query: string) => {
    setLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    const q = query.trim().toLowerCase();
    setResults(
      q
        ? REMOTE_DOCS.filter(
            (d) =>
              d.title.toLowerCase().includes(q) ||
              d.category.toLowerCase().includes(q)
          )
        : REMOTE_DOCS
    );
    setLoading(false);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Command glass={glass} onSearch={handleSearch} loading={loading}>
        <CommandInput placeholder="Search remote docs…" />
        <CommandList>
          {loading ? (
            <CommandLoading>Searching…</CommandLoading>
          ) : (
            <>
              <CommandEmpty>No documents found.</CommandEmpty>
              {results.length > 0 && (
                <CommandGroup heading="Remote Results">
                  {results.map((doc) => (
                    <CommandItem
                      key={doc.id}
                      value={doc.id}
                      onSelect={() => setPicked(doc.title)}
                    >
                      <span className="flex-1 truncate">{doc.title}</span>
                      <span className="text-xs text-muted-foreground">{doc.category}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </>
          )}
        </CommandList>
      </Command>
      {picked && (
        <p className="px-1 text-xs text-muted-foreground">Selected: {picked}</p>
      )}
    </div>
  );
}
