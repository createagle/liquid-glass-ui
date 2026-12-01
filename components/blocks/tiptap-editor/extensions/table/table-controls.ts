import { Extension } from "@tiptap/core"
import type { Editor } from "@tiptap/core"
import { CellSelection, TableMap, cellAround } from "@tiptap/pm/tables"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import type { EditorView } from "@tiptap/pm/view"
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"

import type { TiptapEditorMessages } from "../../i18n"
import {
  TableGripOverlay,
  type RelativeRect,
  type TableGripActions,
  type TableGripGeometry,
} from "./table-controls-overlay"

export interface TableControlsOptions {
  /** Injected so control labels follow the editor locale. */
  getMessages: () => TiptapEditorMessages
}

/**
 * Notion-style on-table controls: hovering a table reveals a slim grip at the
 * head of every row/column. Clicking a grip selects that row/column (a
 * `CellSelection`, highlighted by the existing `.selectedCell` decoration)
 * and opens an actions dropdown anchored on it (delete, insert row/column —
 * a Drawer on mobile, via the shared DropdownMenu.
 *
 * Geometry/hover-tracking stays a vanilla ProseMirror plugin (it must watch
 * *any* table in the doc via mousemove, which isn't a node-view concern);
 * the grips + dropdown are a small React tree mounted with `createRoot` into
 * a dedicated overlay so Radix's popover/mobile-sheet logic works untouched.
 */
class TableControlsView {
  private overlay: HTMLDivElement
  private root: Root
  private table: HTMLTableElement | null = null
  private host: HTMLElement | null = null
  /** The hovered table's `.tableWrapper` — listened for horizontal scroll so
   *  grips track the cells when a wide table is scrolled. */
  private wrapper: HTMLElement | null = null
  private hideTimer: number | null = null
  /** True while a grip's dropdown/drawer is open — keeps the overlay mounted
   *  even if the pointer leaves the table to click a menu item. */
  private menuOpen = false
  /** True while the left-edge resize strip is being dragged. */
  private resizing = false
  /** Live DOM elements/baselines captured when a left-edge drag starts. */
  private edgePreview: {
    col: HTMLElement
    startTableWidth: number
    startColWidth: number
  } | null = null
  /** DOM row/column indices of the most recently hovered cell — the fallback
   *  for which grip pair to show when the selection isn't in this table. */
  private hoverCell: { row: number; col: number } | null = null

  constructor(
    private view: EditorView,
    private editor: Editor,
    private getMessages: () => TiptapEditorMessages,
  ) {
    this.overlay = document.createElement("div")
    this.overlay.className = "tiptap-table-controls"
    this.root = createRoot(this.overlay)
    this.onMove = this.onMove.bind(this)
    this.onLeave = this.onLeave.bind(this)
    this.onActiveChange = this.onActiveChange.bind(this)
    this.onWrapperScroll = this.onWrapperScroll.bind(this)
    this.onOverlayEnter = this.onOverlayEnter.bind(this)
    view.dom.addEventListener("mousemove", this.onMove)
    view.dom.addEventListener("mouseleave", this.onLeave)
    // The overlay sits OUTSIDE view.dom (see attach), so moving the pointer
    // from the table onto a grip fires view.dom's mouseleave — cancel the
    // pending hide on enter, and re-arm it when the pointer leaves the grip.
    this.overlay.addEventListener("mouseenter", this.onOverlayEnter)
    this.overlay.addEventListener("mouseleave", this.onLeave)
  }

  private onOverlayEnter() {
    if (this.hideTimer) {
      window.clearTimeout(this.hideTimer)
      this.hideTimer = null
    }
  }

  private onMove(event: MouseEvent) {
    if (!this.editor.isEditable || this.menuOpen || this.resizing) return
    const target = event.target as HTMLElement | null
    const cell =
      (target?.closest("td, th") as HTMLTableCellElement | null) ?? null
    const table = (cell?.closest("table") as HTMLTableElement | null) ?? null
    const hover = cell
      ? {
          row: (cell.parentElement as HTMLTableRowElement).rowIndex,
          col: cell.cellIndex,
        }
      : null
    if (table !== this.table) {
      this.hoverCell = hover
      this.attach(table)
    } else if (
      hover &&
      (hover.row !== this.hoverCell?.row || hover.col !== this.hoverCell?.col)
    ) {
      this.hoverCell = hover
      this.render()
    }
  }

  private onLeave() {
    if (this.menuOpen || this.resizing) return
    // Small delay so moving the cursor onto a grip doesn't detach mid-click.
    this.hideTimer = window.setTimeout(() => {
      if (!this.menuOpen) this.attach(null)
    }, 120)
  }

  private onActiveChange(open: boolean) {
    this.menuOpen = open
    if (!open) {
      // The pointer may already be off the table by the time a menu closes
      // (it was clicked from a Radix portal outside the editor DOM) — give
      // the same short grace period the normal hover-out path uses.
      this.hideTimer = window.setTimeout(() => {
        if (!this.menuOpen) this.attach(null)
      }, 120)
    }
  }

