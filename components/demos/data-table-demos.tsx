'use client';

import * as React from 'react';
import type {
  ColumnFiltersState,
  PaginationState,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import {
  CopyIcon,
  FilePlus2Icon,
  FileTextIcon,
  FolderIcon,
  ImageIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';

import {
  DataTable,
  DataTableExpandButton,
  type ColumnSizingState,
  type DataFilterOptions,
  type DataFilterTreeNode,
  type DataTableColumnDef,
  type DataTableQuery,
  type DataTableSortEvent,
  type DateRangeValue,
  type NumberRangeValue,
  type SliderRangeValue,
  type TimeRangeValue,
} from '@/components/blocks/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton, SkeletonText } from '@/components/ui/skeleton';
import { TableCell, TableRow } from '@/components/ui/table';

/* -------------------------------------------------------------------------- */
/*  Mock server query: pagination, sorting, and filtering happen server-side  */
/* -------------------------------------------------------------------------- */

type OrderStatus = 'paid' | 'pending' | 'refunded' | 'shipped';

interface Order {
  id: string;
  customer: string;
  status: OrderStatus;
  amount: number;
  createdAt: Date;
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  paid: 'Paid',
  pending: 'Pending',
  shipped: 'Shipped',
  refunded: 'Refunded',
};

const STATUS_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  paid: 'default',
  shipped: 'secondary',
  pending: 'outline',
  refunded: 'destructive',
};

const CUSTOMERS = ['Maya Lin', 'Ethan Chen', 'Liam Wang', 'Chloe Zhao', 'Noah Zhou', 'Ava Wu', 'Lucas Zheng', 'Mia Sun'];
const STATUSES: OrderStatus[] = ['paid', 'pending', 'shipped', 'refunded'];

const ORDERS: Order[] = Array.from({ length: 57 }, (_, index) => ({
  id: `SO-${String(24001 + index)}`,
  customer: CUSTOMERS[(index * 5) % CUSTOMERS.length],
  status: STATUSES[(index * 7) % STATUSES.length],
  amount: Math.round(((index * 7919) % 50000) + 199) / 10,
  createdAt: new Date(2026, 9, 1 + ((index * 3) % 60), 9 + (index % 9), (index * 13) % 60),
}));

function queryOrders(query: {
  pagination: PaginationState;
  sorting: SortingState;
  filters: ColumnFiltersState;
}) {
  let rows = ORDERS.filter((order) =>
    query.filters.every(({ id, value }) => {
      if (id === 'customer') return order.customer.toLowerCase().includes(String(value).toLowerCase());
      if (id === 'status') return order.status === value;
      if (id === 'createdAt') {
        const { from, to } = value as DateRangeValue;
        const time = order.createdAt.getTime();
        if (from && time < from.getTime()) return false;
        if (to && time > new Date(to).setHours(23, 59, 59, 999)) return false;
      }
      return true;
    })
  );

  for (const { id, desc } of [...query.sorting].reverse()) {
    const key = id as keyof Order;
    rows = [...rows].sort((a, b) => {
      const result = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
      return desc ? -result : result;
    });
  }

  const { pageIndex, pageSize } = query.pagination;
  return {
    rows: rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
    total: rows.length,
  };
}

const ORDER_FILTERS: DataFilterOptions<Order> = {
  customer: { type: 'input', title: 'Customer', placeholder: 'Enter customer name' },
  status: {
    type: 'select',
    title: 'Status',
    placeholder: 'Select order status',
    options: STATUSES.map((status) => ({ value: status, label: STATUS_LABEL[status] })),
  },
  createdAt: { type: 'dateRange', title: 'Order Date' },
};

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function useOrderColumns(): DataTableColumnDef<Order>[] {
  return React.useMemo<DataTableColumnDef<Order>[]>(
    () => [
      {
        id: 'select',
        size: 44,
        maxSize: 44,
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows on this page"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.id}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(!!checked)}
          />
        ),
      },
      {
        accessorKey: 'id',
        header: 'Order ID',
        size: 120,
        enableSorting: false,
        meta: { title: 'Order ID' },
        cell: ({ row }) => <span className="font-mono text-[13px] md:text-[12px]">{row.original.id}</span>,
      },
      { accessorKey: 'customer', header: 'Customer', size: 130, meta: { title: 'Customer' } },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 110,
        meta: { title: 'Status' },
        cell: ({ row }) => (
          <Badge size="sm" variant={STATUS_VARIANT[row.original.status]}>
            {STATUS_LABEL[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        size: 120,
        meta: { title: 'Amount', align: 'end' },
        cell: ({ row }) => <span className="tabular-nums">{currency.format(row.original.amount)}</span>,
      },
      {
        accessorKey: 'createdAt',
        header: 'Created At',
        size: 160,
        meta: { title: 'Created At' },
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {format(row.original.createdAt, 'yyyy-MM-dd HH:mm')}
          </span>
        ),
      },
    ],
    []
  );
}

/**
 * The page owns pagination, sorting, and filtering state;
 * DataTable reports updates via onChange and a timer simulates a network fetch.
 */
export function DataTableDemo({ glass = true }: { glass?: boolean }) {
  const columns = useOrderColumns();
  const [query, setQuery] = React.useState({
    pagination: { pageIndex: 0, pageSize: 10 } as PaginationState,
    sorting: [{ id: 'createdAt', desc: true }] as SortingState,
    filters: [] as ColumnFiltersState,
  });
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  // Nothing until the first response: meanwhile DataTable draws placeholder rows,
  // later reloads keep the current rows under a spinner.
  const [loading, setLoading] = React.useState(true);
  const [result, setResult] = React.useState<{
    rows: Order[];
    total: number | undefined;
  }>({
    rows: [],
    total: undefined,
  });

  const load = React.useCallback((next: typeof query) => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      setResult(queryOrders(next));
      setLoading(false);
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  React.useEffect(() => load(query), [load, query]);

  const handleChange = ({ pagination, sorting, filters }: DataTableQuery) => {
    setQuery({
      pagination,
      sorting,
      filters: Object.entries(filters).map(([id, value]) => ({ id, value })),
    });
  };

  return (
    <div className="flex h-[560px] w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={result.rows}
        total={result.total}
        getRowId={(row) => row.id}
        loading={loading}
        pagination={query.pagination}
        sorting={query.sorting}
        columnFilters={query.filters}
        onChange={handleChange}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        filterOptions={ORDER_FILTERS}
        enableColumnResizing
        showViewToggle
        refresh={() => load(query)}
        // Columns can be hidden from the toolbar, so spans are computed from the visible ones.
        summary={(visible) => {
          const amountAt = visible.findIndex((column) => column.id === 'amount');
          if (amountAt < 1) return null;
          const after = visible.length - amountAt - 1;
          return (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={amountAt}>Page total</TableCell>
              <TableCell label="Amount" className="text-end tabular-nums">
                {currency.format(result.rows.reduce((sum, order) => sum + order.amount, 0))}
              </TableCell>
              {after > 0 ? <TableCell colSpan={after} /> : null}
            </TableRow>
          );
        }}
        extraBars={
          <Button size="sm" variant="secondary">
            <PlusIcon />
            <span className="hidden sm:inline">New Order</span>
          </Button>
        }
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tree table: getSubRows without pagination                                 */
/* -------------------------------------------------------------------------- */

interface FileNode {
  id: string;
  name: string;
  kind: 'folder' | 'file';
  size?: number;
  updatedAt: Date;
  hasChildren?: boolean;
  children?: FileNode[];
}

const FILE_TREE: FileNode[] = [
  {
    id: 'design',
    name: 'Design',
    kind: 'folder',
    updatedAt: new Date(2026, 10, 18),
    children: [
      { id: 'design-mac', name: 'Apple macOS 27 UI Kit.sketch', kind: 'file', size: 182_400_000, updatedAt: new Date(2026, 10, 18) },
      { id: 'design-ios', name: 'Apple iOS 27 UI Kit.sketch', kind: 'file', size: 214_900_000, updatedAt: new Date(2026, 10, 16) },
    ],
  },
  {
    id: 'docs',
    name: 'Docs',
    kind: 'folder',
    updatedAt: new Date(2026, 10, 24),
    children: [
      { id: 'docs-guide', name: 'getting-started.md', kind: 'file', size: 18_200, updatedAt: new Date(2026, 10, 24) },
      {
        id: 'docs-api',
        name: 'API',
        kind: 'folder',
        updatedAt: new Date(2026, 10, 20),
        children: [{ id: 'docs-api-table', name: 'data-table.md', kind: 'file', size: 9_600, updatedAt: new Date(2026, 10, 20) }],
      },
    ],
  },
  { id: 'assets', name: 'Assets', kind: 'folder', hasChildren: true, updatedAt: new Date(2026, 10, 22) },
  { id: 'readme', name: 'README.md', kind: 'file', size: 4_100, updatedAt: new Date(2026, 10, 28) },
];

const LAZY_FILE_CHILDREN: Record<string, FileNode[]> = {
  assets: [
    { id: 'assets-logo', name: 'logo-mark.svg', kind: 'file', size: 14_500, updatedAt: new Date(2026, 10, 22) },
    { id: 'assets-wallpaper', name: 'wallpaper-dark.png', kind: 'file', size: 4_820_000, updatedAt: new Date(2026, 10, 21) },
    { id: 'assets-icons', name: 'Icons', kind: 'folder', hasChildren: true, updatedAt: new Date(2026, 10, 20) },
  ],
  'assets-icons': [
    { id: 'assets-icons-mac', name: 'app-icon-macos.icns', kind: 'file', size: 840_000, updatedAt: new Date(2026, 10, 20) },
    { id: 'assets-icons-ios', name: 'app-icon-ios.png', kind: 'file', size: 318_000, updatedAt: new Date(2026, 10, 19) },
  ],
};

function attachLazyChildren(nodes: FileNode[], folderId: string, loaded: FileNode[]): FileNode[] {
  return nodes.map((node) => {
    if (node.id === folderId) {
      const existing = node.children ?? [];
      const existingIds = new Set(existing.map((item) => item.id));
      const merged = [...existing, ...loaded.filter((item) => !existingIds.has(item.id))];
      return { ...node, hasChildren: false, children: merged };
    }
    return node.children ? { ...node, children: attachLazyChildren(node.children, folderId, loaded) } : node;
  });
}

function moveFileNode(
  nodes: FileNode[],
  { id, toParentId, targetId, position }: DataTableSortEvent
): FileNode[] {
  let moved: FileNode | null = null;
  const remove = (list: FileNode[]): FileNode[] => {
    const next: FileNode[] = [];
    for (const node of list) {
      if (node.id === id) {
        moved = node;
        continue;
      }
      if (node.children) {
        const nextChildren = remove(node.children);
        next.push(nextChildren === node.children ? node : { ...node, children: nextChildren });
      } else {
        next.push(node);
      }
    }
    return next;
  };

  const pruned = remove(nodes);
  if (!moved) return nodes;
  const item = moved;

  const insertInList = (list: FileNode[]): FileNode[] => {
    if (targetId === null) {
      return position === 'prev' ? [item, ...list] : [...list, item];
    }
    const index = list.findIndex((node) => node.id === targetId);
    if (index < 0) return [...list, item];
    const next = [...list];
    next.splice(position === 'prev' ? index : index + 1, 0, item);
    return next;
  };

  if (toParentId === null) return insertInList(pruned);

  const insert = (list: FileNode[]): FileNode[] =>
    list.map((node) => {
      if (node.id === toParentId) {
        return { ...node, children: insertInList(node.children ?? []) };
      }
      return node.children ? { ...node, children: insert(node.children) } : node;
    });

  return insert(pruned);
}

function formatBytes(bytes?: number) {
  if (bytes === undefined) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function countNodes(nodes: FileNode[]): number {
  return nodes.reduce((sum, node) => sum + 1 + countNodes(node.children ?? []), 0);
}

function addChildFile(nodes: FileNode[], folderId: string, file: FileNode): FileNode[] {
  return nodes.map((node) => {
    if (node.id === folderId) {
      return { ...node, children: [...(node.children ?? []), file] };
    }
    return node.children ? { ...node, children: addChildFile(node.children, folderId, file) } : node;
  });
}

function cloneFileNode(node: FileNode, suffix: string, isRoot = true): FileNode {
  const dot = node.kind === 'file' ? node.name.lastIndexOf('.') : -1;
  const copyName = isRoot
    ? dot > 0
      ? `${node.name.slice(0, dot)} copy${node.name.slice(dot)}`
      : `${node.name} copy`
    : node.name;
  return {
    ...node,
    id: `${node.id}-${suffix}`,
    name: copyName,
    updatedAt: new Date(2026, 10, 29),
    children: node.children?.map((child) => cloneFileNode(child, suffix, false)),
  };
}

function duplicateFileNode(nodes: FileNode[], targetId: string, suffix: string): FileNode[] {
  const next: FileNode[] = [];
  for (const node of nodes) {
    if (node.id === targetId) {
      next.push(node, cloneFileNode(node, suffix));
    } else if (node.children) {
      next.push({ ...node, children: duplicateFileNode(node.children, targetId, suffix) });
    } else {
      next.push(node);
    }
  }
  return next;
}

function removeFileNode(nodes: FileNode[], targetId: string): FileNode[] {
  const next: FileNode[] = [];
  for (const node of nodes) {
    if (node.id === targetId) continue;
    next.push(node.children ? { ...node, children: removeFileNode(node.children, targetId) } : node);
  }
  return next;
}

export function DataTableTreeDemo({ glass = true }: { glass?: boolean }) {
  const [tree, setTree] = React.useState<FileNode[]>(FILE_TREE);
  const seqRef = React.useRef(1);

  const columns = React.useMemo<DataTableColumnDef<FileNode>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        size: 300,
        enableSorting: false,
        meta: { title: 'Name' },
        cell: ({ row }) => {
          const Icon = row.original.kind === 'folder' ? FolderIcon : FileTextIcon;
          return (
            <div className="flex min-w-0 items-center gap-1.5" style={{ paddingInlineStart: row.depth * 20 }}>
              <DataTableExpandButton row={row} />
              <Icon
                className={cn(
                  'size-4 shrink-0',
                  row.original.kind === 'folder' ? 'text-(--liquid-blue)' : 'text-muted-foreground'
                )}
              />
              <span className="truncate">{row.original.name}</span>
            </div>
          );
        },
      },
      {
        accessorKey: 'size',
        header: 'Size',
        size: 100,
        enableSorting: false,
        meta: { title: 'Size' },
        cell: ({ row }) => (
          <span dir="ltr" className="tabular-nums text-muted-foreground">
            {formatBytes(row.original.size)}
          </span>
        ),
      },
      {
        accessorKey: 'updatedAt',
        header: 'Modified',
        size: 130,
        enableSorting: false,
        meta: { title: 'Modified' },
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">{format(row.original.updatedAt, 'yyyy-MM-dd')}</span>
        ),
      },
      {
        id: 'actions',
        size: 56,
        maxSize: 56,
        enableSorting: false,
        enableHiding: false,
        header: () => null,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Actions for ${row.original.name}`}
                    className="text-muted-foreground"
                  >
                    <MoreHorizontalIcon className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" title={row.original.name}>
                {row.original.kind === 'folder' && (
                  <DropdownMenuItem
                    onClick={() => {
                      const n = seqRef.current++;
                      setTree((prev) =>
                        addChildFile(prev, row.original.id, {
                          id: `new-file-${n}`,
                          name: `untitled-${n}.md`,
                          kind: 'file',
                          size: 2_400,
                          updatedAt: new Date(2026, 10, 29),
                        })
                      );
                      row.toggleExpanded(true);
                    }}
                  >
                    <FilePlus2Icon />
                    New File
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => {
                    const suffix = String(seqRef.current++);
                    setTree((prev) => duplicateFileNode(prev, row.original.id, suffix));
                  }}
                >
                  <CopyIcon />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => {
                    setTree((prev) => removeFileNode(prev, row.original.id));
                  }}
                >
                  <Trash2Icon />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  );

  const handleSort = (event: DataTableSortEvent) => {
    setTree((prev) => moveFileNode(prev, event));
  };

  const handleLoadSubRows = async (node: FileNode) => {
    await new Promise((resolve) => window.setTimeout(resolve, 550));
    const loaded = LAZY_FILE_CHILDREN[node.id] ?? [];
    setTree((prev) => attachLazyChildren(prev, node.id, loaded));
  };

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={tree}
        total={countNodes(tree)}
        getRowId={(row) => row.id}
        getSubRows={(row) => row.children}
        getHasSubRows={(row) => Boolean(row.hasChildren)}
        loadSubRows={handleLoadSubRows}
        defaultExpanded={{ design: true, docs: true, 'docs-api': true }}
        sortable
        canDropIn={(row) => row.kind === 'folder'}
        onSort={handleSort}
        showViewToggle
        showPageOptions={false}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tree table with server-side pagination: pages count top-level rows only   */
/* -------------------------------------------------------------------------- */

interface TeamNode {
  id: string;
  name: string;
  role: string;
  location: string;
  members?: TeamNode[];
}

const TEAM_CITIES = ['Cupertino', 'Austin', 'London', 'Shanghai', 'Tokyo', 'Berlin'];
const TEAM_NAMES = [
  'Design Systems', 'Core OS', 'Graphics', 'Machine Learning', 'Health', 'Maps',
  'Music', 'Pay', 'Privacy', 'Retail', 'Search', 'Developer Tools',
];
const PEOPLE = ['Ava Chen', 'Leo Park', 'Mia Rossi', 'Noah Kim', 'Zoe Martin', 'Ethan Li', 'Lily Wang', 'Omar Haddad'];

// 36 teams (top-level rows), each with 2–5 members (sub-rows).
const TEAMS: TeamNode[] = Array.from({ length: 36 }, (_, index) => {
  const id = `team-${index + 1}`;
  const name = `${TEAM_NAMES[index % TEAM_NAMES.length]} ${Math.floor(index / TEAM_NAMES.length) + 1}`;
  return {
    id,
    name,
    role: 'Team',
    location: TEAM_CITIES[index % TEAM_CITIES.length],
    members: Array.from({ length: 2 + (index % 4) }, (_, m) => ({
      id: `${id}-m${m + 1}`,
      name: PEOPLE[(index + m * 3) % PEOPLE.length],
      role: m === 0 ? 'Manager' : 'Engineer',
      location: TEAM_CITIES[(index + m) % TEAM_CITIES.length],
    })),
  };
});

/** Mock server: pages over top-level teams; members come along with their team. */
function queryTeams({ pageIndex, pageSize }: PaginationState) {
  return {
    rows: TEAMS.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
    // total counts top-level rows only, never sub-rows.
    total: TEAMS.length,
  };
}

const teamColumns: DataTableColumnDef<TeamNode>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    size: 260,
    enableSorting: false,
    meta: { title: 'Name' },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-1.5" style={{ paddingInlineStart: row.depth * 20 }}>
        <DataTableExpandButton row={row} />
        <span className={cn('truncate', row.depth === 0 && 'font-medium')}>{row.original.name}</span>
        {row.original.members ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">({row.original.members.length})</span>
        ) : null}
      </div>
    ),
  },
  { accessorKey: 'role', header: 'Role', size: 120, enableSorting: false, meta: { title: 'Role' } },
  { accessorKey: 'location', header: 'Location', size: 140, enableSorting: false, meta: { title: 'Location' } },
];

export function DataTableTreePaginatedDemo({ glass = true }: { glass?: boolean }) {
  const [pagination, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState(() => queryTeams(pagination));

  React.useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      setResult(queryTeams(pagination));
      setLoading(false);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [pagination]);

  return (
    <div className="flex h-[520px] w-full flex-col">
      <DataTable
        glass={glass}
        columns={teamColumns}
        data={result.rows}
        total={result.total}
        getRowId={(row) => row.id}
        getSubRows={(row) => row.members}
        // Start collapsed; rows expanded by the user stay expanded when paging back.
        defaultExpanded={{ 'team-1': true }}
        loading={loading}
        pagination={pagination}
        pageSizeOptions={[5, 10, 20]}
        onChange={(query) => setPagination(query.pagination)}
        showViewToggle
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Lazy sub-rows in batches: loadSubRows returns { rows, hasMore }           */
/* -------------------------------------------------------------------------- */

interface AlbumNode {
  id: string;
  name: string;
  kind: 'album' | 'photo';
  count?: number;
  size?: number;
  hasChildren?: boolean;
}

const ALBUMS: AlbumNode[] = [
  { id: 'album-trips', name: 'Trips', kind: 'album', count: 128, hasChildren: true },
  { id: 'album-family', name: 'Family', kind: 'album', count: 46, hasChildren: true },
  { id: 'album-screens', name: 'Screenshots', kind: 'album', count: 12, hasChildren: true },
  { id: 'album-empty', name: 'Imports', kind: 'album', count: 0, hasChildren: true },
];

const PHOTO_BATCH = 20;

/** Mock API: returns one batch of photos starting at `offset`. */
async function fetchPhotos(album: AlbumNode, offset: number) {
  await new Promise((resolve) => window.setTimeout(resolve, 500));
  const total = album.count ?? 0;
  const rows: AlbumNode[] = Array.from({ length: Math.max(0, Math.min(PHOTO_BATCH, total - offset)) }, (_, i) => {
    const n = offset + i + 1;
    return {
      id: `${album.id}-${n}`,
      name: `IMG_${String(n).padStart(4, '0')}.HEIC`,
      kind: 'photo',
      size: 1_200_000 + ((n * 7919) % 3_400_000),
    };
  });
  return { rows, hasMore: offset + rows.length < total };
}

const albumColumns: DataTableColumnDef<AlbumNode>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    size: 300,
    enableSorting: false,
    meta: { title: 'Name' },
    cell: ({ row }) => {
      const Icon = row.original.kind === 'album' ? FolderIcon : ImageIcon;
      return (
        <div className="flex min-w-0 items-center gap-1.5" style={{ paddingInlineStart: row.depth * 20 }}>
          <DataTableExpandButton row={row} />
          <Icon
            className={cn(
              'size-4 shrink-0',
              row.original.kind === 'album' ? 'text-(--liquid-blue)' : 'text-muted-foreground'
            )}
          />
          <span className="truncate">{row.original.name}</span>
        </div>
      );
    },
  },
  {
    id: 'detail',
    header: 'Items / Size',
    size: 140,
    enableSorting: false,
    meta: { title: 'Items / Size', align: 'end' },
    cell: ({ row }) => (
      <span dir="ltr" className="tabular-nums text-muted-foreground">
        {row.original.kind === 'album' ? `${row.original.count} items` : formatBytes(row.original.size)}
      </span>
    ),
  },
];

export function DataTableLoadMoreDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex h-[560px] w-full flex-col">
      <DataTable
        glass={glass}
        columns={albumColumns}
        data={ALBUMS}
        total={ALBUMS.length}
        getRowId={(row) => row.id}
        // First call has offset 0; every "Load more" passes the number of photos already loaded.
        loadSubRows={(album, { offset }) => fetchPhotos(album, offset)}
        showPageOptions={false}
        showViewToggle
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Expandable row details: renderExpandedRow                                 */
/* -------------------------------------------------------------------------- */

interface Shipment {
  id: string;
  customer: string;
  city: string;
  status: 'delivered' | 'in-transit' | 'processing';
  items: { sku: string; name: string; qty: number; price: number }[];
}

const SHIPMENT_STATUS: Record<Shipment['status'], { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  delivered: { label: 'Delivered', variant: 'default' },
  'in-transit': { label: 'In transit', variant: 'secondary' },
  processing: { label: 'Processing', variant: 'outline' },
};

const SHIPMENTS: Shipment[] = [
  {
    id: 'SHP-2041',
    customer: 'Ava Chen',
    city: 'Cupertino, CA',
    status: 'delivered',
    items: [
      { sku: 'MBP-16', name: 'MacBook Pro 16″', qty: 1, price: 2499 },
      { sku: 'MM-USB', name: 'Magic Mouse', qty: 1, price: 79 },
    ],
  },
  {
    id: 'SHP-2042',
    customer: 'Leo Park',
    city: 'Austin, TX',
    status: 'in-transit',
    items: [{ sku: 'IP-17P', name: 'iPhone 17 Pro', qty: 2, price: 1099 }],
  },
  {
    id: 'SHP-2043',
    customer: 'Mia Rossi',
    city: 'London, UK',
    status: 'processing',
    items: [
      { sku: 'IPAD-AIR', name: 'iPad Air 13″', qty: 1, price: 799 },
      { sku: 'PENCIL-P', name: 'Apple Pencil Pro', qty: 1, price: 129 },
      { sku: 'MK-FOLIO', name: 'Magic Keyboard Folio', qty: 1, price: 249 },
    ],
  },
  { id: 'SHP-2044', customer: 'Noah Kim', city: 'Seoul, KR', status: 'processing', items: [] },
  {
    id: 'SHP-2045',
    customer: 'Zoe Martin',
    city: 'Berlin, DE',
    status: 'delivered',
    items: [{ sku: 'AW-U3', name: 'Apple Watch Ultra 3', qty: 1, price: 799 }],
  },
];

const shipmentColumns: DataTableColumnDef<Shipment>[] = [
  {
    id: 'expand',
    size: 44,
    maxSize: 44,
    enableSorting: false,
    enableHiding: false,
    header: () => null,
    cell: ({ row }) => <DataTableExpandButton row={row} reserveSpace={false} />,
  },
  {
    accessorKey: 'id',
    header: 'Shipment',
    size: 120,
    enableSorting: false,
    meta: { title: 'Shipment' },
    cell: ({ row }) => <span className="font-mono text-[13px] md:text-[12px]">{row.original.id}</span>,
  },
  { accessorKey: 'customer', header: 'Customer', size: 150, enableSorting: false, meta: { title: 'Customer' } },
  { accessorKey: 'city', header: 'Destination', size: 160, enableSorting: false, meta: { title: 'Destination' } },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 120,
    enableSorting: false,
    meta: { title: 'Status' },
    cell: ({ row }) => (
      <Badge size="sm" variant={SHIPMENT_STATUS[row.original.status].variant}>
        {SHIPMENT_STATUS[row.original.status].label}
      </Badge>
    ),
  },
];

function ShipmentDetail({ shipment }: { shipment: Shipment }) {
  const total = shipment.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  return (
    <div className="flex flex-col gap-2 text-[14px] md:text-[12.5px]">
      <ul className="flex flex-col divide-y divide-black/[0.06] dark:divide-white/[0.08]">
        {shipment.items.map((item) => (
          <li key={item.sku} className="flex items-center gap-3 py-1.5">
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            <span dir="ltr" className="font-mono text-muted-foreground">{item.sku}</span>
            <span dir="ltr" className="w-10 text-end text-muted-foreground tabular-nums">×{item.qty}</span>
            <span dir="ltr" className="w-20 text-end tabular-nums">{currency.format(item.qty * item.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex justify-end gap-3 font-medium">
        <span className="text-muted-foreground">Total</span>
        <span dir="ltr" className="tabular-nums">{currency.format(total)}</span>
      </div>
    </div>
  );
}

export function DataTableRowDetailDemo({ glass = true }: { glass?: boolean }) {
  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={shipmentColumns}
        data={SHIPMENTS}
        total={SHIPMENTS.length}
        getRowId={(row) => row.id}
        // Shipments without items have nothing to show.
        getRowCanExpand={(row) => row.items.length > 0}
        renderExpandedRow={(row) => <ShipmentDetail shipment={row.original} />}
        defaultExpanded={{ 'SHP-2043': true }}
        showPageOptions={false}
        showViewToggle
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Custom cards: one component draws both the card and its placeholder       */
/* -------------------------------------------------------------------------- */

interface Course {
  id: string;
  title: string;
  teacher: string;
  lessons: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  cover: string;
}

const COURSES: Course[] = [
  { id: 'c1', title: 'Light at the Edge', teacher: 'Maya Lin', lessons: 12, level: 'Beginner', cover: 'from-sky-400 to-indigo-500' },
  { id: 'c2', title: 'Depth and Layers', teacher: 'Ethan Chen', lessons: 9, level: 'Intermediate', cover: 'from-fuchsia-400 to-rose-500' },
  { id: 'c3', title: 'Choosing a Tint', teacher: 'Chloe Zhao', lessons: 7, level: 'Beginner', cover: 'from-amber-300 to-orange-500' },
  { id: 'c4', title: 'Motion in Glass', teacher: 'Noah Zhou', lessons: 15, level: 'Advanced', cover: 'from-emerald-300 to-teal-500' },
];

const courseColumns: DataTableColumnDef<Course>[] = [
  { accessorKey: 'title', header: 'Course' },
  { accessorKey: 'teacher', header: 'Teacher' },
  { accessorKey: 'lessons', header: 'Lessons', meta: { align: 'end' } },
  { accessorKey: 'level', header: 'Level' },
];

/** Without a course it is its own placeholder: `Card` draws skeletons for the parts that are empty. */
function CourseCard({ course }: { course?: Course }) {
  return (
    <Card size="sm" loading={!course}>
      <CardContent>
        {course ? (
          <div className={cn('h-24 rounded-xl bg-linear-to-br', course.cover)} />
        ) : (
          <Skeleton className="h-24 rounded-xl" />
        )}
      </CardContent>
      <CardHeader>
        <CardTitle>{course?.title}</CardTitle>
        <CardDescription>{course && `${course.teacher} · ${course.lessons} lessons`}</CardDescription>
      </CardHeader>
      <CardContent>
        <Badge variant="secondary">
          {course?.level ?? <SkeletonText className="w-[5em]" />}
        </Badge>
      </CardContent>
    </Card>
  );
}

export function DataTableCustomCardDemo({ glass = true }: { glass?: boolean }) {
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Stand-in for a request. Refreshing starts from nothing, to show the placeholders again;
  // rows that stay in `data` would be kept under a spinner instead.
  const load = React.useCallback(() => {
    setCourses([]);
    setLoading(true);
    const timer = window.setTimeout(() => {
      setCourses(COURSES);
      setLoading(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);
  React.useEffect(load, [load]);

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={courseColumns}
        data={courses}
        total={courses.length}
        getRowId={(row) => row.id}
        loading={loading}
        pagination={{ pageIndex: 0, pageSize: 4 }}
        defaultView="grid"
        renderCard={(row) => <CourseCard course={row.original} />}
        renderCardSkeleton={() => <CourseCard />}
        refresh={load}
        showPageOptions={false}
        showViewToggle
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Virtual scrolling: 10,000 rows, only the visible ones are rendered        */
/* -------------------------------------------------------------------------- */

interface LogEntry {
  id: string;
  time: Date;
  level: 'info' | 'warn' | 'error';
  service: string;
  message: string;
  duration: number;
}

const LOG_SERVICES = ['auth', 'billing', 'search', 'gateway', 'sync', 'media'];
const LOG_MESSAGES = [
  'Request completed',
  'Cache miss, fetching from origin',
  'Token refreshed',
  'Slow query detected',
  'Upstream timeout, retrying',
  'Webhook delivered',
  'Rate limit approaching',
];

function createLogs(count: number): LogEntry[] {
  const start = new Date(2026, 11, 17, 9, 0, 0).getTime();
  return Array.from({ length: count }, (_, i) => {
    const seed = (i * 2654435761) % 1000;
    return {
      id: `log-${i + 1}`,
      time: new Date(start + i * 1370),
      level: seed < 40 ? 'error' : seed < 160 ? 'warn' : 'info',
      service: LOG_SERVICES[i % LOG_SERVICES.length],
      message: LOG_MESSAGES[seed % LOG_MESSAGES.length],
      duration: 8 + (seed % 900),
    };
  });
}

const LOG_LEVEL_VARIANT: Record<LogEntry['level'], 'secondary' | 'outline' | 'destructive'> = {
  info: 'secondary',
  warn: 'outline',
  error: 'destructive',
};

const logColumns: DataTableColumnDef<LogEntry>[] = [
  {
    id: 'select',
    size: 44,
    maxSize: 44,
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all rows"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected()}
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Select log ${row.index + 1}`}
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => row.toggleSelected(!!checked)}
      />
    ),
  },
  {
    accessorKey: 'id',
    header: '#',
    size: 80,
    enableSorting: false,
    meta: { title: '#' },
    cell: ({ row }) => <span className="tabular-nums text-muted-foreground">{row.index + 1}</span>,
  },
  {
    accessorKey: 'time',
    header: 'Time',
    size: 110,
    enableSorting: false,
    meta: { title: 'Time' },
    cell: ({ row }) => <span className="tabular-nums">{format(row.original.time, 'HH:mm:ss')}</span>,
  },
  {
    accessorKey: 'level',
    header: 'Level',
    size: 90,
    enableSorting: false,
    meta: { title: 'Level' },
    cell: ({ row }) => (
      <Badge size="sm" variant={LOG_LEVEL_VARIANT[row.original.level]}>
        {row.original.level.toUpperCase()}
      </Badge>
    ),
  },
  { accessorKey: 'service', header: 'Service', size: 110, enableSorting: false, meta: { title: 'Service' } },
  { accessorKey: 'message', header: 'Message', size: 280, enableSorting: false, meta: { title: 'Message' } },
  {
    accessorKey: 'duration',
    header: 'Duration',
    size: 100,
    enableSorting: false,
    meta: { title: 'Duration', align: 'end' },
    cell: ({ row }) => <span dir="ltr" className="tabular-nums text-muted-foreground">{row.original.duration} ms</span>,
  },
];

