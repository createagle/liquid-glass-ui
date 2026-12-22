"use client"

import * as React from "react"
import type {
  ColumnFiltersState,
  RowData,
  SortingState,
} from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  Columns3Icon,
  FunnelIcon,
  LayoutGridIcon,
  ListIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { TableView } from "@/components/ui/table"
import { useIsMobile } from "@/hooks/use-mobile"

import {
  FilterForm,
  formatFilterLabel,
  getFilterDescription,
  getFilterPopoverClassName,
  isEmptyFilter,
} from "./data-table-filter"
import type {
  DataFilterOption,
  DataFilterOptions,
  DataTableInstance,
} from "./features"
import { useDataTableMessages } from "./messages"

const mobileIconButton = "max-md:aspect-square max-md:px-0"

/** 「显示列」：只列出有数据的列，操作列这类不能隐藏。 */
function DataTableViewOptions<TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>
}) {
  "use no memo"
  const t = useDataTableMessages()
  const columnsLabel = t.columns
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.accessorFn && column.getCanHide())

  if (columns.length === 0) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={mobileIconButton}
            aria-label={columnsLabel}
          >
            <Columns3Icon />
            <span className="hidden md:inline">{columnsLabel}</span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" title={columnsLabel}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="max-md:hidden">
            {columnsLabel}
          </DropdownMenuLabel>
          {columns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(!!checked)}
            >
              {column.columnDef.meta?.title ?? column.id}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** 「筛选」面板里的一个排序字段。 */
export interface DataTableSortColumn {
  id: string
  title: React.ReactNode
}

/** 设置某一列的排序方向：已在排序的列原地改方向（优先级不变），新列追加到最后。 */
function setSortEntry(sorting: SortingState, id: string, desc: boolean) {
  return sorting.some((entry) => entry.id === id)
    ? sorting.map((entry) => (entry.id === id ? { id, desc } : entry))
    : [...sorting, { id, desc }]
}

/** 写入一个筛选字段：`undefined` 即移除；已有的原地替换（顺序不变），新字段追加到最后。 */
function setFilterEntry(
  filters: ColumnFiltersState,
  id: string,
  value: unknown
): ColumnFiltersState {
  if (value === undefined) return filters.filter((filter) => filter.id !== id)
  return filters.some((filter) => filter.id === id)
    ? filters.map((filter) => (filter.id === id ? { id, value } : filter))
    : [...filters, { id, value }]
}

/**
 * 「筛选」菜单：统一管理筛选条件与排序。每个可筛选的字段是一个子菜单，旁边显示草稿里的值；
 * 子菜单里是该字段的表单，点「确定」写进草稿并回到字段列表。下方「排序」分组每个字段一个子菜单，
 * 选升序 / 降序同样只写进草稿（多列时按选择的先后决定优先级）。点底部的「查询」才把筛选与排序
 * 一起交给页面，没查询就关掉则草稿作废。桌面端为下拉菜单 + 侧边子菜单，手机端为底部抽屉 + 逐级进入的页面。
 */
