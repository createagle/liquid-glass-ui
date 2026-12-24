"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  LayoutGridIcon,
  ListIcon,
} from "lucide-react"
import { cn } from "cn"

import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LiquidGlassComponentConfig,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  liquidPanelGlassClassName,
  OverGlass,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { hasContent, SkeletonText } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

export type TableView = "list" | "grid"

export interface TableGridColumns {
  /** Columns on desktop (`lg:`, `>= 1024px` by default). @default 4 */
  desktop?: number
  /** Columns on tablet (`>= 768px`). @default 2 */
  tablet?: number
  /** Columns on mobile (`< 768px`). @default 1 */
  mobile?: number
}

export interface TableMessages {
  view: string
  listView: string
  gridView: string
  /** `TableExpandButton` label while collapsed. */
  expand: string
  /** `TableExpandButton` label while expanded. */
  collapse: string
  /** Mobile card view button to expand all collapsed cards. */
  expandAll: string
  /** Mobile card view button to collapse all expanded cards. */
  collapseAll: string
}

const TABLE_MESSAGES: Record<LiquidGlassLocale, TableMessages> = {
  en: { view: "View", listView: "List", gridView: "Grid", expand: "Expand", collapse: "Collapse", expandAll: "Expand all", collapseAll: "Collapse all" },
  "zh-CN": { view: "视图", listView: "列表", gridView: "网格", expand: "展开", collapse: "收起", expandAll: "全部展开", collapseAll: "全部收起" },
  "zh-TW": { view: "檢視", listView: "列表", gridView: "網格", expand: "展開", collapse: "收合", expandAll: "全部展開", collapseAll: "全部收合" },
  ja: { view: "表示", listView: "リスト", gridView: "グリッド", expand: "展開", collapse: "折りたたむ", expandAll: "すべて展開", collapseAll: "すべて折りたたむ" },
  ko: { view: "보기", listView: "목록", gridView: "그리드", expand: "펼치기", collapse: "접기", expandAll: "모두 펼치기", collapseAll: "모두 접기" },
  es: { view: "Vista", listView: "Lista", gridView: "Cuadrícula", expand: "Expandir", collapse: "Contraer", expandAll: "Expandir todo", collapseAll: "Contraer todo" },
  fr: { view: "Affichage", listView: "Liste", gridView: "Grille", expand: "Déplier", collapse: "Replier", expandAll: "Tout déplier", collapseAll: "Tout replier" },
  de: { view: "Ansicht", listView: "Liste", gridView: "Raster", expand: "Aufklappen", collapse: "Zuklappen", expandAll: "Alle aufklappen", collapseAll: "Alle zuklappen" },
  pt: { view: "Visualização", listView: "Lista", gridView: "Grade", expand: "Expandir", collapse: "Recolher", expandAll: "Expandir tudo", collapseAll: "Recolher tudo" },
  ru: { view: "Вид", listView: "Список", gridView: "Сетка", expand: "Развернуть", collapse: "Свернуть", expandAll: "Развернуть все", collapseAll: "Свернуть все" },
  it: { view: "Vista", listView: "Elenco", gridView: "Griglia", expand: "Espandi", collapse: "Comprimi", expandAll: "Espandi tutto", collapseAll: "Comprimi tutto" },
  ar: { view: "العرض", listView: "قائمة", gridView: "شبكة", expand: "توسيع", collapse: "طي", expandAll: "توسيع الكل", collapseAll: "طي الكل" },
}

const DEFAULT_GRID_COLUMNS: Required<TableGridColumns> = {
  desktop: 4,
  tablet: 2,
  mobile: 1,
}

/** A header cell above a body column, identified by where it starts. */
interface TableHeaderCell {
  id: string
  label: React.ReactNode
  className?: string
}

/** What grid cards know about one body column, derived from the header rows. */
interface TableColumnInfo {
  /** Field name: the lowest header cell above the column. */
  label: React.ReactNode
  /** Header cells stacked above the label, outermost first (multi-row headers). */
  groups: TableHeaderCell[]
  /** Classes of that lowest header cell (placeholder rows copy its visibility and alignment). */
  className?: string
}

interface TableContextValue {
  view: TableView
  glass?: boolean
  surface?: "default" | "over-glass"
  columns: TableColumnInfo[]
  gridColumns?: TableGridColumns
  /** Placeholder rows `TableBody` draws while loading with no rows; `0` when not loading. */
  loadingRows: number
  /** Whether mobile grid cards can collapse to their header. */
  collapsibleCards: boolean
  /** Default collapsed state for mobile grid cards (also updated by Expand/Collapse all). */
  cardsCollapsedByDefault: boolean
  /** Per-card collapse overrides keyed by each row's React `useId()`. */
  cardCollapseOverrides: Record<string, boolean>
  onToggleCardCollapse: (id: string, currentlyCollapsed: boolean) => void
  registerCollapsibleCard: (id: string) => () => void
}

const NOOP = () => {}
const NOOP_REGISTER = () => NOOP

const TableContext = React.createContext<TableContextValue>({
  view: "list",
  columns: [],
  loadingRows: 0,
  collapsibleCards: false,
  cardsCollapsedByDefault: false,
  cardCollapseOverrides: {},
  onToggleCardCollapse: NOOP,
  registerCollapsibleCard: NOOP_REGISTER,
})

/** Distinguishes footer/summary rows from body rows in grid card view. */
const TableSectionContext = React.createContext<"body" | "footer">("body")

interface TableGridCellContextValue {
  label?: React.ReactNode
  primary: boolean
  fullWidth: boolean
}

const TableGridCellContext =
  React.createContext<TableGridCellContextValue | null>(null)

/** Tree level of the row being rendered, read by `TableExpandButton` for its indent. */
const TableRowContext = React.createContext<{ depth: number }>({ depth: 0 })

/** Indent per tree level in list view, in px. */
const TREE_INDENT = 20

