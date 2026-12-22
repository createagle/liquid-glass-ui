"use client"

import * as React from "react"
import type {
  ColumnDef,
  ColumnSizingState,
  RowData,
} from "@tanstack/react-table"
import { cn } from "cn"

import { TableRow } from "@/components/ui/table"

import type { DataTableColumn, DataTableFeatures } from "./features"

/**
 * TanStack 会给每一列补上 `minSize: 20`，分不清是默认值还是调用方写的。去掉这个默认值：
 * 没写 `minSize` 的列，拖动下限按表头里的按钮实测（见 `getMinWidth`），免得按钮被挤到隔壁列上。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const COLUMN_DEFAULTS: Partial<ColumnDef<DataTableFeatures, any, any>> = {
  minSize: undefined,
}

/** 表头里至少给标题留出的宽度。 */
const MIN_TITLE_WIDTH = 28
const KEYBOARD_STEP = 10
const KEYBOARD_LARGE_STEP = 50

function getMaxSize<TData extends RowData>(column: DataTableColumn<TData>) {
  return column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER
}

/** `maxSize` 不大于 `size` 的列（勾选框、展开按钮、操作列）宽度锁定：不随表格放大，也不能拖动。 */
export function isLockedColumn<TData extends RowData>(
  column: DataTableColumn<TData>
) {
  return getMaxSize(column) <= (column.columnDef.size ?? 150)
}

/**
 * 按比例放大后会超过 `maxSize` 的列。它们停在 `maxSize`，多出来的宽度分给其余列，
 * 其余列可能因此也到顶，所以要反复算到没有新的列到顶为止。
 */
function findCappedColumns(
  available: number,
  columns: { id: string; size: number; max: number }[]
) {
  const capped: string[] = []
  let rest = columns
  let width = available
  while (rest.length > 0) {
    const total = rest.reduce((sum, column) => sum + column.size, 0)
    const over = rest.filter((column) => (column.size / total) * width > column.max)
    if (over.length === 0) break
    for (const column of over) {
      capped.push(column.id)
      width -= column.max
    }
    rest = rest.filter((column) => !over.includes(column))
  }
  return capped
}

/**
 * 哪些列已经放大到 `maxSize`。这取决于表格的实际宽度，只能量；其余列的宽度始终交给浏览器按百分比分，
 * 所以缩放窗口时只在有列刚好到顶或离开上限的那一刻才重新渲染，没有列设 `maxSize` 时完全不量。
 */