  private onWrapperScroll() {
    // Grip positions are computed from live cell rects; horizontal scrolling
    // of a wide table moves the cells without a doc update, so re-render.
    this.render()
  }

  private attach(table: HTMLTableElement | null) {
    if (this.hideTimer) {
      window.clearTimeout(this.hideTimer)
      this.hideTimer = null
    }
    if (table === this.table) return
    this.table = table
    this.wrapper?.removeEventListener("scroll", this.onWrapperScroll)
    this.wrapper = null
    if (!table) {
      this.overlay.remove()
      this.host = null
      this.hoverCell = null
      return
    }
    // The overlay must live OUTSIDE view.dom: ProseMirror reconciles
    // view.dom's children against the document on every view update and
    // silently prunes foreign nodes, so an overlay parked anywhere inside
    // it disappears almost immediately. view.dom's parent (the EditorContent
    // wrapper) is unmanaged and stable — host it there and position grips
    // from viewport rects relative to it.
    const host = this.view.dom.parentElement
    if (!host) return
    if (getComputedStyle(host).position === "static") {
      host.style.position = "relative"
    }
    this.wrapper = table.closest<HTMLElement>(".tableWrapper")
    this.wrapper?.addEventListener("scroll", this.onWrapperScroll, {
      passive: true,
    })
    this.host = host
    host.appendChild(this.overlay)
    this.render()
  }

  /** Resolve a DOM cell to a position pointing AT the cell (row-level, just
   *  before the cell node) — what `CellSelection.rowSelection`/`colSelection`
   *  anchor on. `posAtDOM(cell, 0)` lands INSIDE the cell, so lift it out
   *  with prosemirror-tables' own `cellAround`. */
  private cellPos(cell: Element) {
    const inside = this.view.posAtDOM(cell, 0)
    if (inside < 0) return null
    return cellAround(this.view.state.doc.resolve(inside))
  }

  /** Anchor the selection on a SINGLE cell. The grip's dropdown mixes row and
   *  column ops, so the selection must not span a whole row or column — the
   *  insert/delete commands read the selection's rect, and a full-row/column
   *  selection would make `addRowBefore/After` insert at the table's very
   *  top/bottom instead of around this cell. A single-cell CellSelection keeps
   *  every command anchored on the clicked cell (and still highlights it). */
  private selectCell(row: number, col: number) {
    const cell = this.table?.rows[row]?.cells[col]
    if (!cell) return
    const $cell = this.cellPos(cell)
    if (!$cell) return
    const selection = new CellSelection($cell)
    this.view.dispatch(this.view.state.tr.setSelection(selection))
  }

  /** While dragging: pure DOM preview (colgroup + table width), no
   *  transactions — mirrors how prosemirror-tables previews its own drags,
   *  keeping the undo history to exactly one step per resize. */
  private setResizing(active: boolean) {
    this.resizing = active
    if (active && this.table) {
      const col = this.table.querySelector<HTMLElement>(
        ":scope > colgroup > col",
      )
      this.edgePreview = col
        ? {
            col,
            startTableWidth: this.table.offsetWidth,
            startColWidth: this.table.rows[0]?.cells[0]?.offsetWidth ?? 0,
          }
        : null
    } else {
      this.edgePreview = null
      // The pointer may be anywhere once the drag ends — same grace-period
      // hide check the menu-close path uses.
      if (!active) {
        this.hideTimer = window.setTimeout(() => {
          if (!this.menuOpen && !this.resizing) this.attach(null)
        }, 600)
      }
    }
  }

  private previewFirstColumn(width: number) {
    const p = this.edgePreview
    const table = this.table
    if (!p || !table) return
    p.col.style.width = `${width}px`
    table.style.width = `${p.startTableWidth + (width - p.startColWidth)}px`
  }

  /** The single real dispatch at drag end: writes the first column's width
   *  into every cell of column 0 (TableColumnFreeze then fixes any remaining
   *  auto columns, same as a native right-edge drag). */
  private resizeFirstColumn(width: number) {
    const domCell = this.table?.rows[0]?.cells[0]
    if (!domCell) return
    const $cell = this.cellPos(domCell)
    if (!$cell) return
    const tableNode = $cell.node(-1)
    const tableStart = $cell.start(-1)
    const map = TableMap.get(tableNode)
    const tr = this.view.state.tr
    for (let row = 0; row < map.height; row += 1) {
      const idx = row * map.width
      const rel = map.map[idx]
      // Skip rowspan continuations of the cell above.
      if (row > 0 && map.map[idx - map.width] === rel) continue
      const pos = tableStart + rel
      const cell = this.view.state.doc.nodeAt(pos)
      if (!cell) continue
      const span: number = cell.attrs.colspan ?? 1
      const colwidth: number[] = cell.attrs.colwidth
        ? [...cell.attrs.colwidth]
        : new Array(span).fill(0)
      if (colwidth[0] === width) continue
      colwidth[0] = width
      tr.setNodeMarkup(pos, null, { ...cell.attrs, colwidth })
    }
    if (tr.docChanged) this.view.dispatch(tr)
  }