function DataTableFilterPanel<TData extends RowData>({
  table,
  draftFilters,
  options,
  draftSorting,
  sortColumns,
  onDraftSortingChange,
  onSearch,
  onDiscard,
}: {
  table: DataTableInstance<TData>
  draftFilters: ColumnFiltersState
  options: Record<string, DataFilterOption | undefined>
  draftSorting: SortingState
  sortColumns: readonly DataTableSortColumn[]
  onDraftSortingChange: (sorting: SortingState) => void
  onSearch: () => void
  onDiscard: () => void
}) {
  "use no memo"
  const t = useDataTableMessages()
  const isMobile = useIsMobile()
  const filterCountText = t.filterCount
  // 正在编辑的子菜单：`filter:<列>` 或 `sort:<列>`（同一列可能既能筛选又能排序）。
  const [editing, setEditing] = React.useState<string | null>(null)
  // 点了「查询」随即关闭菜单：这次关闭不作废草稿（页面可能稍后才换上新条件）。
  const searchedRef = React.useRef(false)
  const values = new Map(draftFilters.map((filter) => [filter.id, filter.value]))
  // 不用 table.getColumn()：自定义字段没有对应的列，它会在开发环境打印警告。
  const columnsById = table.getAllFlatColumnsById()
  const fields = Object.entries(options).filter(
    (entry): entry is [string, DataFilterOption] => {
      if (!entry[1]) return false
      const column = columnsById[entry[0]]
      // 没有对应的列：自定义筛选字段；有对应的列时要求它可以筛选。
      return !column || column.getCanFilter()
    }
  )
  // 经表格写进草稿，不经列的 setFilterValue：自定义字段没有列。
  const setFilter = (id: string, value: unknown) =>
    table.setColumnFilters((old) => setFilterEntry(old, id, value))
  const count = fields.filter(([id]) => values.has(id)).length
  const hasFields = fields.length > 0
  const hasSort = sortColumns.length > 0
  const sortCount = hasSort ? draftSorting.length : 0
  // 徽标统计筛选条件与排序字段：网格视图没有列头，排序状态只能从这里看出来。
  const total = count + sortCount
  // 只有排序、没有筛选字段时，按钮与标题都叫「排序」。
  const buttonLabel = hasFields ? t.filter : t.sort
  const ariaLabel = [
    count > 0 ? filterCountText(count) : buttonLabel,
    hasFields && sortCount > 0 ? t.sort : null,
  ]
    .filter(Boolean)
    .join(", ")
  const editingProps = (key: string) => ({
    open: editing === key,
    onOpenChange: (next: boolean) =>
      setEditing((current) => (next ? key : current === key ? null : current)),
  })

  if (!hasFields && !hasSort) return null

  return (
    <DropdownMenu
      // 子菜单里是表单：点击才打开，鼠标划过别的字段时不会换掉正在编辑的那一项
      submenuTrigger="click"
      onOpenChange={(next) => {
        if (next) {
          searchedRef.current = false
          setEditing(null)
        } else if (!searchedRef.current) {
          onDiscard()
        }
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={total === 0 ? mobileIconButton : undefined}
            aria-label={ariaLabel}
          >
            {hasFields ? <FunnelIcon /> : <ArrowUpDownIcon />}
            <span className="hidden md:inline">{buttonLabel}</span>
            {total > 0 && (
              // 子部件：材质归属按钮，固定不透明（按钮内不叠第二层玻璃）
              <Badge glass={false} size="sm" className="h-4 min-w-4 px-1 tabular-nums">
                {total}
              </Badge>
            )}
          </Button>
        }
      />
      <DropdownMenuContent
        align="start"
        // 手机端抽屉标题：两组都有时叫「筛选」，两组各自显示分组标题；只有一组时用该组的名字，分组标题省略。
        title={hasFields ? (hasSort ? t.filter : t.filterPanelTitle) : t.sort}
        className="md:min-w-64 md:max-w-96"
      >
        {hasFields && (
          <DropdownMenuGroup>
            <DropdownMenuLabel className={cn(!hasSort && "max-md:hidden")}>
              {t.filterPanelTitle}
            </DropdownMenuLabel>
            {fields.map(([id, option]) => {
              const set = values.has(id)
              return (
                <DropdownMenuSub key={id} {...editingProps(`filter:${id}`)}>
                  <DropdownMenuSubTrigger>
                    <span className="flex-1 shrink-0 whitespace-nowrap">
                      {option.title}
                    </span>
                    {/* 当前值不进抽屉页标题（标题只取字段名） */}
                    <span
                      aria-hidden
                      className={cn(
                        "min-w-0 truncate text-[15px] md:text-[12px] md:font-normal",
                        set
                          ? "font-medium text-(--liquid-blue) md:group-data-highlighted/dropdown-menu-sub-trigger:text-white md:group-data-popup-open/dropdown-menu-sub-trigger:text-white"
                          : "text-muted-foreground md:group-data-highlighted/dropdown-menu-sub-trigger:text-white/80 md:group-data-popup-open/dropdown-menu-sub-trigger:text-white/80"
                      )}
                    >
                      {set ? formatFilterLabel(option, values.get(id), t) : t.notSet}
                    </span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent
                    className={getFilterPopoverClassName(option, "md:w-72")}
                  >
                    {/* 菜单会拦截按键做「按字母找项」与方向键导航，表单里打字、移动光标要留给输入框；
                        Esc 照常交给菜单关闭。 */}
                    <div
                      className="flex flex-col gap-3 p-4 md:p-2"
                      onKeyDown={(event) => {
                        if (event.key !== "Escape") event.stopPropagation()
                      }}
                    >
                      <p className="text-[13px] leading-relaxed text-muted-foreground md:text-[12px]">
                        {getFilterDescription(option, t)}
                      </p>
                      <FilterForm
                        option={option}
                        isMobile={isMobile}
                        defaultValue={values.get(id)}
                        onApply={(value) => {
                          setFilter(
                            id,
                            isEmptyFilter(option, value) ? undefined : value
                          )
                          setEditing(null)
                        }}
                        onClear={() => {
                          setFilter(id, undefined)
                          setEditing(null)
                        }}
                      />
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )
            })}
          </DropdownMenuGroup>
        )}
        {hasFields && hasSort && <DropdownMenuSeparator />}
        {hasSort && (
          <DropdownMenuGroup>
            <DropdownMenuLabel className={cn(!hasFields && "max-md:hidden")}>
              {t.sort}
            </DropdownMenuLabel>
            {sortColumns.map(({ id, title }) => {
              const index = draftSorting.findIndex((entry) => entry.id === id)
              const desc = index === -1 ? undefined : draftSorting[index]!.desc
              const close = () => setEditing(null)
              return (
                <DropdownMenuSub key={id} {...editingProps(`sort:${id}`)}>
                  <DropdownMenuSubTrigger>
                    <span className="flex-1 shrink-0 whitespace-nowrap">
                      {title}
                    </span>
                    {/* 当前顺序不进抽屉页标题（标题只取字段名）；多列排序时箭头旁标出优先级，与列头一致 */}
                    <span
                      aria-hidden
                      className={cn(
                        "flex min-w-0 items-center gap-1 text-[15px] md:text-[12px] md:font-normal",
                        desc !== undefined
                          ? "font-medium text-(--liquid-blue) md:group-data-highlighted/dropdown-menu-sub-trigger:text-white md:group-data-popup-open/dropdown-menu-sub-trigger:text-white"
                          : "text-muted-foreground md:group-data-highlighted/dropdown-menu-sub-trigger:text-white/80 md:group-data-popup-open/dropdown-menu-sub-trigger:text-white/80"
                      )}
                    >
                      {desc === undefined ? (
                        <span className="truncate">{t.notSet}</span>
                      ) : (
                        <>
                          <span className="flex shrink-0 items-center">
                            {desc ? (
                              <ArrowDownIcon className="size-3.5" />
                            ) : (
                              <ArrowUpIcon className="size-3.5" />
                            )}
                            {sortCount > 1 && (
                              <span
                                dir="ltr"
                                className="text-[11px] font-semibold tabular-nums"
                              >
                                {index + 1}
                              </span>
                            )}
                          </span>
                          <span className="truncate">{desc ? t.desc : t.asc}</span>
                        </>
                      )}
                    </span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {/* 选好顺序即写进草稿并回到字段列表，与筛选字段点「确定」一致 */}
                    <DropdownMenuRadioGroup
                      value={desc === undefined ? "" : desc ? "desc" : "asc"}
                      onValueChange={(value) => {
                        onDraftSortingChange(
                          setSortEntry(draftSorting, id, value === "desc")
                        )
                        close()
                      }}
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
                    {desc !== undefined && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          closeOnClick={false}
                          onClick={() => {
                            onDraftSortingChange(
                              draftSorting.filter((entry) => entry.id !== id)
                            )
                            close()
                          }}
                        >
                          <XIcon />
                          {t.clearSort}
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )
            })}
          </DropdownMenuGroup>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            closeOnClick={false}
            disabled={total === 0}
            onClick={() => {
              table.resetColumnFilters(true)
              if (sortCount > 0) onDraftSortingChange([])
            }}
          >
            <XIcon />
            {/* 两组都有时清空全部；只有一组时沿用该组的说法 */}
            {hasSort ? (hasFields ? t.reset : t.clearSort) : t.clearFilters}
          </DropdownMenuItem>
          <DropdownMenuItem
            // 主操作用主题色；高亮时仍是菜单统一的主题色底 + 白字
            className="font-semibold text-(--liquid-blue)"
            onClick={() => {
              searchedRef.current = true
              onSearch()
            }}
          >
            <SearchIcon />
            {t.search}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
/**
 * 工具栏：左侧「筛选」（含排序），右侧额外按钮、刷新、显示列。
 * 筛选面板只改草稿，点面板底部的「查询」才把筛选与排序交给页面发请求；列头漏斗点「查询」、列头排序直接生效。
 */
export function DataTableToolbar<TData extends RowData>({
  table,
  draftFilters,
  filterOptions = {},
  draftSorting = [],
  sortColumns = [],
  onDraftSortingChange,
  onSearch,
  onDiscard,
  extraBars,
  refresh,
  loading,
  view = "list",
  showViewToggle = false,
  onViewChange,
}: {
  table: DataTableInstance<TData>
  draftFilters: ColumnFiltersState
  filterOptions?: DataFilterOptions<TData>
  /** 「筛选」面板里的排序草稿，点「查询」时与筛选条件一起生效。 */
  draftSorting?: SortingState
  /** 可在「筛选」面板里排序的字段；为空时面板里没有「排序」分组。 */
  sortColumns?: readonly DataTableSortColumn[]
  onDraftSortingChange?: (sorting: SortingState) => void
  onSearch: () => void
  /** 「筛选」面板没点「查询」就关掉时调用：丢掉草稿。 */
  onDiscard: () => void
  extraBars?: React.ReactNode
  refresh?: () => void
  loading?: boolean
  /** `null`：还不知道视口宽度，跟随 `md:` 断点（手机网格、桌面列表）。 */
  view?: TableView | null
  showViewToggle?: boolean
  onViewChange?: (view: TableView) => void
}) {
  "use no memo"
  const t = useDataTableMessages()
  const refreshLabel = t.refresh
  const options = filterOptions as Record<string, DataFilterOption | undefined>
  const hasFilters = Object.values(options).some(Boolean)
  const hasSort = sortColumns.length > 0 && !!onDraftSortingChange

  return (
    <div className="flex flex-wrap items-center gap-2">
      {(hasFilters || hasSort) && (
        <DataTableFilterPanel
          table={table}
          draftFilters={draftFilters}
          options={options}
          draftSorting={draftSorting}
          sortColumns={hasSort ? sortColumns : []}
          onDraftSortingChange={(next) => onDraftSortingChange?.(next)}
          onSearch={onSearch}
          onDiscard={onDiscard}
        />
      )}

      <div className="ms-auto flex shrink-0 items-center gap-2">
        {extraBars}
        {showViewToggle && onViewChange ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className={mobileIconButton}
                  aria-label={
                    view === "grid" ? t.gridView : view === "list" ? t.listView : t.view
                  }
                >
                  {view === null ? (
                    <>
                      <LayoutGridIcon className="md:hidden" />
                      <ListIcon className="max-md:hidden" />
                    </>
                  ) : view === "grid" ? (
                    <LayoutGridIcon />
                  ) : (
                    <ListIcon />
                  )}
                  <span className="hidden md:inline">
                    {view === "grid" ? t.gridView : t.listView}
                  </span>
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
                    if (next === "list" || next === "grid") onViewChange(next)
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
        ) : null}
        {refresh && (
          <Button
            variant="outline"
            size="sm"
            className={mobileIconButton}
            aria-label={refreshLabel}
            onClick={() => refresh()}
          >
            <RefreshCwIcon className={cn(loading && "animate-spin")} />
            <span className="hidden md:inline">{refreshLabel}</span>
          </Button>
        )}
        <DataTableViewOptions table={table} />
      </div>
    </div>
  )
}
