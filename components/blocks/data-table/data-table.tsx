"use client"

import * as React from "react"
import {
  flexRender,
  functionalUpdate,
  useTable,
  type ColumnFiltersState,
  type ColumnPinningPosition,
  type ColumnPinningState,
  type ColumnVisibilityState,
  type ExpandedState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  DatabaseIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableGridColumns,
  type TableView,
} from "@/components/ui/table"

import { DataTableColumnHeader } from "./data-table-column-header"
import { DataTablePagination } from "./data-table-pagination"
import {
  RowDragHandle,
  SortableGridItem,
  SortableRows,
  SortableTableRow,
  type DataTableSortEvent,
  type SortableRowMeta,
} from "./data-table-sortable"
import { DataTableToolbar } from "./data-table-toolbar"
import {
  dataTableFeatures,
  type DataFilterOption,
  type DataFilterOptions,
  type DataTableAlign,
  type DataTableColumn,
  type DataTableColumnDef,
  type DataTableColumnPinning,
  type DataTableHeader,
  type DataTableQuery,
  type DataTableRow,
} from "./features"
import {
  DATA_TABLE_MESSAGES,
  useDataTableMessages,
  type DataTableMessagesInput,
} from "./messages"

const EMPTY_LOADING_ROW_IDS: ReadonlySet<string> = new Set()

const DataTableLoadingRowsContext = React.createContext<ReadonlySet<string>>(
  EMPTY_LOADING_ROW_IDS
)

function defaultGetHasSubRows(row: unknown): boolean {
  return (
    typeof row === "object" &&
    row !== null &&
    Boolean((row as { hasChildren?: unknown }).hasChildren)
  )
}

/** 查询树形表中指定行当前是否正在异步懒加载子行。 */
export function useDataTableRowLoading(rowId: string): boolean {
  return React.useContext(DataTableLoadingRowsContext).has(rowId)
}

/**
 * 树形表的展开/收起按钮：自动根据行状态切换箭头、懒加载 Spinner 与不可展开时的列表占位；
 * 在 Grid 卡片视图下自动隐藏空白占位，保持标题紧贴拖动手柄。
 */
export function DataTableExpandButton<TData extends RowData>({
  row,
  reserveSpace = true,
  className,
}: {
  row: DataTableRow<TData>
  /** 不可展开的叶子行在列表视图下是否保留与展开按钮等宽的占位。@default true */
  reserveSpace?: boolean
  className?: string
}) {
  const t = useDataTableMessages()
  const isLoading = useDataTableRowLoading(row.id)

  if (!row.getCanExpand()) {
    if (!reserveSpace) return null
    return (
      <span
        aria-hidden
        className="size-7 shrink-0 md:size-6 [[data-slot=data-table-card]_&]:hidden"
      />
    )
  }

  const expanded = row.getIsExpanded()
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={expanded ? t.collapse : t.expand}
      aria-expanded={expanded}
      aria-busy={isLoading || undefined}
      disabled={isLoading}
      className={cn("shrink-0 text-muted-foreground", className)}
      onClick={() => row.toggleExpanded()}
    >
      {isLoading ? (
        <Spinner className="size-3.5" />
      ) : (
        <ChevronRightIcon
          className={cn(
            "size-3.5 transition-transform duration-200",
            expanded ? "rotate-90" : "rtl:rotate-180"
          )}
        />
      )}
    </Button>
  )
}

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

function normalizePinning(
  pinning?: DataTableColumnPinning
): ColumnPinningState {
  return {
    start: pinning?.start ? [...pinning.start] : [],
    end: pinning?.end ? [...pinning.end] : [],
  }
}

export type DataTableView = TableView
export type DataTableGridColumns = TableGridColumns