export function useCappedColumns<TData extends RowData>(
  containerRef: React.RefObject<HTMLElement | null>,
  flexColumns: DataTableColumn<TData>[],
  fixedWidth: number,
  enabled: boolean
): ReadonlySet<string> {
  "use no memo"
  const [cappedKey, setCappedKey] = React.useState("[]")
  const hasLimit = flexColumns.some(
    (column) => getMaxSize(column) < Number.MAX_SAFE_INTEGER
  )
  const inputKey =
    enabled && hasLimit
      ? JSON.stringify([
          fixedWidth,
          flexColumns.map((column) => ({
            id: column.id,
            size: column.getSize(),
            max: getMaxSize(column),
          })),
        ])
      : null

  React.useLayoutEffect(() => {
    const box = containerRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )
    if (!inputKey || !box) return
    const [fixed, columns] = JSON.parse(inputKey) as [
      number,
      { id: string; size: number; max: number }[],
    ]
    const measure = () =>
      setCappedKey(
        JSON.stringify(findCappedColumns(box.clientWidth - fixed, columns))
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [containerRef, inputKey])

  return new Set(inputKey ? (JSON.parse(cappedKey) as string[]) : [])
}

/** 没写 `minSize` 时的最窄宽度：表头的内边距、按钮，加上一小截标题。 */
function getMinWidth(head: HTMLElement) {
  const bar = head.querySelector<HTMLElement>(
    '[data-slot="data-table-column-header"]'
  )
  const style = getComputedStyle(head)
  let width =
    parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + MIN_TITLE_WIDTH
  if (!bar) return width
  const gap = parseFloat(getComputedStyle(bar).columnGap) || 0
  for (const child of bar.children) {
    if (child instanceof HTMLElement && child.dataset.slot !== "data-table-column-title") {
      width += child.offsetWidth + gap
    }
  }
  return Math.ceil(width)
}

/**
 * 列头边缘的拖动手柄。右固定列的外侧贴着表格边缘不会动，手柄放在内侧，方向相反。
 * 双击或按 Enter 恢复默认宽度；← → 每次 10px，按住 Shift 为 50px；Home / End 到最窄 / 最宽。
 */
export function ColumnResizeHandle<TData extends RowData>({
  column,
  label,
  width,
  onStart,
  onResize,
  onEnd,
  onReset,
}: {
  column: DataTableColumn<TData>
  label: string
  /** 已确定的像素宽度；还在按比例分配时为 `null`，聚焦时再量。 */
  width: number | null
  /** 把各列此刻的宽度记成像素值，返回这一列的宽度。 */
  onStart: () => number
  onResize: (width: number) => void
  /** `commit` 为 `false` 时放弃这次拖动。 */
  onEnd: (commit: boolean) => void
  onReset: () => void
}) {
  "use no memo"
  const [resizing, setResizing] = React.useState(false)
  const [measured, setMeasured] = React.useState<number | null>(null)
  const dragRef = React.useRef<{
    x: number
    sign: 1 | -1
    width: number
    min: number
    max: number
    moved: boolean
  } | null>(null)
  const anchoredEnd = column.getIsPinned() === "end"

  const limitsOf = (handle: HTMLElement, current: number) => {
    const head = handle.closest("th")
    const min =
      column.columnDef.minSize ??
      // 本来就比表头按钮还窄的列，不能一碰就跳宽。
      Math.min(head ? getMinWidth(head) : 0, current)
    return { min, max: Math.max(min, getMaxSize(column)) }
  }
  const signOf = (handle: HTMLElement): 1 | -1 =>
    (getComputedStyle(handle).direction === "rtl") === anchoredEnd ? 1 : -1

  const finishDrag = (commit: boolean) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.moved) return
    setResizing(false)
    onEnd(commit)
  }

  // 拖动途中手柄被卸载（窗口变窄换成卡片视图、列被隐藏）时收不到松手事件，放弃这次拖动。
  const finishDragRef = React.useRef(finishDrag)
  React.useEffect(() => {
    finishDragRef.current = finishDrag
  })
  React.useEffect(() => () => finishDragRef.current(false), [])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const { key, currentTarget } = event
    if (key === "Escape" && dragRef.current?.moved) {
      event.preventDefault()
      event.stopPropagation()
      finishDrag(false)
      return
    }
    if (dragRef.current) return
    if (key === "Enter") {
      event.preventDefault()
      onReset()
      return
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return
    event.preventDefault()
    const current = onStart()
    const { min, max } = limitsOf(currentTarget, current)
    let next = current
    if (key === "Home") next = min
    else if (key === "End") next = max < Number.MAX_SAFE_INTEGER ? max : current
    else {
      const step = event.shiftKey ? KEYBOARD_LARGE_STEP : KEYBOARD_STEP
      next += (key === "ArrowRight" ? step : -step) * signOf(currentTarget)
    }
    next = Math.min(max, Math.max(min, next))
    if (next !== current) onResize(next)
    onEnd(next !== current)
  }

  const maxSize = getMaxSize(column)

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width ?? measured ?? column.getSize())}
      aria-valuemin={column.columnDef.minSize ?? 0}
      aria-valuemax={maxSize < Number.MAX_SAFE_INTEGER ? maxSize : undefined}
      data-slot="data-table-resize-handle"
      data-resizing={resizing || undefined}
      onFocus={(event) => {
        const head = event.currentTarget.closest("th")
        if (head) setMeasured(head.getBoundingClientRect().width)
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        // 不让浏览器选中文字；双击仍会触发。
        event.preventDefault()
        // 拖动时按 Esc 取消，按键要能传到这里。
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = {
          x: event.clientX,
          sign: signOf(event.currentTarget),
          width: 0,
          min: 0,
          max: 0,
          moved: false,
        }
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current
        if (!drag) return
        const offset = (event.clientX - drag.x) * drag.sign
        if (!drag.moved) {
          if (offset === 0) return
          drag.moved = true
          drag.width = onStart()
          Object.assign(drag, limitsOf(event.currentTarget, drag.width))
          setResizing(true)
        }
        onResize(
          Math.round(Math.min(drag.max, Math.max(drag.min, drag.width + offset)))
        )
      }}
      onPointerUp={() => finishDrag(true)}
      onPointerCancel={() => finishDrag(false)}
      onKeyDown={handleKeyDown}
      onDoubleClick={onReset}
      className={cn(
        "group/resize absolute inset-y-0 z-[1] w-2.5 cursor-col-resize touch-none outline-hidden select-none pointer-coarse:w-4",
        anchoredEnd ? "start-0" : "end-0"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-2 w-px rounded-full bg-black/[0.16] opacity-0 transition-[opacity,background-color] duration-150 md:inset-y-1.5 dark:bg-white/[0.22]",
          "group-hover/thead:opacity-100 pointer-coarse:opacity-100",
          "group-hover/resize:w-0.5 group-hover/resize:bg-(--liquid-blue)/85",
          "group-focus-visible/resize:w-0.5 group-focus-visible/resize:bg-(--liquid-blue) group-focus-visible/resize:opacity-100",
          "group-data-resizing/resize:w-0.5 group-data-resizing/resize:bg-(--liquid-blue) group-data-resizing/resize:opacity-100",
          anchoredEnd ? "start-0" : "end-0"
        )}
      />
    </div>
  )
}

