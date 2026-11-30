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
  type DateRangeValue,
} from '@/components/blocks/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

/* -------------------------------------------------------------------------- */
/*  模拟服务端：分页、排序、筛选都在「接口」里做，表格只负责展示                     */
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
  paid: '已支付',
  pending: '待支付',
  shipped: '已发货',
  refunded: '已退款',
};

const STATUS_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  paid: 'default',
  shipped: 'secondary',
  pending: 'outline',
  refunded: 'destructive',
};

const CUSTOMERS = ['林小雨', '陈思远', '王一鸣', '赵晓彤', '周子墨', '吴佳怡', '郑浩然', '孙梦琪'];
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
      if (id === 'customer') return order.customer.includes(String(value));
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
  customer: { type: 'input', title: '客户', placeholder: '请输入客户姓名' },
  status: {
    type: 'select',
    title: '状态',
    placeholder: '请选择订单状态',
    options: STATUSES.map((status) => ({ value: status, label: STATUS_LABEL[status] })),
  },
  createdAt: { type: 'dateRange', title: '下单时间' },
};

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });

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
            aria-label="全选本页"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`选择 ${row.original.id}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(!!checked)}
          />
        ),
      },
      {
        accessorKey: 'id',
        header: '订单号',
        size: 120,
        enableSorting: false,
        meta: { title: '订单号' },
        cell: ({ row }) => <span className="font-mono text-[13px] md:text-[12px]">{row.original.id}</span>,
      },
      { accessorKey: 'customer', header: '客户', size: 130, meta: { title: '客户' } },
      {
        accessorKey: 'status',
        header: '状态',
        size: 110,
        meta: { title: '状态' },
        cell: ({ row }) => (
          <Badge size="sm" variant={STATUS_VARIANT[row.original.status]}>
            {STATUS_LABEL[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: 'amount',
        header: '金额',
        size: 120,
        meta: { title: '金额' },
        cell: ({ row }) => <span className="tabular-nums">{currency.format(row.original.amount)}</span>,
      },
      {
        accessorKey: 'createdAt',
        header: '下单时间',
        size: 160,
        meta: { title: '下单时间' },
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
 * 页面掌管分页 / 排序 / 筛选（真实项目里一般存在地址栏，配合 `paginationFromQuery` 等工具函数），
 * DataTable 通过 onChange 交还变化，这里用定时器模拟一次接口请求。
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
            <span className="hidden sm:inline">新建订单</span>
          </Button>
        }
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  树形表：getSubRows + 不分页                                                  */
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
    name: '设计稿',
    kind: 'folder',
    updatedAt: new Date(2026, 10, 18),
    children: [
      { id: 'design-mac', name: 'Apple macOS 27 UI Kit.sketch', kind: 'file', size: 182_400_000, updatedAt: new Date(2026, 10, 18) },
      { id: 'design-ios', name: 'Apple iOS 27 UI Kit.sketch', kind: 'file', size: 214_900_000, updatedAt: new Date(2026, 10, 16) },
    ],
  },
  {
    id: 'docs',
    name: '文档',
    kind: 'folder',
    updatedAt: new Date(2026, 10, 24),
    children: [
      { id: 'docs-guide', name: '接入指南.md', kind: 'file', size: 18_200, updatedAt: new Date(2026, 10, 24) },
      {
        id: 'docs-api',
        name: 'API',
        kind: 'folder',
        updatedAt: new Date(2026, 10, 20),
        children: [{ id: 'docs-api-table', name: 'data-table.md', kind: 'file', size: 9_600, updatedAt: new Date(2026, 10, 20) }],
      },
    ],
  },
  { id: 'readme', name: 'README.md', kind: 'file', size: 4_100, updatedAt: new Date(2026, 10, 28) },
];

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
  const columns = React.useMemo<DataTableColumnDef<FileNode>[]>(
    () => [
      {
        accessorKey: 'name',
        header: '名称',
        size: 300,
        enableSorting: false,
        meta: { title: '名称' },
        cell: ({ row }) => {
          const Icon = row.original.kind === 'folder' ? FolderIcon : FileTextIcon;
          return (
            <div className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: row.depth * 20 }}>
              {row.getCanExpand() ? (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={row.getIsExpanded() ? '收起' : '展开'}
                  className="text-muted-foreground"
                  onClick={() => row.toggleExpanded()}
                >
                  <ChevronRightIcon
                    className={cn('size-3.5 transition-transform duration-200', row.getIsExpanded() && 'rotate-90')}
                  />
                </Button>
              ) : (
                <span className="size-7 shrink-0 md:size-6" />
              )}
              <Icon
                className={cn(
                  'size-4 shrink-0',
                  row.original.kind === 'folder' ? 'text-(--apple-blue)' : 'text-muted-foreground'
                )}
              />
              <span className="truncate">{row.original.name}</span>
            </div>
          );
        },
      },
      {
        accessorKey: 'size',
        header: '大小',
        size: 100,
        enableSorting: false,
        meta: { title: '大小' },
        cell: ({ row }) => <span className="tabular-nums text-muted-foreground">{formatBytes(row.original.size)}</span>,
      },
      {
        accessorKey: 'updatedAt',
        header: '修改时间',
        size: 130,
        enableSorting: false,
        meta: { title: '修改时间' },
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">{format(row.original.updatedAt, 'yyyy-MM-dd')}</span>
        ),
      },
    ],
    []
  );

  return (
    <div className="flex w-full flex-col">
      <DataTable
        glass={glass}
        columns={columns}
        data={FILE_TREE}
        total={countNodes(FILE_TREE)}
        getRowId={(row) => row.id}
        getSubRows={(row) => row.children}
        showPageOptions={false}
      />
    </div>
  );
}
