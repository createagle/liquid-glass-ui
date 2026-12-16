'use client';

import * as React from 'react';
import type {
  ColumnFiltersState,
  PaginationState,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { ChevronRightIcon, FileTextIcon, FolderIcon, PlusIcon } from 'lucide-react';
import { cn } from 'cn';

import {
  DataTable,
  type DataFilterOptions,
  type DataTableColumnDef,
  type DataTableQuery,
  type DataTableSortEvent,
  type DateRangeValue,
} from '@/components/blocks/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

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
        meta: { title: 'Amount' },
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
        refresh={() => load(query)}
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
  { id: 'assets', name: 'Assets', kind: 'folder', updatedAt: new Date(2026, 10, 22), children: [] },
  { id: 'readme', name: 'README.md', kind: 'file', size: 4_100, updatedAt: new Date(2026, 10, 28) },
];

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

export function DataTableTreeDemo({ glass = true }: { glass?: boolean }) {
  const [tree, setTree] = React.useState<FileNode[]>(FILE_TREE);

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
              {row.getCanExpand() ? (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={row.getIsExpanded() ? 'Collapse' : 'Expand'}
                  className="text-muted-foreground"
                  onClick={() => row.toggleExpanded()}
                >
                  <ChevronRightIcon
                    className={cn('size-3.5 transition-transform duration-200', row.getIsExpanded() ? 'rotate-90' : 'rtl:rotate-180')}
                  />
                </Button>
              ) : (
                <span className="size-7 shrink-0 md:size-6" />
              )}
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
        cell: ({ row }) => <span className="tabular-nums text-muted-foreground">{formatBytes(row.original.size)}</span>,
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
    ],
    []
  );

  const handleSort = (event: DataTableSortEvent) => {
    setTree((prev) => moveFileNode(prev, event));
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
        sortable
        canDropIn={(row) => row.kind === 'folder'}
        onSort={handleSort}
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
        showPageOptions={false}
      />
    </div>
  );
}
