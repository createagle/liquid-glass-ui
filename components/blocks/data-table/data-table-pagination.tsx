"use client"

import type { PaginationState, RowData } from "@tanstack/react-table"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react"

import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SkeletonText } from "@/components/ui/skeleton"

import type { DataTableInstance } from "./features"
import { useDataTableMessages } from "./messages"

export function DataTablePagination<TData extends RowData>({
  table,
  pagination,
  pageSizeOptions,
  selectedCount,
  selectedInGrid = false,
  showPageOptions = true,
  loadingTotal = false,
}: {
  table: DataTableInstance<TData>
  pagination: PaginationState
  pageSizeOptions: readonly number[]
  /** 传了才显示「已选 N 项」，只在能勾选行的表里有意义。 */
  selectedCount?: number
  /** 网格视图的「全选」后面已显示已选数量：手机端这里不再重复。 */
  selectedInGrid?: boolean
  showPageOptions?: boolean
  /** 首次加载尚未拿到总数：总条数与页码画骨架条，不显示假的「0 条」「1 / 1」。 */
  loadingTotal?: boolean
}) {
  "use no memo"
  const t = useDataTableMessages()
  const { pageIndex, pageSize } = pagination
  const pageCount = Math.max(table.getPageCount(), 1)
  const sizes = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b)
  const sizeItems = Object.fromEntries(
    sizes.map((size) => [String(size), String(size)])
  )

  const totalText = t.total
  const selectedText = t.selected
  const rowsPerPageLabel = t.rowsPerPage
  const pageText = t.page

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[15px] text-muted-foreground md:text-[13px]">
      <div className="flex items-center gap-3">
        {loadingTotal ? (
          <SkeletonText className="w-[5em] shrink-0" />
        ) : (
          <span className="tabular-nums">{totalText(table.getRowCount())}</span>
        )}
        {selectedCount !== undefined && (
          <span
            className={cn(
              "font-medium text-foreground tabular-nums",
              selectedInGrid && "max-md:hidden"
            )}
          >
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

          {loadingTotal ? (
            <SkeletonText className="w-[3.5em] shrink-0" />
          ) : (
            <span className="tabular-nums">
              {pageText(pageIndex + 1, pageCount)}
            </span>
          )}

          {/* 翻页按钮合成一枚共享玻璃胶囊，与 macOS 27 分段控件一致 */}
          <ButtonGroup>
            <Button
              variant="ghost"
              size="icon-sm"
              className="max-lg:hidden"
              aria-label={t.firstPage}
              disabled={loadingTotal || !table.getCanPreviousPage()}
              onClick={() => table.setPageIndex(0)}
            >
              <ChevronsLeftIcon className="rtl:rotate-180" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.previousPage}
              disabled={loadingTotal || !table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeftIcon className="rtl:rotate-180" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.nextPage}
              disabled={loadingTotal || !table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRightIcon className="rtl:rotate-180" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="max-lg:hidden"
              aria-label={t.lastPage}
              disabled={loadingTotal || !table.getCanNextPage()}
              onClick={() => table.setPageIndex(pageCount - 1)}
            >
              <ChevronsRightIcon className="rtl:rotate-180" />
            </Button>
          </ButtonGroup>
        </div>
      )}
    </div>
  )
}
