"use client"

import * as React from "react"
import {
  flexRender,
  functionalUpdate,
  useTable,
  type ColumnFiltersState,
  type ColumnPinningPosition,
  type ColumnPinningState,
  type ColumnSizingState,
  type ColumnVisibilityState,
  type ExpandedState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  DatabaseIcon,
} from "lucide-react"
import { cn } from "cn"

import { useIsMobileLayout } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
  useLiquidReducedMotion,
  type LiquidGlassLocaleInput,
} from "@/components/ui/liquid-glass-provider"
import { SkeletonText } from "@/components/ui/skeleton"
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
  COLUMN_DEFAULTS,
  ColumnResizeHandle,
  FillerCell,
  floorWidths,
  insertSummaryFiller,
  isLockedColumn,
  useCappedColumns,
} from "./data-table-resize"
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

/** 展开行详情时，按行 id 给出详情区域的元素 id（该行没有详情时为 `undefined`），供展开按钮的 `aria-controls` 使用。 */
const DataTableDetailIdContext = React.createContext<
  ((rowId: string) => string | undefined) | null
>(null)

/** `loadSubRows` 的第二个参数。 */
export interface DataTableLoadSubRowsContext {
  /**
   * 已加载的子行数：首次展开为 `0`，点「加载更多」时为当前子行数，
   * 可直接作为分页接口的偏移量（`offset` / `skip`）。
   */
  offset: number
}

/**
 * `loadSubRows` 分批返回子行：`rows` 追加到已加载的子行后面（自行更新 `data` 时可省略），
 * `hasMore` 为 `true` 时在子行末尾显示「加载更多」。
 */
export interface DataTableSubRowsPage<TData> {
  rows?: TData[]
  hasMore?: boolean
}

export type DataTableSubRowsResult<TData> =
  | TData[]
  | DataTableSubRowsPage<TData>
  | void

