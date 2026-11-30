"use client"

import type { PaginationState, RowData } from "@tanstack/react-table"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import type { DataTableInstance } from "./features"
import { useDataTableMessages } from "./messages"

export function DataTablePagination<TData extends RowData>({
  table,
  pagination,
  pageSizeOptions,
  selectedCount,
  showPageOptions = true,
}: {
  table: DataTableInstance<TData>
  pagination: PaginationState
  pageSizeOptions: readonly number[]
  /** 传了才显示「已选 N 项」，只在能勾选行的表里有意义。 */
  selectedCount?: number
  showPageOptions?: boolean
}) {
  "use no memo"
  const { local, provider } = useDataTableMessages()
  const { pageIndex, pageSize } = pagination
  const pageCount = Math.max(table.getPageCount(), 1)
  const sizes = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b)
  const sizeItems = Object.fromEntries(
    sizes.map((size) => [String(size), String(size)])
  )

  const totalText = local?.total ?? provider?.total ?? ((count: number) => `${count} total`)
  const selectedText = local?.selected ?? provider?.selected ?? ((count: number) => `${count} selected`)
  const rowsPerPageLabel = local?.rowsPerPage ?? provider?.rowsPerPage ?? "Rows per page"
  const pageText = local?.page ?? provider?.page ?? ((page: number, count: number) => `${page} / ${count}`)

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[15px] text-muted-foreground md:text-[13px]">
      <div className="flex items-center gap-3">
        <span className="tabular-nums">{totalText(table.getRowCount())}</span>
        {selectedCount !== undefined && (
          <span className="font-medium text-foreground tabular-nums">
            {selectedText(selectedCount)}
          </span>
        )}
      </div>

      {showPageOptions && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">{rowsPerPageLabel}</span>
            <Select
              items={sizeItems}
              value={String(pageSize)}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="w-[76px]" aria-label={rowsPerPageLabel}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top" title={rowsPerPageLabel}>
                {sizes.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <span className="tabular-nums">
            {pageText(pageIndex + 1, pageCount)}
          </span>

          {/* 翻页按钮合成一枚共享玻璃胶囊，与 macOS 27 分段控件一致 */}
          <ButtonGroup>
            <Button
              variant="ghost"
              size="icon-sm"
              className="max-lg:hidden"
              aria-label={local?.firstPage ?? provider?.firstPage ?? "First page"}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.setPageIndex(0)}
            >
              <ChevronsLeftIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={local?.previousPage ?? provider?.previousPage ?? "Previous page"}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={local?.nextPage ?? provider?.nextPage ?? "Next page"}
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRightIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="max-lg:hidden"
              aria-label={local?.lastPage ?? provider?.lastPage ?? "Last page"}
              disabled={!table.getCanNextPage()}
              onClick={() => table.setPageIndex(pageCount - 1)}
            >
              <ChevronsRightIcon />
            </Button>
          </ButtonGroup>
        </div>
      )}
    </div>
  )
}