const GRID_BODY_CLASS =
  "grid w-full gap-3 grid-cols-[repeat(var(--table-cols-mobile,1),minmax(0,1fr))] max-md:items-start md:grid-cols-[repeat(var(--table-cols-tablet,2),minmax(0,1fr))] lg:grid-cols-[repeat(var(--table-cols-desktop,4),minmax(0,1fr))]"

interface GridTreeNode {
  element: React.ReactNode
  children: GridTreeNode[]
}

/** Tree rows arrive flat (parents first); rebuild the nesting from each row's `depth`. */
function nestRowsByDepth(items: React.ReactNode[]): GridTreeNode[] {
  const roots: GridTreeNode[] = []
  const stack: { depth: number; node: GridTreeNode }[] = []
  for (const item of items) {
    const raw = React.isValidElement<{ depth?: unknown }>(item) ? item.props.depth : undefined
    const depth = typeof raw === "number" && raw > 0 ? raw : 0
    const node: GridTreeNode = { element: item, children: [] }
    while (stack.length > 0 && stack[stack.length - 1].depth >= depth) stack.pop()
    const parent = stack[stack.length - 1]
    if (parent) parent.node.children.push(node)
    else roots.push(node)
    stack.push({ depth, node })
  }
  return roots
}

/** Grid view of a tree: a parent with visible children spans the row, its children nest below. */
function renderGridTree(nodes: GridTreeNode[]): React.ReactNode {
  return nodes.map((node, index) => {
    if (node.children.length === 0) return node.element
    const key = React.isValidElement(node.element) ? (node.element.key ?? index) : index
    return (
      <div
        key={key}
        data-slot="table-grid-group"
        className="col-span-full flex min-w-0 flex-col gap-2.5"
      >
        {node.element}
        <div
          data-slot="table-grid-children"
          className="relative ms-3 border-s-2 border-black/[0.08] ps-3.5 md:ms-4 md:ps-4 dark:border-white/[0.12]"
        >
          <div className={GRID_BODY_CLASS}>{renderGridTree(node.children)}</div>
        </div>
      </div>
    )
  })
}

function flattenChildren(children: React.ReactNode): React.ReactNode[] {
  const result: React.ReactNode[] = []
  React.Children.forEach(children, (child) => {
    if (
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      child.type === React.Fragment
    ) {
      result.push(...flattenChildren(child.props.children))
    } else if (child !== null && child !== undefined && child !== false) {
      result.push(child)
    }
  })
  return result
}

function isBlank(node: React.ReactNode) {
  return node === undefined || node === null || node === false || node === ""
}

/**
 * Lays the header rows out the way the browser does (`colSpan` / `rowSpan`, where
 * `rowSpan={0}` runs to the last row), then reads each body column top to bottom: the
 * lowest header cell is its field name, the ones above it are its groups. Empty group
 * cells (placeholders above an ungrouped column) are dropped.
 */
function extractHeaderColumns(children: React.ReactNode): TableColumnInfo[] {
  for (const child of flattenChildren(children)) {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) continue
    if (child.type !== TableHeader) continue
    const rows = flattenChildren(child.props.children).filter(
      (node): node is React.ReactElement<{ children?: React.ReactNode }> =>
        React.isValidElement(node) && node.type === TableRow
    )
    // slots[row][column] = the header cell covering that slot
    const slots: TableHeaderCell[][] = rows.map(() => [])
    rows.forEach((row, rowIndex) => {
      let column = 0
      for (const node of flattenChildren(row.props.children)) {
        if (
          !React.isValidElement<React.ComponentProps<"th">>(node) ||
          (node.type !== TableHead && node.type !== TableCell)
        )
          continue
        while (slots[rowIndex][column]) column++
        const colSpan = Math.max(1, Math.floor(Number(node.props.colSpan)) || 1)
        const rowsLeft = rows.length - rowIndex
        const rowSpanProp = Math.floor(Number(node.props.rowSpan))
        const rowSpan =
          rowSpanProp === 0 ? rowsLeft : Math.min(Math.max(1, rowSpanProp || 1), rowsLeft)
        const cell = {
          id: `${rowIndex}:${column}`,
          label: node.props.children,
          className: node.props.className,
        }
        for (let y = rowIndex; y < rowIndex + rowSpan; y++) {
          for (let x = column; x < column + colSpan; x++) slots[y][x] = cell
        }
        column += colSpan
      }
    })
    const columnCount = Math.max(0, ...slots.map((row) => row.length))
    return Array.from({ length: columnCount }, (_, column) => {
      const stack: TableHeaderCell[] = []
      for (const row of slots) {
        const cell = row[column]
        if (cell && stack[stack.length - 1] !== cell) stack.push(cell)
      }
      const leaf = stack.pop()
      return {
        label: leaf?.label,
        groups: stack.filter((cell) => !isBlank(cell.label)),
        className: leaf?.className,
      }
    })
  }
  return []
}

function sanitizeGridCellClassName(className?: string) {
  if (!className) return undefined
  const tokens = className.split(/\s+/).filter(Boolean)
  const hasResponsiveTableDisplay = tokens.some((token) =>
    /^[a-z0-9-]+:table-(?:cell|row|header-group|row-group|footer-group|column|caption)$/.test(
      token
    )
  )
  return tokens
    .filter((token) => {
      if (hasResponsiveTableDisplay && token === "hidden") return false
      if (
        /^(?:[a-z0-9-]+:)?table-(?:cell|row|header-group|row-group|footer-group|column|caption)$/.test(
          token
        )
      ) {
        return false
      }
      if (token === "text-end" || token === "text-right") return false
      return true
    })
    .join(" ")
}

