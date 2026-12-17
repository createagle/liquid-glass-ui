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
  MoreHorizontalIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';

import {
  DataTable,
  DataTableExpandButton,
  type DataFilterOptions,
  type DataTableColumnDef,
  type DataTableQuery,
  type DataTableSortEvent,
  type DateRangeValue,
} from '@/components/blocks/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState(() => queryOrders(query));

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
