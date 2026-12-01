import { Extension } from "@tiptap/core"
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { TableMap } from "@tiptap/pm/tables"
import type { EditorView } from "@tiptap/pm/view"

/** Matches the Table extension's cellMinWidth default. */
const MIN_COL_WIDTH = 25

/** Used when a column's rendered width can't be read from the DOM (e.g. a
 *  column freshly inserted into an already-frozen table). */
const FALLBACK_COL_WIDTH = 150

/**
 * Reads the first row's rendered cell widths. appendTransaction runs before
 * the view re-renders, so the DOM still shows the previous doc — trusted only
 * when the cell count matches (true for the main case: a resize drag just
 * ended, where only attrs changed).
 */
function firstRowDomWidths(
  view: EditorView,
  tablePos: number,
  cellCount: number,
): number[] | null {
  const dom = view.nodeDOM(tablePos)
  if (!(dom instanceof HTMLElement)) return null
  const tableEl =
    dom instanceof HTMLTableElement ? dom : dom.querySelector("table")
  const cells = tableEl?.rows?.[0]?.cells
  if (!cells || cells.length !== cellCount) return null
  return Array.from(cells, (cell) => cell.offsetWidth)
}

/**
 * Freezes every remaining auto-width column the moment any column in a table
 * gets a fixed width. prosemirror-tables only gives the table itself a fixed
 * `width` when ALL columns are fixed — with a partial mix it keeps CSS
 * `width: 100%` and lets the unfixed columns share the leftover, which is why
 * dragging one column used to move its siblings. After the freeze each column
 * is independent: dragging changes just that column, the table's total width
 * follows the sum, and `.tableWrapper` scrolls horizontally when the sum
 * outgrows the container. Untouched tables keep the proportional 100% fill.
 */
const TableColumnFreeze = Extension.create({
  name: "tableColumnFreeze",

  addProseMirrorPlugins() {
    const editor = this.editor
    return [
      new Plugin({
        key: new PluginKey("tableColumnFreeze"),
        appendTransaction: (transactions, _oldState, newState) => {
          if (!transactions.some((tr) => tr.docChanged)) return null
          let tr: typeof newState.tr | null = null

          newState.doc.descendants((table, tablePos) => {
            if (table.type.spec.tableRole !== "table") return true
            const firstRow = table.firstChild
            if (!firstRow) return false

            let fixed = 0
            let unfixed = 0
            firstRow.forEach((cell) => {
              if (cell.attrs.colwidth) fixed += 1
              else unfixed += 1
            })
            // Fully auto (untouched) or fully fixed (already frozen): no-op.
            if (fixed === 0 || unfixed === 0) return false

            const domWidths = firstRowDomWidths(
              editor.view,
              tablePos,
              firstRow.childCount,
            )
            let fixedTotal = 0
            let fixedCount = 0
            firstRow.forEach((cell) => {
              for (const w of cell.attrs.colwidth ?? []) {
                if (typeof w === "number" && w > 0) {
                  fixedTotal += w
                  fixedCount += 1
                }
              }
            })
            const fallback =
              fixedCount > 0
                ? Math.round(fixedTotal / fixedCount)
                : FALLBACK_COL_WIDTH

            // Target width for every column, resolved from the first row.
            const colWidths: number[] = []
            firstRow.forEach((cell, _offset, index) => {
              const span: number = cell.attrs.colspan ?? 1
              for (let j = 0; j < span; j += 1) {
                const own = cell.attrs.colwidth?.[j]
                colWidths.push(
                  typeof own === "number" && own > 0
                    ? own
                    : Math.max(
                        MIN_COL_WIDTH,
                        domWidths
                          ? Math.round(domWidths[index] / span)
                          : fallback,
                      ),
                )
              }
            })

            // Stamp colwidth onto every cell that lacks it (all rows, so the
            // widths survive first-row deletion), spanning cells included.
            const map = TableMap.get(table)
            for (let row = 0; row < map.height; row += 1) {
              for (let col = 0; col < map.width; col += 1) {
                const idx = row * map.width + col
                const rel = map.map[idx]
                // Skip rowspan/colspan continuations of an earlier cell.
                if (row > 0 && map.map[idx - map.width] === rel) continue
                if (col > 0 && map.map[idx - 1] === rel) continue
                const cellPos = tablePos + 1 + rel
                const cell = newState.doc.nodeAt(cellPos)
                if (!cell || cell.attrs.colwidth) continue
                const span: number = cell.attrs.colspan ?? 1
                const widths = Array.from(
                  { length: span },
                  (_, j) => colWidths[col + j] ?? FALLBACK_COL_WIDTH,
                )
                tr = tr ?? newState.tr
                tr.setNodeMarkup(cellPos, null, {
                  ...cell.attrs,
                  colwidth: widths,
                })
              }
            }
            return false
          })

          return tr
        },
      }),
    ]
  },
})

/**
 * Resizable table set, mirroring the reference block-editor configuration.
 * Cell chrome lives in styles.css so it follows the design tokens.
 * `renderWrapper` keeps the static renderer's output inside the same
 * `.tableWrapper` scroll container the editor node view provides, so wide
 * tables scroll horizontally instead of stretching the page.
 */
export const tableExtensions = [
  Table.configure({
    resizable: true,
    lastColumnResizable: true,
    allowTableNodeSelection: true,
    renderWrapper: true,
  }),
  TableRow,
  TableHeader,
  TableCell,
  TableColumnFreeze,
]
