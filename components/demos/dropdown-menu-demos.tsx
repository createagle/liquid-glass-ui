'use client';

import * as React from 'react';
import {
  ArrowDownUpIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  CopyIcon,
  EyeIcon,
  FileEditIcon,
  FolderOpenIcon,
  MailIcon,
  Share2Icon,
  SparklesIcon,
  Trash2Icon,
  WifiIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DrawerPageChevron } from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

export function DropdownMenuLiquidHeroDemo({ glass = true }: { glass?: boolean }) {
  const [lastAction, setLastAction] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button glass={glass} variant="secondary">
              File Actions
              <ChevronDownIcon className="opacity-70" />
            </Button>
          }
        />
        <DropdownMenuContent glass={glass} title="File Actions" className="w-60 md:w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setLastAction('Executed: Quick Look')}>
              <EyeIcon />
              Quick Look
              <DropdownMenuShortcut>Space</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLastAction('Executed: Rename')}>
              <FileEditIcon />
              Rename
              <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLastAction('Executed: Duplicate')}>
              <CopyIcon />
              Duplicate
              <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Share2Icon />
                Share
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem
                  onClick={() => setLastAction('Shared via AirDrop')}
                >
                  <WifiIcon />
                  AirDrop
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setLastAction('Copied share link')}
                >
                  <CopyIcon />
                  Copy Link
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setLastAction('Sent via Mail')}
                >
                  <MailIcon />
                  Mail
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem
              onClick={() => setLastAction('Revealed in Finder')}
            >
              <FolderOpenIcon />
              Show in Finder
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              <SparklesIcon />
              Smart Summary (Upgrade)
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            onClick={() => setLastAction('Moved to Trash')}
          >
            <Trash2Icon />
            Move to Trash
            <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {lastAction ? (
        <p className="rounded-full bg-background/70 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-md">
          {lastAction}
        </p>
      ) : null}
    </div>
  );
}

export function DropdownMenuCheckboxesDemo({ glass = true }: { glass?: boolean }) {
  const [showStatusBar, setShowStatusBar] = React.useState(true);
  const [showPathBar, setShowPathBar] = React.useState(false);
  const [autoHideSidebar, setAutoHideSidebar] = React.useState(true);

  const activeLabels = [
    showStatusBar && 'Status Bar',
    showPathBar && 'Path Bar',
    autoHideSidebar && 'Auto-Hide Sidebar',
  ].filter(Boolean);

  return (
    <div className="flex flex-col items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button glass={glass} variant="secondary">
              View Options
              <ChevronDownIcon className="opacity-70" />
            </Button>
          }
        />
        <DropdownMenuContent glass={glass} title="View Options" className="w-60 md:w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Interface</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={showStatusBar}
              onCheckedChange={(checked) => setShowStatusBar(Boolean(checked))}
            >
              Show Status Bar
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={showPathBar}
              onCheckedChange={(checked) => setShowPathBar(Boolean(checked))}
            >
              Show Path Bar
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={autoHideSidebar}
              onCheckedChange={(checked) => setAutoHideSidebar(Boolean(checked))}
            >
              Auto-Hide Sidebar
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {activeLabels.length > 0 ? (
          activeLabels.map((label) => (
            <Badge glass={glass} key={String(label)} variant="secondary" size="sm">
              <CheckCircle2Icon data-icon="inline-start" className="text-(--liquid-blue)" />
              {label}
            </Badge>
          ))
        ) : (
          <Badge glass={glass} variant="secondary" size="sm" className="font-normal text-muted-foreground">
            None enabled
          </Badge>
        )}
      </div>
    </div>
  );
}

const SORT_LABELS: Record<string, string> = {
  name: 'Name',
  date: 'Date Modified',
  size: 'Size',
  kind: 'Kind',
};

export function DropdownMenuRadioGroupDemo({ glass = true }: { glass?: boolean }) {
  const [sortBy, setSortBy] = React.useState('date');

  return (
    <div className="flex flex-col items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button glass={glass} variant="secondary">
              <ArrowDownUpIcon />
              Sort by: {SORT_LABELS[sortBy] ?? sortBy}
            </Button>
          }
        />
        <DropdownMenuContent glass={glass} title="Sort By" className="w-56 md:w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Sort By</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={sortBy}
              onValueChange={(value) => setSortBy(String(value))}
            >
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="date">Date Modified</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="kind">Kind</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** The panel is a popover on desktop and a bottom drawer on phones, where everything opened in it is its next page. */
export function DropdownMenuInDrawerDemo({ glass = true }: { glass?: boolean }) {
  const [sort, setSort] = React.useState('Name');

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button glass={glass} variant="secondary">
            Album Options
          </Button>
        }
      />
      <PopoverContent glass={glass} className="w-80">
        <PopoverHeader>
          <PopoverTitle>Album Options</PopoverTitle>
        </PopoverHeader>
        <div className="flex flex-col gap-2.5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="secondary" className="w-full justify-between">
                  Sort By
                  <span className="ms-auto font-normal text-muted-foreground">
                    {sort}
                  </span>
                  <DrawerPageChevron>
                    <ChevronDownIcon className="opacity-70" />
                  </DrawerPageChevron>
                </Button>
              }
            />
            <DropdownMenuContent title="Sort By" className="w-56">
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                {['Name', 'Date Added', 'Date Taken', 'Size'].map((option) => (
                  <DropdownMenuRadioItem key={option} value={option} closeOnClick>
                    {option}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="secondary" className="w-full justify-between">
                  Actions
                  <DrawerPageChevron>
                    <ChevronDownIcon className="opacity-70" />
                  </DrawerPageChevron>
                </Button>
              }
            />
            <DropdownMenuContent title="Actions" className="w-56">
              <DropdownMenuItem>
                <CopyIcon />
                Duplicate Album
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Share2Icon />
                  Share
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>
                    <WifiIcon />
                    AirDrop
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <MailIcon />
                    Mail
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2Icon />
                Delete Album
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PopoverContent>
    </Popover>
  );
}