export function DataTableVirtualizedDemo({ glass = true }: { glass?: boolean }) {
  const logs = React.useMemo(() => createLogs(10_000), []);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  return (
    // Virtual scrolling needs a bounded height: the table body becomes the scroll container.
    <div className="flex h-[560px] w-full flex-col">
      <DataTable
        columns={logColumns}
        data={logs}
        total={logs.length}
        getRowId={(row) => row.id}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        glass={glass}
        virtualize
        showPageOptions={false}
        showViewToggle
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sortable table: drag handle row reordering (pointer, touch & keyboard)    */
/* -------------------------------------------------------------------------- */

interface EndpointRow {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  name: string;
  path: string;
  enabled: boolean;
}

const INITIAL_ENDPOINTS: EndpointRow[] = [
  { id: 'ep-list', method: 'GET', name: 'List permissions', path: '/api/permission', enabled: true },
  { id: 'ep-create', method: 'POST', name: 'Create permission', path: '/api/permission', enabled: true },
  { id: 'ep-update', method: 'PUT', name: 'Update permission', path: '/api/permission/:id', enabled: true },
  { id: 'ep-sort', method: 'PUT', name: 'Reorder permissions', path: '/api/permission/sort', enabled: true },
  { id: 'ep-delete', method: 'DELETE', name: 'Delete permission', path: '/api/permission/:id', enabled: false },
];

const METHOD_VARIANT: Record<EndpointRow['method'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
  GET: 'secondary',
  POST: 'default',
  PUT: 'outline',
  DELETE: 'destructive',
};

export function DataTableSortableDemo({ glass = true }: { glass?: boolean }) {
  const [rows, setRows] = React.useState<EndpointRow[]>(INITIAL_ENDPOINTS);

  const columns = React.useMemo<DataTableColumnDef<EndpointRow>[]>(
    () => [
      {
        id: 'order',
        header: '#',
        size: 56,
        maxSize: 56,
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">{row.index + 1}</span>
        ),
      },
      {
        accessorKey: 'method',
        header: 'Method',
        size: 96,
        enableSorting: false,
        meta: { title: 'Method' },
        cell: ({ row }) => (
          <Badge size="sm" variant={METHOD_VARIANT[row.original.method]}>
            {row.original.method}
          </Badge>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 180,
        enableSorting: false,
        meta: { title: 'Name' },
      },
      {
        accessorKey: 'path',
        header: 'Path',
        size: 210,
        enableSorting: false,
        meta: { title: 'Path' },
        cell: ({ row }) => (
          <span className="font-mono text-[13px] text-muted-foreground md:text-[12px]">
            {row.original.path}
          </span>
        ),
      },
      {
        accessorKey: 'enabled',
        header: 'Status',
        size: 96,
        enableSorting: false,
        meta: { title: 'Status' },
        cell: ({ row }) => (
          <Badge size="sm" variant={row.original.enabled ? 'default' : 'outline'}>
            {row.original.enabled ? 'Active' : 'Draft'}
          </Badge>
        ),
      },
    ],
    []
  );

  const handleSort = ({ id, targetId, position }: DataTableSortEvent) => {
    if (!targetId) return;
    setRows((prev) => {
      const moved = prev.find((item) => item.id === id);
      if (!moved) return prev;
      const rest = prev.filter((item) => item.id !== id);
      const index = rest.findIndex((item) => item.id === targetId);
      if (index < 0) return prev;
      rest.splice(position === 'prev' ? index : index + 1, 0, moved);
      return rest;
    });
  };

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={rows}
        total={rows.length}
        getRowId={(row) => row.id}
        sortable
        onSort={handleSort}
        showViewToggle
        showPageOptions={false}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Grouped headers: nested `columns` become multi-row headers                */
/* -------------------------------------------------------------------------- */

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  floor: number;
  status: 'Active' | 'Away';
}

const MEMBERS: Member[] = [
  { id: 'm1', name: 'Mia Chen', email: 'mia@studio.dev', phone: '+1 415 555 0142', city: 'San Francisco', floor: 12, status: 'Active' },
  { id: 'm2', name: 'Leo Martin', email: 'leo@studio.dev', phone: '+33 1 55 50 12 34', city: 'Paris', floor: 3, status: 'Away' },
  { id: 'm3', name: 'Aiko Tanaka', email: 'aiko@studio.dev', phone: '+81 3 5550 0198', city: 'Tokyo', floor: 8, status: 'Active' },
  { id: 'm4', name: 'Noah Weber', email: 'noah@studio.dev', phone: '+49 30 5550 1123', city: 'Berlin', floor: 5, status: 'Active' },
  { id: 'm5', name: 'Sofia Rossi', email: 'sofia@studio.dev', phone: '+39 06 5550 2210', city: 'Rome', floor: 2, status: 'Away' },
];

export function DataTableGroupedHeaderDemo({ glass = true }: { glass?: boolean }) {
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const columns = React.useMemo<DataTableColumnDef<Member>[]>(
    () => [
      { accessorKey: 'name', header: 'Name', size: 160, meta: { title: 'Name' } },
      {
        id: 'contact',
        header: 'Contact',
        columns: [
          { accessorKey: 'email', header: 'Email', size: 180, enableSorting: false, meta: { title: 'Email' } },
          {
            accessorKey: 'phone',
            header: 'Phone',
            size: 170,
            enableSorting: false,
            meta: { title: 'Phone' },
            cell: ({ row }) => (
              <span dir="ltr" className="tabular-nums text-muted-foreground">
                {row.original.phone}
              </span>
            ),
          },
        ],
      },
      {
        id: 'office',
        header: 'Office',
        columns: [
          { accessorKey: 'city', header: 'City', size: 140, enableSorting: false, meta: { title: 'City' } },
          {
            accessorKey: 'floor',
            header: 'Floor',
            size: 90,
            meta: { title: 'Floor', align: 'end' },
            cell: ({ row }) => <span className="tabular-nums">{row.original.floor}</span>,
          },
        ],
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 100,
        enableSorting: false,
        meta: { title: 'Status' },
        cell: ({ row }) => (
          <Badge size="sm" variant={row.original.status === 'Active' ? 'default' : 'outline'}>
            {row.original.status}
          </Badge>
        ),
      },
    ],
    []
  );

  const data = React.useMemo(() => {
    const sort = sorting[0];
    if (!sort) return MEMBERS;
    const key = sort.id as keyof Member;
    return [...MEMBERS].sort((a, b) => {
      const result = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
      return sort.desc ? -result : result;
    });
  }, [sorting]);

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={data}
        total={data.length}
        getRowId={(row) => row.id}
        sorting={sorting}
        onChange={(query) => setSorting(query.sorting)}
        enableColumnResizing
        showViewToggle
        showPageOptions={false}
      />
    </div>
  );
}

interface PinnedRecord {
  id: string;
  name: string;
  department: string;
  role: string;
  email: string;
  phone: string;
  city: string;
  floor: number;
  status: 'Active' | 'Leave';
}

const PINNED_RECORDS: PinnedRecord[] = [
  { id: 'p-1', name: 'Lin Mei', department: 'Design Systems', role: 'Staff Designer', email: 'lin@example.com', phone: '+86 138-0010-2030', city: 'Shanghai', floor: 12, status: 'Active' },
  { id: 'p-2', name: 'Ethan Wu', department: 'Core UI', role: 'Frontend Lead', email: 'ethan@example.com', phone: '+1 415-555-0192', city: 'San Francisco', floor: 4, status: 'Active' },
  { id: 'p-3', name: 'Sora Sato', department: 'Platform', role: 'Systems Engineer', email: 'sora@example.com', phone: '+81 3-5555-0148', city: 'Tokyo', floor: 9, status: 'Leave' },
  { id: 'p-4', name: 'Clara Rossi', department: 'Product', role: 'Design Engineer', email: 'clara@example.com', phone: '+39 02-5550-1284', city: 'Milan', floor: 3, status: 'Active' },
  { id: 'p-5', name: 'Nadia Benali', department: 'Motion', role: 'Interaction Designer', email: 'nadia@example.com', phone: '+33 1-42-68-53-00', city: 'Paris', floor: 6, status: 'Active' },
  { id: 'p-6', name: 'David Park', department: 'Infrastructure', role: 'Architect', email: 'david@example.com', phone: '+82 2-555-0188', city: 'Seoul', floor: 15, status: 'Active' },
];

export function DataTablePinnedDemo({ glass = true }: { glass?: boolean }) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  const columns = React.useMemo<DataTableColumnDef<PinnedRecord>[]>(
    () => [
      {
        id: 'select',
        size: 44,
        maxSize: 44,
        enableHiding: false,
        enableSorting: false,
        enablePinning: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.name}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(!!checked)}
          />
        ),
      },
      { accessorKey: 'name', header: 'Name', size: 150, meta: { title: 'Name' } },
      { accessorKey: 'department', header: 'Department', size: 160, meta: { title: 'Department' } },
      { accessorKey: 'role', header: 'Role', size: 170, enableSorting: false, meta: { title: 'Role' } },
      { accessorKey: 'email', header: 'Email', size: 190, enableSorting: false, meta: { title: 'Email' } },
      {
        accessorKey: 'phone',
        header: 'Phone',
        size: 170,
        enableSorting: false,
        meta: { title: 'Phone' },
        cell: ({ row }) => (
          <span dir="ltr" className="tabular-nums text-muted-foreground">
            {row.original.phone}
          </span>
        ),
      },
      { accessorKey: 'city', header: 'City', size: 140, enableSorting: false, meta: { title: 'City' } },
      {
        accessorKey: 'floor',
        header: 'Floor',
        size: 90,
        meta: { title: 'Floor', align: 'end' },
        cell: ({ row }) => <span className="tabular-nums">{row.original.floor}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 100,
        enableSorting: false,
        meta: { title: 'Status' },
        cell: ({ row }) => (
          <Badge size="sm" variant={row.original.status === 'Active' ? 'default' : 'outline'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 96,
        maxSize: 96,
        enableHiding: false,
        enableSorting: false,
        meta: { title: 'Actions', align: 'end' },
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-xs" aria-label={`Actions for ${row.original.name}`} />
              }
            >
              <MoreHorizontalIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigator.clipboard?.writeText(row.original.email)}>
                <CopyIcon />
                Copy email
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    []
  );

  const data = React.useMemo(() => {
    const sort = sorting[0];
    if (!sort) return PINNED_RECORDS;
    const key = sort.id as keyof PinnedRecord;
    return [...PINNED_RECORDS].sort((a, b) => {
      const result = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
      return sort.desc ? -result : result;
    });
  }, [sorting]);

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={data}
        total={data.length}
        getRowId={(row) => row.id}
        defaultView="list"
        sorting={sorting}
        onChange={(query) => setSorting(query.sorting)}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        defaultColumnPinning={{ start: ['select', 'name'], end: ['actions'] }}
        showPageOptions={false}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Resizable columns: drag a header edge, double-click to restore the width  */
