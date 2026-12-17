"use client"

import { flexRender, type RowData } from "@tanstack/react-table"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpDownIcon,
  FunnelIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { DataTableFilter } from "./data-table-filter"
import type { DataFilterOption, DataTableHeader } from "./features"
import { useDataTableMessages } from "./messages"

const headerActionClassName =
  "shrink-0 text-muted-foreground/70 hover:text-foreground"
const headerActionActiveClassName =
  "text-(--liquid-blue) hover:text-(--liquid-blue)"

/** 列头：标题，外加这一列能用的筛选和排序按钮。生效时按钮染成强调色。 */
export function DataTableColumnHeader<TData extends RowData>({
  header,
  filterOption,
  multiSorted = false,
  className,
}: {
  header: DataTableHeader<TData>
  filterOption?: DataFilterOption
  /** 有两列以上在排序：在排序按钮上标出这一列的优先级。 */
  multiSorted?: boolean
  className?: string
}) {
  "use no memo"
  const t = useDataTableMessages()
  const column = header.column
  const sorted = column.getIsSorted()
  const SortIcon =
    sorted === "desc"
      ? ArrowDownIcon
      : sorted === "asc"
        ? ArrowUpIcon
        : ChevronsUpDownIcon

  const showPriority = multiSorted && Boolean(sorted)
  const filterLabel = t.filter
  const sortLabel = t.sort

  return (
    <div className={cn("flex min-w-0 items-center gap-0.5", className)}>
      <span className="truncate">
        {flexRender(column.columnDef.header, header.getContext())}
      </span>

      {filterOption && column.getCanFilter() && (
        <DataTableFilter
          column={column}
          option={filterOption}
          trigger={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={filterLabel}
              className={cn(
                headerActionClassName,
                column.getIsFiltered() && headerActionActiveClassName
              )}
            >
              <FunnelIcon className="size-3.5" />
            </Button>
          }
        />
      )}

      {column.getCanSort() && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={sortLabel}
                className={cn(
                  headerActionClassName,
                  sorted && headerActionActiveClassName,
                  showPriority && "w-auto gap-0.5 px-1"
                )}
              />
            }
          >
            <SortIcon className="size-3.5" />
            {showPriority ? (
              <span dir="ltr" className="text-[10px] leading-none font-semibold tabular-nums">
                {column.getSortIndex() + 1}
              </span>
            ) : null}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="md:min-w-36" title={sortLabel}>
            {/* 多列排序：这里只改这一列，其他列的排序保留，先选的优先。 */}
            <DropdownMenuRadioGroup
              value={sorted || ""}
              onValueChange={(value) => column.toggleSorting(value === "desc", true)}
            >
              <DropdownMenuRadioItem value="asc" closeOnClick>
                <ArrowUpIcon />
                {t.asc}
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="desc" closeOnClick>
                <ArrowDownIcon />
                {t.desc}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            {sorted && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => column.clearSorting()}>
                  <XIcon />
                  {t.clearSort}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
