"use client"

import * as React from "react"
import {
  flexRender,
  functionalUpdate,
  useTable,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type ExpandedState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { DatabaseIcon } from "lucide-react"
import { cn } from "cn"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  LiquidMaterial,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import {
  LiquidGlassComponentConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocaleInput,
} from "@/components/ui/liquid-glass-provider"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { DataTableColumnHeader } from "./data-table-column-header"
import { DataTablePagination } from "./data-table-pagination"
import {
  RowDragHandle,
  SortableRows,
  SortableTableRow,
} from "./data-table-sortable"
import { DataTableToolbar } from "./data-table-toolbar"
import {
  dataTableFeatures,
  type DataFilterOption,
  type DataFilterOptions,
  type DataTableColumnDef,
  type DataTableQuery,
} from "./features"
import {
  DATA_TABLE_MESSAGES,
  type DataTableMessagesInput,
} from "./messages"

// 兜底值放在模块里：每次渲染新建一个空数组，表格会以为数据变了而重算。
const DEFAULT_PAGINATION: PaginationState = { pageIndex: 0, pageSize: 10 }
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const
const NO_SORTING: SortingState = []
const NO_FILTERS: ColumnFiltersState = []
const NO_SELECTION: RowSelectionState = {}
const DRAG_COLUMN_ID = "__drag"

function toFilterMap(filters: ColumnFiltersState) {
  return Object.fromEntries(filters.map((filter) => [filter.id, filter.value]))
}

export interface DataTableProps<TData extends RowData> {
  columns: DataTableColumnDef<TData>[]
  data: TData[]
  /** 总条数（所有页），分页器靠它算页数。 */
  total: number
  getRowId: (row: TData) => string
  loading?: boolean
  /**
   * 分页、排序、筛选由页面掌管（一般存在地址栏里），表格只负责展示；
   * 用户改了什么，通过 onChange 交还给页面。
   */
  pagination?: PaginationState
  sorting?: SortingState
  columnFilters?: ColumnFiltersState
  onChange?: (query: DataTableQuery) => void
  /** 传了才能勾选行。选中状态也由页面掌管，翻页后仍然保留。 */
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void
  filterOptions?: DataFilterOptions<TData>
  /** 工具栏右侧的额外按钮，比如「新增」。 */
  extraBars?: React.ReactNode
  refresh?: () => void
  /** 树形表：从这里取子行，默认全部展开。 */
  getSubRows?: (row: TData) => TData[] | undefined
  /** 不分页的表（比如树形表）隐藏分页控件，只留总数。 */
  showPageOptions?: boolean
  /** 「每页条数」下拉的选项。 */
  pageSizeOptions?: readonly number[]
  /**
   * 拖动行调整顺序：为 true 时每行最前面多一个拖动手柄，鼠标、触屏、键盘都能拖。
   * 只用于平铺的表格，不能和 getSubRows 一起用。
   * @default false
   */
  sortable?: boolean
  /**
   * 拖动松手后交回这一页全部行按新顺序排列的 id，由页面保存并更新 data。
   * 传了它、sortable 暂时为 false（如正在搜索）时不显示手柄，切换时表格不会重新挂载。
   */
  onSort?: (rowIds: string[]) => void
  /** 表格的界面语言，优先于全局 `<LiquidGlassProvider locale>`。 */
  locale?: LiquidGlassLocaleInput
  /** 覆盖界面文案，深合并在内置文案与全局 `messages.dataTable` 之上。 */
  messages?: DataTableMessagesInput
  /**
   * 表格面板与工具栏按钮的 Liquid Glass 材质；`false` 为 100% 不透明。
   * 未传时继承所在表面的材质。
   * @default true
   */
  glass?: boolean
  className?: string
}

/**
 * 后台列表通用的表格：工具栏（筛选、查询、操作按钮）+ 液态玻璃表格 + 分页。
 *
 * 父级给定高度（`flex flex-col` + 确定高度）时撑满父级、表体自己滚动且表头吸顶；
 * 不给高度时随内容自然撑开。最矮压到 20rem（表头加五六行），再矮就由父级滚动，
 * 手机横屏时表体不会挤得只剩一两行。
 *
 * 退出 React Compiler（"use no memo"）：表格的状态藏在实例方法后面
 * （row.getIsSelected() 之类），编译器看不到，自动记忆化会把界面卡在旧状态。
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  total,
  getRowId,
  loading = false,
  pagination = DEFAULT_PAGINATION,
  sorting = NO_SORTING,
  columnFilters = NO_FILTERS,
  onChange,
  rowSelection,
  onRowSelectionChange,
  filterOptions,
  extraBars,
  refresh,
  getSubRows,
  showPageOptions = true,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  sortable = false,
  onSort,
  locale,
  messages: messagesProp,
  glass: glassProp,
  className,
}: DataTableProps<TData>) {
  "use no memo"
  const glass = useInheritedGlass(glassProp)
  const t = useLiquidGlassTranslation("dataTable", DATA_TABLE_MESSAGES, {
    locale,
    messages: messagesProp,
  })
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [expanded, setExpanded] = React.useState<ExpandedState>(true)
  const selectable = !!onRowSelectionChange
  const selection = rowSelection ?? NO_SELECTION

  // 筛选先改草稿，点「查询」才交给页面；页面的条件变了（查询、刷新地址栏）草稿跟着重置。
  const appliedKey = JSON.stringify(columnFilters)
  const [draft, setDraft] = React.useState({
    key: appliedKey,
    filters: columnFilters,
  })
  const draftFilters = draft.key === appliedKey ? draft.filters : columnFilters
  if (draft.key !== appliedKey) {
    setDraft({ key: appliedKey, filters: columnFilters })
  }

  const emit = (next: Partial<DataTableQuery>) =>
    onChange?.({
      pagination,
      sorting,
      filters: toFilterMap(columnFilters),
      ...next,
    })

  const search = () => {
    const filters = toFilterMap(draftFilters)
    // 条件没变就是想重新拉一次数据。
    if (JSON.stringify(draftFilters) === appliedKey) refresh?.()
    // 条件变了回到第一页，不然可能停在一页已经不存在的地方。
    else emit({ filters, pagination: { ...pagination, pageIndex: 0 } })
  }

  // 能拖动排序时，最前面加一列放拖动手柄
  const tableColumns: DataTableColumnDef<TData>[] =
    sortable && onSort
      ? [
          {
            id: DRAG_COLUMN_ID,
            size: 40,
            enableHiding: false,
            enableSorting: false,
            header: () => null,
            cell: () => <RowDragHandle label={t.dragHandle} />,
          },
          ...columns,
        ]
      : columns

  const table = useTable({
    features: dataTableFeatures,
    columns: tableColumns,
    data,
    getRowId: (row) => getRowId(row),
    getSubRows,
    state: {
      pagination,
      sorting,
      columnFilters: draftFilters,
      rowSelection: selection,
      columnVisibility,
      expanded,
    },
    onPaginationChange: (updater) =>
      emit({ pagination: functionalUpdate(updater, pagination) }),
    onSortingChange: (updater) =>
      emit({ sorting: functionalUpdate(updater, sorting) }),
    onColumnFiltersChange: (updater) =>
      setDraft({
        key: appliedKey,
        filters: functionalUpdate(updater, draftFilters),
      }),
    onRowSelectionChange: (updater) =>
      onRowSelectionChange?.(functionalUpdate(updater, selection)),
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    // 默认会在数据变化时把展开状态重置成全收起；树形表要保持默认全部展开，
    // 翻页、刷新后也保留用户手动收起的行。
    autoResetExpanded: false,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    rowCount: total,
    enableMultiSort: true,
    enableRowSelection: selectable,
  })

  const totalSize = table.getTotalSize()
  const rows = table.getRowModel().rows
  const options = filterOptions as
    | Record<string, DataFilterOption | undefined>
    | undefined

  return (
    <LiquidGlassComponentConfig
      component="dataTable"
      locale={locale}
      messages={messagesProp}
    >
      <LiquidMaterial glass={glass}>
        <div
          data-slot="data-table"
          className={cn("flex min-h-80 flex-1 flex-col gap-3", className)}
        >
          <DataTableToolbar
            table={table}
            draftFilters={draftFilters}
            filterOptions={filterOptions}
            onSearch={search}
            extraBars={extraBars}
            refresh={refresh}
            loading={loading}
          />

          {/* 行少时贴着内容收起，行多时被压缩、由表格容器自己滚动。 */}
          <MaybeSortableRows
            rowIds={rows.map((row) => row.id)}
            disabled={!sortable}
            onSort={onSort}
            messages={t}
          >
            <div
              className="relative flex min-h-0 flex-col"
              aria-busy={loading}
              onScrollCapture={({ target }) => {
                const box = target as HTMLElement
                if (box.dataset.slot === "table-container") {
                  box.toggleAttribute("data-scrolled", box.scrollTop > 0)
                }
              }}
            >
              <Table
                glass={glass}
                containerClassName="min-h-0 flex-1 overflow-y-auto"
                className="table-fixed"
                style={{ minWidth: totalSize }}
              >
                {/* 表头吸顶。静止时不画底色：玻璃面板自己有一层，再叠一层会比其余部分深一截；
                    有行滑到下面时才模糊它们、加上底色，文字不会互相透出。 */}
                <TableHeader className="sticky top-0 z-10 in-data-liquid-glass-opaque:bg-(--liquid-surface-sheet) in-data-scrolled:bg-(--liquid-surface-sheet) in-data-scrolled:backdrop-blur-md [&_tr]:border-0">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="hover:bg-transparent">
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          colSpan={header.colSpan}
                          // 分隔线画成内阴影，边框跟着滚会断。
                          className="shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.12)] dark:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.14)]"
                          style={{
                            width: `${(header.getSize() / totalSize) * 100}%`,
                          }}
                        >
                          {header.isPlaceholder ? null : (
                            <DataTableColumnHeader
                              header={header}
                              filterOption={options?.[header.column.id]}
                            />
                          )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {rows.length > 0 ? (
                    rows.map((row) => {
                      const cells = row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="truncate">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))
                      const state = row.getIsSelected() ? "selected" : undefined
                      return onSort ? (
                        <SortableTableRow
                          key={row.id}
                          id={row.id}
                          data-state={state}
                        >
                          {cells}
                        </SortableTableRow>
                      ) : (
                        <TableRow key={row.id} data-state={state}>
                          {cells}
                        </TableRow>
                      )
                    })
                  ) : (
                    <TableRow className="hover:bg-transparent">
                      <TableCell
                        colSpan={table.getVisibleLeafColumns().length}
                        className="h-48 p-0"
                      >
                        {!loading && (
                          // 表格可能比视口宽，空状态钉在可见区域中间。
                          <Empty className="sticky left-1/2 w-max -translate-x-1/2 border-0 p-6">
                            <EmptyHeader>
                              <EmptyMedia variant="icon">
                                <DatabaseIcon />
                              </EmptyMedia>
                              <EmptyTitle>
                                {t.empty}
                              </EmptyTitle>
                              <EmptyDescription>
                                {t.emptyDescription}
                              </EmptyDescription>
                            </EmptyHeader>
                          </Empty>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {loading && (
                <div className="absolute inset-0 z-20 grid place-items-center rounded-[22px] bg-white/35 md:rounded-[14px] dark:bg-black/30">
                  <Spinner className="size-6" />
                </div>
              )}
            </div>
          </MaybeSortableRows>

          <DataTablePagination
            table={table}
            pagination={pagination}
            pageSizeOptions={pageSizeOptions}
            showPageOptions={showPageOptions}
            selectedCount={
              selectable
                ? Object.values(selection).filter(Boolean).length
                : undefined
            }
          />
        </div>
      </LiquidMaterial>
    </LiquidGlassComponentConfig>
  )
}

/**
 * 传了 onSort 时包上拖动排序的外层，否则原样返回。
 * 只看 onSort 不看 sortable：sortable 变化时外层不变，表格不会重新挂载、丢掉滚动位置
 */
function MaybeSortableRows({
  rowIds,
  disabled,
  onSort,
  messages,
  children,
}: {
  rowIds: string[]
  disabled: boolean
  onSort: ((rowIds: string[]) => void) | undefined
  messages: React.ComponentProps<typeof SortableRows>["messages"]
  children: React.ReactNode
}) {
  if (!onSort) return children
  return (
    <SortableRows
      ids={rowIds}
      disabled={disabled}
      onSort={onSort}
      messages={messages}
    >
      {children}
    </SortableRows>
  )
}
