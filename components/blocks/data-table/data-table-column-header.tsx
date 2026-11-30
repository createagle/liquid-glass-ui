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
  const messages = useDataTableMessages()
  const column = header.column
  const sorted = column.getIsSorted()
  const SortIcon =
    sorted === "desc"
      ? ArrowDownIcon
      : sorted === "asc"
        ? ArrowUpIcon
        : ChevronsUpDownIcon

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
              aria-label={messages.filter}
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
                aria-label={messages.sort}
                className={cn(
                  headerActionClassName,
                  sorted && headerActionActiveClassName
                )}
              />
            }
          >
            <SortIcon className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="md:min-w-36" title={messages.sort}>
            <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
              <ArrowUpIcon />
              {messages.asc}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
              <ArrowDownIcon />
              {messages.desc}
            </DropdownMenuItem>
            {sorted && (
              <DropdownMenuItem onClick={() => column.clearSorting()}>
                <XIcon />
                {messages.clearSort}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
