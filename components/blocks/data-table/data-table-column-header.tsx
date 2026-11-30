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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { DataTableFilter } from "./data-table-filter"
import type { DataFilterOption, DataTableHeader } from "./features"
import { useDataTableMessages } from "./messages"

const headerActionClassName =
  "shrink-0 text-muted-foreground/70 hover:text-foreground"
const headerActionActiveClassName =
  "text-(--apple-blue) hover:text-(--apple-blue)"

/** 列头：标题，外加这一列能用的筛选和排序按钮。生效时按钮染成强调色。 */
export function DataTableColumnHeader<TData extends RowData>({
  header,
  filterOption,
}: {
  header: DataTableHeader<TData>
  filterOption?: DataFilterOption
}) {
  "use no memo"
  const { local, provider } = useDataTableMessages()
  const column = header.column
  const sorted = column.getIsSorted()
  const SortIcon =
    sorted === "desc"
      ? ArrowDownIcon
      : sorted === "asc"
        ? ArrowUpIcon
        : ChevronsUpDownIcon

  const filterLabel = local?.filter ?? provider?.filter ?? "Filter"
  const sortLabel = local?.sort ?? provider?.sort ?? "Sort"

  return (
    <div className="flex min-w-0 items-center gap-0.5">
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
                  sorted && headerActionActiveClassName
                )}
              />
            }
          >
            <SortIcon className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="md:min-w-36" title={sortLabel}>
            <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
              <ArrowUpIcon />
              {local?.asc ?? provider?.asc ?? "Ascending"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
              <ArrowDownIcon />
              {local?.desc ?? provider?.desc ?? "Descending"}
            </DropdownMenuItem>
            {sorted && (
              <DropdownMenuItem onClick={() => column.clearSorting()}>
                <XIcon />
                {local?.clearSort ?? provider?.clearSort ?? "Clear sorting"}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