function gridColumnsStyle(
  columns?: TableGridColumns
): React.CSSProperties {
  return {
    "--table-cols-mobile": Math.max(
      1,
      columns?.mobile ?? DEFAULT_GRID_COLUMNS.mobile
    ),
    "--table-cols-tablet": Math.max(
      1,
      columns?.tablet ?? DEFAULT_GRID_COLUMNS.tablet
    ),
    "--table-cols-desktop": Math.max(
      1,
      columns?.desktop ?? DEFAULT_GRID_COLUMNS.desktop
    ),
  } as React.CSSProperties
}

export interface TableProps
  extends React.ComponentProps<"table">,
    LiquidGlassTextProps<TableMessages> {
  /**
   * Renders on an Apple Liquid Glass panel (responds to the global glass
   * tint). Pass `glass={false}` for the solid style. Inside another glass
   * surface it is never glass (no glass on glass).
   * @default true
   */
  glass?: boolean
  /** Placement context; detected automatically inside glass surfaces. */
  surface?: "default" | "over-glass"
  /**
   * Initial (or fixed when `showViewToggle` is `false`) display mode:
   * `"list"` renders the classic table; `"grid"` renders each row as a
   * responsive Apple Liquid Glass card. When omitted, defaults to `"list"` on
   * desktop (`>= 768px`) and `"grid"` on mobile (`< 768px`).
   */
  defaultView?: TableView
  /**
   * Show the list / grid view dropdown above the table.
   * @default false
   */
  showViewToggle?: boolean
  /**
   * Responsive column counts per device breakpoint in grid mode.
   * @default { desktop: 4, tablet: 2, mobile: 1 }
   */
  gridColumns?: TableGridColumns
  /**
   * Classes for the scroll container around `<table>` (e.g. `min-h-0 flex-1 overflow-y-auto`
   * for a fixed-height table whose body scrolls under a sticky header).
   */
  containerClassName?: string
  /**
   * The data is still loading: a `TableBody` with no rows yet (`undefined`,
   * `null` or an empty array) draws `loadingRows` skeleton rows (grid view:
   * skeleton cards, field names included). Rows that are
   * already there, such as those of the previous page, stay as they are, and
   * so do the header, footer and caption. Leave out your "no results" row
   * while loading, or it counts as content.
   * @default false
   */
  loading?: boolean
  /**
   * Number of placeholder rows (or cards) while `loading`.
   * @default 5
   */
  loadingRows?: number
  /**
   * Allow collapsing cards to their header on mobile (`< 768px`) in grid view,
   * with a batch Expand all / Collapse all control above the cards. Desktop
   * grid cards always stay expanded.
   * @default true
   */
  collapsibleCards?: boolean
  /**
   * Initial collapsed state of mobile grid cards when `collapsibleCards` is `true`.
   * @default false
   */
  defaultCardsCollapsed?: boolean
}

function Table({ locale, messages, ...props }: TableProps) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="table"
      locale={locale}
      messages={messages}
    >
      <TableImpl {...props} />
    </LiquidGlassComponentConfig>
  )
}

