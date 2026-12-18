"use client"

import * as React from "react"
import type { ColumnFiltersState, RowData } from "@tanstack/react-table"
import {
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
          <Button variant="outline" size="sm" aria-label={columnsLabel}>
            <Columns3Icon />
            <span className="hidden sm:inline">{columnsLabel}</span>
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

/**
 * 「筛选」菜单：每个可筛选的字段是一个子菜单，旁边显示草稿里的值；子菜单里是该字段的表单，
 * 点「确定」写进草稿并回到字段列表。点底部的「查询」才交给页面，没查询就关掉则草稿作废。
 * 桌面端为下拉菜单 + 侧边子菜单，手机端为底部抽屉 + 逐级进入的页面。
 */
function DataTableFilterPanel<TData extends RowData>({
  table,
  draftFilters,
  options,
  onSearch,
  onDiscard,
}: {
  table: DataTableInstance<TData>
  draftFilters: ColumnFiltersState
  options: Record<string, DataFilterOption | undefined>
  onSearch: () => void
  onDiscard: () => void
}) {
  "use no memo"
  const t = useDataTableMessages()
  const isMobile = useIsMobile()
  const filterButtonLabel = t.filter
  const filterCountText = t.filterCount
  const [editing, setEditing] = React.useState<string | null>(null)
  // 点了「查询」随即关闭菜单：这次关闭不作废草稿（页面可能稍后才换上新条件）。
  const searchedRef = React.useRef(false)
  const values = new Map(draftFilters.map((filter) => [filter.id, filter.value]))
  const fields = Object.entries(options).filter(
    (entry): entry is [string, DataFilterOption] =>
      !!entry[1] && !!table.getColumn(entry[0])?.getCanFilter()
  )
  const count = fields.filter(([id]) => values.has(id)).length

  if (fields.length === 0) return null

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
            aria-label={count ? filterCountText(count) : filterButtonLabel}
          >
            <FunnelIcon />
            <span className="hidden sm:inline">{filterButtonLabel}</span>
            {count > 0 && (
              // 子部件：材质归属按钮，固定不透明（按钮内不叠第二层玻璃）
              <Badge glass={false} size="sm" className="h-4 min-w-4 px-1 tabular-nums">
                {count}
              </Badge>
            )}
          </Button>
        }
      />
      <DropdownMenuContent
        align="start"
        title={t.filterPanelTitle}
        className="md:min-w-64 md:max-w-96"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="max-md:hidden">
            {t.filterPanelTitle}
          </DropdownMenuLabel>
          {fields.map(([id, option]) => {
            const set = values.has(id)
            return (
              <DropdownMenuSub
                key={id}
                open={editing === id}
                onOpenChange={(next) =>
                  setEditing((current) =>
                    next ? id : current === id ? null : current
                  )
                }
              >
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
                        table
                          .getColumn(id)
                          ?.setFilterValue(
                            isEmptyFilter(option, value) ? undefined : value
                          )
                        setEditing(null)
                      }}
                      onClear={() => {
                        table.getColumn(id)?.setFilterValue(undefined)
                        setEditing(null)
                      }}
                    />
                  </div>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            closeOnClick={false}
            disabled={count === 0}
            onClick={() => table.resetColumnFilters(true)}
          >
            <XIcon />
            {t.clearFilters}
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
 * 工具栏：左侧「筛选」，右侧额外按钮、刷新、显示列。
 * 筛选面板只改草稿，点面板底部的「查询」才交给页面发请求；列头漏斗点「查询」直接生效。
 */
export function DataTableToolbar<TData extends RowData>({
  table,
  draftFilters,
  filterOptions = {},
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

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasFilters && (
        <DataTableFilterPanel
          table={table}
          draftFilters={draftFilters}
          options={options}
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
            aria-label={refreshLabel}
            onClick={() => refresh()}
          >
            <RefreshCwIcon className={cn(loading && "animate-spin")} />
            <span className="hidden sm:inline">{refreshLabel}</span>
          </Button>
        )}
        <DataTableViewOptions table={table} />
      </div>
    </div>
  )
}
