"use client"

import * as React from "react"
import type { ColumnFiltersState, RowData } from "@tanstack/react-table"
import { format } from "date-fns"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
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
import { DrawerPush } from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/components/ui/item"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { TableView } from "@/components/ui/table"

import { FilterForm, isEmptyFilter } from "./data-table-filter"
import type {
  DataFilterOption,
  DataFilterOptions,
  DataTableInstance,
  DateRangeValue,
} from "./features"
import { useDataTableMessages } from "./messages"

function filterLabel(option: DataFilterOption, value: unknown) {
  switch (option.type) {
    case "input":
      return String(value)
    case "select":
      return option.options?.find((item) => item.value === value)?.label
    case "dateRange": {
      const { from, to } = value as DateRangeValue
      const day = (date?: Date) => (date ? format(date, "yyyy-MM-dd") : "…")
      return `${day(from)} – ${day(to)}`
    }
  }
}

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
 * 「筛选」面板：列出所有可筛选的字段，显示草稿里的值；点一项原地展开编辑。
 * 手机上整个面板是一个底部抽屉，不再叠第二层。
 */
function DataTableFilterPanel<TData extends RowData>({
  table,
  draftFilters,
  options,
  onSearch,
}: {
  table: DataTableInstance<TData>
  draftFilters: ColumnFiltersState
  options: Record<string, DataFilterOption | undefined>
  onSearch: () => void
}) {
  "use no memo"
  const t = useDataTableMessages()
  const filterButtonLabel = t.filter
  const filterCountText = t.filterCount
  const backLabel = t.back
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<string | null>(null)
  const panelRef = React.useRef<HTMLSpanElement>(null)
  const values = new Map(draftFilters.map((filter) => [filter.id, filter.value]))
  const fields = Object.entries(options).filter(
    (entry): entry is [string, DataFilterOption] =>
      !!entry[1] && !!table.getColumn(entry[0])?.getCanFilter()
  )
  const count = fields.filter(([id]) => values.has(id)).length
  const editingOption = editing ? options[editing] : undefined

  if (fields.length === 0) return null

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // 打开时才复位：关闭过程中内容保持不变，不触发换页动画
        if (next) setEditing(null)
      }}
    >
      <PopoverTrigger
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
      <PopoverContent
        align="start"
        className={cn(
          "md:w-80",
          editingOption?.type === "dateRange" && "md:w-auto"
        )}
      >
        {/* 手机端抽屉：字段列表与编辑页之间左右切换；桌面端不在抽屉里，不生效 */}
        <span ref={panelRef} hidden />
        <DrawerPush depth={editing ? 1 : 0} within={panelRef} />
        {editing && editingOption ? (
          <>
            <PopoverHeader
              // 与 DropdownMenu 移动端子菜单一致：手机上「‹ 返回」在抽屉头部左上角、标题居中；
              // 桌面端只留箭头放在标题前。
              leading={
                <button
                  type="button"
                  aria-label={backLabel}
                  onClick={() => setEditing(null)}
                  className="inline-flex h-8 w-fit shrink-0 cursor-pointer items-center gap-0.5 rounded-full pe-2 ps-0.5 text-[15px] leading-none font-medium text-(--liquid-blue) transition-opacity outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 active:opacity-60 md:-ms-1 md:size-6 md:justify-center md:p-0 md:hover:bg-black/[0.06] dark:md:hover:bg-white/[0.1]"
                >
                  <ChevronLeftIcon className="-ms-0.5 size-[18px] shrink-0 stroke-[2.25] md:ms-0 md:size-4 rtl:rotate-180" />
                  <span className="md:sr-only">{backLabel}</span>
                </button>
              }
            >
              <PopoverTitle>{editingOption.title}</PopoverTitle>
              <PopoverDescription>
                {editingOption.description ??
                  editingOption.placeholder ??
                  t.filterHints[editingOption.type]}
              </PopoverDescription>
            </PopoverHeader>
            <FilterForm
              key={editing}
              option={editingOption}
              defaultValue={values.get(editing)}
              onApply={(value) => {
                table
                  .getColumn(editing)
                  ?.setFilterValue(
                    isEmptyFilter(editingOption, value) ? undefined : value
                  )
                setEditing(null)
              }}
              onClear={() => {
                table.getColumn(editing)?.setFilterValue(undefined)
                setEditing(null)
              }}
            />
          </>
        ) : (
          <>
            <PopoverHeader>
              <PopoverTitle>
                {t.filterPanelTitle}
              </PopoverTitle>
              <PopoverDescription>
                {t.filterPanelDescription}
              </PopoverDescription>
            </PopoverHeader>
            <ul className="-mx-1 flex flex-col">
              {fields.map(([id, option]) => {
                const set = values.has(id)
                return (
                  <li key={id} className="flex items-center gap-1">
                    <Item
                      size="xs"
                      render={<button type="button" />}
                      className="min-h-11 min-w-0 flex-1 flex-nowrap text-start hover:bg-black/[0.04] active:bg-black/[0.07] md:min-h-9 dark:hover:bg-white/[0.06] dark:active:bg-white/[0.09]"
                      onClick={() => setEditing(id)}
                    >
                      <ItemContent className="shrink-0">
                        <ItemTitle>{option.title}</ItemTitle>
                      </ItemContent>
                      <ItemActions className="ms-auto min-w-0 gap-1">
                        <span
                          className={cn(
                            "min-w-0 truncate text-[15px] md:text-[12px]",
                            set
                              ? "font-medium text-(--liquid-blue)"
                              : "text-muted-foreground"
                          )}
                        >
                          {set
                            ? filterLabel(option, values.get(id))
                            : t.notSet}
                        </span>
                        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground/70 rtl:rotate-180" />
                      </ItemActions>
                    </Item>
                    {set && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={
                          t.removeFilter
                        }
                        className="text-muted-foreground"
                        onClick={() =>
                          table.getColumn(id)?.setFilterValue(undefined)
                        }
                      >
                        <XIcon />
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={count === 0}
                onClick={() => table.resetColumnFilters(true)}
              >
                {t.clearFilters}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onSearch()
                  setOpen(false)
                }}
              >
                <SearchIcon />
                {t.search}
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}

/**
 * 工具栏：左侧「筛选」和「查询」，右侧额外按钮、刷新、显示列。
 * 筛选只改草稿（列头漏斗和筛选面板都是），点「查询」才交给页面发请求。
 */
export function DataTableToolbar<TData extends RowData>({
  table,
  draftFilters,
  filterOptions = {},
  onSearch,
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
  extraBars?: React.ReactNode
  refresh?: () => void
  loading?: boolean
  view?: TableView
  showViewToggle?: boolean
  onViewChange?: (view: TableView) => void
}) {
  "use no memo"
  const t = useDataTableMessages()
  const searchLabel = t.search
  const refreshLabel = t.refresh
  const options = filterOptions as Record<string, DataFilterOption | undefined>
  const hasFilters = Object.values(options).some(Boolean)

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasFilters && (
        <div className="flex items-center gap-2">
          <DataTableFilterPanel
            table={table}
            draftFilters={draftFilters}
            options={options}
            onSearch={onSearch}
          />
          <Button size="sm" aria-label={searchLabel} onClick={onSearch}>
            <SearchIcon />
            <span className="hidden sm:inline">{searchLabel}</span>
          </Button>
        </div>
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
                  aria-label={view === "grid" ? t.gridView : t.listView}
                >
                  {view === "grid" ? <LayoutGridIcon /> : <ListIcon />}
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