function TableImpl({
  className,
  glass,
  surface: surfaceProp,
  defaultView,
  showViewToggle = false,
  gridColumns,
  containerClassName,
  loading = false,
  loadingRows = 5,
  collapsibleCards = true,
  defaultCardsCollapsed = false,
  children,
  ...props
}: Omit<TableProps, "locale" | "messages">) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)
  const isMobile = useIsMobile()
  const t = useLiquidGlassTranslation("table", TABLE_MESSAGES)

  const [userView, setUserView] = React.useState<TableView | null>(null)
  const prevDefaultViewRef = React.useRef(defaultView)
  if (defaultView !== prevDefaultViewRef.current) {
    prevDefaultViewRef.current = defaultView
    if (userView !== null) {
      setUserView(null)
    }
  }
  const view: TableView = userView ?? defaultView ?? (isMobile ? "grid" : "list")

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
  const [registeredCardIds, setRegisteredCardIds] = React.useState<string[]>([])

  const registerCollapsibleCard = React.useCallback((id: string) => {
    setRegisteredCardIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    return () => {
      setRegisteredCardIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : prev
      )
      setCardCollapseOverrides((prev) => {
        if (!(id in prev)) return prev
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
  }, [])

  const onToggleCardCollapse = React.useCallback(
    (id: string, currentlyCollapsed: boolean) => {
      setCardCollapseOverrides((prev) => ({
        ...prev,
        [id]: !currentlyCollapsed,
      }))
    },
    []
  )

  const setAllCardsCollapsed = React.useCallback((collapsed: boolean) => {
    setCardCollapseAll(collapsed)
    setCardCollapseOverrides({})
  }, [])

  // Grid cards name their fields after the header; placeholder rows need its column count.
  const needsColumns = view === "grid" || loading
  const columns = React.useMemo(
    () => (needsColumns ? extractHeaderColumns(children) : []),
    [needsColumns, children]
  )
  const placeholderRows = loading ? Math.max(1, Math.floor(loadingRows)) : 0

  const contextValue = React.useMemo<TableContextValue>(
    () => ({
      view,
      glass,
      surface: surfaceProp,
      columns,
      gridColumns,
      loadingRows: placeholderRows,
      collapsibleCards,
      cardsCollapsedByDefault: cardCollapseAll,
      cardCollapseOverrides,
      onToggleCardCollapse,
      registerCollapsibleCard,
    }),
    [
      view,
      glass,
      surfaceProp,
      columns,
      gridColumns,
      placeholderRows,
      collapsibleCards,
      cardCollapseAll,
      cardCollapseOverrides,
      onToggleCardCollapse,
      registerCollapsibleCard,
    ]
  )

  const showCollapseAll =
    view === "grid" && collapsibleCards && registeredCardIds.length > 0
  const allCardsCollapsed =
    showCollapseAll &&
    registeredCardIds.every(
      (id) => cardCollapseOverrides[id] ?? cardCollapseAll
    )

  const currentViewLabel = view === "grid" ? t.gridView : t.listView

  const viewToggleDropdown = showViewToggle ? (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="max-md:aspect-square max-md:px-0"
            aria-label={currentViewLabel}
          >
            {view === "grid" ? <LayoutGridIcon /> : <ListIcon />}
            <span className="hidden md:inline">{currentViewLabel}</span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" title={t.view}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="max-md:hidden">
            {t.view}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={view}
            onValueChange={(next) => {
              if (next === "list" || next === "grid") setUserView(next)
            }}
          >
            <DropdownMenuRadioItem value="list" closeOnClick>
              <ListIcon />
              {t.listView}
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="grid" closeOnClick>
              <LayoutGridIcon />
              {t.gridView}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null

  const viewToggle =
    showViewToggle || showCollapseAll ? (
      <div
        data-slot="table-toolbar"
        className={cn(
          "flex items-center justify-end gap-2",
          !showViewToggle && "md:hidden"
        )}
      >
        {showCollapseAll ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-slot="table-collapse-all"
            onClick={() => setAllCardsCollapsed(!allCardsCollapsed)}
            className={cn("md:hidden", showViewToggle && "me-auto")}
          >
            {allCardsCollapsed ? (
              <ChevronsUpDownIcon />
            ) : (
              <ChevronsDownUpIcon />
            )}
            {allCardsCollapsed ? t.expandAll : t.collapseAll}
          </Button>
        ) : null}
        {viewToggleDropdown}
      </div>
    ) : null

  if (view === "grid") {
    return (
      <TableContext.Provider value={contextValue}>
        <div
          data-slot="table-wrapper"
          data-view="grid"
          className={cn("flex w-full flex-col gap-3", containerClassName)}
        >
          {viewToggle}
          <div
            data-slot="table"
            data-view="grid"
            aria-busy={loading || undefined}
            className={cn("flex w-full flex-col gap-3", className)}
            {...(props as React.ComponentProps<"div">)}
          >
            {children}
          </div>
        </div>
      </TableContext.Provider>
    )
  }

  const table = (
    <div
      data-slot="table-container"
      className={cn("relative w-full overflow-x-auto", containerClassName)}
    >
      <table
        data-slot="table"
        data-view="list"
        aria-busy={loading || undefined}
        className={cn("w-full caption-bottom text-[15px] md:text-[13px]", className)}
        {...props}
      >
        {children}
      </table>
    </div>
  )

  const surfaceTable = isGlass ? (
    // The glass layer sits outside the scroller so it never scrolls away
    <div
      data-slot="table-glass"
      data-glass="true"
      data-surface={surface}
      className={cn(
        "relative isolate flex min-h-0 w-full flex-col rounded-[22px] px-2 py-1.5 md:rounded-[14px] md:px-1.5 md:py-1",
        liquidPanelGlassClassName
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        <LiquidSurfaceBackdrop radius="auto" size="medium" bezel={20} />
        <OverGlass opaque={opaque}>{table}</OverGlass>
      </LiquidOpaqueSurface>
    </div>
  ) : (
    table
  )

  return (
    <TableContext.Provider value={contextValue}>
      {showViewToggle ? (
        <div
          data-slot="table-wrapper"
          data-view="list"
          className="flex w-full flex-col gap-3"
        >
          {viewToggle}
          {surfaceTable}
        </div>
      ) : (
        surfaceTable
      )}
    </TableContext.Provider>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  const { view } = React.useContext(TableContext)
  if (view === "grid") return null

  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  )
}

/** Bar widths for placeholder cells, varied so the rows don't look like a grid of blocks. */
const PLACEHOLDER_WIDTHS = ["w-[72%]", "w-[48%]", "w-[60%]", "w-[38%]", "w-[54%]"]

/** Bar widths for the field names of placeholder cards in the grid view. */
const PLACEHOLDER_LABEL_WIDTHS = ["w-[4.5em]", "w-[6em]", "w-[3.5em]", "w-[5em]"]

function placeholderWidth(row: number, column: number) {
  return PLACEHOLDER_WIDTHS[(column * 2 + row) % PLACEHOLDER_WIDTHS.length]
}

/**
 * What a placeholder cell takes from its header cell: responsive visibility
 * (`hidden sm:table-cell`), so the columns still line up, and text alignment,
 * which moves the bar.
 */
function placeholderCellClasses(headerClassName?: string) {
  const tokens = headerClassName?.split(/\s+/) ?? []
  const visibility = tokens.filter((token) =>
    /^(?:[a-z0-9-]+:)?(?:hidden|table-cell)$/.test(token)
  )
  const align = tokens.some((token) => /^text-(?:end|right)$/.test(token))
    ? "ms-auto"
    : tokens.includes("text-center")
      ? "mx-auto"
      : undefined
  return { cell: visibility.join(" "), bar: align }
}

/** `TableBody` content while the table is `loading`. */
function TableSkeletonRows() {
  const { view, glass, surface, columns, loadingRows } =
    React.useContext(TableContext)
  const columnCount = Math.max(1, columns.length)

  if (view === "grid") {
    const fields = columns.slice(1)
    return Array.from({ length: loadingRows }, (_, row) => (
      <Card
        key={row}
        size="sm"
        glass={glass}
        surface={surface}
        data-slot="table-row"
        data-view="grid"
        data-placeholder=""
        className="gap-2.5"
      >
        <div className="@container/table-card flex min-w-0 flex-1 flex-col gap-2.5">
          <div className="px-(--card-spacing) font-heading text-[15px] leading-snug md:text-[14px]">
            <SkeletonText className={row % 2 ? "w-[50%]" : "w-[64%]"} />
          </div>
          {fields.length > 0 ? (
            <div className={cn(GRID_SECTION_CLASS, GRID_FIELDS_CLASS)}>
              {fields.map((field, index) => (
                <div
                  key={index}
                  className="flex min-w-0 items-baseline justify-between gap-3 @[260px]/table-card:flex-col @[260px]/table-card:items-start @[260px]/table-card:gap-0.5"
                >
                  {isBlank(field.label) ? null : (
                    <span className="shrink-0 text-[12px] leading-snug md:text-[11px]">
                      <SkeletonText
                        className={
                          PLACEHOLDER_LABEL_WIDTHS[
                            (index + row) % PLACEHOLDER_LABEL_WIDTHS.length
                          ]
                        }
                      />
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 justify-end text-[13.5px] leading-snug @[260px]/table-card:w-full @[260px]/table-card:justify-start md:text-[12.5px]">
                    <SkeletonText className={placeholderWidth(row, index + 1)} />
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Card>
    ))
  }

  return Array.from({ length: loadingRows }, (_, row) => (
    <tr
      key={row}
      data-slot="table-row"
      data-placeholder=""
      className="border-b border-black/[0.08] dark:border-white/[0.1]"
    >
      {Array.from({ length: columnCount }, (_, column) => {
        const classes = placeholderCellClasses(columns[column]?.className)
        return (
          <td
            key={column}
            data-slot="table-cell"
            className={cn(
              "px-3 py-2.5 align-middle md:px-2.5 md:py-1.5",
              classes.cell
            )}
          >
            <SkeletonText
              className={cn(placeholderWidth(row, column), classes.bar)}
            />
          </td>
        )
      })}
    </tr>
  ))
}

function TableBody({
  className,
  style,
  children: childrenProp,
  ...props
}: React.ComponentProps<"tbody">) {
  const { view, gridColumns, loadingRows } = React.useContext(TableContext)

  // Placeholders only while there are no rows yet; rows from an earlier load stay
  const children =
    loadingRows > 0 && !hasContent(childrenProp) ? (
      <TableSkeletonRows />
    ) : (
      childrenProp
    )

  if (view === "grid") {
    const items = flattenChildren(children)
    const isTree = items.some(
      (item) =>
        React.isValidElement<{ depth?: unknown }>(item) &&
        typeof item.props.depth === "number" &&
        item.props.depth > 0
    )
    return (
      <div
        data-slot="table-body"
        data-view="grid"
        style={{ ...gridColumnsStyle(gridColumns), ...style }}
        className={cn(GRID_BODY_CLASS, className)}
        {...(props as React.ComponentProps<"div">)}
      >
        {isTree ? renderGridTree(nestRowsByDepth(items)) : children}
      </div>
    )
  }

  return (
    <tbody
      data-slot="table-body"
      style={style}
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    >
      {children}
    </tbody>
  )
}

function TableFooter({ className, children, ...props }: React.ComponentProps<"tfoot">) {
  const { view } = React.useContext(TableContext)

  if (view === "grid") {
    return (
      <TableSectionContext.Provider value="footer">
        <div
          data-slot="table-footer"
          data-view="grid"
          className={cn("flex w-full flex-col gap-2", className)}
          {...(props as React.ComponentProps<"div">)}
        >
          {children}
        </div>
      </TableSectionContext.Provider>
    )
  }

  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-black/[0.1] bg-black/[0.025] font-medium dark:border-white/[0.12] dark:bg-white/[0.04] [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    >
      {children}
    </tfoot>
  )
}

/** A block of fields in a grid card, set off from the title and other blocks by a hairline. */
const GRID_SECTION_CLASS =
  "border-t border-black/[0.06] px-(--card-spacing) pt-2.5 dark:border-white/[0.08]"
const GRID_FIELDS_CLASS =
  "grid grid-cols-1 gap-2 @[260px]/table-card:grid-cols-2 @[260px]/table-card:gap-x-4 @[260px]/table-card:gap-y-2.5"

export interface TableRowProps extends React.ComponentProps<"tr"> {
  /**
   * Tree level (0 for top-level rows). Indents `TableExpandButton` in list view; in grid
   * view rows nest under the nearest shallower row before them.
   */
  depth?: number
}

function TableRow({ depth, ...props }: TableRowProps) {
  return (
    <TableRowContext.Provider value={{ depth: depth ?? 0 }}>
      <TableRowImpl data-depth={depth} {...props} />
    </TableRowContext.Provider>
  )
}

function TableRowImpl({
  className,
  children,
  ...props
}: React.ComponentProps<"tr">) {
  const {
    view,
    glass,
    surface,
    columns,
    collapsibleCards,
    cardsCollapsedByDefault,
    cardCollapseOverrides,
    onToggleCardCollapse,
    registerCollapsibleCard,
  } = React.useContext(TableContext)
  const tableSection = React.useContext(TableSectionContext)
  const t = useLiquidGlassTranslation("table", TABLE_MESSAGES)
  const reduceMotion = useLiquidReducedMotion()
  const sectionId = React.useId()

  const gridCells: { element: React.ReactElement<TableCellProps>; colIndex: number }[] = []
  if (view === "grid") {
    let colIndex = 0
    for (const item of flattenChildren(children)) {
      if (React.isValidElement<TableCellProps>(item) && item.type === TableCell) {
        // Empty cells (padding in a totals row, a missing value) add nothing to a card;
        // they still take up their columns so later fields keep the right names.
        if (!isBlank(item.props.children)) gridCells.push({ element: item, colIndex })
        colIndex += item.props.colSpan ?? 1
      }
    }
  }

  const isFullWidthGridRow =
    view === "grid" &&
    gridCells.length === 1 &&
    (gridCells[0].element.props.colSpan ?? 1) > 1
  const canCollapse =
    view === "grid" &&
    collapsibleCards &&
    tableSection !== "footer" &&
    !isFullWidthGridRow &&
    gridCells.length > 1

  React.useEffect(() => {
    if (!canCollapse) return
    return registerCollapsibleCard(sectionId)
  }, [canCollapse, sectionId, registerCollapsibleCard])

  if (view === "grid") {
    const cells = gridCells
    const isSelected =
      (props as Record<string, unknown>)["data-state"] === "selected"

    // Full-width single-cell row (e.g. empty state or summary span)
    if (isFullWidthGridRow) {
      return (
        <Card
          size="sm"
          glass={glass}
          surface={surface}
          data-slot="table-row"
          data-view="grid"
          className={cn(
            "col-span-full items-center justify-center text-center",
            className
          )}
          {...(props as React.ComponentProps<"div">)}
        >
          <TableGridCellContext.Provider
            value={{ label: undefined, primary: false, fullWidth: true }}
          >
            {cells[0].element}
          </TableGridCellContext.Provider>
        </Card>
      )
    }

    // Same as DataTable: the first cell shown in the card is its title.
    const [primaryEntry, ...secondaryEntries] = cells
    const collapsed =
      canCollapse && (cardCollapseOverrides[sectionId] ?? cardsCollapsedByDefault)
    const bodyId = `${sectionId}-body`

    // Multi-row headers: neighbouring fields under the same group headers form one
    // section, titled by those headers (outermost first).
    const sections: {
      key: string
      groups: TableHeaderCell[]
      entries: typeof secondaryEntries
    }[] = []
    for (const entry of secondaryEntries) {
      const groups = columns[entry.colIndex]?.groups ?? []
      const key = groups.map((group) => group.id).join("|")
      const last = sections[sections.length - 1]
      if (last && last.key === key) last.entries.push(entry)
      else sections.push({ key, groups, entries: [entry] })
    }

    const renderFields = (entries: typeof secondaryEntries) =>
      entries.map((entry, index) => (
        <TableGridCellContext.Provider
          key={entry.element.key ?? `${entry.colIndex}:${index}`}
          value={{
            label: entry.element.props.label ?? columns[entry.colIndex]?.label,
            primary: false,
            fullWidth: false,
          }}
        >
          {entry.element}
        </TableGridCellContext.Provider>
      ))

    const sectionElements = sections.map((section, index) =>
      section.groups.length === 0 ? (
        <div
          key={index}
          className={cn(GRID_SECTION_CLASS, GRID_FIELDS_CLASS)}
        >
          {renderFields(section.entries)}
        </div>
      ) : (
        <div
          key={index}
          role="group"
          aria-labelledby={`${sectionId}-${index}`}
          data-slot="table-card-section"
          className={GRID_SECTION_CLASS}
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
                {group.label}
              </React.Fragment>
            ))}
          </div>
          <div className={GRID_FIELDS_CLASS}>
            {renderFields(section.entries)}
          </div>
        </div>
      )
    )

    return (
      <Card
        size="sm"
        glass={glass}
        surface={surface}
        data-slot="table-row"
        data-view="grid"
        className={cn(
          "group/table-card gap-2.5 transition-[box-shadow,transform] duration-150",
          className
        )}
        {...(props as React.ComponentProps<"div">)}
      >
        {isSelected ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-(--liquid-blue)/[0.08] ring-2 ring-inset ring-(--liquid-blue)/75 dark:bg-(--liquid-blue)/[0.14]"
          />
        ) : null}
        <div className="@container/table-card relative z-10 flex min-w-0 flex-1 flex-col">
          {primaryEntry ? (
            <div className="flex min-w-0 items-center gap-2 px-(--card-spacing)">
              <div className="min-w-0 flex-1">
                <TableGridCellContext.Provider
                  value={{
                    label:
                      primaryEntry.element.props.label ??
                      columns[primaryEntry.colIndex]?.label,
                    primary: true,
                    fullWidth: false,
                  }}
                >
                  {primaryEntry.element}
                </TableGridCellContext.Provider>
              </div>
              {canCollapse ? (
                <Button
                  type="button"
                  glass={false}
                  variant="ghost"
                  size="icon-xs"
                  data-slot="table-card-collapse-trigger"
                  aria-expanded={!collapsed}
                  aria-controls={bodyId}
                  aria-label={collapsed ? t.expand : t.collapse}
                  className="-my-1 -me-1 shrink-0 text-muted-foreground md:hidden"
                  onClick={(event) => {
                    event.stopPropagation()
                    onToggleCardCollapse(sectionId, collapsed)
                  }}
                >
                  <ChevronDownIcon
                    className={cn(
                      "size-4 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                      !collapsed && "rotate-180",
                      reduceMotion && "transition-none"
                    )}
                  />
                </Button>
              ) : null}
            </div>
          ) : null}
          {sections.length > 0 ? (
            canCollapse ? (
              <div
                id={bodyId}
                data-slot="table-card-body"
                data-state={collapsed ? "collapsed" : "expanded"}
                className={cn(
                  "grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
                  reduceMotion && "transition-none",
                  collapsed
                    ? "max-md:invisible max-md:grid-rows-[0fr] max-md:opacity-0"
                    : "grid-rows-[1fr] opacity-100"
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="flex flex-col gap-2.5 pt-2.5">
                    {sectionElements}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 pt-2.5">
                {sectionElements}
              </div>
            )
          ) : null}
        </div>
      </Card>
    )
  }

  return (
    <tr
      data-slot="table-row"
      className={cn(
        // Apple 27 list rows: hairline separators, soft hover, accent selection
        "border-b border-black/[0.08] transition-colors duration-150 hover:bg-black/[0.03] has-aria-expanded:bg-black/[0.03] dark:border-white/[0.1] dark:hover:bg-white/[0.04] dark:has-aria-expanded:bg-white/[0.04]",
        "data-[state=selected]:bg-(--liquid-blue)/10! dark:data-[state=selected]:bg-(--liquid-blue)/18!",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  )
}

// Checkboxes are inline-flex: on the text baseline an empty (unchecked) box sits higher than a
// checked one, so the row height jumps when toggling. `align-middle` keeps rows stable.
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-3 text-start align-middle text-[13px] font-semibold whitespace-nowrap text-muted-foreground md:h-8 md:px-2.5 md:text-[11.5px] [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:align-middle",
        className
      )}
      {...props}
    />
  )
}

export interface TableCellProps extends React.ComponentProps<"td"> {
  /**
   * Field name in grid view; defaults to the header above the cell. Empty cells are left
   * out of the card, and the first cell shown becomes the card title.
   */
  label?: React.ReactNode
}

function TableCell({
  className,
  label,
  colSpan,
  rowSpan,
  children,
  ...props
}: TableCellProps) {
  const { view } = React.useContext(TableContext)
  const gridSlot = React.useContext(TableGridCellContext)

  if (view === "grid" && gridSlot) {
    const safeClassName = sanitizeGridCellClassName(className)

    if (gridSlot.fullWidth) {
      return (
        <div
          data-slot="table-cell"
          data-view="grid"
          className={cn("w-full px-(--card-spacing) py-2", safeClassName)}
          {...(props as React.ComponentProps<"div">)}
        >
          {children}
        </div>
      )
    }

    if (gridSlot.primary) {
      return (
        <div
          data-slot="table-cell"
          data-view="grid"
          data-primary="true"
          className={cn(
            "min-w-0 truncate font-heading text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground md:text-[14px]",
            safeClassName
          )}
          {...(props as React.ComponentProps<"div">)}
        >
          {children}
        </div>
      )
    }

    const resolvedLabel = label ?? gridSlot.label
    return (
      <div
        data-slot="table-cell"
        data-view="grid"
        className="flex min-w-0 items-baseline justify-between gap-3 @[260px]/table-card:flex-col @[260px]/table-card:items-start @[260px]/table-card:gap-0.5"
        {...(props as React.ComponentProps<"div">)}
      >
        {resolvedLabel !== undefined && resolvedLabel !== null && resolvedLabel !== "" ? (
          <span className="shrink-0 text-[12px] leading-snug text-muted-foreground md:text-[11px]">
            {resolvedLabel}
          </span>
        ) : null}
        <span
          className={cn(
            "min-w-0 truncate text-end text-[13.5px] leading-snug text-foreground @[260px]/table-card:w-full @[260px]/table-card:text-start md:text-[12.5px]",
            safeClassName
          )}
        >
          {children}
        </span>
      </div>
    )
  }

  return (
    <td
      data-slot="table-cell"
      colSpan={colSpan}
      rowSpan={rowSpan}
      className={cn(
        "px-3 py-2.5 align-middle whitespace-nowrap md:px-2.5 md:py-1.5 [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:align-middle",
        className
      )}
      {...props}
    >
      {children}
    </td>
  )
}

export interface TableExpandButtonProps
  extends Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> {
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Children are being loaded: shows a spinner and ignores clicks. */
  loading?: boolean
  /**
   * Whether the row has (or may have) children. Leaf rows keep an empty slot of the same
   * width in list view so names stay aligned.
   * @default true
   */
  expandable?: boolean
}

/**
 * Expand / collapse toggle for tree rows; put it before the name in the first cell. Indents
 * itself by the row's `depth` in list view; in grid view the cards nest instead.
 */
function TableExpandButton({
  expanded = false,
  onExpandedChange,
  loading = false,
  expandable = true,
  className,
  style,
  ...props
}: TableExpandButtonProps) {
  const { view } = React.useContext(TableContext)
  const { depth } = React.useContext(TableRowContext)
  const t = useLiquidGlassTranslation("table", TABLE_MESSAGES)
  const reduceMotion = useLiquidReducedMotion()
  const indent: React.CSSProperties | undefined =
    view === "grid" ? undefined : { marginInlineStart: depth * TREE_INDENT }

  if (!expandable) {
    if (view === "grid") return null
    return (
      <span
        aria-hidden="true"
        data-slot="table-expand-placeholder"
        className="inline-block size-7 shrink-0 align-middle md:size-6"
        style={indent}
      />
    )
  }

  return (
    <Button
      {...props}
      // Part of the row, not a standalone control: never a glass button of its own.
      glass={false}
      variant="ghost"
      size="icon-xs"
      data-slot="table-expand-button"
      aria-label={expanded ? t.collapse : t.expand}
      aria-expanded={expanded}
      aria-busy={loading || undefined}
      disabled={loading || props.disabled}
      className={cn("shrink-0 align-middle text-muted-foreground", className)}
      style={{ ...indent, ...style }}
      onClick={() => onExpandedChange?.(!expanded)}
    >
      {loading ? (
        <Spinner className="size-3.5" />
      ) : (
        <ChevronRightIcon
          className={cn(
            "size-3.5 transition-transform duration-200",
            expanded ? "rotate-90" : "rtl:rotate-180",
            reduceMotion && "transition-none"
          )}
        />
      )}
    </Button>
  )
}

/** Expanded rows: `true` expands every row, otherwise row id → expanded. */
export type TableTreeExpanded = true | Record<string, boolean>

export interface UseTableTreeOptions<TData> {
  /** Top-level rows. */
  data: TData[]
  getRowId: (row: TData) => string
  /** Children already in the data. */
  getSubRows?: (row: TData) => TData[] | undefined
  /**
   * Lazy loading: called the first time a row without loaded children is expanded. Return
   * the children, or update `data` yourself and return nothing. If it rejects, the row stays
   * collapsed and can be retried.
   */
  loadSubRows?: (row: TData) => Promise<TData[] | void> | TData[] | void
  /**
   * Whether a row can expand before its children are loaded. Defaults to
   * `Boolean(row.hasChildren)` when `loadSubRows` is given. Rows with children can always expand.
   */
  getHasSubRows?: (row: TData) => boolean
  /** @default `{}` with `loadSubRows` (nothing is fetched up front), otherwise `true` */
  defaultExpanded?: TableTreeExpanded
  expanded?: TableTreeExpanded
  onExpandedChange?: (expanded: TableTreeExpanded) => void
}

export interface TableTreeRow<TData> {
  id: string
  original: TData
  depth: number
  parentId: string | null
  expanded: boolean
  expandable: boolean
  loading: boolean
  /** Spread onto `<TableExpandButton>`. */
  expandProps: Required<
    Pick<TableExpandButtonProps, "expanded" | "expandable" | "loading" | "onExpandedChange">
  >
  toggle: (expanded?: boolean) => void
}

function defaultHasChildren(row: unknown) {
  return (
    typeof row === "object" &&
    row !== null &&
    Boolean((row as { hasChildren?: unknown }).hasChildren)
  )
}

/**
 * Expand state and lazy loading for a tree rendered with `Table`. Returns the visible rows
 * flattened in display order; render each as `<TableRow depth={row.depth}>` with a
 * `<TableExpandButton {...row.expandProps} />` in its first cell.
 */
function useTableTree<TData>({
  data,
  getRowId,
  getSubRows,
  loadSubRows,
  getHasSubRows,
  defaultExpanded,
  expanded: expandedProp,
  onExpandedChange,
}: UseTableTreeOptions<TData>) {
  const [uncontrolled, setUncontrolled] = React.useState<TableTreeExpanded>(
    () => defaultExpanded ?? (loadSubRows ? {} : true)
  )
  const expanded = expandedProp ?? uncontrolled
  const [loadedRows, setLoadedRows] = React.useState<Map<string, TData[]>>(
    () => new Map()
  )
  const [loadedIds, setLoadedIds] = React.useState<ReadonlySet<string>>(() => new Set())
  const [loadingIds, setLoadingIds] = React.useState<ReadonlySet<string>>(() => new Set())

  // Async loads finish after later renders: read the latest values through refs.
  const latest = React.useRef({ expanded, onExpandedChange, loadSubRows, controlled: false })
  latest.current = {
    expanded,
    onExpandedChange,
    loadSubRows,
    controlled: expandedProp !== undefined,
  }
  const inFlight = React.useRef(new Set<string>())
  const mounted = React.useRef(true)
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const childrenOf = (row: TData, id: string): TData[] => {
    const own = getSubRows?.(row)
    if (own && own.length > 0) return own
    return loadedRows.get(id) ?? own ?? []
  }
  const hasUnloaded = (row: TData, id: string, children: TData[]) =>
    children.length === 0 &&
    !loadedIds.has(id) &&
    (getHasSubRows ? getHasSubRows(row) : loadSubRows ? defaultHasChildren(row) : false)

  const commit = (next: TableTreeExpanded) => {
    if (!latest.current.controlled) setUncontrolled(next)
    latest.current.onExpandedChange?.(next)
  }

  /** `true` means "all": collapsing one row first lists every expandable row. */
  const withRow = (current: TableTreeExpanded, id: string, open: boolean) => {
    if (current !== true) return { ...current, [id]: open }
    if (open) return current
    const all: Record<string, boolean> = {}
    const walk = (list: TData[]) => {
      for (const row of list) {
        const rowId = getRowId(row)
        const children = childrenOf(row, rowId)
        if (children.length > 0) {
          all[rowId] = true
          walk(children)
        }
      }
    }
    walk(data)
    all[id] = false
    return all
  }

  const load = (id: string, row: TData, expandAfter: boolean) => {
    const loader = latest.current.loadSubRows
    if (!loader || inFlight.current.has(id)) return
    inFlight.current.add(id)
    setLoadingIds((prev) => new Set(prev).add(id))
    Promise.resolve()
      .then(() => loader(row))
      .then((result) => {
        if (!mounted.current) return
        if (Array.isArray(result)) setLoadedRows((prev) => new Map(prev).set(id, result))
        setLoadedIds((prev) => new Set(prev).add(id))
        const empty = Array.isArray(result) && result.length === 0
        if (expandAfter && !empty) commit(withRow(latest.current.expanded, id, true))
      })
      .catch(() => {
        // Stay collapsed so the user can retry.
      })
      .finally(() => {
        inFlight.current.delete(id)
        if (!mounted.current) return
        setLoadingIds((prev) => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
      })
  }

  const rows: TableTreeRow<TData>[] = []
  const pending: { id: string; row: TData }[] = []
  const walk = (list: TData[], depth: number, parentId: string | null) => {
    for (const row of list) {
      const id = getRowId(row)
      const children = childrenOf(row, id)
      const unloaded = hasUnloaded(row, id, children)
      const wantsOpen = expanded === true || Boolean(expanded[id])
      if (wantsOpen && unloaded) pending.push({ id, row })
      const isExpanded = wantsOpen && children.length > 0
      const loading = loadingIds.has(id)
      const toggle = (open = !isExpanded) => {
        if (open && unloaded) load(id, row, true)
        else commit(withRow(latest.current.expanded, id, open))
      }
      const expandable = children.length > 0 || unloaded
      rows.push({
        id,
        original: row,
        depth,
        parentId,
        expanded: isExpanded,
        expandable,
        loading,
        expandProps: {
          expanded: isExpanded,
          expandable,
          loading,
          onExpandedChange: toggle,
        },
        toggle,
      })
      if (isExpanded) walk(children, depth + 1, id)
    }
  }
  walk(data, 0, null)

  // Rows expanded from the start (defaultExpanded / controlled) whose children aren't loaded.
  const pendingKey = pending.map((item) => item.id).join("|")
  const pendingRef = React.useRef(pending)
  pendingRef.current = pending
  React.useEffect(() => {
    for (const { id, row } of pendingRef.current) load(id, row, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingKey])

  return {
    /** Visible rows in display order. */
    rows,
    expanded,
    setExpanded: commit,
  }
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  const { view } = React.useContext(TableContext)

  if (view === "grid") {
    return (
      <div
        data-slot="table-caption"
        data-view="grid"
        className={cn(
          "order-last text-center text-[13px] text-muted-foreground md:text-[11.5px]",
          className
        )}
        {...(props as React.ComponentProps<"div">)}
      />
    )
  }

  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-3 text-[13px] text-muted-foreground md:text-[11.5px]", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TableExpandButton,
  useTableTree,
}