const DEFAULT_GRID_COLUMNS: Required<DataTableGridColumns> = {
  desktop: 4,
  tablet: 2,
  mobile: 1,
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
  /**
   * 是否允许用户在列头菜单中固定 / 取消固定列。
   * 传入了 `defaultColumnPinning` / `columnPinning` / `onColumnPinningChange` 时默认为 `true`，否则默认为 `false`；
   * 显式传 `false` 可保留固定列但禁止用户修改。
   */
  enableColumnPinning?: boolean
  /** 初始固定列（非受控），使用逻辑方向 `start`（LTR 左侧）/ `end`（LTR 右侧）。 */
  defaultColumnPinning?: DataTableColumnPinning
  /** 受控固定列状态；与 `onColumnPinningChange` 搭配使用。 */
  columnPinning?: DataTableColumnPinning
  /** 固定列变化回调。 */
  onColumnPinningChange?: (pinning: ColumnPinningState) => void
  filterOptions?: DataFilterOptions<TData>
  /** 工具栏右侧的额外按钮，比如「新增」。 */
  extraBars?: React.ReactNode
  refresh?: () => void
  /** 树形表：从这里取子行。未传 `loadSubRows` 时默认全部展开。 */
  getSubRows?: (row: TData) => TData[] | undefined
  /**
   * 树形懒加载：判断某行在子行尚未加载前是否可展开；
   * 不传且提供了 `loadSubRows` 时默认读取 `Boolean(row.hasChildren)`。已有子行的节点始终可展开。
   */
  getHasSubRows?: (row: TData) => boolean
  /**
   * 树形懒加载：首次展开尚未加载子行的节点时调用。
   * 返回子行数组即可由 `DataTable` 自动挂载，也可自行更新 `data` 并返回 `void`；
   * Promise 失败时保持收起状态，用户可再次点击重试。
   */
  loadSubRows?: (row: TData) => Promise<TData[] | void> | TData[] | void
  /**
   * 树形表的初始展开状态。
   * 传了 `loadSubRows` 时默认为 `{}`（全部收起，避免首屏触发所有节点请求），否则默认为 `true`（全部展开）。
   */
  defaultExpanded?: ExpandedState
  /** 受控展开状态；与 `onExpandedChange` 搭配使用。 */
  expanded?: ExpandedState
  /** 展开状态变化回调。 */
  onExpandedChange?: (expanded: ExpandedState) => void
  /** 不分页的表（比如树形表）隐藏分页控件，只留总数。 */
  showPageOptions?: boolean
  /** 「每页条数」下拉的选项。 */
  pageSizeOptions?: readonly number[]
  /**
   * 拖动行调整顺序：为 `true` 或按行判断的函数时，在每行最前面加入拖动手柄列，支持鼠标、触屏与键盘。
   * 同时支持平铺表格与树形表格（`getSubRows`），树形表支持跨目录拖拽排序。
   * @default false
   */
  sortable?: boolean | ((row: TData) => boolean)
  /**
   * 树形表跨目录拖拽时，判断某行是否允许作为目标父目录接收子项；
   * 不传时（启用 `getSubRows`）所有行都允许。平铺表自动禁止拖入行内。
   */
  canDropIn?: (row: TData) => boolean
  /**
   * 拖动松手后回调，传入被拖动行 id、原先与新的父目录 id（顶层为 `null`）、
   * 目标行 id（拖入空目录时为 `null`）以及放在目标行前/后（`"prev"` / `"next"`）。
   * 传了它、sortable 暂时为 false（如正在搜索）时不显示手柄，切换时表格不会重新挂载。
   */
  onSort?: (event: DataTableSortEvent) => void
  /** 表格的界面语言，优先于全局 `<LiquidGlassProvider locale>`。 */
  locale?: LiquidGlassLocaleInput
  /** 覆盖界面文案，深合并在内置文案与全局 `messages.dataTable` 之上。 */
  messages?: DataTableMessagesInput
  /**
   * 初始（或在 `showViewToggle` 为 `false` 时固定的）展示形态：`"list"` 为表格列表，`"grid"` 为响应式卡片网格。
   * 不传时桌面端（`>= 768px`）默认 `"list"`，移动端（`< 768px`）默认 `"grid"`。
   */
  defaultView?: DataTableView
  /**
   * 是否在工具栏显示列表 / 网格切换下拉菜单。
   * @default false
   */
  showViewToggle?: boolean
  /**
   * 网格模式下各设备断点每行卡片数量。
   * @default { desktop: 4, tablet: 2, mobile: 1 }
   */
  gridColumns?: DataTableGridColumns
  /**
   * 网格模式下自定义每张卡片的渲染；不传时根据可见列自动生成响应式的 Apple 液态玻璃卡片。
   */
  renderCard?: (row: DataTableRow<TData>) => React.ReactNode
  /**
   * 合计行：写成 `<TableRow>` + `<TableCell colSpan>`，列表视图放在表尾，网格视图在卡片下方显示为卡片
   * （字段名取对应列的标题，与普通卡片一致）。`colSpan` 按 `columns` 里的可见列计算，拖动手柄列自动补上。
   * 用户可以在「显示列」里隐藏列，传函数时会收到当前可见的列，据此计算 `colSpan`。
   */
  summary?:
    | React.ReactNode
    | ((columns: DataTableColumn<TData>[]) => React.ReactNode)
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
  enableColumnPinning,
  defaultColumnPinning,
  columnPinning: columnPinningProp,
  onColumnPinningChange,
  filterOptions,
  extraBars,
  refresh,
  getSubRows,
  getHasSubRows,
  loadSubRows,
  defaultExpanded,
  expanded: expandedProp,
  onExpandedChange,
  showPageOptions = true,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  sortable = false,
  canDropIn,
  onSort,
  locale,
  messages: messagesProp,
  defaultView,
  showViewToggle = false,
  gridColumns,
  renderCard,
  summary,
  glass: glassProp,
  className,
}: DataTableProps<TData>) {
  "use no memo"
  const glass = useInheritedGlass(glassProp)
  const isMobile = useIsMobile()
  const t = useLiquidGlassTranslation("dataTable", DATA_TABLE_MESSAGES, {
    locale,
    messages: messagesProp,
  })
  const [userView, setUserView] = React.useState<DataTableView | null>(null)
  const prevDefaultViewRef = React.useRef(defaultView)
  if (defaultView !== prevDefaultViewRef.current) {
    prevDefaultViewRef.current = defaultView
    if (userView !== null) {
      setUserView(null)
    }
  }
  const currentView: DataTableView =
    userView ?? defaultView ?? (isMobile ? "grid" : "list")
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({})
  const [uncontrolledPinning, setUncontrolledPinning] =
    React.useState<ColumnPinningState>(() =>
      normalizePinning(defaultColumnPinning)
    )
  const isPinningControlled = columnPinningProp !== undefined
  const rawPinning = isPinningControlled
    ? normalizePinning(columnPinningProp)
    : uncontrolledPinning
  const hasPinningConfig = Boolean(
    defaultColumnPinning || columnPinningProp || onColumnPinningChange
  )
  const canInteractPinning = enableColumnPinning ?? hasPinningConfig
  const [uncontrolledExpanded, setUncontrolledExpanded] =
    React.useState<ExpandedState>(
      () => defaultExpanded ?? (loadSubRows ? {} : true)
    )
  const isExpandedControlled = expandedProp !== undefined
  const expanded = isExpandedControlled ? expandedProp : uncontrolledExpanded
  const expandedRef = React.useRef(expanded)
  expandedRef.current = expanded
  const isExpandedControlledRef = React.useRef(isExpandedControlled)
  isExpandedControlledRef.current = isExpandedControlled
  const onExpandedChangeRef = React.useRef(onExpandedChange)
  onExpandedChangeRef.current = onExpandedChange

  const [loadingRowIds, setLoadingRowIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const [loadedRowIds, setLoadedRowIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const [loadedSubRows, setLoadedSubRows] = React.useState<
    Map<string, TData[]>
  >(() => new Map())
  const inFlightRef = React.useRef<Set<string>>(new Set())
  const mountedRef = React.useRef(true)
  const loadSubRowsRef = React.useRef(loadSubRows)
  loadSubRowsRef.current = loadSubRows

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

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

  const isTree = Boolean(getSubRows || loadSubRows)
  const sortWrapperRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const resolveSubRows = (item: TData): TData[] | undefined => {
    const own = getSubRows?.(item)
    if (own && own.length > 0) return own
    const loaded = loadedSubRows.get(getRowId(item))
    if (loaded) return loaded
    return own
  }

  const hasUnloadedSubRows = (item: TData): boolean => {
    const subRows = resolveSubRows(item)
    if (subRows && subRows.length > 0) return false
    const id = getRowId(item)
    if (loadedRowIds.has(id)) return false
    if (getHasSubRows) return getHasSubRows(item)
    if (loadSubRows) return defaultGetHasSubRows(item)
    return false
  }

  const isRowSortable = (row: TData) =>
    Boolean(onSort) &&
    (typeof sortable === "function" ? sortable(row) : sortable)

  const treeIndex = new Map<string, { node: TData; hasUnloaded: boolean }>()
  const sortTree = (() => {
    const metaMap = new Map<string, SortableRowMeta>()
    const rootIds: string[] = []
    let hasSortableRow = false
    if (!onSort && !loadSubRows) return { metaMap, rootIds, hasSortableRow }

    const walk = (
      list: TData[],
      parentId: string | null,
      depth: number
    ) => {
      for (const item of list) {
        const id = getRowId(item)
        if (parentId === null) rootIds.push(id)
        if (isRowSortable(item)) hasSortableRow = true
        const subRows = resolveSubRows(item) ?? []
        const childrenIds = subRows.map(getRowId)
        const hasUnloaded = hasUnloadedSubRows(item)
        treeIndex.set(id, { node: item, hasUnloaded })
        if (onSort) {
          const isExpanded =
            childrenIds.length > 0 &&
            (expanded === true ? true : Boolean(expanded[id]))
          metaMap.set(id, {
            id,
            parentId,
            depth,
            childrenIds,
            hasUnloadedChildren: hasUnloaded,
            expanded: isExpanded,
            canDropIn: isTree ? (canDropIn ? canDropIn(item) : true) : false,
          })
        }
        if (subRows.length > 0) walk(subRows, id, depth + 1)
      }
    }
    walk(data, null, 0)
    return { metaMap, rootIds, hasSortableRow }
  })()
  const treeIndexRef = React.useRef(treeIndex)
  treeIndexRef.current = treeIndex

  const commitExpanded = React.useCallback((next: ExpandedState) => {
    expandedRef.current = next
    if (!isExpandedControlledRef.current) {
      setUncontrolledExpanded(next)
    }
    onExpandedChangeRef.current?.(next)
  }, [])

  const loadRow = React.useCallback(
    (id: string, node: TData, expandAfter: boolean) => {
      const loader = loadSubRowsRef.current
      if (!loader) return false
      if (inFlightRef.current.has(id)) return true

      inFlightRef.current.add(id)
      setLoadingRowIds((prev) => {
        const next = new Set(prev)
        next.add(id)
        return next
      })

      Promise.resolve()
        .then(() => loader(node))
        .then((result) => {
          if (!mountedRef.current) return
          if (Array.isArray(result)) {
            setLoadedSubRows((prev) => {
              const next = new Map(prev)
              next.set(id, result)
              return next
            })
          }
          setLoadedRowIds((prev) => {
            if (prev.has(id)) return prev
            const next = new Set(prev)
            next.add(id)
            return next
          })
          const knownEmpty = Array.isArray(result) && result.length === 0
          if (expandAfter && !knownEmpty) {
            const cur = expandedRef.current
            if (cur !== true && !cur[id]) {
              commitExpanded({ ...cur, [id]: true })
            }
          }
        })
        .catch(() => {
          // 保持未加载与收起状态，便于用户重试。
        })
        .finally(() => {
          inFlightRef.current.delete(id)
          if (!mountedRef.current) return
          setLoadingRowIds((prev) => {
            if (!prev.has(id)) return prev
            const next = new Set(prev)
            next.delete(id)
            return next
          })
        })

      return true
    },
    [commitExpanded]
  )

  const handleExpandedChange = (
    updater: ExpandedState | ((old: ExpandedState) => ExpandedState)
  ) => {
    const prev = expandedRef.current
    const next = functionalUpdate(updater, prev)
    if (loadSubRowsRef.current && next !== true) {
      const immediateNext: Record<string, boolean> = { ...next }
      let intercepted = false
      for (const [id, isOpen] of Object.entries(next)) {
        if (!isOpen) continue
        const wasOpen = prev === true || Boolean(prev[id])
        if (wasOpen) continue
        const entry = treeIndexRef.current.get(id)
        if (entry?.hasUnloaded) {
          intercepted = true
          delete immediateNext[id]
          loadRow(id, entry.node, true)
        }
      }
      if (intercepted) {
        const prevMap = prev === true ? null : prev
        const nextKeys = Object.keys(immediateNext)
        const unchanged =
          prevMap !== null &&
          Object.keys(prevMap).length === nextKeys.length &&
          nextKeys.every(
            (key) => Boolean(prevMap[key]) === Boolean(immediateNext[key])
          )
        if (!unchanged) commitExpanded(immediateNext)
        return
      }
    }
    commitExpanded(next)
  }

  // 自动加载在 defaultExpanded / 受控 expanded 中初始即展开的未加载节点。
  const autoLoadAttemptedRef = React.useRef<Set<string>>(new Set())
  React.useEffect(() => {
    if (!loadSubRows || expanded === true) return
    const activeIds = new Set(
      Object.entries(expanded)
        .filter(([, open]) => Boolean(open))
        .map(([id]) => id)
    )
    for (const id of autoLoadAttemptedRef.current) {
      if (!activeIds.has(id)) autoLoadAttemptedRef.current.delete(id)
    }
    for (const id of activeIds) {
      if (autoLoadAttemptedRef.current.has(id)) continue
      const entry = treeIndexRef.current.get(id)
      if (entry?.hasUnloaded && !inFlightRef.current.has(id)) {
        autoLoadAttemptedRef.current.add(id)
        loadRow(id, entry.node, false)
      }
    }
  }, [expanded, data, loadedRowIds, loadedSubRows, loadSubRows, loadRow])

  const showDragColumn =
    Boolean(onSort) &&
    (typeof sortable === "function" ? sortTree.hasSortableRow : sortable)

  // 能拖动排序时，最前面加一列放拖动手柄
  const tableColumns: DataTableColumnDef<TData>[] = showDragColumn
    ? [
        {
          id: DRAG_COLUMN_ID,
          size: 40,
          enableHiding: false,
          enableSorting: false,
          enablePinning: false,
          header: () => null,
          cell: () => <RowDragHandle label={t.dragHandle} />,
        },
        ...columns,
      ]
    : columns

  // 有起始固定列时，拖动手柄列一并留在最前面，避免被固定列挤到中间。
  const effectivePinning: ColumnPinningState =
    showDragColumn && rawPinning.start.length > 0
      ? {
          start: [
            DRAG_COLUMN_ID,
            ...rawPinning.start.filter((id) => id !== DRAG_COLUMN_ID),
          ],
          end: rawPinning.end.filter((id) => id !== DRAG_COLUMN_ID),
        }
      : rawPinning

  const handleColumnPinningChange = (
    updater:
      | ColumnPinningState
      | ((old: ColumnPinningState) => ColumnPinningState)
  ) => {
    const rawNext = functionalUpdate(updater, effectivePinning)
    const next: ColumnPinningState = {
      start: rawNext.start.filter((id) => id !== DRAG_COLUMN_ID),
      end: rawNext.end.filter((id) => id !== DRAG_COLUMN_ID),
    }
    if (!isPinningControlled) setUncontrolledPinning(next)
    onColumnPinningChange?.(next)
  }

  const table = useTable({
    features: dataTableFeatures,
    columns: tableColumns,
    data,
    getRowId: (row) => getRowId(row),
    getSubRows: isTree ? resolveSubRows : undefined,
    getRowCanExpand: isTree
      ? (row) => row.subRows.length > 0 || hasUnloadedSubRows(row.original)
      : undefined,
    state: {
      pagination,
      sorting,
      columnFilters: draftFilters,
      rowSelection: selection,
      columnVisibility,
      columnPinning: effectivePinning,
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
    onColumnPinningChange: handleColumnPinningChange,
    onExpandedChange: handleExpandedChange,
    // 默认会在数据变化时把展开状态重置成全收起；树形表要保持当前展开状态，
    // 翻页、刷新或懒加载子行后不丢失用户的展开与收起操作。
    autoResetExpanded: false,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    rowCount: total,
    enableMultiSort: true,
    enableRowSelection: selectable,
    enableColumnPinning: canInteractPinning,
  })

  const totalSize = table.getTotalSize()
  const visibleLeafColumns = table.getVisibleLeafColumns()
  const startPinnedColumns = visibleLeafColumns.filter(
    (column) => column.getIsPinned() === "start"
  )
  const endPinnedColumns = visibleLeafColumns.filter(
    (column) => column.getIsPinned() === "end"
  )
  const hasPinnedColumns =
    startPinnedColumns.length > 0 || endPinnedColumns.length > 0
  const lastStartPinnedId =
    startPinnedColumns[startPinnedColumns.length - 1]?.id
  const firstEndPinnedId = endPinnedColumns[0]?.id
  const pinnedTotalSize = [...startPinnedColumns, ...endPinnedColumns].reduce(
    (sum, column) => sum + column.getSize(),
    0
  )
  const centerTotalSize = totalSize - pinnedTotalSize
  const getColWidth = (column: DataTableColumn<TData>) => {
    if (!hasPinnedColumns || centerTotalSize <= 0) {
      return `${(column.getSize() / totalSize) * 100}%`
    }
    if (column.getIsPinned()) return `${column.getSize()}px`
    return `calc((100% - ${pinnedTotalSize}px) * ${column.getSize() / centerTotalSize})`
  }
  const pinningKey = `${effectivePinning.start.join(",")}|${effectivePinning.end.join(",")}`
  const visibilityKey = visibleLeafColumns.map((column) => column.id).join(",")
  const rows = table.getRowModel().rows
  const options = filterOptions as
    | Record<string, DataFilterOption | undefined>
    | undefined

  const handleAutoExpand = (rowId: string) => {
    const entry = treeIndexRef.current.get(rowId)
    if (loadSubRowsRef.current && entry?.hasUnloaded) {
      loadRow(rowId, entry.node, true)
      return
    }
    const cur = expandedRef.current
    commitExpanded(cur === true ? true : { ...cur, [rowId]: true })
  }

  const renderDragOverlay = (rowId: string, descendantCount: number) => {
    const activeRow = rows.find((row) => row.id === rowId)
    if (!activeRow) return null
    if (currentView === "grid") {
      return (
        <div
          data-slot="data-table-drag-overlay"
          className="pointer-events-none relative w-72 max-w-[85vw] select-none"
        >
          <DataTableGridCard
            row={activeRow}
            glass={glass}
            isTree={isTree}
            showDragHandle={false}
            dragLabel={t.dragHandle}
            overlay
          />
          {descendantCount > 0 ? (
            <span
              dir="ltr"
              className="absolute top-3 end-3 z-20 rounded-full bg-(--liquid-blue) px-2 py-0.5 text-[11px] leading-none font-semibold text-white tabular-nums shadow-sm"
            >
              +{descendantCount}
            </span>
          ) : null}
        </div>
      )
    }
    const tableWidth =
      sortWrapperRef.current?.querySelector("table")?.getBoundingClientRect()
        .width ?? totalSize
    return (
      <div
        data-slot="data-table-drag-overlay"
        className={cn(
          "pointer-events-none relative overflow-hidden rounded-xl bg-(--liquid-surface-sheet) text-foreground backdrop-blur-md select-none",
          "shadow-[0_12px_32px_-8px_rgba(0,0,0,0.24),0_0_0_0.5px_rgba(0,0,0,0.08)]",
          "dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.6),0_0_0_0.5px_rgba(255,255,255,0.16)]"
        )}
        style={{ width: tableWidth }}
      >
        <table className="w-full table-fixed text-[15px] md:text-[13px]">
          <tbody>
            <tr className="border-0">
              {activeRow.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn(
                    "truncate px-3 py-2.5 align-middle whitespace-nowrap md:px-2.5 md:py-1.5",
                    CELL_ALIGN[cell.column.columnDef.meta?.align ?? "start"]
                  )}
                  style={{
                    width: getColWidth(cell.column),
                  }}
                >
                  {cell.column.id === DRAG_COLUMN_ID ? (
                    <span className="flex size-7 items-center justify-center text-muted-foreground md:size-6">
                      <span className="size-1.5 rounded-full bg-(--liquid-blue)" />
                    </span>
                  ) : (
                    flexRender(cell.column.columnDef.cell, cell.getContext())
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        {descendantCount > 0 ? (
          <span
            dir="ltr"
            className="absolute top-1/2 end-3 -translate-y-1/2 rounded-full bg-(--liquid-blue) px-2 py-0.5 text-[11px] leading-none font-semibold text-white tabular-nums shadow-sm"
          >
            +{descendantCount}
          </span>
        ) : null}
      </div>
    )
  }

  const gridColumnsStyle = {
    "--table-cols-mobile": Math.max(
      1,
      gridColumns?.mobile ?? DEFAULT_GRID_COLUMNS.mobile
    ),
    "--table-cols-tablet": Math.max(
      1,
      gridColumns?.tablet ?? DEFAULT_GRID_COLUMNS.tablet
    ),
    "--table-cols-desktop": Math.max(
      1,
      gridColumns?.desktop ?? DEFAULT_GRID_COLUMNS.desktop
    ),
  } as React.CSSProperties

  const rowsByParentId = (() => {
    const map = new Map<string | null, DataTableRow<TData>[]>()
    for (const row of rows) {
      const parentId = isTree ? (row.parentId ?? null) : null
      const list = map.get(parentId)
      if (list) list.push(row)
      else map.set(parentId, [row])
    }
    return map
  })()

  const selectHeader = selectable
    ? table
        .getHeaderGroups()
        .flatMap((group) => group.headers)
        .find((header) => header.column.id === "select" && !header.isPlaceholder)
    : undefined

  const sortableColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanSort())

  const activeSort = sorting[0]
  const activeSortColumn = activeSort
    ? sortableColumns.find((col) => col.id === activeSort.id)
    : undefined
  const getColumnTitle = (column: (typeof sortableColumns)[number]) =>
    getReadableTitle(column) ?? column.id

  const summaryContent =
    typeof summary === "function"
      ? summary(
          table
            .getVisibleLeafColumns()
            .filter((column) => column.id !== DRAG_COLUMN_ID)
        )
      : summary
  // 拖动手柄列是表格自己加的，调用方算 colSpan 时不知道它，在每行最前面补一格。
  const summaryRows =
    summaryContent && showDragColumn
      ? prependSummaryCell(summaryContent)
      : summaryContent
  const hasSummary = Boolean(summaryRows)

  // 滚动事件之外，行数、展开、窗口大小变化也会改变「下面还有没有行」。
  React.useEffect(() => {
    const box = listRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )
    if (!box) return
    syncScrollEdges(box)
    const observer = new ResizeObserver(() => syncScrollEdges(box))
    observer.observe(box)
    const content = box.querySelector("table")
    if (content) observer.observe(content)
    return () => observer.disconnect()
  }, [currentView, hasSummary, pinningKey, visibilityKey])

  const renderGridLevel = (
    levelRows: DataTableRow<TData>[],
    depth: number
  ): React.ReactNode => (
    <div
      data-slot={depth === 0 ? "data-table-grid" : "data-table-grid-level"}
      data-depth={depth}
      style={gridColumnsStyle}
      className="grid gap-3 grid-cols-[repeat(var(--table-cols-mobile,1),minmax(0,1fr))] md:grid-cols-[repeat(var(--table-cols-tablet,2),minmax(0,1fr))] lg:grid-cols-[repeat(var(--table-cols-desktop,4),minmax(0,1fr))]"
    >
      {levelRows.map((row) => {
        const children = isTree ? (rowsByParentId.get(row.id) ?? []) : []
        const hasExpandedChildren = children.length > 0
        const cardContent = renderCard ? (
          renderCard(row)
        ) : (
          <DataTableGridCard
            row={row}
            glass={glass}
            isTree={isTree}
            showDragHandle={showDragColumn}
            dragLabel={t.dragHandle}
          />
        )
        const wrappedCard = onSort ? (
          <SortableGridItem
            key={row.id}
            id={row.id}
            disabled={!isRowSortable(row.original)}
          >
            {cardContent}
          </SortableGridItem>
        ) : (
          <React.Fragment key={row.id}>{cardContent}</React.Fragment>
        )

        if (!hasExpandedChildren) return wrappedCard

        return (
          <div
            key={row.id}
            data-slot="data-table-grid-group"
            data-depth={depth}
            className="col-span-full flex min-w-0 flex-col gap-2.5"
          >
            {wrappedCard}
            <div
              data-slot="data-table-grid-children"
              data-depth={depth + 1}
              className="relative ms-3 border-s-2 border-black/[0.08] ps-3.5 md:ms-4 md:ps-4 dark:border-white/[0.12]"
            >
              {renderGridLevel(children, depth + 1)}
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <LiquidGlassComponentConfig
      component="dataTable"
      locale={locale}
      messages={messagesProp}
    >
      <DataTableLoadingRowsContext.Provider value={loadingRowIds}>
        <LiquidMaterial glass={glass}>
        <div
          data-slot="data-table"
          data-view={currentView}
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
            view={currentView}
            showViewToggle={showViewToggle}
            onViewChange={setUserView}
          />

          {/* 行少时贴着内容收起，行多时被压缩、由表格容器自己滚动。 */}
          <MaybeSortableRows
            visibleIds={rows.map((row) => row.id)}
            rootIds={sortTree.rootIds}
            metaMap={sortTree.metaMap}
            isTree={isTree}
            layout={currentView}
            disabled={!showDragColumn}
            onSort={onSort}
            onAutoExpand={handleAutoExpand}
            renderOverlay={renderDragOverlay}
            wrapperRef={sortWrapperRef}
            messages={t}
          >
            {currentView === "grid" ? (
              <div
                className="relative flex min-h-0 flex-col gap-2.5"
                aria-busy={loading}
              >
                {selectHeader || sortableColumns.length > 0 ? (
                  <div
                    data-slot="data-table-grid-controls"
                    className="flex flex-wrap items-center justify-between gap-2 px-0.5"
                  >
                    {selectHeader ? (
                      <div className="flex items-center gap-2 text-[14px] text-muted-foreground md:text-[12.5px]">
                        {flexRender(
                          selectHeader.column.columnDef.header,
                          selectHeader.getContext()
                        )}
                        <button
                          type="button"
                          onClick={() => table.toggleAllPageRowsSelected()}
                          className="cursor-pointer font-medium transition-colors hover:text-foreground"
                        >
                          {t.selectAll}
                        </button>
                      </div>
                    ) : (
                      <span />
                    )}

                    {sortableColumns.length > 0 ? (
                      // 多列排序，两级菜单：先选字段，再选顺序；先排序的字段优先，
                      // 字段旁标出顺序与（多列时）优先级。
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label={t.sort}
                            >
                              {activeSort ? (
                                activeSort.desc ? (
                                  <ArrowDownIcon className="text-(--liquid-blue)" />
                                ) : (
                                  <ArrowUpIcon className="text-(--liquid-blue)" />
                                )
                              ) : (
                                <ArrowUpDownIcon />
                              )}
                              <span className="truncate">
                                {activeSortColumn
                                  ? getColumnTitle(activeSortColumn)
                                  : t.sort}
                              </span>
                              {sorting.length > 1 ? (
                                <span
                                  dir="ltr"
                                  className="text-muted-foreground tabular-nums"
                                >
                                  +{sorting.length - 1}
                                </span>
                              ) : null}
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" title={t.sort}>
                          <DropdownMenuGroup>
                            <DropdownMenuLabel className="max-md:hidden">
                              {t.sort}
                            </DropdownMenuLabel>
                            {sortableColumns.map((column) => {
                              const label = getColumnTitle(column)
                              const dir = column.getIsSorted()
                              return (
                                <DropdownMenuSub key={column.id}>
                                  <DropdownMenuSubTrigger>
                                    <span className="min-w-0 flex-1 truncate">{label}</span>
                                    {dir ? (
                                      // aria-hidden：手机端用菜单项文字作下一页标题，不要带上这些标记。
                                      <span
                                        aria-hidden="true"
                                        className="flex shrink-0 items-center gap-0.5 text-(--liquid-blue) in-data-highlighted:text-white in-data-popup-open:text-white"
                                      >
                                        {dir === "desc" ? <ArrowDownIcon /> : <ArrowUpIcon />}
                                        {sorting.length > 1 ? (
                                          <span dir="ltr" className="text-[11px] font-semibold tabular-nums">
                                            {column.getSortIndex() + 1}
                                          </span>
                                        ) : null}
                                      </span>
                                    ) : null}
                                  </DropdownMenuSubTrigger>
                                  <DropdownMenuSubContent>
                                    <DropdownMenuRadioGroup
                                      value={dir || ""}
                                      onValueChange={(value) =>
                                        column.toggleSorting(value === "desc", true)
                                      }
                                    >
                                      <DropdownMenuRadioItem value="asc">
                                        <ArrowUpIcon />
                                        {t.asc}
                                      </DropdownMenuRadioItem>
                                      <DropdownMenuRadioItem value="desc">
                                        <ArrowDownIcon />
                                        {t.desc}
                                      </DropdownMenuRadioItem>
                                    </DropdownMenuRadioGroup>
                                    {dir ? (
                                      <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                          onClick={() => column.clearSorting()}
                                        >
                                          <XIcon />
                                          {t.clearSort}
                                        </DropdownMenuItem>
                                      </>
                                    ) : null}
                                  </DropdownMenuSubContent>
                                </DropdownMenuSub>
                              )
                            })}
                          </DropdownMenuGroup>
                          {activeSort ? (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => table.resetSorting()}
                              >
                                <XIcon />
                                {t.clearSort}
                              </DropdownMenuItem>
                            </>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null}
                  </div>
                ) : null}

                <div
                  data-slot="data-table-grid-container"
                  className="min-h-0 flex-1 overflow-y-auto p-0.5"
                >
                  {rows.length > 0 ? (
                    renderGridLevel(rowsByParentId.get(null) ?? [], 0)
                  ) : (
                    <Card
                      size="sm"
                      glass={glass}
                      className="grid min-h-48 place-items-center"
                    >
                      {!loading && (
                        <Empty className="border-0 p-6">
                          <EmptyHeader>
                            <EmptyMedia variant="icon">
                              <DatabaseIcon />
                            </EmptyMedia>
                            <EmptyTitle>{t.empty}</EmptyTitle>
                            <EmptyDescription>
                              {t.emptyDescription}
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      )}
                    </Card>
                  )}
                  {summaryRows ? (
                    // 借用 Table 的卡片视图：表头只用来给合计卡片里的字段取名，不会渲染。
                    <Table glass={glass} defaultView="grid" containerClassName="mt-3">
                      <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                          <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) =>
                              header.rowSpan === 0 ? null : (
                                <TableHead
                                  key={header.id}
                                  colSpan={header.colSpan}
                                  rowSpan={header.rowSpan > 1 ? header.rowSpan : undefined}
                                >
                                  {header.isPlaceholder && header.rowSpan <= 1
                                    ? null
                                    : getReadableTitle(header.column)}
                                </TableHead>
                              )
                            )}
                          </TableRow>
                        ))}
                      </TableHeader>
                      <TableFooter>{summaryRows}</TableFooter>
                    </Table>
                  ) : null}
                </div>
                {loading && (
                  <div className="absolute inset-0 z-20 grid place-items-center rounded-[22px] bg-white/35 md:rounded-[14px] dark:bg-black/30">
                    <Spinner className="size-6" />
                  </div>
                )}
              </div>
            ) : (
              <div
                className="relative flex min-h-0 flex-col"
                aria-busy={loading}
                ref={listRef}
                onScrollCapture={({ target }) => {
                  const box = target as HTMLElement
                  if (box.dataset.slot === "table-container") syncScrollEdges(box)
                }}
              >
                <Table
                  glass={glass}
                  defaultView="list"
                  containerClassName="min-h-0 flex-1 overflow-y-auto"
                  className="table-fixed"
                  style={{ minWidth: totalSize }}
                >
                  {/* 列宽写在 <col> 上：table-fixed 只看第一行表头，第一行是跨列的分组时，
                      浏览器会把分组宽度平均分给其中各列。有固定列时固定列取精确像素宽，保证 sticky 偏移对齐。 */}
                  <colgroup>
                    {visibleLeafColumns.map((column) => (
                      <col
                        key={column.id}
                        style={{
                          width: getColWidth(column),
                        }}
                      />
                    ))}
                  </colgroup>
                  {/* 表头吸顶。静止时不画底色：玻璃面板自己有一层，再叠一层会比其余部分深一截；
                      底色画在各 <th> 上而非 <thead> 上，固定列同时吸顶与吸边时才不会叠两层底色。 */}
                  <TableHeader className="sticky top-0 z-20 [&_tr]:border-0">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id} className="hover:bg-transparent">
                        {headerGroup.headers.map((header) => {
                          // 多表头：同一列上下相连的占位格由 TanStack 合并，最上面一格带
                          // rowSpan、显示这一列的标题，其余为 0，不渲染。
                          if (header.rowSpan === 0) return null
                          const isGroup = header.column.columns.length > 0
                          const meta = header.column.columnDef.meta
                          const headerAlign =
                            meta?.headerAlign ??
                            meta?.align ??
                            (isGroup ? "center" : "start")
                          const pin = getPinnedHeaderStyle(
                            header,
                            lastStartPinnedId,
                            firstEndPinnedId
                          )
                          return (
                            <TableHead
                              key={header.id}
                              colSpan={header.colSpan}
                              rowSpan={header.rowSpan > 1 ? header.rowSpan : undefined}
                              data-pinned={pin.pinned || undefined}
                              style={pin.style}
                              // 分隔线画成内阴影，边框跟着滚会断。
                              className={cn(
                                "group/th in-data-liquid-glass-opaque:bg-(--liquid-surface-sheet) in-data-scrolled:bg-(--liquid-surface-sheet) in-data-scrolled:backdrop-blur-md",
                                pin.className
                              )}
                            >
                              {header.isPlaceholder && header.rowSpan <= 1 ? null : (
                                <DataTableColumnHeader
                                  header={header}
                                  filterOption={
                                    isGroup ? undefined : options?.[header.column.id]
                                  }
                                  multiSorted={sorting.length > 1}
                                  pinningEnabled={canInteractPinning && !isGroup}
                                  className={HEADER_JUSTIFY[headerAlign]}
                                />
                              )}
                            </TableHead>
                          )
                        })}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {rows.length > 0 ? (
                      rows.map((row) => {
                        const cells = row.getVisibleCells().map((cell) => {
                          const pin = getPinnedCellStyle(
                            cell.column,
                            lastStartPinnedId,
                            firstEndPinnedId
                          )
                          return (
                            <TableCell
                              key={cell.id}
                              data-pinned={pin.pinned || undefined}
                              style={pin.style}
                              className={cn(
                                "truncate",
                                CELL_ALIGN[cell.column.columnDef.meta?.align ?? "start"],
                                pin.className
                              )}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          )
                        })
                        const state = row.getIsSelected() ? "selected" : undefined
                        const rowLoading = loadingRowIds.has(row.id)
                          ? ""
                          : undefined
                        return onSort ? (
                          <SortableTableRow
                            key={row.id}
                            id={row.id}
                            disabled={!isRowSortable(row.original)}
                            data-state={state}
                            data-loading={rowLoading}
                          >
                            {cells}
                          </SortableTableRow>
                        ) : (
                          <TableRow
                            key={row.id}
                            data-state={state}
                            data-loading={rowLoading}
                          >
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
                  {summaryRows ? (
                    // 合计行吸底，做法同表头：下面还有行被盖住时才加底色与模糊；
                    // 分隔线同样画成内阴影。底色加 !，否则压不过 TableFooter 自带的 dark: 底色。
                    <TableFooter className="sticky bottom-0 z-20 border-0 in-data-liquid-glass-opaque:bg-(--liquid-surface-sheet)! in-data-scroll-more:bg-(--liquid-surface-sheet)! in-data-scroll-more:backdrop-blur-md [&_td]:shadow-[inset_0_0.5px_0_rgba(0,0,0,0.12)] dark:[&_td]:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.14)] [&_tr]:border-0">
                      {summaryRows}
                    </TableFooter>
                  ) : null}
                </Table>
                {loading && (
                  <div className="absolute inset-0 z-30 grid place-items-center rounded-[22px] bg-white/35 md:rounded-[14px] dark:bg-black/30">
                    <Spinner className="size-6" />
                  </div>
                )}
              </div>
            )}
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
      </DataTableLoadingRowsContext.Provider>
    </LiquidGlassComponentConfig>
  )
}

/**
 * 传了 onSort 时包上拖动排序的外层，否则原样返回。
 * 只看 onSort 不看 sortable：sortable 变化时外层不变，表格不会重新挂载、丢掉滚动位置
 */
function MaybeSortableRows({
  visibleIds,
  rootIds,
  metaMap,
  isTree,
  layout,
  disabled,
  onSort,
  onAutoExpand,
  renderOverlay,
  wrapperRef,
  messages,
  children,
}: {
  visibleIds: string[]
  rootIds: string[]
  metaMap: Map<string, SortableRowMeta>
  isTree: boolean
  layout: "list" | "grid"
  disabled: boolean
  onSort: ((event: DataTableSortEvent) => void) | undefined
  onAutoExpand: (rowId: string) => void
  renderOverlay: (rowId: string, descendantCount: number) => React.ReactNode
  wrapperRef: React.RefObject<HTMLDivElement | null>
  messages: React.ComponentProps<typeof SortableRows>["messages"]
  children: React.ReactNode
}) {
  if (!onSort) return children
  return (
    <SortableRows
      visibleIds={visibleIds}
      rootIds={rootIds}
      metaMap={metaMap}
      isTree={isTree}
      layout={layout}
      disabled={disabled}
      onSort={onSort}
      onAutoExpand={onAutoExpand}
      renderOverlay={renderOverlay}
      wrapperRef={wrapperRef}
      messages={messages}
    >
      {children}
    </SortableRows>
  )
}

/** 列的 `meta.align` / `meta.headerAlign`：单元格用文字对齐，表头是 flex（标题 + 筛选 / 排序按钮）。 */
const CELL_ALIGN: Record<DataTableAlign, string | undefined> = {
  start: undefined,
  center: "text-center",
  end: "text-end",
}
const HEADER_JUSTIFY: Record<DataTableAlign, string | undefined> = {
  start: undefined,
  center: "justify-center",
  end: "justify-end",
}

/** 吸顶表头、吸底合计行与左右固定列：只在对应方向有内容被盖住时才加底色与边界阴影。 */
function syncScrollEdges(box: HTMLElement) {
  box.toggleAttribute("data-scrolled", box.scrollTop > 0)
  box.toggleAttribute(
    "data-scroll-more",
    box.scrollTop + box.clientHeight < box.scrollHeight - 1
  )
  const maxScrollX = Math.max(0, box.scrollWidth - box.clientWidth)
  const scrollX = Math.min(maxScrollX, Math.abs(box.scrollLeft))
  box.toggleAttribute("data-scroll-start", maxScrollX > 1 && scrollX > 1)
  box.toggleAttribute(
    "data-scroll-end",
    maxScrollX > 1 && scrollX < maxScrollX - 1
  )
}

const HEAD_BASE_SHADOW =
  "shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.12)] dark:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.14)]"
const HEAD_START_EDGE_SHADOW =
  "in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.12),inset_-0.5px_0_0_rgba(0,0,0,0.12),6px_0_12px_-6px_rgba(0,0,0,0.14)] dark:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.14),inset_-0.5px_0_0_rgba(255,255,255,0.14),6px_0_12px_-6px_rgba(0,0,0,0.45)] rtl:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.12),inset_0.5px_0_0_rgba(0,0,0,0.12),-6px_0_12px_-6px_rgba(0,0,0,0.14)] rtl:dark:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.14),inset_0.5px_0_0_rgba(255,255,255,0.14),-6px_0_12px_-6px_rgba(0,0,0,0.45)]"
const HEAD_END_EDGE_SHADOW =
  "in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.12),inset_0.5px_0_0_rgba(0,0,0,0.12),-6px_0_12px_-6px_rgba(0,0,0,0.14)] dark:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.14),inset_0.5px_0_0_rgba(255,255,255,0.14),-6px_0_12px_-6px_rgba(0,0,0,0.45)] rtl:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.12),inset_-0.5px_0_0_rgba(0,0,0,0.12),6px_0_12px_-6px_rgba(0,0,0,0.14)] rtl:dark:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.14),inset_-0.5px_0_0_rgba(255,255,255,0.14),6px_0_12px_-6px_rgba(0,0,0,0.45)]"
const CELL_START_ROW_SHADOW =
  "in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08)] dark:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1)] in-data-liquid-glass-opaque:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08)] dark:in-data-liquid-glass-opaque:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1)] [tr:last-child_&]:shadow-none!"
const CELL_END_ROW_SHADOW =
  "in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08)] dark:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1)] in-data-liquid-glass-opaque:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08)] dark:in-data-liquid-glass-opaque:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1)] [tr:last-child_&]:shadow-none!"
const CELL_START_EDGE_SHADOW =
  "in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08),inset_-0.5px_0_0_rgba(0,0,0,0.12),6px_0_12px_-6px_rgba(0,0,0,0.14)] dark:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1),inset_-0.5px_0_0_rgba(255,255,255,0.14),6px_0_12px_-6px_rgba(0,0,0,0.45)] rtl:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08),inset_0.5px_0_0_rgba(0,0,0,0.12),-6px_0_12px_-6px_rgba(0,0,0,0.14)] rtl:dark:in-data-scroll-start:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1),inset_0.5px_0_0_rgba(255,255,255,0.14),-6px_0_12px_-6px_rgba(0,0,0,0.45)] [tr:last-child_&]:in-data-scroll-start:shadow-[inset_-0.5px_0_0_rgba(0,0,0,0.12),6px_0_12px_-6px_rgba(0,0,0,0.14)]! dark:[tr:last-child_&]:in-data-scroll-start:shadow-[inset_-0.5px_0_0_rgba(255,255,255,0.14),6px_0_12px_-6px_rgba(0,0,0,0.45)]! rtl:[tr:last-child_&]:in-data-scroll-start:shadow-[inset_0.5px_0_0_rgba(0,0,0,0.12),-6px_0_12px_-6px_rgba(0,0,0,0.14)]! rtl:dark:[tr:last-child_&]:in-data-scroll-start:shadow-[inset_0.5px_0_0_rgba(255,255,255,0.14),-6px_0_12px_-6px_rgba(0,0,0,0.45)]!"
const CELL_END_EDGE_SHADOW =
  "in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08),inset_0.5px_0_0_rgba(0,0,0,0.12),-6px_0_12px_-6px_rgba(0,0,0,0.14)] dark:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1),inset_0.5px_0_0_rgba(255,255,255,0.14),-6px_0_12px_-6px_rgba(0,0,0,0.45)] rtl:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.08),inset_-0.5px_0_0_rgba(0,0,0,0.12),6px_0_12px_-6px_rgba(0,0,0,0.14)] rtl:dark:in-data-scroll-end:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.1),inset_-0.5px_0_0_rgba(255,255,255,0.14),6px_0_12px_-6px_rgba(0,0,0,0.45)] [tr:last-child_&]:in-data-scroll-end:shadow-[inset_0.5px_0_0_rgba(0,0,0,0.12),-6px_0_12px_-6px_rgba(0,0,0,0.14)]! dark:[tr:last-child_&]:in-data-scroll-end:shadow-[inset_0.5px_0_0_rgba(255,255,255,0.14),-6px_0_12px_-6px_rgba(0,0,0,0.45)]! rtl:[tr:last-child_&]:in-data-scroll-end:shadow-[inset_-0.5px_0_0_rgba(0,0,0,0.12),6px_0_12px_-6px_rgba(0,0,0,0.14)]! rtl:dark:[tr:last-child_&]:in-data-scroll-end:shadow-[inset_-0.5px_0_0_rgba(255,255,255,0.14),6px_0_12px_-6px_rgba(0,0,0,0.45)]!"

function getPinnedHeaderStyle<TData extends RowData>(
  header: DataTableHeader<TData>,
  lastStartPinnedId: string | undefined,
  firstEndPinnedId: string | undefined
): {
  pinned: ColumnPinningPosition
  style?: React.CSSProperties
  className: string
} {
  const leafHeaders = header.getLeafHeaders()
  const firstLeaf = leafHeaders[0]?.column
  const lastLeaf = leafHeaders[leafHeaders.length - 1]?.column
  const pinned: ColumnPinningPosition =
    leafHeaders.length > 0 &&
    leafHeaders.every((item) => item.column.getIsPinned() === "start")
      ? "start"
      : leafHeaders.length > 0 &&
          leafHeaders.every((item) => item.column.getIsPinned() === "end")
        ? "end"
        : false

  if (!pinned || !firstLeaf || !lastLeaf) {
    return { pinned: false, className: HEAD_BASE_SHADOW }
  }
  const isLastStart = pinned === "start" && lastLeaf.id === lastStartPinnedId
  const isFirstEnd = pinned === "end" && firstLeaf.id === firstEndPinnedId
  return {
    pinned,
    style:
      pinned === "start"
        ? { insetInlineStart: `${firstLeaf.getStart("start")}px` }
        : { insetInlineEnd: `${lastLeaf.getAfter("end")}px` },
    className: cn(
      "sticky z-[2]",
      HEAD_BASE_SHADOW,
      pinned === "start"
        ? "in-data-scroll-start:bg-(--liquid-surface-sheet) in-data-scroll-start:backdrop-blur-md"
        : "in-data-scroll-end:bg-(--liquid-surface-sheet) in-data-scroll-end:backdrop-blur-md",
      isLastStart && HEAD_START_EDGE_SHADOW,
      isFirstEnd && HEAD_END_EDGE_SHADOW
    ),
  }
}

function getPinnedCellStyle<TData extends RowData>(
  column: DataTableColumn<TData>,
  lastStartPinnedId: string | undefined,
  firstEndPinnedId: string | undefined
): {
  pinned: ColumnPinningPosition
  style?: React.CSSProperties
  className?: string
} {
  const pinned = column.getIsPinned()
  if (!pinned) return { pinned: false }
  const isLastStart = pinned === "start" && column.id === lastStartPinnedId
  const isFirstEnd = pinned === "end" && column.id === firstEndPinnedId
  return {
    pinned,
    style:
      pinned === "start"
        ? { insetInlineStart: `${column.getStart("start")}px` }
        : { insetInlineEnd: `${column.getAfter("end")}px` },
    className: cn(
      "sticky z-[1] in-data-liquid-glass-opaque:bg-(--liquid-surface-sheet) in-data-liquid-glass-opaque:in-data-[state=selected]:bg-[color-mix(in_srgb,var(--liquid-blue)_12%,var(--liquid-surface-sheet))]",
      pinned === "start"
        ? "in-data-scroll-start:bg-(--liquid-surface-sheet) in-data-scroll-start:backdrop-blur-md in-data-scroll-start:in-data-[state=selected]:bg-[color-mix(in_srgb,var(--liquid-blue)_12%,var(--liquid-surface-sheet))]"
        : "in-data-scroll-end:bg-(--liquid-surface-sheet) in-data-scroll-end:backdrop-blur-md in-data-scroll-end:in-data-[state=selected]:bg-[color-mix(in_srgb,var(--liquid-blue)_12%,var(--liquid-surface-sheet))]",
      isLastStart
        ? CELL_START_EDGE_SHADOW
        : pinned === "start" && CELL_START_ROW_SHADOW,
      isFirstEnd
        ? CELL_END_EDGE_SHADOW
        : pinned === "end" && CELL_END_ROW_SHADOW
    ),
  }
}

/** 在合计行（`TableRow`，可包在 Fragment 里）最前面补一格，对齐拖动手柄列；空格不会出现在卡片里。 */
function prependSummaryCell(node: React.ReactNode): React.ReactNode {
  return React.Children.map(node, (child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return child
    if (child.type === React.Fragment) return prependSummaryCell(child.props.children)
    if (child.type !== TableRow) return child
    return React.cloneElement(
      child,
      undefined,
      <TableCell key={DRAG_COLUMN_ID} />,
      ...React.Children.toArray(child.props.children)
    )
  })
}

/** 一段字段：与标题、其他段之间画一条细分隔线。 */
const CARD_SECTION_CLASS =
  "border-t border-black/[0.06] px-(--card-spacing) pt-2.5 dark:border-white/[0.08]"
const CARD_FIELDS_CLASS =
  "grid grid-cols-1 gap-2 @[260px]/table-card:grid-cols-2 @[260px]/table-card:gap-x-4 @[260px]/table-card:gap-y-2.5"

/** 列（含分组列）的文字标题：`meta.title`，其次是字符串 header；header 是函数时拿不到。 */
function getReadableTitle(column: {
  columnDef: { header?: unknown; meta?: { title?: React.ReactNode } }
}): React.ReactNode | undefined {
  const title = column.columnDef.meta?.title
  if (title !== undefined && title !== null && title !== "") return title
  const header = column.columnDef.header
  return typeof header === "string" && header !== "" ? header : undefined
}

/**
 * 网格视图的默认卡片：首列作为卡片标题（拖动手柄与勾选列前置、无数据访问器的操作列后置），
 * 其余可见列排入响应式元数据区——窄卡片单列左右对齐，宽卡片双列上下堆叠。
 */
function DataTableGridCard<TData extends RowData>({
  row,
  glass,
  isTree = false,
  showDragHandle = false,
  dragLabel,
  overlay = false,
}: {
  row: DataTableRow<TData>
  glass: boolean
  isTree?: boolean
  showDragHandle?: boolean
  dragLabel: string
  overlay?: boolean
}) {
  "use no memo"
  const selected = row.getIsSelected()
  const cells = row
    .getVisibleCells()
    .filter((cell) => cell.column.id !== DRAG_COLUMN_ID)
  const selectCell = cells.find((cell) => cell.column.id === "select")
  const nonSelectCells = cells.filter((cell) => cell.column.id !== "select")

  const isActionCell = (cell: (typeof nonSelectCells)[number]) =>
    cell.column.id === "actions" ||
    (!cell.column.accessorFn &&
      !cell.column.columnDef.meta?.title &&
      typeof cell.column.columnDef.header !== "string")

  const actionCells = nonSelectCells.filter(isActionCell)
  const dataCells = nonSelectCells.filter((cell) => !isActionCell(cell))
  const primaryCell = dataCells[0]
  const metaCells = dataCells.slice(1)

  const getLabel = (cell: (typeof dataCells)[number]) =>
    getReadableTitle(cell.column) ?? cell.column.id

  // 多表头：外层分组相同的相邻字段合成一段，段首写分组名（多层用「·」连接）；
  // 拿不到文字标题的分组（header 是函数）不算。
  const sections: {
    key: string
    groups: { id: string; title: React.ReactNode }[]
    cells: typeof metaCells
  }[] = []
  for (const cell of metaCells) {
    const groups: { id: string; title: React.ReactNode }[] = []
    for (let parent = cell.column.parent; parent; parent = parent.parent) {
      const title = getReadableTitle(parent)
      if (title !== undefined) groups.unshift({ id: parent.id, title })
    }
    const key = groups.map((group) => group.id).join("|")
    const last = sections[sections.length - 1]
    if (last && last.key === key) last.cells.push(cell)
    else sections.push({ key, groups, cells: [cell] })
  }

  const sectionId = React.useId()
  const rowLoading = useDataTableRowLoading(row.id)

  return (
    <Card
      size="sm"
      glass={glass}
      data-slot="data-table-card"
      data-state={selected ? "selected" : undefined}
      data-loading={rowLoading ? "" : undefined}
      className={cn(
        "group/table-card gap-2.5 transition-[box-shadow,transform] duration-150",
        overlay &&
          "shadow-[0_16px_40px_-10px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_18px_44px_-10px_rgba(0,0,0,0.65),0_0_0_0.5px_rgba(255,255,255,0.18)]"
      )}
    >
      {selected ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-(--liquid-blue)/[0.08] ring-2 ring-inset ring-(--liquid-blue)/75 dark:bg-(--liquid-blue)/[0.14]"
        />
      ) : null}
      <div className="@container/table-card relative z-10 flex min-w-0 flex-1 flex-col gap-2.5">
        {showDragHandle || selectCell || primaryCell || actionCells.length > 0 ? (
          <div className="flex min-w-0 items-center gap-2 px-(--card-spacing)">
            {showDragHandle ? (
              <div className="-ms-1.5 flex shrink-0 items-center">
                <RowDragHandle label={dragLabel} />
              </div>
            ) : null}
            {selectCell ? (
              <div className="flex shrink-0 items-center">
                {flexRender(
                  selectCell.column.columnDef.cell,
                  selectCell.getContext()
                )}
              </div>
            ) : null}
            {primaryCell ? (
              <div
                className={cn(
                  "min-w-0 flex-1 truncate font-heading text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground md:text-[14px]",
                  // 树形表在网格视图下由外层分组容器体现层级，清除列表模式下的行内缩进
                  isTree && row.depth > 0 && "[&>*]:ps-0!"
                )}
              >
                {flexRender(
                  primaryCell.column.columnDef.cell,
                  primaryCell.getContext()
                )}
              </div>
            ) : null}
            {actionCells.length > 0 ? (
              <div className="ms-auto flex shrink-0 items-center gap-1">
                {actionCells.map((cell) => (
                  <React.Fragment key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </React.Fragment>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {sections.map((section, index) => {
          const fields = (
            <div className={CARD_FIELDS_CLASS}>
              {section.cells.map((cell) => (
                <div
                  key={cell.id}
                  data-slot="data-table-card-field"
                  className="flex min-w-0 items-baseline justify-between gap-3 @[260px]/table-card:flex-col @[260px]/table-card:items-start @[260px]/table-card:gap-0.5"
                >
                  <span className="shrink-0 text-[12px] leading-snug text-muted-foreground md:text-[11px]">
                    {getLabel(cell)}
                  </span>
                  <div className="min-w-0 truncate text-end text-[13.5px] leading-snug text-foreground @[260px]/table-card:w-full @[260px]/table-card:text-start md:text-[12.5px]">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                </div>
              ))}
            </div>
          )
          if (section.groups.length === 0)
            return (
              <div key={index} className={CARD_SECTION_CLASS}>
                {fields}
              </div>
            )
          return (
            <div
              key={index}
              role="group"
              aria-labelledby={`${sectionId}-${index}`}
              data-slot="data-table-card-section"
              className={CARD_SECTION_CLASS}
            >
              <div
                id={`${sectionId}-${index}`}
                className="mb-2 truncate text-[12.5px] leading-snug font-semibold text-foreground md:text-[11.5px]"
              >
                {section.groups.map((group, groupIndex) => (
                  <React.Fragment key={group.id}>
                    {groupIndex > 0 ? (
                      <span aria-hidden="true" className="mx-1 text-muted-foreground">
                        ·
                      </span>
                    ) : null}
                    {group.title}
                  </React.Fragment>
                ))}
              </div>
              {fields}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export type { DataTableSortEvent }