/** `virtualize` 的细节配置。 */
export interface DataTableVirtualizeOptions {
  /** 列表视图中一行的预估高度（像素），首次渲染前用于计算滚动条；之后按实际高度修正。默认桌面 37、手机 49。 */
  estimateRowHeight?: number
  /** 网格视图中一行卡片的预估高度（像素）。@default 200 */
  estimateCardHeight?: number
  /** 可见区域上下各多渲染的行数。@default 8 */
  overscan?: number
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
  "use no memo"
  const t = useDataTableMessages()
  const isLoading = useDataTableRowLoading(row.id)
  const detailId = React.useContext(DataTableDetailIdContext)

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
      aria-controls={expanded ? detailId?.(row.id) : undefined}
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
const NO_SIZING: ColumnSizingState = {}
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

/** `onChange` 的第二个参数：这次变化的附加信息。 */
export interface DataTableChangeDetails {
  /**
   * 为 `true` 时不是用户操作，而是表格自动纠正：当前页超出了最后一页（删掉了最后一页的数据、
   * 地址栏里的页码太大等），跳到最后一页。条件存在地址栏时应替换当前历史记录而不是新增一条，
   * 否则点「后退」会回到超出的那一页、又被跳回来。
   */
  replace: boolean
}

export interface DataTableProps<TData extends RowData> {
  columns: DataTableColumnDef<TData>[]
  data: TData[]
  /**
   * 总条数（所有页），分页器靠它算页数。
   * 还不知道时传 `undefined`（首次加载中、请求失败）：分页器沿用上一次的总数，也不会据此纠正页码。
   * 当前页超出最后一页时，表格通过 `onChange(query, { replace: true })` 跳到最后一页（没有数据时是第一页）；
   * `loading` 期间不判断，所以请求进行中留着显示的上一次的数据不会让页码跳错。
   */
  total: number | undefined
  getRowId: (row: TData) => string
  loading?: boolean
  /**
   * 分页、排序、筛选由页面掌管（一般存在地址栏里），表格只负责展示；
   * 用户改了什么，通过 onChange 交还给页面。
   */
  pagination?: PaginationState
  sorting?: SortingState
  columnFilters?: ColumnFiltersState
  onChange?: (query: DataTableQuery, details: DataTableChangeDetails) => void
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
  /**
   * 是否允许用户拖动列头边缘调整列宽（列表视图）。
   * 传入了 `defaultColumnSizing` / `columnSizing` / `onColumnSizingChange` 时默认为 `true`，否则默认为 `false`；
   * 显式传 `false` 可保留设定的宽度但禁止用户修改。单列用 `enableResizing: false` 关闭，范围用 `minSize` / `maxSize` 限制。
   */
  enableColumnResizing?: boolean
  /** 初始列宽（非受控），键为列 id、值为像素；没写的列仍按 `size` 的比例分配剩余宽度。 */
  defaultColumnSizing?: ColumnSizingState
  /** 受控列宽；与 `onColumnSizingChange` 搭配使用。 */
  columnSizing?: ColumnSizingState
  /**
   * 列宽变化回调：松手、按键或双击恢复时各调用一次，拖动途中不调用。
   * 第一次拖动会把其他可见列当时的宽度一并记下，拖动一列时其余各列保持不动。
   */
  onColumnSizingChange?: (sizing: ColumnSizingState) => void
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
   *
   * 子行很多时可以分批：返回 `{ rows, hasMore: true }`，子行末尾会出现「加载更多」，
   * 点击后再次调用，`context.offset` 为已加载的子行数，新返回的 `rows` 追加在后面。
   */
  loadSubRows?: (
    row: TData,
    context: DataTableLoadSubRowsContext
  ) => Promise<DataTableSubRowsResult<TData>> | DataTableSubRowsResult<TData>
  /**
   * 初始展开状态。
   * 传了 `loadSubRows` 或 `renderExpandedRow` 时默认为 `{}`（全部收起），否则默认为 `true`（树形表全部展开）。
   */
  defaultExpanded?: ExpandedState
  /** 受控展开状态；与 `onExpandedChange` 搭配使用。 */
  expanded?: ExpandedState
  /** 展开状态变化回调。 */
  onExpandedChange?: (expanded: ExpandedState) => void
  /**
   * 展开行详情：行展开后在下面显示这里返回的内容。列表视图占满整行（表格比视口宽时固定在可见区域），
   * 网格视图显示在卡片底部（自定义 `renderCard` 时由你自己渲染）。
   * 展开按钮用 `<DataTableExpandButton row={row} />` 放在任意列中；可与树形表同时使用。
   */
  renderExpandedRow?: (row: DataTableRow<TData>) => React.ReactNode
  /** 配合 `renderExpandedRow`：哪些行可以展开详情，不传时所有行都可以。 */
  getRowCanExpand?: (row: TData) => boolean
  /**
   * 虚拟滚动：只渲染可见区域附近的行，适合一次载入几千上万行、不分页的表。
   * 表格需要确定的高度（父级 `flex flex-col` + 固定高度），否则表体随内容撑开，仍会全部渲染。
   * 开启后不能拖动排序；网格视图只对平铺表虚拟化。
   * @default false
   */
  virtualize?: boolean | DataTableVirtualizeOptions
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
   * 配合 `renderCard`：首次加载（还没有行）时每张占位卡片的渲染；不传时按可见列画默认的骨架卡片，
   * 与自定义卡片的布局不同。通常渲染同一个卡片组件，不给数据（`<Card loading>` 会把没有内容的部分画成骨架条）。
   */
  renderCardSkeleton?: (index: number) => React.ReactNode
  /**
   * 是否允许在移动端（`< 768px`）卡片视图中折叠每张卡片（仅保留标题栏），并在表格工具栏提供「全部展开 / 全部收起」按钮。
   * 桌面端网格卡片始终展开。
   * @default true
   */
  collapsibleCards?: boolean
  /**
   * 开启 `collapsibleCards` 时，移动端卡片默认是否处于折叠状态。
   * @default false
   */
  defaultCardsCollapsed?: boolean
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
  enableColumnResizing,
  defaultColumnSizing,
  columnSizing: columnSizingProp,
  onColumnSizingChange,
  filterOptions,
  extraBars,
  refresh,
  getSubRows,
  getHasSubRows,
  loadSubRows,
  defaultExpanded,
  expanded: expandedProp,
  onExpandedChange,
  renderExpandedRow,
  getRowCanExpand: getRowCanExpandProp,
  virtualize = false,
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
  renderCardSkeleton,
  collapsibleCards = true,
  defaultCardsCollapsed = false,
  summary,
  glass: glassProp,
  className,
}: DataTableProps<TData>) {
  "use no memo"
  const virtualOptions: DataTableVirtualizeOptions | null = virtualize
    ? virtualize === true
      ? {}
      : virtualize
    : null
  const isVirtual = virtualOptions !== null
  const glass = useInheritedGlass(glassProp)
  const isMobileLayout = useIsMobileLayout()
  const isMobile = isMobileLayout === true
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
  const chosenView = userView ?? defaultView
  const currentView: DataTableView = chosenView ?? (isMobile ? "grid" : "list")
  const [cardCollapseAll, setCardCollapseAll] = React.useState(
    defaultCardsCollapsed
  )
  const [cardCollapseOverrides, setCardCollapseOverrides] = React.useState<
    Record<string, boolean>
  >({})
  const prevDefaultCardsCollapsedRef = React.useRef(defaultCardsCollapsed)
  if (defaultCardsCollapsed !== prevDefaultCardsCollapsedRef.current) {
    prevDefaultCardsCollapsedRef.current = defaultCardsCollapsed
    setCardCollapseAll(defaultCardsCollapsed)
    setCardCollapseOverrides({})
  }
  const isCardCollapsed = (rowId: string) =>
    cardCollapseOverrides[rowId] ?? cardCollapseAll
  const toggleCardCollapsed = (rowId: string) =>
    setCardCollapseOverrides((prev) => ({
      ...prev,
      [rowId]: !(prev[rowId] ?? cardCollapseAll),
    }))
  const setAllCardsCollapsed = (collapsed: boolean) => {
    setCardCollapseAll(collapsed)
    setCardCollapseOverrides({})
  }
  // 没有指定视图、又还不知道视口宽度（服务端渲染的 HTML 与水合）时两种视图都渲染，
  // 由 CSS 按 `md:` 断点只显示其一：手机上不会先显示列表视图再换成网格视图。
  const viewPending = chosenView === undefined && isMobileLayout === null
  const showsList = viewPending || currentView === "list"
  const showsGrid = viewPending || currentView === "grid"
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
  const [uncontrolledSizing, setUncontrolledSizing] =
    React.useState<ColumnSizingState>(() => defaultColumnSizing ?? NO_SIZING)
  const committedSizing = columnSizingProp ?? uncontrolledSizing
  // 拖动途中的列宽只留在表格里，松手才交给页面；表格在拖动期间不变窄，
  // 否则横向滚动到底时浏览器会往回滚，手柄就离开了指针。
  const [resizeDrag, setResizeDrag] = React.useState<{
    sizing: ColumnSizingState
    tableWidth: number
  } | null>(null)
  const resizeDragRef = React.useRef(resizeDrag)
  const columnSizing = resizeDrag?.sizing ?? committedSizing
  // 第一次拖动会顺带记下其他列的宽度。这里另外记住哪些列是用户真正改过的：
  // 全部恢复默认后清空列宽，各列重新按比例分配。
  const resizedRef = React.useRef<{
    sizing: ColumnSizingState
    ids: Set<string>
  } | null>(null)
  const canInteractResizing =
    enableColumnResizing ??
    Boolean(defaultColumnSizing || columnSizingProp || onColumnSizingChange)
  const [uncontrolledExpanded, setUncontrolledExpanded] =
    React.useState<ExpandedState>(
      () => defaultExpanded ?? (loadSubRows || renderExpandedRow ? {} : true)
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
  // 分批加载子行：还有下一批的行，以及正在加载下一批的行（转圈显示在「加载更多」上，不在展开按钮上）。
  const [moreRowIds, setMoreRowIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const [loadingMoreIds, setLoadingMoreIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const inFlightRef = React.useRef<Set<string>>(new Set())
  const mountedRef = React.useRef(true)
  const loadSubRowsRef = React.useRef(loadSubRows)
  loadSubRowsRef.current = loadSubRows
  const getRowIdRef = React.useRef(getRowId)
  getRowIdRef.current = getRowId

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const selectable = !!onRowSelectionChange
  const selection = rowSelection ?? NO_SELECTION

  // 「筛选」面板里的筛选与排序先改草稿，点「查询」才交给页面；页面的条件变了（查询、
  // 刷新地址栏、点列头排序）草稿跟着重置。列头漏斗与列头排序不经草稿，直接生效（见 searchColumn）。
  const filtersKey = JSON.stringify(columnFilters)
  const sortingKey = JSON.stringify(sorting)
  const appliedKey = `${filtersKey}\n${sortingKey}`
  const [draft, setDraft] = React.useState({
    key: appliedKey,
    filters: columnFilters,
    sorting,
  })
  const draftStale = draft.key !== appliedKey
  const draftFilters = draftStale ? columnFilters : draft.filters
  const draftSorting = draftStale ? sorting : draft.sorting
  if (draftStale) {
    setDraft({ key: appliedKey, filters: columnFilters, sorting })
  }
  // 用函数式更新：「重置」在同一次点击里先后清空筛选与排序，两次更新要叠加而不是互相覆盖。
  const updateDraft = (
    change: (current: {
      filters: ColumnFiltersState
      sorting: SortingState
    }) => { filters?: ColumnFiltersState; sorting?: SortingState }
  ) =>
    setDraft((current) => {
      const base =
        current.key === appliedKey
          ? current
          : { key: appliedKey, filters: columnFilters, sorting }
      return { ...base, ...change(base) }
    })
  const setDraftSorting = (next: SortingState) =>
    updateDraft(() => ({ sorting: next }))

  const emit = (next: Partial<DataTableQuery>, replace = false) =>
    onChange?.(
      {
        pagination,
        sorting,
        filters: toFilterMap(columnFilters),
        ...next,
      },
      { replace }
    )

  // 总数未知（加载中、请求失败）时沿用上一次的，分页器不会闪成 0 条、1 页；
  // 首次加载尚未收到过总数时保持 undefined。
  const [knownTotal, setKnownTotal] = React.useState<number | undefined>(total)
  if (total !== undefined && total !== knownTotal) setKnownTotal(total)
  const effectiveTotal = total ?? knownTotal
  const rowCount = effectiveTotal ?? 0

  // 当前页超出最后一页时跳到最后一页（没有数据时是第一页）：删掉了最后一页仅剩的数据、
  // 别人删了数据、地址栏里的页码太大。只认确定的总数：loading 期间显示的可能是上一次的数据。
  const emitRef = React.useRef(emit)
  emitRef.current = emit
  const { pageIndex, pageSize } = pagination
  React.useEffect(() => {
    if (total === undefined || loading) return
    const lastIndex = Math.max(0, Math.ceil(total / pageSize) - 1)
    if (pageIndex > lastIndex) {
      emitRef.current({ pagination: { pageIndex: lastIndex, pageSize } }, true)
    }
  }, [pageIndex, pageSize, total, loading])

  const commitFilters = (
    next: ColumnFiltersState,
    nextSorting: SortingState = sorting
  ) => {
    const filtersChanged = JSON.stringify(next) !== filtersKey
    const sortingChanged = JSON.stringify(nextSorting) !== sortingKey
    // 条件没变就是想重新拉一次数据。
    if (!filtersChanged && !sortingChanged) refresh?.()
    // 筛选变了回到第一页，不然可能停在一页已经不存在的地方；只改排序与列头排序一样留在当前页。
    else
      emit({
        filters: toFilterMap(next),
        sorting: nextSorting,
        pagination: filtersChanged ? { ...pagination, pageIndex: 0 } : pagination,
      })
  }
  // 「筛选」面板：把草稿里的全部条件与排序交给页面。
  const search = () => commitFilters(draftFilters, draftSorting)
  // 列头漏斗：只改这一列，点「查询」直接生效（在当前生效的条件上替换这一列，顺序不变）。
  const searchColumn = (id: string, value: unknown) => {
    const rest = columnFilters.filter((filter) => filter.id !== id)
    if (value === undefined) return commitFilters(rest)
    const index = columnFilters.findIndex((filter) => filter.id === id)
    commitFilters(
      index === -1
        ? [...columnFilters, { id, value }]
        : columnFilters.map((filter, i) => (i === index ? { id, value } : filter))
    )
  }
  // 「筛选」面板没点「查询」就关掉：丢掉草稿，列头显示的仍是生效的条件与排序。
  const discardDraft = () =>
    setDraft({ key: appliedKey, filters: columnFilters, sorting })

  const isTree = Boolean(getSubRows || loadSubRows)
  const canShowDetail = (item: TData) =>
    Boolean(renderExpandedRow) && (getRowCanExpandProp?.(item) ?? true)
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

  const resolveSubRowsRef = React.useRef(resolveSubRows)
  resolveSubRowsRef.current = resolveSubRows

  const toggleId = (
    set: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string,
    on: boolean
  ) =>
    set((prev) => {
      if (prev.has(id) === on) return prev
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  /**
   * 调用 `loadSubRows`。`append` 为 `true` 时是「加载更多」：偏移量为已有子行数，新子行追加在后面，
   * 转圈显示在「加载更多」按钮上。
   */
  const loadRow = React.useCallback(
    (id: string, node: TData, expandAfter: boolean, append = false) => {
      const loader = loadSubRowsRef.current
      if (!loader) return false
      const flightKey = append ? `more:${id}` : id
      if (inFlightRef.current.has(flightKey)) return true

      inFlightRef.current.add(flightKey)
      const setLoading = append ? setLoadingMoreIds : setLoadingRowIds
      toggleId(setLoading, id, true)
      const offset = append
        ? (resolveSubRowsRef.current(node)?.length ?? 0)
        : 0

      Promise.resolve()
        .then(() => loader(node, { offset }))
        .then((result) => {
          if (!mountedRef.current) return
          const rowsResult = Array.isArray(result) ? result : result?.rows
          const hasMore =
            !Array.isArray(result) && result ? Boolean(result.hasMore) : false
          if (rowsResult) {
            setLoadedSubRows((prev) => {
              const next = new Map(prev)
              if (append) {
                const base = prev.get(id) ?? resolveSubRowsRef.current(node) ?? []
                const seen = new Set(base.map(getRowIdRef.current))
                next.set(id, [
                  ...base,
                  ...rowsResult.filter(
                    (item) => !seen.has(getRowIdRef.current(item))
                  ),
                ])
              } else {
                next.set(id, rowsResult)
              }
              return next
            })
          }
          toggleId(setMoreRowIds, id, hasMore)
          setLoadedRowIds((prev) => {
            if (prev.has(id)) return prev
            const next = new Set(prev)
            next.add(id)
            return next
          })
          const knownEmpty =
            Array.isArray(rowsResult) && rowsResult.length === 0 && !hasMore
          if (expandAfter && !knownEmpty) {
            const cur = expandedRef.current
            if (cur !== true && !cur[id]) {
              commitExpanded({ ...cur, [id]: true })
            }
          }
        })
        .catch(() => {
          // 保持未加载与收起状态（或保留「加载更多」），便于用户重试。
        })
        .finally(() => {
          inFlightRef.current.delete(flightKey)
          if (!mountedRef.current) return
          toggleId(setLoading, id, false)
        })

      return true
    },
    [commitExpanded]
  )

  const loadMore = (row: DataTableRow<TData>) =>
    loadRow(row.id, row.original, false, true)

  const handleExpandedChange = (
    updater: ExpandedState | ((old: ExpandedState) => ExpandedState)
  ) => {
    const prev = expandedRef.current
    const next = functionalUpdate(updater, prev)
    // 展开行详情时若该卡片当前处于移动端折叠态，顺带展开卡片，避免详情被折叠在卡片内看不见。
    if (renderExpandedRow && collapsibleCards) {
      if (next === true) {
        if (prev !== true) setAllCardsCollapsed(false)
      } else {
        const newlyExpanded = Object.entries(next)
          .filter(([id, isOpen]) => isOpen && !(prev === true || prev[id]))
          .map(([id]) => id)
        if (newlyExpanded.length > 0) {
          setCardCollapseOverrides((current) => {
            let changed = false
            const updated = { ...current }
            for (const id of newlyExpanded) {
              if ((updated[id] ?? cardCollapseAll) === true) {
                updated[id] = false
                changed = true
              }
            }
            return changed ? updated : current
          })
        }
      }
    }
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

  // 虚拟滚动时行会被卸载，拖动排序找不到目标，一并关闭。
  const sortEnabled = Boolean(onSort) && !isVirtual
  const showDragColumn =
    sortEnabled &&
    (typeof sortable === "function" ? sortTree.hasSortableRow : sortable)

  // 能拖动排序时，最前面加一列放拖动手柄
  const tableColumns: DataTableColumnDef<TData>[] = showDragColumn
    ? [
        {
          id: DRAG_COLUMN_ID,
          size: 40,
          maxSize: 40,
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

  const getResizedIds = () => {
    const record = resizedRef.current
    // 列宽不是表格自己写进去的（初始值、页面从别处恢复的），一律当作用户改过。
    return record && record.sizing === committedSizing
      ? record.ids
      : Object.keys(committedSizing)
  }
  const commitSizing = (next: ColumnSizingState, resizedIds: Iterable<string>) => {
    resizedRef.current = { sizing: next, ids: new Set(resizedIds) }
    if (columnSizingProp === undefined) setUncontrolledSizing(next)
    onColumnSizingChange?.(next)
  }
  const updateResizeDrag = (next: typeof resizeDrag) => {
    resizeDragRef.current = next
    setResizeDrag(next)
  }
  const resetColumnSize = (id: string) => {
    if (!(id in committedSizing)) return
    const resizedIds = [...getResizedIds()].filter((item) => item !== id)
    const next = { ...committedSizing }
    delete next[id]
    commitSizing(resizedIds.length > 0 ? next : NO_SIZING, resizedIds)
  }

  // 行模型只在 data 的引用变化时重算；loadSubRows 返回的子行存在组件里，挂上后换一个新引用。
  const tableData = React.useMemo(
    () => (loadedSubRows.size > 0 ? data.slice() : data),
    [data, loadedSubRows]
  )

  const table = useTable({
    features: dataTableFeatures,
    defaultColumn: COLUMN_DEFAULTS,
    columns: tableColumns,
    data: tableData,
    getRowId: (row) => getRowId(row),
    getSubRows: isTree ? resolveSubRows : undefined,
    getRowCanExpand:
      isTree || renderExpandedRow
        ? (row) =>
            (isTree &&
              (row.subRows.length > 0 || hasUnloadedSubRows(row.original))) ||
            canShowDetail(row.original)
        : undefined,
    state: {
      pagination,
      sorting,
      columnFilters: draftFilters,
      rowSelection: selection,
      columnVisibility,
      columnPinning: effectivePinning,
      columnSizing,
      expanded,
    },
    onPaginationChange: (updater) =>
      emit({ pagination: functionalUpdate(updater, pagination) }),
    onSortingChange: (updater) =>
      emit({ sorting: functionalUpdate(updater, sorting) }),
    onColumnFiltersChange: (updater) =>
      updateDraft((current) => ({
        filters: functionalUpdate(updater, current.filters),
      })),
    onRowSelectionChange: (updater) =>
      onRowSelectionChange?.(functionalUpdate(updater, selection)),
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: handleColumnPinningChange,
    onColumnSizingChange: (updater) => {
      const next = functionalUpdate(updater, committedSizing)
      commitSizing(next, Object.keys(next))
    },
    onExpandedChange: handleExpandedChange,
    // 默认会在数据变化时把展开状态重置成全收起；树形表要保持当前展开状态，
    // 翻页、刷新或懒加载子行后不丢失用户的展开与收起操作。
    autoResetExpanded: false,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    rowCount,
    enableMultiSort: true,
    enableRowSelection: selectable,
    enableColumnPinning: canInteractPinning,
    enableColumnResizing: canInteractResizing,
  })

  const totalSize = table.getTotalSize()
  const visibleLeafColumns = table.getVisibleLeafColumns()
  // 按固定状态里的顺序取列：表头与单元格都按「左固定 → 中间 → 右固定」渲染，
  // <col> 与 sticky 偏移须同序，否则宽度会套到别的列上，固定列之间漏出空隙。
  const startPinnedColumns = table.getStartVisibleLeafColumns()
  const endPinnedColumns = table.getEndVisibleLeafColumns()
  const renderedLeafColumns = [
    ...startPinnedColumns,
    ...table.getCenterVisibleLeafColumns(),
    ...endPinnedColumns,
  ]
  const lastStartPinnedId =
    startPinnedColumns[startPinnedColumns.length - 1]?.id
  const firstEndPinnedId = endPinnedColumns[0]?.id
  // 列宽规则：固定列、`maxSize` 不大于 `size` 的列、有指定宽度（拖动过）的列取像素值；
  // 其余列至少为 `size`，表格更宽时按 `size` 的比例分掉剩下的宽度，最多到 `maxSize`。
  const isFlexColumn = (column: DataTableColumn<TData>) =>
    !column.getIsPinned() && !isLockedColumn(column) && !(column.id in columnSizing)
  const flexColumns = renderedLeafColumns.filter(isFlexColumn)
  const flexTotalSize = flexColumns.reduce(
    (sum, column) => sum + column.getSize(),
    0
  )
  const cappedColumns = useCappedColumns(
    listRef,
    flexColumns,
    totalSize - flexTotalSize,
    showsList
  )
  /** 确定的像素宽度；按比例分配的列为 `null`。 */
  const getFixedWidth = (column: DataTableColumn<TData>) => {
    if (!isFlexColumn(column)) return column.getSize()
    return cappedColumns.has(column.id)
      ? (column.columnDef.maxSize ?? column.getSize())
      : null
  }
  const growingTotalSize = flexColumns.reduce(
    (sum, column) =>
      cappedColumns.has(column.id) ? sum : sum + column.getSize(),
    0
  )
  // <col> 只写 px 或百分比：混用两者的 calc() / min() 会被浏览器当成 auto（各列变成等宽）。
  // 按比例的列合计 100%，浏览器会先扣掉 px 列，再把剩下的宽度按比例分给它们。
  const getColWidth = (column: DataTableColumn<TData>) => {
    const width = getFixedWidth(column)
    return width === null
      ? `${(column.getSize() / growingTotalSize) * 100}%`
      : `${width}px`
  }
  // 没有列能吸收剩余宽度时，在右固定列之前补一格空白：操作列仍贴着右边，行的分隔线也不会断。
  const hasFiller = growingTotalSize === 0
  const fillerIndex = renderedLeafColumns.length - endPinnedColumns.length
  const columnCount = visibleLeafColumns.length + (hasFiller ? 1 : 0)
  const withFiller = (cells: React.ReactNode[], filler: React.ReactNode) =>
    hasFiller
      ? [...cells.slice(0, fillerIndex), filler, ...cells.slice(fillerIndex)]
      : cells

  // 开始拖动时把各列此刻的宽度全部记成像素值，之后只改被拖的那一列：
  // 其余列不会跟着重新分配，手柄才能始终跟着指针。
  const startColumnResize = (id: string) => {
    const measured: { id: string; width: number }[] = []
    const sizing = { ...committedSizing }
    for (const column of renderedLeafColumns) {
      if (isLockedColumn(column)) continue
      const width = getFixedWidth(column)
      if (width !== null) {
        sizing[column.id] = width
        continue
      }
      const head = listRef.current?.querySelector(
        `th[data-column-id="${CSS.escape(column.id)}"]`
      )
      measured.push({
        id: column.id,
        width: head?.getBoundingClientRect().width ?? column.getSize(),
      })
    }
    Object.assign(sizing, floorWidths(measured))
    updateResizeDrag({
      sizing,
      tableWidth:
        listRef.current?.querySelector("table")?.offsetWidth ?? totalSize,
    })
    return sizing[id] ?? 0
  }
  const resizeColumn = (id: string, width: number) => {
    const drag = resizeDragRef.current
    if (!drag || drag.sizing[id] === width) return
    updateResizeDrag({ ...drag, sizing: { ...drag.sizing, [id]: width } })
  }
  const endColumnResize = (id: string, commit: boolean) => {
    const drag = resizeDragRef.current
    updateResizeDrag(null)
    if (commit && drag) commitSizing(drag.sizing, [...getResizedIds(), id])
  }
  const pinningKey = `${effectivePinning.start.join(",")}|${effectivePinning.end.join(",")}`
  const visibilityKey = visibleLeafColumns.map((column) => column.id).join(",")
  const rows = table.getRowModel().rows
  // 首次加载（还没有任何行）时画骨架占位；已有数据再刷新时保留旧数据、盖一层转圈。
  const showPlaceholder = loading && rows.length === 0
  // 首次加载尚未拿到有效总数时，分页器的总数与页码也画骨架条，避免闪出假的「0 条」「1 / 1」。
  const loadingTotal = showPlaceholder && !effectiveTotal
  const placeholderDataColumns = visibleLeafColumns.filter(
    (column) => !isUtilityColumn(column)
  )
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
            collapsible={collapsibleCards}
            collapsed={collapsibleCards && isCardCollapsed(activeRow.id)}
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
              {withFiller(
                activeRow.getVisibleCells().map((cell) => (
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
                )),
                <FillerCell key="__filler" />
              )}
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

  // 展开行详情的元素 id，供展开按钮的 aria-controls 使用。
  const baseId = React.useId()
  const detailIdOf = (rowId: string) =>
    `${baseId}-detail-${rowId.replace(/\s+/g, "_")}`
  const isDetailShown = (row: DataTableRow<TData>) =>
    row.getIsExpanded() && canShowDetail(row.original)
  const getDetailId = renderExpandedRow
    ? (rowId: string) => {
        const row = rows.find((item) => item.id === rowId)
        return row && canShowDetail(row.original) ? detailIdOf(rowId) : undefined
      }
    : null

  // 列表视图的表体：数据行、展开的详情行，以及子行末尾的「加载更多」行排成一列，
  // 虚拟滚动按这一列计算。某个父行的子树结束时（下一行不比它深）补上它的「加载更多」。
  const listItems: DataTableListItem<TData>[] = []
  {
    const open: DataTableRow<TData>[] = []
    const closeUntil = (depth: number) => {
      while (open.length > 0 && open[open.length - 1].depth >= depth) {
        const parent = open.pop()!
        if (parent.getIsExpanded() && moreRowIds.has(parent.id)) {
          listItems.push({ kind: "more", key: `${parent.id}::more`, row: parent })
        }
      }
    }
    for (const row of rows) {
      if (isTree) closeUntil(row.depth)
      listItems.push({ kind: "row", key: row.id, row })
      if (isDetailShown(row)) {
        listItems.push({ kind: "detail", key: `${row.id}::detail`, row })
      }
      if (isTree) open.push(row)
    }
    closeUntil(0)
  }

  const listVirtual = isVirtual && showsList
  const [listHeadHeight, setListHeadHeight] = React.useState(0)
  const rowEstimate = virtualOptions?.estimateRowHeight ?? (isMobile ? 49 : 37)
  const listVirtualizer = useVirtualizer({
    count: listVirtual ? listItems.length : 0,
    enabled: listVirtual,
    getScrollElement: () =>
      listRef.current?.querySelector<HTMLElement>(
        '[data-slot="table-container"]'
      ) ?? null,
    estimateSize: (index) => {
      const kind = listItems[index]?.kind
      return kind === "detail" ? 120 : kind === "more" ? 40 : rowEstimate
    },
    getItemKey: (index) => listItems[index]?.key ?? index,
    overscan: virtualOptions?.overscan ?? 8,
    // 表头在同一个滚动容器里，第一行从表头下面开始。
    scrollMargin: listHeadHeight,
  })

  // 量出表头的高度（多表头、换行时会变），作为虚拟列表的起点。
  React.useEffect(() => {
    if (!listVirtual) return
    const box = listRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )
    const body = box?.querySelector("tbody")
    if (!box || !body) return
    const measure = () =>
      setListHeadHeight(
        Math.round(
          body.getBoundingClientRect().top -
            box.getBoundingClientRect().top +
            box.scrollTop
        )
      )
    measure()
    const head = box.querySelector("thead")
    const observer = new ResizeObserver(measure)
    if (head) observer.observe(head)
    return () => observer.disconnect()
  }, [listVirtual, visibilityKey])

  const listVirtualItems = listVirtual ? listVirtualizer.getVirtualItems() : null
  const visibleListItems = listVirtualItems
    ? listVirtualItems.flatMap((virtualItem) => {
        const item = listItems[virtualItem.index]
        return item ? [{ item, index: virtualItem.index }] : []
      })
    : listItems.map((item, index) => ({ item, index }))
  const firstVirtual = listVirtualItems?.[0]
  const lastVirtual = listVirtualItems?.[listVirtualItems.length - 1]
  const listPadTop = firstVirtual ? firstVirtual.start - listHeadHeight : 0
  const listPadBottom = lastVirtual
    ? Math.max(
        0,
        listVirtualizer.getTotalSize() - (lastVirtual.end - listHeadHeight)
      )
    : 0

  // 网格视图：平铺表按「一行卡片」虚拟化；树形表的层级嵌套无法拆成等宽的行，照常渲染。
  const gridVirtual = isVirtual && showsGrid && !isTree
  const gridScrollRef = React.useRef<HTMLDivElement>(null)
  const gridColumnCount = useGridColumnCount(gridColumns)
  const gridLines: DataTableRow<TData>[][] = []
  if (gridVirtual) {
    const roots = rowsByParentId.get(null) ?? []
    for (let i = 0; i < roots.length; i += gridColumnCount) {
      gridLines.push(roots.slice(i, i + gridColumnCount))
    }
  }
  const gridVirtualizer = useVirtualizer({
    count: gridLines.length,
    enabled: gridVirtual,
    getScrollElement: () => gridScrollRef.current,
    estimateSize: () => virtualOptions?.estimateCardHeight ?? 200,
    getItemKey: (index) => gridLines[index]?.[0]?.id ?? index,
    overscan: Math.max(2, Math.ceil((virtualOptions?.overscan ?? 8) / 2)),
    gap: 12,
  })

  const selectHeader = selectable
    ? table
        .getHeaderGroups()
        .flatMap((group) => group.headers)
        .find((header) => header.column.id === "select" && !header.isPlaceholder)
    : undefined

  // 「筛选」面板里的排序字段（列表视图的列头也能排序，网格视图只在面板里排序）。
  const sortColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanSort())
    .map((column) => ({
      id: column.id,
      title: getReadableTitle(column) ?? column.id,
    }))

  const selectedCount = selectable
    ? Object.values(selection).filter(Boolean).length
    : undefined

  // 首次加载画骨架时不渲染合计行/合计卡片，避免拿空数组算出假的「$0.00」。
  const summaryContent = showPlaceholder
    ? null
    : typeof summary === "function"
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

  const collapsibleRowIds =
    showsGrid && collapsibleCards && !renderCard && !showPlaceholder
      ? rows
          .filter(
            (row) => placeholderDataColumns.length > 1 || isDetailShown(row)
          )
          .map((row) => row.id)
      : []
  const showCollapseAll = collapsibleRowIds.length > 0
  const allCardsCollapsed =
    showCollapseAll && collapsibleRowIds.every((id) => isCardCollapsed(id))

  const renderGridCard = (row: DataTableRow<TData>) => {
    const cardContent = renderCard ? (
      renderCard(row)
    ) : (
      <DataTableGridCard
        row={row}
        glass={glass}
        isTree={isTree}
        showDragHandle={showDragColumn}
        dragLabel={t.dragHandle}
        collapsible={collapsibleCards}
        collapsed={collapsibleCards && isCardCollapsed(row.id)}
        onToggleCollapse={() => toggleCardCollapsed(row.id)}
        detail={isDetailShown(row) ? renderExpandedRow?.(row) : undefined}
        detailId={detailIdOf(row.id)}
      />
    )
    return sortEnabled ? (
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
  }

  const renderGridLevel = (
    levelRows: DataTableRow<TData>[],
    depth: number
  ): React.ReactNode => (
    <div
      data-slot={depth === 0 ? "data-table-grid" : "data-table-grid-level"}
      data-depth={depth}
      style={gridColumnsStyle}
      className={GRID_LEVEL_CLASS}
    >
      {levelRows.map((row) => {
        const children = isTree ? (rowsByParentId.get(row.id) ?? []) : []
        const wrappedCard = renderGridCard(row)
        if (children.length === 0) return wrappedCard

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
              {moreRowIds.has(row.id) ? (
                <div data-slot="data-table-load-more" className="mt-2">
                  <DataTableLoadMoreButton
                    loading={loadingMoreIds.has(row.id)}
                    label={t.loadMore}
                    onClick={() => loadMore(row)}
                  />
                </div>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderGridBody = () => {
    if (!gridVirtual) return renderGridLevel(rowsByParentId.get(null) ?? [], 0)
    const virtualLines = gridVirtualizer.getVirtualItems()
    const first = virtualLines[0]
    const last = virtualLines[virtualLines.length - 1]
    return (
      <div
        data-slot="data-table-grid"
        data-depth={0}
        className="flex flex-col gap-3"
        style={{
          paddingTop: first ? first.start : 0,
          paddingBottom: last
            ? Math.max(0, gridVirtualizer.getTotalSize() - last.end)
            : 0,
        }}
      >
        {virtualLines.map((virtualLine) => (
          <div
            key={virtualLine.key}
            data-index={virtualLine.index}
            ref={gridVirtualizer.measureElement}
            style={gridColumnsStyle}
            className={GRID_LEVEL_CLASS}
          >
            {(gridLines[virtualLine.index] ?? []).map(renderGridCard)}
          </div>
        ))}
      </div>
    )
  }

  const renderListItem = ({
    item,
    index,
  }: {
    item: DataTableListItem<TData>
    index: number
  }) => {
    const { row } = item
    const measure = listVirtual
      ? { "data-index": index, ref: listVirtualizer.measureElement }
      : undefined
    const colSpan = columnCount

    if (item.kind === "detail") {
      return (
        <TableRow
          key={item.key}
          data-slot="data-table-row-detail"
          // 与展开的行同一层浅底色，看得出详情属于上面那一行。
          className="bg-black/[0.03] hover:bg-black/[0.03] dark:bg-white/[0.04] dark:hover:bg-white/[0.04]"
          {...measure}
        >
          <TableCell colSpan={colSpan} className="p-0 whitespace-normal md:p-0">
            <div
              id={detailIdOf(row.id)}
              className="sticky start-0 w-(--data-table-viewport,100%) px-3 py-3 md:px-2.5 md:py-2.5"
            >
              {renderExpandedRow?.(row)}
            </div>
          </TableCell>
        </TableRow>
      )
    }

    if (item.kind === "more") {
      return (
        <TableRow
          key={item.key}
          data-slot="data-table-load-more"
          className="hover:bg-transparent"
          {...measure}
        >
          <TableCell colSpan={colSpan} className="py-1 md:py-1">
            {/* 与下一层子行的缩进对齐；列里的缩进可用 --data-table-indent 调整（默认 20px）。 */}
            <div
              className="sticky start-3 w-max"
              style={{
                paddingInlineStart: `calc(var(--data-table-indent, 20px) * ${row.depth + 1})`,
              }}
            >
              <DataTableLoadMoreButton
                loading={loadingMoreIds.has(row.id)}
                label={t.loadMore}
                onClick={() => loadMore(row)}
              />
            </div>
          </TableCell>
        </TableRow>
      )
    }

    const dataCells = row.getVisibleCells().map((cell) => {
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
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      )
    })
    const cells = withFiller(dataCells, <FillerCell key="__filler" />)
    const state = row.getIsSelected() ? "selected" : undefined
    const rowLoading = loadingRowIds.has(row.id) ? "" : undefined
    return sortEnabled ? (
      <SortableTableRow
        key={item.key}
        id={row.id}
        disabled={!isRowSortable(row.original)}
        data-state={state}
        data-loading={rowLoading}
      >
        {cells}
      </SortableTableRow>
    ) : (
      <TableRow
        key={item.key}
        data-state={state}
        data-loading={rowLoading}
        {...measure}
      >
        {cells}
      </TableRow>
    )
  }

  return (
    <LiquidGlassComponentConfig
      component="dataTable"
      locale={locale}
      messages={messagesProp}
    >
      <DataTableLoadingRowsContext.Provider value={loadingRowIds}>
      <DataTableDetailIdContext.Provider value={getDetailId}>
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
            draftSorting={draftSorting}
            sortColumns={sortColumns}
            onDraftSortingChange={setDraftSorting}
            onSearch={search}
            onDiscard={discardDraft}
            extraBars={
              <>
                {extraBars}
                {showCollapseAll ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    data-slot="data-table-collapse-all"
                    aria-label={allCardsCollapsed ? t.expandAll : t.collapseAll}
                    onClick={() => setAllCardsCollapsed(!allCardsCollapsed)}
                    className="md:hidden"
                  >
                    {allCardsCollapsed ? (
                      <ChevronsUpDownIcon />
                    ) : (
                      <ChevronsDownUpIcon />
                    )}
                  </Button>
                ) : null}
              </>
            }
            refresh={refresh}
            loading={loading}
            view={viewPending ? null : currentView}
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
            onSort={sortEnabled ? onSort : undefined}
            onAutoExpand={handleAutoExpand}
            renderOverlay={renderDragOverlay}
            wrapperRef={sortWrapperRef}
            messages={t}
          >
            {showsGrid ? (
              <div
                className={cn(
                  "relative flex min-h-0 flex-col gap-2.5",
                  viewPending && "md:hidden"
                )}
                aria-busy={loading}
              >
                {selectHeader ? (
                  <div
                    data-slot="data-table-grid-controls"
                    className="flex items-center gap-2 px-0.5 text-[14px] text-muted-foreground md:text-[12.5px]"
                  >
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
                    {/* 手机端「已选 N 项」跟在「全选」后面，分页栏里不再显示；桌面端仍在分页栏。 */}
                    <span className="ms-1 font-medium text-foreground tabular-nums md:hidden">
                      {t.selected(selectedCount ?? 0)}
                    </span>
                  </div>
                ) : null}

                <div
                  ref={gridScrollRef}
                  data-slot="data-table-grid-container"
                  className="min-h-0 flex-1 overflow-y-auto p-0.5"
                >
                  {rows.length > 0 ? (
                    renderGridBody()
                  ) : showPlaceholder ? (
                    <div
                      data-slot="data-table-grid"
                      style={gridColumnsStyle}
                      className={GRID_LEVEL_CLASS}
                    >
                      {Array.from(
                        { length: Math.min(Math.max(pageSize, 1), 8) },
                        (_, index) =>
                          renderCardSkeleton ? (
                            // 占位里的按钮等不能点击或聚焦，读屏也不读；`contents` 让卡片仍是网格的直接子项
                            <div key={index} inert data-placeholder="" className="contents">
                              {renderCardSkeleton(index)}
                            </div>
                          ) : (
                            <DataTablePlaceholderCard
                              key={index}
                              index={index}
                              glass={glass}
                              columns={placeholderDataColumns}
                            />
                          )
                      )}
                    </div>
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
                    <Table
                      glass={glass}
                      defaultView="grid"
                      collapsibleCards={false}
                      containerClassName="mt-3"
                    >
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
                {loading && !showPlaceholder && (
                  <div className="absolute inset-0 z-20 grid place-items-center rounded-[22px] bg-white/35 md:rounded-[14px] dark:bg-black/30">
                    <Spinner className="size-6" />
                  </div>
                )}
              </div>
            ) : null}
            {showsList ? (
              <div
                className={cn(
                  "relative flex min-h-0 flex-col",
                  viewPending && "max-md:hidden"
                )}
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
                  style={{
                    minWidth: Math.max(totalSize, resizeDrag?.tableWidth ?? 0),
                  }}
                >
                  {/* 列宽写在 <col> 上：table-fixed 只看第一行表头，第一行是跨列的分组时，
                      浏览器会把分组宽度平均分给其中各列。固定列取精确像素宽，保证 sticky 偏移对齐。 */}
                  <colgroup>
                    {withFiller(
                      renderedLeafColumns.map((column) => (
                        <col
                          key={column.id}
                          style={{
                            width: getColWidth(column),
                          }}
                        />
                      )),
                      <col key="__filler" />
                    )}
                  </colgroup>
                  {/* 表头吸顶。静止时不画底色：玻璃面板自己有一层，再叠一层会比其余部分深一截；
                      底色画在各 <th> 上而非 <thead> 上，固定列同时吸顶与吸边时才不会叠两层底色。 */}
                  <TableHeader className="group/thead sticky top-0 z-20 [&_tr]:border-0">
                    {table.getHeaderGroups().map((headerGroup, groupIndex, headerGroups) => {
                      const heads = headerGroup.headers.map((header) => {
                        // 多表头：同一列上下相连的占位格由 TanStack 合并，最上面一格带
                        // rowSpan、显示这一列的标题，其余为 0，不渲染。
                        if (header.rowSpan === 0) return null
                        const column = header.column
                        const isGroup = column.columns.length > 0
                        const isBlank = header.isPlaceholder && header.rowSpan <= 1
                        const meta = column.columnDef.meta
                        const headerAlign =
                          meta?.headerAlign ??
                          meta?.align ??
                          (isGroup ? "center" : "start")
                        const pin = getPinnedHeaderStyle(
                          header,
                          lastStartPinnedId,
                          firstEndPinnedId
                        )
                        const resizable =
                          !isGroup &&
                          !isBlank &&
                          column.id !== DRAG_COLUMN_ID &&
                          column.getCanResize() &&
                          !isLockedColumn(column)
                        return (
                          <TableHead
                            key={header.id}
                            colSpan={header.colSpan}
                            rowSpan={header.rowSpan > 1 ? header.rowSpan : undefined}
                            data-column-id={isGroup || isBlank ? undefined : column.id}
                            data-pinned={pin.pinned || undefined}
                            style={pin.style}
                            // 分隔线画成内阴影，边框跟着滚会断。
                            className={cn(
                              HEAD_CELL_CLASS,
                              resizable && !pin.pinned && "relative",
                              pin.className
                            )}
                          >
                            {isBlank ? null : (
                              <DataTableColumnHeader
                                header={header}
                                filterOption={isGroup ? undefined : options?.[column.id]}
                                onFilterSearch={searchColumn}
                                multiSorted={sorting.length > 1}
                                pinningEnabled={canInteractPinning && !isGroup}
                                className={HEADER_JUSTIFY[headerAlign]}
                              />
                            )}
                            {resizable ? (
                              <ColumnResizeHandle
                                column={column}
                                label={t.resizeColumn}
                                width={getFixedWidth(column)}
                                onStart={() => startColumnResize(column.id)}
                                onResize={(width) => resizeColumn(column.id, width)}
                                onEnd={(commit) => endColumnResize(column.id, commit)}
                                onReset={() => resetColumnSize(column.id)}
                              />
                            ) : null}
                          </TableHead>
                        )
                      })
                      if (hasFiller && groupIndex === 0) {
                        const endIndex = headerGroup.headers.findIndex((header) =>
                          header
                            .getLeafHeaders()
                            .every((leaf) => leaf.column.getIsPinned() === "end")
                        )
                        heads.splice(
                          endIndex === -1 ? heads.length : endIndex,
                          0,
                          <th
                            key="__filler"
                            aria-hidden="true"
                            data-slot="data-table-filler"
                            rowSpan={headerGroups.length > 1 ? headerGroups.length : undefined}
                            className={cn(HEAD_CELL_CLASS, HEAD_BASE_SHADOW, "p-0")}
                          />
                        )
                      }
                      return (
                        <TableRow key={headerGroup.id} className="hover:bg-transparent dark:hover:bg-transparent">
                          {heads}
                        </TableRow>
                      )
                    })}
                  </TableHeader>
                  <TableBody>
                    {rows.length > 0 ? (
                      <>
                        {listPadTop > 0 ? (
                          <VirtualSpacer height={listPadTop} colSpan={columnCount} />
                        ) : null}
                        {visibleListItems.map(renderListItem)}
                        {listPadBottom > 0 ? (
                          <VirtualSpacer height={listPadBottom} colSpan={columnCount} />
                        ) : null}
                      </>
                    ) : showPlaceholder ? (
                      Array.from(
                        { length: Math.min(Math.max(pageSize, 1), 10) },
                        (_, rowIndex) => (
                          <TableRow
                            key={rowIndex}
                            aria-hidden="true"
                            data-placeholder=""
                            className="hover:bg-transparent"
                          >
                            {withFiller(
                              renderedLeafColumns.map((column, columnIndex) => (
                                <TableCell key={column.id}>
                                  {isUtilityColumn(column) ? null : (
                                    <SkeletonText
                                      className={cn(
                                        placeholderWidth(rowIndex, columnIndex),
                                        PLACEHOLDER_ALIGN[
                                          column.columnDef.meta?.align ?? "start"
                                        ]
                                      )}
                                    />
                                  )}
                                </TableCell>
                              )),
                              <FillerCell key="__filler" />
                            )}
                          </TableRow>
                        )
                      )
                    ) : (
                      <TableRow className="hover:bg-transparent">
                        <TableCell
                          colSpan={columnCount}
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
                      {hasFiller
                        ? insertSummaryFiller(summaryRows, fillerIndex)
                        : summaryRows}
                    </TableFooter>
                  ) : null}
                </Table>
                {loading && !showPlaceholder && (
                  <div className="absolute inset-0 z-30 grid place-items-center rounded-[22px] bg-white/35 md:rounded-[14px] dark:bg-black/30">
                    <Spinner className="size-6" />
                  </div>
                )}
              </div>
            ) : null}
          </MaybeSortableRows>

          <DataTablePagination
            table={table}
            pagination={pagination}
            pageSizeOptions={pageSizeOptions}
            showPageOptions={showPageOptions}
            selectedCount={selectedCount}
            // 网格视图的「全选」后面已显示已选数量（仅手机端），分页栏在手机端不再重复。
            selectedInGrid={showsGrid && Boolean(selectHeader)}
            loadingTotal={loadingTotal}
          />
        </div>
      </LiquidMaterial>
      </DataTableDetailIdContext.Provider>
      </DataTableLoadingRowsContext.Provider>
    </LiquidGlassComponentConfig>
  )
}

/** 列表视图表体中的一项：数据行、展开的详情行、子行末尾的「加载更多」行（`row` 为父行）。 */
type DataTableListItem<TData extends RowData> = {
  kind: "row" | "detail" | "more"
  key: string
  row: DataTableRow<TData>
}

let gridQueries: Record<"desktop" | "tablet", string> | undefined

/** `md:` / `lg:` 对应的媒体查询。宽度取自 Tailwind 的主题变量，项目改过断点时也与 GRID_LEVEL_CLASS 一致。 */
function getGridQueries() {
  if (gridQueries) return gridQueries
  const theme = getComputedStyle(document.documentElement)
  const query = (name: string, fallback: string) =>
    `(min-width: ${theme.getPropertyValue(`--breakpoint-${name}`).trim() || fallback})`
  gridQueries = { desktop: query("lg", "64rem"), tablet: query("md", "48rem") }
  return gridQueries
}

function subscribeGridBreakpoints(onChange: () => void) {
  const queries = Object.values(getGridQueries()).map((query) =>
    window.matchMedia(query)
  )
  for (const query of queries) query.addEventListener("change", onChange)
  return () => {
    for (const query of queries) query.removeEventListener("change", onChange)
  }
}

function getGridBreakpoint(): keyof DataTableGridColumns {
  const { desktop, tablet } = getGridQueries()
  if (window.matchMedia(desktop).matches) return "desktop"
  if (window.matchMedia(tablet).matches) return "tablet"
  return "mobile"
}

/** 网格视图当前每行的卡片数，与卡片网格的 `md:` / `lg:` 断点一致；虚拟滚动按它把卡片分行。 */
function useGridColumnCount(gridColumns: DataTableGridColumns | undefined) {
  const breakpoint = React.useSyncExternalStore(
    subscribeGridBreakpoints,
    getGridBreakpoint,
    () => "desktop" as const
  )
  return Math.max(
    1,
    gridColumns?.[breakpoint] ?? DEFAULT_GRID_COLUMNS[breakpoint]
  )
}

/** 子行末尾的「加载更多」按钮。 */
function DataTableLoadMoreButton({
  loading,
  label,
  onClick,
}: {
  loading: boolean
  label: string
  onClick: () => void
}) {
  return (
    <Button
      glass={false}
      variant="ghost"
      size="sm"
      disabled={loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      className="text-(--liquid-blue) md:text-(--liquid-blue)"
    >
      {loading ? <Spinner className="size-3.5" /> : <ChevronDownIcon />}
      {label}
    </Button>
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
  // 详情行与「加载更多」行占满整个表格宽度，内容按可见宽度排版并固定在可见区域。
  box.style.setProperty("--data-table-viewport", `${box.clientWidth}px`)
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

const HEAD_CELL_CLASS =
  "group/th in-data-liquid-glass-opaque:bg-(--liquid-surface-sheet) in-data-scrolled:bg-(--liquid-surface-sheet) in-data-scrolled:backdrop-blur-md"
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

/** 卡片网格的一层：按断点排列每行卡片数。 */
/** 拖动柄、勾选、操作这类列没有文字，骨架占位里留空。判断同网格卡片的 `isActionCell`。 */
function isUtilityColumn(column: {
  id: string
  accessorFn?: unknown
  columnDef: { header?: unknown; meta?: { title?: unknown } }
}) {
  return (
    column.id === DRAG_COLUMN_ID ||
    column.id === "select" ||
    column.id === "actions" ||
    (!column.accessorFn &&
      !column.columnDef.meta?.title &&
      typeof column.columnDef.header !== "string")
  )
}

/** 骨架条的宽度：按行列错开，避免排成整齐的方块。 */
const PLACEHOLDER_WIDTHS = ["w-[72%]", "w-[48%]", "w-[60%]", "w-[38%]", "w-[54%]"]

function placeholderWidth(row: number, column: number) {
  return PLACEHOLDER_WIDTHS[(column * 2 + row) % PLACEHOLDER_WIDTHS.length]
}

/** 骨架条跟随列的 `meta.align` 对齐。 */
const PLACEHOLDER_ALIGN: Record<DataTableAlign, string | undefined> = {
  start: undefined,
  center: "mx-auto",
  end: "ms-auto",
}

/** 字段名占位条的宽度，错开长短，看起来不像整齐的方块。 */
const PLACEHOLDER_LABEL_WIDTHS = ["w-[4.5em]", "w-[6em]", "w-[3.5em]", "w-[5em]"]

/**
 * 网格视图首次加载时的骨架卡片：标题、每个字段的字段名与值都画成骨架条，
 * 布局与真实卡片相同，数据到达时高度基本不变。
 */
function DataTablePlaceholderCard<TData extends RowData>({
  index,
  glass,
  columns,
}: {
  index: number
  glass: boolean
  columns: DataTableColumn<TData>[]
}) {
  const fields = columns.slice(1)
  return (
    <Card
      size="sm"
      glass={glass}
      aria-hidden="true"
      data-slot="data-table-card"
      data-placeholder=""
      className="gap-2.5"
    >
      <div className="@container/table-card relative z-10 flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="px-(--card-spacing) font-heading text-[15px] leading-snug md:text-[14px]">
          <SkeletonText className={index % 2 ? "w-[50%]" : "w-[64%]"} />
        </div>
        {fields.length > 0 ? (
          <div className={CARD_SECTION_CLASS}>
            <div className={CARD_FIELDS_CLASS}>
              {fields.map((column, fieldIndex) => (
                <div
                  key={column.id}
                  className="flex min-w-0 items-baseline justify-between gap-3 @[260px]/table-card:flex-col @[260px]/table-card:items-start @[260px]/table-card:gap-0.5"
                >
                  <span className="shrink-0 text-[12px] leading-snug md:text-[11px]">
                    <SkeletonText
                      className={
                        PLACEHOLDER_LABEL_WIDTHS[
                          (fieldIndex + index) % PLACEHOLDER_LABEL_WIDTHS.length
                        ]
                      }
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 justify-end text-[13.5px] leading-snug @[260px]/table-card:w-full @[260px]/table-card:justify-start md:text-[12.5px]">
                    <SkeletonText
                      className={placeholderWidth(index, fieldIndex + 1)}
                    />
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  )
}

// 开头两个变量没有样式作用：Tailwind 只输出用到的主题变量，引用后 getGridQueries 才读得到断点。
const GRID_LEVEL_CLASS =
  "[--table-md:var(--breakpoint-md)] [--table-lg:var(--breakpoint-lg)] grid gap-3 grid-cols-[repeat(var(--table-cols-mobile,1),minmax(0,1fr))] max-md:items-start md:grid-cols-[repeat(var(--table-cols-tablet,2),minmax(0,1fr))] lg:grid-cols-[repeat(var(--table-cols-desktop,4),minmax(0,1fr))]"

/** 虚拟滚动时代替未渲染的行撑起高度。 */
function VirtualSpacer({ height, colSpan }: { height: number; colSpan: number }) {
  return (
    <tr aria-hidden="true" data-slot="data-table-virtual-spacer" className="border-0">
      <td colSpan={colSpan} style={{ height, padding: 0 }} />
    </tr>
  )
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
  collapsible = false,
  collapsed = false,
  onToggleCollapse,
  overlay = false,
  detail,
  detailId,
}: {
  row: DataTableRow<TData>
  glass: boolean
  isTree?: boolean
  showDragHandle?: boolean
  dragLabel: string
  collapsible?: boolean
  collapsed?: boolean
  onToggleCollapse?: () => void
  overlay?: boolean
  /** 展开的行详情，显示在卡片底部。 */
  detail?: React.ReactNode
  detailId?: string
}) {
  "use no memo"
  const t = useDataTableMessages()
  const reduceMotion = useLiquidReducedMotion()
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
  const hasDetail = detail !== undefined && detail !== null && detail !== false
  const hasBody = sections.length > 0 || hasDetail
  const canCollapse = collapsible && hasBody
  const isCollapsed = canCollapse && collapsed
  const showCollapseTrigger = canCollapse && !overlay
  const bodyId = `${sectionId}-body`

  const bodyContent = (
    <div className="flex flex-col gap-2.5 pt-2.5">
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

      {hasDetail ? (
        <div
          id={detailId}
          data-slot="data-table-card-detail"
          className={cn(CARD_SECTION_CLASS, "min-w-0")}
        >
          {detail}
        </div>
      ) : null}
    </div>
  )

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
      <div className="@container/table-card relative z-10 flex min-w-0 flex-1 flex-col">
        {showDragHandle ||
        selectCell ||
        primaryCell ||
        actionCells.length > 0 ||
        showCollapseTrigger ? (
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
            {actionCells.length > 0 || showCollapseTrigger ? (
              <div
                className={cn(
                  "ms-auto flex shrink-0 items-center gap-1",
                  actionCells.length === 0 && "md:hidden"
                )}
              >
                {actionCells.map((cell) => (
                  <React.Fragment key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </React.Fragment>
                ))}
                {showCollapseTrigger ? (
                  <Button
                    type="button"
                    glass={false}
                    variant="ghost"
                    size="icon-xs"
                    data-slot="data-table-card-collapse-trigger"
                    aria-expanded={!isCollapsed}
                    aria-controls={bodyId}
                    aria-label={isCollapsed ? t.expand : t.collapse}
                    className="-my-1 -me-1 shrink-0 text-muted-foreground md:hidden"
                    onClick={(event) => {
                      event.stopPropagation()
                      onToggleCollapse?.()
                    }}
                  >
                    <ChevronDownIcon
                      className={cn(
                        "size-4 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                        !isCollapsed && "rotate-180",
                        reduceMotion && "transition-none"
                      )}
                    />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {hasBody ? (
          canCollapse ? (
            <div
              id={bodyId}
              data-slot="data-table-card-body"
              data-state={isCollapsed ? "collapsed" : "expanded"}
              className={cn(
                "grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
                reduceMotion && "transition-none",
                isCollapsed
                  ? "max-md:invisible max-md:grid-rows-[0fr] max-md:opacity-0"
                  : "grid-rows-[1fr] opacity-100"
              )}
            >
              <div className="min-h-0 overflow-hidden">{bodyContent}</div>
            </div>
          ) : (
            bodyContent
          )
        ) : null}
      </div>
    </Card>
  )
}

export type { DataTableSortEvent }