/* -------------------------------------------------------------------------- */

interface ProjectRecord {
  id: string;
  name: string;
  summary: string;
  owner: string;
  status: 'Active' | 'Paused';
  budget: number;
}

const PROJECT_RECORDS: ProjectRecord[] = [
  { id: 'j-1', name: 'Aurora Design Tokens', summary: 'Unify color, spacing and glass tokens across the web, iOS and macOS libraries', owner: 'Lin Mei', status: 'Active', budget: 48000 },
  { id: 'j-2', name: 'Checkout Refresh', summary: 'Shorten checkout to a single page and support saved payment methods', owner: 'Ethan Wu', status: 'Active', budget: 126500 },
  { id: 'j-3', name: 'Realtime Sync Engine', summary: 'Merge offline edits from several devices without asking the user to resolve conflicts', owner: 'Sora Sato', status: 'Paused', budget: 212000 },
  { id: 'j-4', name: 'Help Center Search', summary: 'Answer common questions inline and link to the matching article', owner: 'Clara Rossi', status: 'Active', budget: 31800 },
  { id: 'j-5', name: 'Motion Guidelines', summary: 'Document spring presets and when each transition should be used', owner: 'Nadia Benali', status: 'Paused', budget: 17250 },
];

const projectColumns: DataTableColumnDef<ProjectRecord>[] = [
  {
    id: 'select',
    // `maxSize` equal to `size` locks the width: it neither grows with the table nor shows a handle.
    size: 44,
    maxSize: 44,
    enableHiding: false,
    enableSorting: false,
    enablePinning: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Select ${row.original.name}`}
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => row.toggleSelected(!!checked)}
      />
    ),
  },
  { accessorKey: 'name', header: 'Project', size: 170, enableSorting: false, meta: { title: 'Project' } },
  { accessorKey: 'summary', header: 'Summary', size: 260, enableSorting: false, meta: { title: 'Summary' } },
  { accessorKey: 'owner', header: 'Owner', size: 120, enableSorting: false, meta: { title: 'Owner' } },
  {
    accessorKey: 'status',
    header: 'Status',
    // Grows with the table up to 140px and can be dragged between 90px and 140px.
    size: 110,
    minSize: 90,
    maxSize: 140,
    enableSorting: false,
    meta: { title: 'Status' },
    cell: ({ row }) => (
      <Badge size="sm" variant={row.original.status === 'Active' ? 'default' : 'outline'}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: 'budget',
    header: 'Budget',
    size: 130,
    enableSorting: false,
    meta: { title: 'Budget', align: 'end' },
    cell: ({ row }) => <span className="tabular-nums">{currency.format(row.original.budget)}</span>,
  },
];

export function DataTableResizableDemo({ glass = true }: { glass?: boolean }) {
  // Save this map (localStorage, user settings…) to restore the widths on the next visit.
  const [columnSizing, setColumnSizing] = React.useState<ColumnSizingState>({});
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={projectColumns}
        data={PROJECT_RECORDS}
        total={PROJECT_RECORDS.length}
        getRowId={(row) => row.id}
        defaultView="list"
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        columnSizing={columnSizing}
        onColumnSizingChange={setColumnSizing}
        defaultColumnPinning={{ start: ['select', 'name'] }}
        showPageOptions={false}
        extraBars={
          <Button
            size="sm"
            variant="outline"
            disabled={Object.keys(columnSizing).length === 0}
            onClick={() => setColumnSizing({})}
          >
            <RotateCcwIcon />
            Reset widths
          </Button>
        }
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rich filter types demo: text, numeric, choice, date/time, tree & custom   */
/* -------------------------------------------------------------------------- */

interface ProductRecord {
  id: string;
  name: string;
  tags: string[];
  category: string;
  status: 'published' | 'draft' | 'review' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  owner: string;
  region: 'NA' | 'EU' | 'APAC';
  price: number;
  progress: number;
  rating: number;
  featured: boolean;
  inStock: boolean;
  color: string;
  releaseMonth: string;
  launchYear: number;
  updatedAt: Date;
  window: string;
}

const CATEGORY_TREE: DataFilterTreeNode[] = [
  {
    id: 'hardware',
    label: 'Hardware',
    children: [
      { id: 'mac', label: 'Mac' },
      { id: 'iphone', label: 'iPhone' },
      { id: 'audio', label: 'Audio' },
    ],
  },
  {
    id: 'accessories',
    label: 'Accessories',
    children: [
      { id: 'cases', label: 'Cases' },
      { id: 'displays', label: 'Displays' },
    ],
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  hardware: 'Hardware',
  mac: 'Mac',
  iphone: 'iPhone',
  audio: 'Audio',
  accessories: 'Accessories',
  cases: 'Cases',
  displays: 'Displays',
};

const PRODUCT_RECORDS: ProductRecord[] = [
  {
    id: 'PRD-101',
    name: 'MacBook Pro 16"',
    tags: ['m5', 'pro', 'laptop'],
    category: 'mac',
    status: 'published',
    priority: 'high',
    owner: 'Maya Lin',
    region: 'NA',
    price: 2499,
    progress: 96,
    rating: 5,
    featured: true,
    inStock: true,
    color: '#0088FF',
    releaseMonth: '2026-10',
    launchYear: 2026,
    updatedAt: new Date(2026, 9, 14, 10, 30),
    window: '09:30',
  },
  {
    id: 'PRD-102',
    name: 'iPhone 17 Pro',
    tags: ['titanium', 'pro', '5g'],
    category: 'iphone',
    status: 'published',
    priority: 'urgent',
    owner: 'Ethan Chen',
    region: 'APAC',
    price: 1199,
    progress: 100,
    rating: 5,
    featured: true,
    inStock: true,
    color: '#FF8D28',
    releaseMonth: '2026-09',
    launchYear: 2026,
    updatedAt: new Date(2026, 8, 22, 14, 15),
    window: '11:00',
  },
  {
    id: 'PRD-103',
    name: 'Studio Display XDR',
    tags: ['5k', 'glass', 'desk'],
    category: 'displays',
    status: 'review',
    priority: 'medium',
    owner: 'Chloe Zhao',
    region: 'EU',
    price: 1599,
    progress: 72,
    rating: 4,
    featured: false,
    inStock: true,
    color: '#6155F5',
    releaseMonth: '2026-11',
    launchYear: 2026,
    updatedAt: new Date(2026, 10, 3, 16, 45),
    window: '14:00',
  },
  {
    id: 'PRD-104',
    name: 'AirPods Max Studio',
    tags: ['spatial', 'anc', 'audio'],
    category: 'audio',
    status: 'published',
    priority: 'medium',
    owner: 'Liam Wang',
    region: 'NA',
    price: 549,
    progress: 88,
    rating: 4,
    featured: true,
    inStock: false,
    color: '#34C759',
    releaseMonth: '2025-11',
    launchYear: 2025,
    updatedAt: new Date(2026, 9, 28, 9, 10),
    window: '10:00',
  },
  {
    id: 'PRD-105',
    name: 'FineWoven MagSafe Case',
    tags: ['magsafe', 'slim'],
    category: 'cases',
    status: 'draft',
    priority: 'low',
    owner: 'Ava Wu',
    region: 'EU',
    price: 59,
    progress: 35,
    rating: 3,
    featured: false,
    inStock: true,
    color: '#FF2D55',
    releaseMonth: '2026-12',
    launchYear: 2026,
    updatedAt: new Date(2026, 11, 2, 18, 20),
    window: '16:30',
  },
  {
    id: 'PRD-106',
    name: 'Mac Studio Ultra',
    tags: ['workstation', 'm5', 'pro'],
    category: 'mac',
    status: 'archived',
    priority: 'low',
    owner: 'Noah Zhou',
    region: 'APAC',
    price: 3999,
    progress: 50,
    rating: 5,
    featured: false,
    inStock: false,
    color: '#00C0E8',
    releaseMonth: '2025-06',
    launchYear: 2025,
    updatedAt: new Date(2026, 7, 19, 13, 0),
    window: '13:15',
  },
];

const OWNER_DIRECTORY = [
  { id: 'u-maya', name: 'Maya Lin', role: 'Staff Designer' },
  { id: 'u-ethan', name: 'Ethan Chen', role: 'Frontend Lead' },
  { id: 'u-chloe', name: 'Chloe Zhao', role: 'Design Engineer' },
  { id: 'u-liam', name: 'Liam Wang', role: 'Systems Architect' },
  { id: 'u-ava', name: 'Ava Wu', role: 'Product Manager' },
  { id: 'u-noah', name: 'Noah Zhou', role: 'iOS Engineer' },
];

const OWNER_NAME_MAP = Object.fromEntries(OWNER_DIRECTORY.map((u) => [u.id, u.name]));

async function searchOwnerDirectory(keyword: string) {
  await new Promise((resolve) => window.setTimeout(resolve, 260));
  const q = keyword.trim().toLowerCase();
  if (!q) return OWNER_DIRECTORY;
  return OWNER_DIRECTORY.filter(
    (u) => u.name.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
  );
}

const PRODUCT_FILTERS: DataFilterOptions<ProductRecord> = {
  // Custom field: no matching column, so it only appears in the Filter panel (no header funnel);
  // its value is sent to the page as `query.filters.keyword` like any other filter.
  keyword: {
    type: 'input',
    title: 'Keyword',
    description: 'Not a table column: matches product name, SKU, tags, or owner.',
    placeholder: 'e.g. pro, PRD-10, Maya',
  },
  name: { type: 'input', title: 'Product', placeholder: 'Search product name' },
  tags: { type: 'tags', title: 'Tags', placeholder: 'e.g. pro, m5' },
  category: {
    type: 'treeSelect',
    title: 'Category',
    placeholder: 'Pick categories',
    treeData: CATEGORY_TREE,
    multiple: true,
  },
  status: {
    type: 'multiSelect',
    title: 'Status',
    options: [
      { value: 'published', label: 'Published' },
      { value: 'review', label: 'In Review' },
      { value: 'draft', label: 'Draft' },
      { value: 'archived', label: 'Archived' },
    ],
  },
  priority: {
    type: 'chips',
    title: 'Priority',
    multiple: true,
    options: [
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
      { value: 'urgent', label: 'Urgent' },
    ],
  },
  owner: {
    type: 'combobox',
    title: 'Owner',
    placeholder: 'Search remote owners…',
    multiple: true,
    valueKey: 'id',
    labelKey: 'name',
    descriptionKey: 'role',
    fallbackLabel: OWNER_NAME_MAP,
    onSearch: searchOwnerDirectory,
  },
  region: {
    type: 'radio',
    title: 'Region',
    orientation: 'horizontal',
    options: [
      { value: 'NA', label: 'NA' },
      { value: 'EU', label: 'EU' },
      { value: 'APAC', label: 'APAC' },
    ],
  },
  price: {
    type: 'numberRange',
    title: 'Price',
    prefix: '$',
    min: 0,
    step: 50,
  },
  progress: {
    type: 'sliderRange',
    title: 'Completion',
    min: 0,
    max: 100,
    step: 5,
    formatNumber: (v) => `${v}%`,
  },
  rating: { type: 'rating', title: 'Rating', max: 5, atLeast: true },
  featured: { type: 'boolean', title: 'Featured' },
  inStock: { type: 'switch', title: 'In Stock', label: 'Only in-stock items' },
  color: { type: 'color', title: 'Color' },
  releaseMonth: { type: 'month', title: 'Release Month', minYear: 2024, maxYear: 2028 },
  launchYear: { type: 'year', title: 'Launch Year', minYear: 2022, maxYear: 2028 },
  updatedAt: { type: 'dateTimeRange', title: 'Updated At' },
  window: { type: 'timeRange', title: 'Release Window' },
  id: {
    type: 'custom',
    title: 'SKU Prefix',
    description: 'Custom filter renderer: matches SKU prefix.',
    formatValue: (value) => `Prefix: ${String(value)}`,
    render: ({ value, onChange }) => (
      <Input
        dir="ltr"
        className="font-mono"
        placeholder="e.g. PRD-10"
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => onChange(event.target.value.toUpperCase() || undefined)}
      />
    ),
  },
};

function filterProducts(filters: ColumnFiltersState): ProductRecord[] {
  return PRODUCT_RECORDS.filter((item) =>
    filters.every(({ id, value }) => {
      if (id === 'keyword') {
        const keyword = String(value).toLowerCase();
        return [item.name, item.id, item.owner, ...item.tags].some((text) =>
          text.toLowerCase().includes(keyword)
        );
      }
      switch (id as keyof ProductRecord) {
        case 'id':
          return item.id.startsWith(String(value).toUpperCase());
        case 'name':
          return item.name.toLowerCase().includes(String(value).toLowerCase());
        case 'tags': {
          const list = value as string[];
          return list.some((tag) =>
            item.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase()))
          );
        }
        case 'category': {
          const selected = value as string[];
          return selected.includes(item.category);
        }
        case 'status':
          return (value as string[]).includes(item.status);
        case 'priority':
          return (value as string[]).includes(item.priority);
        case 'owner': {
          const selectedIds = value as string[];
          const names = selectedIds.map((uid) => OWNER_NAME_MAP[uid] ?? uid);
          return names.includes(item.owner);
        }
        case 'region':
          return item.region === value;
        case 'price': {
          const { min, max } = value as NumberRangeValue;
          if (min !== undefined && item.price < min) return false;
          if (max !== undefined && item.price > max) return false;
          return true;
        }
        case 'progress': {
          const [min, max] = value as SliderRangeValue;
          return item.progress >= min && item.progress <= max;
        }
        case 'rating':
          return item.rating >= (value as number);
        case 'featured':
          return item.featured === value;
        case 'inStock':
          return value ? item.inStock : true;
        case 'color':
          return item.color.toUpperCase() === String(value).toUpperCase();
        case 'releaseMonth':
          return item.releaseMonth === value;
        case 'launchYear':
          return item.launchYear === value;
        case 'updatedAt': {
          const { from, to } = value as DateRangeValue;
          const time = item.updatedAt.getTime();
          if (from && time < from.getTime()) return false;
          if (to && time > to.getTime()) return false;
          return true;
        }
        case 'window': {
          const { from, to } = value as TimeRangeValue;
          if (from && item.window < from) return false;
          if (to && item.window > to) return false;
          return true;
        }
        default:
          return true;
      }
    })
  );
}

export function DataTableFiltersDemo({ glass = true }: { glass?: boolean }) {
  const [filters, setFilters] = React.useState<ColumnFiltersState>([]);

  const columns = React.useMemo<DataTableColumnDef<ProductRecord>[]>(
    () => [
      { accessorKey: 'name', header: 'Product', size: 175, enableSorting: false, meta: { title: 'Product' } },
      {
        accessorKey: 'id',
        header: 'SKU',
        size: 105,
        enableSorting: false,
        meta: { title: 'SKU' },
        cell: ({ row }) => <span className="font-mono text-[12px]">{row.original.id}</span>,
      },
      {
        accessorKey: 'category',
        header: 'Category',
        size: 115,
        enableSorting: false,
        meta: { title: 'Category' },
        cell: ({ row }) => CATEGORY_LABELS[row.original.category] ?? row.original.category,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 110,
        enableSorting: false,
        meta: { title: 'Status' },
        cell: ({ row }) => (
          <Badge size="sm" variant={row.original.status === 'published' ? 'default' : 'outline'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: 'priority',
        header: 'Priority',
        size: 100,
        enableSorting: false,
        meta: { title: 'Priority' },
        cell: ({ row }) => (
          <Badge size="sm" variant={row.original.priority === 'urgent' ? 'destructive' : 'secondary'}>
            {row.original.priority}
          </Badge>
        ),
      },
      { accessorKey: 'owner', header: 'Owner', size: 120, enableSorting: false, meta: { title: 'Owner' } },
      { accessorKey: 'region', header: 'Region', size: 88, enableSorting: false, meta: { title: 'Region' } },
      {
        accessorKey: 'price',
        header: 'Price',
        size: 105,
        enableSorting: false,
        meta: { title: 'Price', align: 'end' },
        cell: ({ row }) => <span className="tabular-nums">{currency.format(row.original.price)}</span>,
      },
      {
        accessorKey: 'progress',
        header: 'Completion',
        size: 110,
        enableSorting: false,
        meta: { title: 'Completion', align: 'end' },
        cell: ({ row }) => <span className="tabular-nums">{row.original.progress}%</span>,
      },
      {
        accessorKey: 'rating',
        header: 'Rating',
        size: 92,
        enableSorting: false,
        meta: { title: 'Rating' },
        cell: ({ row }) => <span dir="ltr" className="tabular-nums">{row.original.rating} ★</span>,
      },
      {
        accessorKey: 'tags',
        header: 'Tags',
        size: 150,
        enableSorting: false,
        meta: { title: 'Tags' },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.tags.map((tag) => (
              <Badge key={tag} size="sm" variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: 'color',
        header: 'Color',
        size: 110,
        enableSorting: false,
        meta: { title: 'Color' },
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5 font-mono text-[12px]">
            <span
              className="size-3 rounded-full border border-black/15"
              style={{ backgroundColor: row.original.color }}
            />
            {row.original.color}
          </span>
        ),
      },
      {
        accessorKey: 'featured',
        header: 'Featured',
        size: 95,
        enableSorting: false,
        meta: { title: 'Featured' },
        cell: ({ row }) => (row.original.featured ? 'Yes' : 'No'),
      },
      {
        accessorKey: 'inStock',
        header: 'In Stock',
        size: 95,
        enableSorting: false,
        meta: { title: 'In Stock' },
        cell: ({ row }) => (row.original.inStock ? 'Yes' : 'No'),
      },
      { accessorKey: 'releaseMonth', header: 'Month', size: 100, enableSorting: false, meta: { title: 'Month' } },
      { accessorKey: 'launchYear', header: 'Year', size: 84, enableSorting: false, meta: { title: 'Year' } },
      { accessorKey: 'window', header: 'Window', size: 95, enableSorting: false, meta: { title: 'Window' } },
      {
        accessorKey: 'updatedAt',
        header: 'Updated',
        size: 150,
        enableSorting: false,
        meta: { title: 'Updated' },
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {format(row.original.updatedAt, 'yyyy-MM-dd HH:mm')}
          </span>
        ),
      },
    ],
    []
  );

  const data = React.useMemo(() => filterProducts(filters), [filters]);

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={data}
        total={data.length}
        getRowId={(row) => row.id}
        defaultView="list"
        columnFilters={filters}
        filterOptions={PRODUCT_FILTERS}
        defaultColumnPinning={{ start: ['name'] }}
        onChange={(query) =>
          setFilters(Object.entries(query.filters).map(([id, value]) => ({ id, value })))
        }
        showPageOptions={false}
      />
    </div>
  );
}
