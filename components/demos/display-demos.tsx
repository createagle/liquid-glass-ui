'use client';

import * as React from 'react';
import {
  ArchiveIcon,
  BellIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CloudIcon,
  CopyIcon,
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  InboxIcon,
  InfoIcon,
  PencilIcon,
  PlusIcon,
  RotateCwIcon,
  ShareIcon,
  TrashIcon,
} from 'lucide-react';
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar';
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableExpandButton,
  TableRow,
  useTableTree,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <Avatar size="sm">
        <AvatarFallback>TC</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://github.com/shadcn.png" alt="shadcn" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>AW</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>EL</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>NZ</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>MC</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}

export function AlertDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Alert glass={glass}>
        <InfoIcon />
        <AlertTitle>Software Update Available</AlertTitle>
        <AlertDescription>
          macOS 27.1 includes security improvements and bug fixes.
        </AlertDescription>
        <AlertAction>
          <Button size="xs" variant="secondary">
            Update
          </Button>
        </AlertAction>
      </Alert>
      <Alert glass={glass} variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>iCloud Storage Full</AlertTitle>
        <AlertDescription>
          Photos and documents are no longer syncing. Upgrade to iCloud+ or free up space.
        </AlertDescription>
      </Alert>
    </div>
  );
}

export function BreadcrumbDemo() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">iCloud Drive</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Design</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Liquid Glass.sketch</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function PaginationDemo() {
  const [page, setPage] = React.useState(2);
  const go = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPage(Math.min(10, Math.max(1, p)));
  };

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" onClick={go(page - 1)} />
        </PaginationItem>
        {[1, 2, 3].map((p) => (
          <PaginationItem key={p}>
            <PaginationLink href="#" isActive={page === p} onClick={go(p)}>
              {p}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" isActive={page === 10} onClick={go(10)}>
            10
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" onClick={go(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

const FILES = [
  {
    name: 'Liquid Glass.sketch',
    kind: 'Sketch Document',
    size: '128 MB',
    date: 'Today 09:41',
  },
  {
    name: 'Keynote Deck.key',
    kind: 'Keynote Presentation',
    size: '86.4 MB',
    date: 'Yesterday 18:20',
  },
  {
    name: 'Budget.numbers',
    kind: 'Numbers Spreadsheet',
    size: '1.2 MB',
    date: 'Nov 24',
  },
  { name: 'Notes.pages', kind: 'Pages Document', size: '640 KB', date: 'Nov 20' },
];

export function TableDemo({ glass = true }: { glass?: boolean }) {
  const [selected, setSelected] = React.useState(0);

  return (
    <div className="w-full max-w-4xl">
      <Table glass={glass} showViewToggle>
        <TableCaption>Recent items in iCloud Drive</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead className="text-end">Size</TableHead>
            <TableHead className="hidden sm:table-cell">Date Modified</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {FILES.map((file, i) => (
            <TableRow
              key={file.name}
              data-state={selected === i ? 'selected' : undefined}
              onClick={() => setSelected(i)}
              className="cursor-default"
            >
              <TableCell className="font-medium">{file.name}</TableCell>
              <TableCell className="text-muted-foreground">
                {file.kind}
              </TableCell>
              <TableCell className="text-end tabular-nums">
                <span dir="ltr">{file.size}</span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">
                {file.date}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function TableLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [files, setFiles] = React.useState<typeof FILES | null>(null);

  // Stand-in for a request: the rows arrive after 1.5 s
  const load = React.useCallback(() => {
    setFiles(null);
    const timer = window.setTimeout(() => setFiles(FILES), 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(load, [load]);

  return (
    <div className="flex w-full max-w-4xl flex-col items-start gap-4">
      <Button glass={glass} size="sm" variant="outline" loading={!files} onClick={load}>
        <RotateCwIcon />
        Reload
      </Button>
      <Table glass={glass} showViewToggle loading={!files} loadingRows={4} className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead className="text-end">Size</TableHead>
            <TableHead>Date Modified</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files?.map((file) => (
            <TableRow key={file.name}>
              <TableCell className="font-medium">{file.name}</TableCell>
              <TableCell className="text-muted-foreground">{file.kind}</TableCell>
              <TableCell className="text-end tabular-nums">
                <span dir="ltr">{file.size}</span>
              </TableCell>
              <TableCell className="text-muted-foreground">{file.date}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const TEAM = [
  {
    name: 'Mia Chen',
    email: 'mia@studio.dev',
    phone: '+1 415 555 0142',
    city: 'San Francisco',
    floor: '12',
    status: 'Active',
  },
  {
    name: 'Leo Martin',
    email: 'leo@studio.dev',
    phone: '+33 1 55 50 12 34',
    city: 'Paris',
    floor: '3',
    status: 'Away',
  },
  {
    name: 'Aiko Tanaka',
    email: 'aiko@studio.dev',
    phone: '+81 3 5550 0198',
    city: 'Tokyo',
    floor: '8',
    status: 'Active',
  },
];

export function TableGroupedHeaderDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="w-full max-w-4xl">
      <Table glass={glass} showViewToggle>
        <TableHeader>
          <TableRow>
            <TableHead rowSpan={2}>Name</TableHead>
            <TableHead colSpan={2} className="text-center">
              Contact
            </TableHead>
            <TableHead colSpan={2} className="text-center">
              Office
            </TableHead>
            <TableHead rowSpan={2}>Status</TableHead>
          </TableRow>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>City</TableHead>
            <TableHead className="text-end">Floor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TEAM.map((person) => (
            <TableRow key={person.email}>
              <TableCell className="font-medium">{person.name}</TableCell>
              <TableCell className="text-muted-foreground">{person.email}</TableCell>
              <TableCell className="text-muted-foreground tabular-nums">
                <span dir="ltr">{person.phone}</span>
              </TableCell>
              <TableCell>{person.city}</TableCell>
              <TableCell className="text-end tabular-nums">{person.floor}</TableCell>
              <TableCell className="text-muted-foreground">{person.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

interface DriveItem {
  id: string;
  name: string;
  kind: string;
  size?: string;
  modified: string;
  children?: DriveItem[];
  /** The folder has contents that are fetched on first expand. */
  hasChildren?: boolean;
}

const DRIVE: DriveItem[] = [
  {
    id: 'design',
    name: 'Design',
    kind: 'Folder',
    modified: 'Today',
    children: [
      { id: 'design/glass', name: 'Liquid Glass.sketch', kind: 'Sketch Document', size: '48.2 MB', modified: 'Today' },
      {
        id: 'design/icons',
        name: 'Icons',
        kind: 'Folder',
        modified: 'Yesterday',
        children: [
          { id: 'design/icons/app', name: 'App Icon.png', kind: 'PNG Image', size: '1.2 MB', modified: 'Yesterday' },
          { id: 'design/icons/symbols', name: 'Symbols.svg', kind: 'SVG Image', size: '86 KB', modified: 'Yesterday' },
        ],
      },
    ],
  },
  { id: 'archive', name: 'Archive', kind: 'Folder', modified: 'Last week', hasChildren: true },
  { id: 'notes', name: 'Release Notes.md', kind: 'Markdown', size: '12 KB', modified: 'Today' },
];

/** Stands in for a request that lists a folder. */
function fetchFolder(item: DriveItem): Promise<DriveItem[]> {
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { id: `${item.id}/2025`, name: 'Reports 2025.pdf', kind: 'PDF Document', size: '3.4 MB', modified: 'Jan 12' },
          { id: `${item.id}/2024`, name: 'Reports 2024.pdf', kind: 'PDF Document', size: '2.9 MB', modified: 'Jan 8' },
        ]),
      900
    )
  );
}

export function TableTreeDemo({ glass = true }: { glass?: boolean }) {
  const tree = useTableTree({
    data: DRIVE,
    getRowId: (item) => item.id,
    getSubRows: (item) => item.children,
    loadSubRows: fetchFolder,
    defaultExpanded: { design: true },
  });

  return (
    <div className="w-full max-w-4xl">
      <Table glass={glass} showViewToggle>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead className="text-end">Size</TableHead>
            <TableHead>Date Modified</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tree.rows.map((row) => {
            const Icon = row.original.kind === 'Folder' ? FolderIcon : FileTextIcon;
            return (
              <TableRow key={row.id} depth={row.depth}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-1.5">
                    <TableExpandButton {...row.expandProps} />
                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{row.original.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{row.original.kind}</TableCell>
                <TableCell className="text-end tabular-nums">
                  <span dir="ltr">{row.original.size ?? '—'}</span>
                </TableCell>
                <TableCell className="text-muted-foreground">{row.original.modified}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-64 w-56 rounded-[16px] bg-white/70 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] md:rounded-[12px] dark:bg-white/[0.06]">
      <div className="p-4">
        <h4 className="mb-3 text-[15px] font-semibold md:text-[13px]">
          Version History
        </h4>
        {Array.from({ length: 30 }, (_, i) => (
          <React.Fragment key={i}>
            <div className="py-1 text-[15px] md:text-[13px]">
              macOS 27.{30 - i}
            </div>
            <Separator className="my-1.5" />
          </React.Fragment>
        ))}
      </div>
    </ScrollArea>
  );
}

export function SeparatorDemo() {
  return (
    <div className="w-full max-w-xs">
      <div className="text-[15px] font-semibold md:text-[13px]">
        Liquid Glass UI
      </div>
      <p className="text-[13px] text-muted-foreground md:text-[11.5px]">
        Liquid Glass components for macOS 27 &amp; iOS 27
      </p>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4 text-[15px] md:text-[13px]">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Components</span>
        <Separator orientation="vertical" />
        <span>Registry</span>
      </div>
    </div>
  );
}

export function ItemDemo({ glass = true }: { glass?: boolean }) {
  return (
    <ItemGroup className="max-w-md">
      <Item glass={glass} variant="muted">
        <ItemMedia variant="icon">
          <CloudIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>iCloud Drive</ItemTitle>
          <ItemDescription>124 GB of 200 GB used</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch glass={glass} defaultChecked aria-label="iCloud Drive" />
        </ItemActions>
      </Item>
      <Item glass={glass} variant="outline" render={<a href="#" />}>
        <ItemMedia variant="icon">
          <BellIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Notifications</ItemTitle>
          <ItemDescription>Banners, Sounds, Badges</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 text-muted-foreground rtl:rotate-180" />
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}

const CONTACTS = [
  { name: 'Mia Chen', detail: 'Product Design · Cupertino', initials: 'MC' },
  { name: 'Leo Park', detail: 'Engineering · Seoul', initials: 'LP' },
  { name: 'Sofia Rossi', detail: 'Marketing · Milan', initials: 'SR' },
];

export function ItemLoadingDemo({ glass = true }: { glass?: boolean }) {
  const [contacts, setContacts] = React.useState<typeof CONTACTS | null>(null);

  // Stand-in for a request: the list arrives after 1.5 s
  const load = React.useCallback(() => {
    setContacts(null);
    const timer = window.setTimeout(() => setContacts(CONTACTS), 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(load, [load]);

  // Three placeholder rows until the list arrives
  const rows: ((typeof CONTACTS)[number] | null)[] = contacts ?? [null, null, null];

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-4">
      <Button glass={glass} size="sm" variant="outline" loading={!contacts} onClick={load}>
        <RotateCwIcon />
        Reload
      </Button>
      <ItemGroup className="w-full">
        {rows.map((contact, index) => (
          <Item key={contact?.name ?? index} glass={glass} variant="outline" loading={!contact}>
            <ItemMedia>
              {contact && (
                <Avatar>
                  <AvatarFallback>{contact.initials}</AvatarFallback>
                </Avatar>
              )}
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{contact?.name}</ItemTitle>
              <ItemDescription>{contact?.detail}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 text-muted-foreground rtl:rotate-180" />
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}

export function EmptyDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Empty glass={glass} className="max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>No Mail</EmptyTitle>
        <EmptyDescription>New messages in your inbox will appear here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon />
          New Message
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function InputOTPDemo({ glass = true }: { glass?: boolean }) {
  const [value, setValue] = React.useState('');

  return (
    <div className="flex flex-col items-center gap-3">
      <InputOTP glass={glass} maxLength={6} value={value} onChange={setValue}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p className="text-[13px] text-muted-foreground md:text-[11.5px]">
        {value.length === 6
          ? `Entered code: ${value}`
          : 'Enter the 6-digit code sent to your device'}
      </p>
    </div>
  );
}

export function ButtonGroupDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <ButtonGroup glass={glass}>
        <Button glass={glass} variant="secondary">
          <ArchiveIcon />
          Archive
        </Button>
        <Button glass={glass} variant="secondary">
          <ShareIcon />
          Share
        </Button>
        <Button glass={glass} variant="destructive">
          <TrashIcon />
          Delete
        </Button>
      </ButtonGroup>
      <ButtonGroup glass={glass}>
        <ButtonGroupText>apple.com/</ButtonGroupText>
        <Button glass={glass} variant="secondary" size="icon" aria-label="Copy">
          <CopyIcon />
        </Button>
      </ButtonGroup>
    </div>
  );
}

export function ButtonGroupGlassDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full max-w-md items-center gap-2.5 md:gap-2">
      <Button glass={glass} size="icon" variant="ghost" aria-label="Back">
        <ChevronLeftIcon className="rtl:rotate-180" />
      </Button>
      <div className="flex-1" />
      <ButtonGroup glass={glass} aria-label="Document actions">
        <Button glass={glass} size="icon" variant="ghost" aria-label="Share">
          <ShareIcon />
        </Button>
        <Button glass={glass} size="icon" variant="ghost" aria-label="Edit">
          <PencilIcon />
        </Button>
        <Button glass={glass} size="icon" variant="ghost" aria-label="More">
          <EllipsisIcon />
        </Button>
      </ButtonGroup>
      <Button glass={glass}>Done</Button>
    </div>
  );
}

export function KbdDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-[15px] md:text-[13px]">
      <div className="flex items-center gap-2">
        Focus Search
        <KbdGroup glass={glass}>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </div>
      <div className="flex items-center gap-2">
        Screenshot
        <KbdGroup glass={glass}>
          <Kbd>⇧</Kbd>
          <Kbd>⌘</Kbd>
          <Kbd>4</Kbd>
        </KbdGroup>
      </div>
    </div>
  );
}

const SLIDE_COLORS = [
  'from-[#0a84ff] to-[#5e5ce6]',
  'from-[#ff375f] to-[#ff9f0a]',
  'from-[#30d158] to-[#64d2ff]',
  'from-[#bf5af2] to-[#ff2d55]',
];

export function CarouselDemo({ glass = true }: { glass?: boolean }) {
  return (
    <Carousel className="w-full max-w-[16rem] sm:max-w-xs">
      <CarouselContent>
        {SLIDE_COLORS.map((color, i) => (
          <CarouselItem key={color}>
            <div
              className={`flex aspect-square items-center justify-center rounded-[22px] bg-linear-to-br text-4xl font-semibold text-white ${color}`}
            >
              {i + 1}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious glass={glass} />
      <CarouselNext glass={glass} />
    </Carousel>
  );
}

export function ResizableDemo() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="max-w-lg overflow-hidden rounded-[18px] bg-white/70 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] md:rounded-[12px] dark:bg-white/[0.06]"
    >
      <ResizablePanel defaultSize="35%" minSize="20%">
        <div className="flex h-56 items-center justify-center text-[15px] font-medium text-muted-foreground md:text-[13px]">
          Sidebar
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="65%">
        <div className="flex h-56 items-center justify-center text-[15px] font-medium text-muted-foreground md:text-[13px]">
          Content
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