/** 所有列都是固定宽度、加起来又不够宽时，多出来的宽度落在这一格里（右固定列之前）。 */
export function FillerCell() {
  return <td aria-hidden="true" data-slot="data-table-filler" className="p-0" />
}

/**
 * 在合计行里给空白列补一格。调用方的单元格可以用 `colSpan` 跨列：
 * 空白列正好落在某格中间时，把那一格多跨一列。
 */
export function insertSummaryFiller(
  node: React.ReactNode,
  index: number
): React.ReactNode {
  return React.Children.map(node, (child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return child
    if (child.type === React.Fragment) {
      return insertSummaryFiller(child.props.children, index)
    }
    if (child.type !== TableRow) return child
    const cells: React.ReactNode[] = []
    const filler = <FillerCell key="__filler" />
    let offset = 0
    let inserted = false
    for (const cell of React.Children.toArray(child.props.children)) {
      if (!React.isValidElement<{ colSpan?: number }>(cell)) {
        cells.push(cell)
        continue
      }
      const span = cell.props.colSpan ?? 1
      if (!inserted && offset === index) {
        cells.push(filler)
        inserted = true
      }
      if (!inserted && offset + span > index) {
        cells.push(React.cloneElement(cell, { colSpan: span + 1 }))
        inserted = true
      } else {
        cells.push(cell)
      }
      offset += span
    }
    if (!inserted && offset === index) cells.push(filler)
    return React.cloneElement(child, undefined, ...cells)
  })
}

/** 各列此刻的宽度，取整后总和不超过原来的总和，免得多出 1px 的横向滚动条。 */
export function floorWidths(widths: { id: string; width: number }[]) {
  const result: ColumnSizingState = {}
  let edge = 0
  for (const { id, width } of widths) {
    // 量出来的 120 可能是 119.9999。
    const start = Math.floor(edge + 0.01)
    edge += width
    result[id] = Math.floor(edge + 0.01) - start
  }
  return result
}
