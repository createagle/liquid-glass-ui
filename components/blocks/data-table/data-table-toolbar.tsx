"use client"

import * as React from "react"
import type { ColumnFiltersState, RowData } from "@tanstack/react-table"
import { format } from "date-fns"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Columns3Icon,
  FunnelIcon,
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
  DropdownMenuLabel,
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
  const { local, provider } = useDataTableMessages()
  const columnsLabel = local?.columns ?? provider?.columns ?? "Columns"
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
  const { local, provider } = useDataTableMessages()
  const filterButtonLabel = local?.filter ?? provider?.filter ?? "Filter"
  const filterCountText =
    local?.filterCount ??
    provider?.filterCount ??
    ((n: number) => `${n} filters`)
  const backLabel = local?.back ?? provider?.back ?? "Back"
  const defaultFilterHints = {
    input: "Matches any record containing what you type.",
    select: "Only records matching the choice are shown.",
    dateRange: "Pick a start and end date; either end can be left open.",
  } as const
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<string | null>(null)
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
        if (!next) setEditing(null)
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
                  className="inline-flex h-8 w-fit shrink-0 cursor-pointer items-center gap-0.5 rounded-full pr-2 pl-0.5 text-[15px] leading-none font-medium text-(--apple-blue) transition-opacity outline-none focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40 active:opacity-60 md:-ml-1 md:size-6 md:justify-center md:p-0 md:hover:bg-black/[0.06] dark:md:hover:bg-white/[0.1]"
                >
                  <ChevronLeftIcon className="-ml-0.5 size-[18px] shrink-0 stroke-[2.25] md:ml-0 md:size-4" />
                  <span className="md:sr-only">{backLabel}</span>
                </button>
              }
            >
              <PopoverTitle>{editingOption.title}</PopoverTitle>
              <PopoverDescription>
                {editingOption.description ??
                  editingOption.placeholder ??
                  local?.filterHints?.[editingOption.type] ??
                  provider?.filterHints?.[editingOption.type] ??
                  defaultFilterHints[editingOption.type]}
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
                {local?.filterPanelTitle ?? provider?.filterPanelTitle ?? "Filters"}
              </PopoverTitle>
              <PopoverDescription>
                {local?.filterPanelDescription ??
                  provider?.filterPanelDescription ??
                  "Changes take effect when you tap Search."}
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
                      <ItemActions className="ml-auto min-w-0 gap-1">
                        <span
                          className={cn(
                            "min-w-0 truncate text-[15px] md:text-[12px]",
                            set
                              ? "font-medium text-(--apple-blue)"
                              : "text-muted-foreground"
                          )}
                        >
                          {set
                            ? filterLabel(option, values.get(id))
                            : (local?.notSet ?? provider?.notSet ?? "Not set")}
                        </span>
                        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground/70" />
                      </ItemActions>
                    </Item>
                    {set && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={
                          local?.removeFilter ?? provider?.removeFilter ?? "Remove filter"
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
                {local?.clearFilters ?? provider?.clearFilters ?? "Clear filters"}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  onSearch()
                  setOpen(false)
                }}
              >
                <SearchIcon />
                {local?.search ?? provider?.search ?? "Search"}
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
}: {
  table: DataTableInstance<TData>
  draftFilters: ColumnFiltersState
  filterOptions?: DataFilterOptions<TData>
  onSearch: () => void
  extraBars?: React.ReactNode
  refresh?: () => void
  loading?: boolean
}) {
  "use no memo"
  const { local, provider } = useDataTableMessages()
  const searchLabel = local?.search ?? provider?.search ?? "Search"
  const refreshLabel = local?.refresh ?? provider?.refresh ?? "Refresh"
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

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {extraBars}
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