  private actions: TableGripActions = {
    selectCell: (row, col) => this.selectCell(row, col),
    // The grip already anchored the selection on the target cell, so the
    // standard commands act relative to it as-is.
    addRowBefore: () => this.editor.chain().focus().addRowBefore().run(),
    addRowAfter: () => this.editor.chain().focus().addRowAfter().run(),
    deleteRow: () => this.editor.chain().focus().deleteRow().run(),
    addColumnBefore: () => this.editor.chain().focus().addColumnBefore().run(),
    addColumnAfter: () => this.editor.chain().focus().addColumnAfter().run(),
    deleteColumn: () => this.editor.chain().focus().deleteColumn().run(),
    setResizing: (active) => this.setResizing(active),
    previewFirstColumn: (width) => this.previewFirstColumn(width),
    resizeFirstColumn: (width) => this.resizeFirstColumn(width),
  }

  /** The cell whose row/column get grips: the selection's cell when the
   *  selection sits in THIS table (so the pair stays pinned while a menu is
   *  open or after clicking into a cell), otherwise the hovered cell. */
  private activeCell(): { row: number; col: number } | null {
    const sel = this.view.state.selection
    const $cell =
      sel instanceof CellSelection ? sel.$anchorCell : cellAround(sel.$anchor)
    if ($cell) {
      const dom = this.view.nodeDOM($cell.before(-1))
      const tableEl =
        dom instanceof HTMLTableElement
          ? dom
          : dom instanceof HTMLElement
            ? dom.querySelector("table")
            : null
      if (tableEl === this.table) {
        const rect = TableMap.get($cell.node(-1)).findCell(
          $cell.pos - $cell.start(-1),
        )
        return { row: rect.top, col: rect.left }
      }
    }
    return this.hoverCell
  }

  private render() {
    const table = this.table
    const host = this.host
    if (!table || !host) return

    const hostRect = host.getBoundingClientRect()
    const rel = (r: DOMRect): RelativeRect => ({
      left: r.left - hostRect.left,
      top: r.top - hostRect.top,
      width: r.width,
      height: r.height,
    })

    const tableBox = rel(table.getBoundingClientRect())
    const rows = Array.from(table.rows).map((row) =>
      rel(row.getBoundingClientRect()),
    )
    const firstRow = table.rows[0]
    const cols = firstRow
      ? Array.from(firstRow.cells).map((cell) =>
          rel(cell.getBoundingClientRect()),
        )
      : []

    // The wrapper's client box: what a horizontally-scrolled table actually
    // shows — grips are clamped inside it (clientWidth excludes a scrollbar).
    const clipSource = this.wrapper ?? host
    const clipRect = clipSource.getBoundingClientRect()
    const clip: RelativeRect = {
      left: clipRect.left - hostRect.left,
      top: clipRect.top - hostRect.top,
      width: clipSource.clientWidth,
      height: clipSource.clientHeight,
    }

    const active = this.activeCell()
    const geometry: TableGripGeometry = {
      tableBox,
      rows,
      cols,
      clip,
      // A table sitting inside another table's cell: its left-edge resize strip
      // is suppressed so it doesn't block the block drag handle (see the
      // `nested` note on TableGripGeometry).
      nested: Boolean(table.closest("td, th")),
      activeRow:
        active && active.row >= 0 && active.row < rows.length
          ? active.row
          : null,
      activeCol:
        active && active.col >= 0 && active.col < cols.length
          ? active.col
          : null,
    }
    this.root.render(
      React.createElement(TableGripOverlay, {
        geometry,
        actions: this.actions,
        messages: this.getMessages(),
        onActiveChange: this.onActiveChange,
      }),
    )
  }

  update() {
    if (this.table) {
      // The table DOM may have been detached (deleted / replaced) by an edit.
      if (!this.table.isConnected) {
        this.attach(null)
        return
      }
      this.render()
    }
  }

  destroy() {
    this.view.dom.removeEventListener("mousemove", this.onMove)
    this.view.dom.removeEventListener("mouseleave", this.onLeave)
    this.wrapper?.removeEventListener("scroll", this.onWrapperScroll)
    if (this.hideTimer) window.clearTimeout(this.hideTimer)
    this.overlay.remove()
    // Deferred: unmounting synchronously here can land mid-render of the
    // outer React tree (e.g. Strict Mode's dev-mode mount/unmount/remount),
    // which React warns about ("unmount while already rendering"). Pushing
    // it to a fresh task lets the in-flight render finish first.
    const root = this.root
    setTimeout(() => root.unmount(), 0)
  }
}

export const TableControls = Extension.create<TableControlsOptions>({
  name: "tableControls",

  addOptions() {
    return {
      getMessages: () => {
        throw new Error("TableControls: getMessages option is required")
      },
    }
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const getMessages = this.options.getMessages
    return [
      new Plugin({
        key: new PluginKey("tableControls"),
        view: (view) => new TableControlsView(view, editor, getMessages),
      }),
    ]
  },
})
