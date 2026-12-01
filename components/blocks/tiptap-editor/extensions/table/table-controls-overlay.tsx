"use client"

import * as React from "react"
import {
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpToLine,
  GripHorizontal,
  Trash2,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"

/** A rect relative to the overlay's host element (see table-controls.ts). */
export interface RelativeRect {
  left: number
  top: number
  width: number
  height: number
}

export interface TableGripGeometry {
  tableBox: RelativeRect
  rows: RelativeRect[]
  cols: RelativeRect[]
  /** The cell the grips belong to — only ITS row/column get a grip. */
  activeRow: number | null
  activeCol: number | null
  /** The `.tableWrapper`'s visible box — grips are clamped inside it so they
   *  never float over content a horizontally-scrolled table has clipped. */
  clip: RelativeRect
  /** True when this table sits inside another table's cell. Its left-edge
   *  controls (resize strip + row grip) are then suppressed so they don't sit
   *  between the nested table and the block drag handle — crossing those
   *  `pointer-events:auto` overlay elements (which live outside the editor DOM)
   *  fires the editor's `mouseleave` and makes the drag handle vanish before it
   *  can be grabbed. Row/column ops stay available via the toolbar table menu
   *  and the top column grips. */
  nested: boolean
}

export interface TableGripActions {
  /** Anchor the selection on this single cell (row/col are logical indices),
   *  so the row/column commands act relative to IT. */
  selectCell: (row: number, col: number) => void
  addRowBefore: () => void
  addRowAfter: () => void
  deleteRow: () => void
  addColumnBefore: () => void
  addColumnAfter: () => void
  deleteColumn: () => void
  /** Left-edge resize lifecycle: flag on/off (suppresses hover-hide), live
   *  DOM preview per move, one real dispatch at drag end. */
  setResizing: (active: boolean) => void
  previewFirstColumn: (width: number) => void
  resizeFirstColumn: (width: number) => void
}

const GRIP_SIZE = 14
/** Matches the Table extension's cellMinWidth. */
const MIN_COL_WIDTH = 25

/**
 * Combined table cell grip: a single handle at the top-center of the current
 * cell's upper border. Clicking it opens a dropdown with both row and column
 * operations (add/delete row/column).
 *
 * A vertical strip on the table's LEFT border resizes the first column
 * (prosemirror-tables' own columnResizing only puts handles on right edges,
 * so the table's left edge has no native handle).
 */
export function TableGripOverlay({
  geometry,
  actions,
  messages: m,
  onActiveChange,
}: {
  geometry: TableGripGeometry
  actions: TableGripActions
  messages: TiptapEditorMessages
  /** Told whenever a grip's menu opens/closes, so the plugin view can keep
   *  the overlay attached while a menu is open even if the pointer leaves
   *  the table (e.g. to click a menu item). */
  onActiveChange: (open: boolean) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [resizing, setResizing] = React.useState(false)

  React.useEffect(() => {
    onActiveChange(open)
  }, [open, onActiveChange])

  const startEdgeResize = (event: React.PointerEvent<HTMLDivElement>) => {
    const startWidth = geometry.cols[0]?.width
    if (!startWidth) return
    event.preventDefault()
    const startX = event.clientX
    const el = event.currentTarget
    el.setPointerCapture(event.pointerId)
    actions.setResizing(true)
    setResizing(true)
    let latest = startWidth
    const onMove = (ev: PointerEvent) => {
      // Pulling the edge LEFT widens the first column (the table is
      // left-anchored, so growth shows on the right).
      latest = Math.max(
        MIN_COL_WIDTH,
        Math.round(startWidth + (startX - ev.clientX)),
      )
      actions.previewFirstColumn(latest)
    }
    const onUp = () => {
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerup", onUp)
      el.removeEventListener("pointercancel", onUp)
      actions.resizeFirstColumn(latest)
      actions.setResizing(false)
      setResizing(false)
    }
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerup", onUp)
    el.addEventListener("pointercancel", onUp)
  }

  const { tableBox, clip, nested } = geometry
  // A horizontally-scrolled table has its left border hidden under the
  // wrapper's clipped region. The resize strip anchors to that border.
  const leftEdgeVisible = tableBox.left >= clip.left - 1

  const row =
    geometry.activeRow !== null ? geometry.rows[geometry.activeRow] : undefined
  const col =
    geometry.activeCol !== null ? geometry.cols[geometry.activeCol] : undefined
  const rowIndex = geometry.activeRow ?? 0
  const colIndex = geometry.activeCol ?? 0

  return (
    <>
      {leftEdgeVisible && !nested && (
        <div
          aria-hidden
          className={cn(
            "tiptap-table-resize-edge",
            resizing && "tiptap-table-resize-edge-active",
          )}
          style={{
            left: tableBox.left - 3,
            top: tableBox.top,
            width: 7,
            height: tableBox.height,
          }}
          onPointerDown={startEdgeResize}
        />
      )}
      {/* 合并把手：位于单元格上方边界正中间 */}
      {!resizing && row && col && (
        <DropdownMenu
          open={open}
          onOpenChange={(v) => {
            if (v) actions.selectCell(rowIndex, colIndex)
            setOpen(v)
          }}
        >
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={m.tableRowHandle}
                title={m.tableRowHandle}
                className={cn(
                  "tiptap-table-grip",
                  open && "tiptap-table-grip-active",
                )}
                style={{
                  left: col.left + col.width / 2 - GRIP_SIZE / 2,
                  top: row.top - GRIP_SIZE / 2,
                  width: GRIP_SIZE,
                  height: GRIP_SIZE,
                }}
              >
                <GripHorizontal size={11} />
              </button>
            }
          />
          <DropdownMenuContent
            align="start"
            side="bottom"
            sideOffset={6}
            className="w-44"
          >
            <DropdownMenuItem onClick={() => actions.addRowBefore()}>
              <ArrowUpToLine />
              {m.addRowAbove}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.addRowAfter()}>
              <ArrowDownToLine />
              {m.addRowBelow}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => actions.addColumnBefore()}>
              <ArrowLeftToLine />
              {m.addColumnLeft}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.addColumnAfter()}>
              <ArrowRightToLine />
              {m.addColumnRight}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => actions.deleteRow()}
            >
              <Trash2 />
              {m.deleteRow}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => actions.deleteColumn()}
            >
              <Trash2 />
              {m.deleteColumn}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}
