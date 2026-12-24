import { mergeAttributes, Node, type JSONContent } from "@tiptap/core"

import type { VellumMessages } from "../../i18n"
import { createColumnsNodeView } from "./columns-node-view"
import {
  COLUMNS_GRID_CLASS,
  COLUMNS_VARIANT_CLASS,
  normalizeBlockColor,
  normalizeCardVariant,
} from "./icon"

export interface ColumnsOptions {
  /** Injected so the settings menu (device/gap/background labels) follows
   *  the editor locale. */
  getMessages: () => VellumMessages
}

export type ColumnsDevice = "desktop" | "tablet" | "mobile"

export interface InsertColumnsOptions {
  desktop?: number
  tablet?: number
  mobile?: number
  /** How many empty columns to seed; defaults to the desktop column count. */
  items?: number
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    columnsCommands: {
      setColumns: (options?: InsertColumnsOptions) => ReturnType
    }
  }
}

export const MIN_COLS_PER_ROW = 1
export const MAX_COLS_PER_ROW = 4

export const COLUMNS_DEFAULTS: Record<ColumnsDevice, number> = {
  desktop: 3,
  tablet: 2,
  mobile: 1,
}

/** Row/column gap: a px stepper clamped to this range, snapped to GAP_STEP. */
export const MIN_GAP = 0
export const MAX_GAP = 64
export const GAP_STEP = 8
export const DEFAULT_GAP = 16

/** Smallest fractional share a single column may be dragged down to, so a
 *  column never collapses to zero width. Fractions are relative (a column's
 *  share = its value / the row's total), so this is a floor on each track's
 *  `fr` value, not a pixel width. */
export const MIN_COL_FR = 0.2

/** Devices whose per-column width ratios are editable. Mobile is intentionally
 *  excluded — it (almost always) renders a single column, so a ratio is
 *  meaningless there; the phone layout always falls back to equal tracks. */
export type ResizableDevice = "desktop" | "tablet"

export function clampCols(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(MAX_COLS_PER_ROW, Math.max(MIN_COLS_PER_ROW, Math.round(n)))
}

export function clampGap(
  value: unknown,
  fallback: number = DEFAULT_GAP,
): number {
  const n = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  const bounded = Math.min(MAX_GAP, Math.max(MIN_GAP, n))
  return Math.round(bounded / GAP_STEP) * GAP_STEP
}

/** Attribute name holding the width ratios for a resizable device. */
export function widthsAttrKey(device: ResizableDevice): string {
  return device === "desktop" ? "widthsDesktop" : "widthsTablet"
}

/**
 * Parse a stored width-ratios value into a clean `number[]`, or `[]` when it
 * is absent, malformed, or its length no longer matches the device's current
 * column count (e.g. the user changed the per-device count after setting
 * ratios). An empty result means "fall back to equal tracks", so a stale or
 * mismatched ratio never breaks the grid. Accepts both a real array (set by
 * the drag handler) and a JSON string (round-tripped through a data attribute
 * by the static renderer's `parseHTML`).
 */
export function normalizeWidths(value: unknown, count: number): number[] {
  let raw: unknown = value
  if (typeof raw === "string") {
    if (!raw) return []
    try {
      raw = JSON.parse(raw)
    } catch {
      return []
    }
  }
  if (!Array.isArray(raw) || raw.length !== count) return []
  const nums = raw.map((n) => (typeof n === "number" ? n : Number(n)))
  if (nums.some((n) => !Number.isFinite(n) || n <= 0)) return []
  return nums
}

/** `grid-template-columns` track list for explicit ratios (each track keeps a
 *  `minmax(0, …)` min so content can't force overflow, mirroring the equal
 *  fallback in styles.css). Expects an already-validated non-empty array. */
export function widthsTemplate(widths: number[]): string {
  return widths.map((w) => `minmax(0, ${w}fr)`).join(" ")
}

/** Normalized ratios for both resizable devices, each validated against that
 *  device's clamped column count. Shared by the node view and the static
 *  renderer so editing and reading resolve identical tracks. */
export function columnsWidths(
  attrs: Record<string, unknown>,
): Record<ResizableDevice, number[]> {
  return {
    desktop: normalizeWidths(
      attrs.widthsDesktop,
      clampCols(attrs.desktop, COLUMNS_DEFAULTS.desktop),
    ),
    tablet: normalizeWidths(
      attrs.widthsTablet,
      clampCols(attrs.tablet, COLUMNS_DEFAULTS.tablet),
    ),
  }
}

/** The three per-device counts + row/column gap as CSS custom properties for
 *  `.vellum-columns` (consumed identically by the editor node view and the
 *  static renderer, so editing and reading always render the same grid).
 *  `--tpl-d`/`--tpl-t` hold an explicit track list when that device has custom
 *  ratios, and are empty otherwise — the CSS uses them as the overriding value
 *  of a `var(--tpl-x, repeat(…))` fallback, so no ratios means equal tracks. */
export function columnsCssVars(attrs: Record<string, unknown>): {
  "--cols-d": string
  "--cols-t": string
  "--cols-m": string
  "--row-gap": string
  "--col-gap": string
  "--tpl-d": string
  "--tpl-t": string
} {
  const widths = columnsWidths(attrs)
  return {
    "--cols-d": String(clampCols(attrs.desktop, COLUMNS_DEFAULTS.desktop)),
    "--cols-t": String(clampCols(attrs.tablet, COLUMNS_DEFAULTS.tablet)),
    "--cols-m": String(clampCols(attrs.mobile, COLUMNS_DEFAULTS.mobile)),
    "--row-gap": `${clampGap(attrs.rowGap)}px`,
    "--col-gap": `${clampGap(attrs.columnGap)}px`,
    "--tpl-d": widths.desktop.length ? widthsTemplate(widths.desktop) : "",
    "--tpl-t": widths.tablet.length ? widthsTemplate(widths.tablet) : "",
  }
}

/** Just the background-tint class for the current `variant` — shared by the
 *  editor node view's grid element and the static `renderHTML` div, which
 *  otherwise assemble their `.vellum-columns` class string differently (the
 *  node view keeps the outer vertical spacing on its own wrapper, not the grid,
 *  to make room for the hover-revealed settings button). */
export function columnsVariantClass(attrs: Record<string, unknown>): string {
  if (normalizeBlockColor(attrs.color)) {
    return "rounded-2xl p-4"
  }
  return COLUMNS_VARIANT_CLASS[normalizeCardVariant(attrs.variant)]
}

export function columnsCustomColor(attrs: Record<string, unknown>): string {
  return normalizeBlockColor(attrs.color)
}

export function columnsBackgroundStyle(attrs: Record<string, unknown>): string {
  const color = columnsCustomColor(attrs)
  return color
    ? `background-color:color-mix(in oklch, ${color} 4%, transparent)`
    : ""
}

function emptyColumnBlock(): JSONContent {
  return { type: "paragraph" }
}

/**
 * Responsive multi-column layout (分栏). Each column is a plain block (a bare
 * paragraph by default) — the columns node itself imposes no per-column
 * background or padding, so a column's look is entirely up to whatever block
 * the user puts there (a Card renders its own card look; a paragraph renders
 * as plain text). Columns flow into a CSS grid; how many columns show per row
 * is set *per device* (desktop / tablet / mobile) and stored on the node, so
 * the same content adapts across screen sizes. Block-level controls (column
 * counts per device, gaps, background, add column) live behind a single
 * hover-revealed settings button in the corner (columns-settings-menu.tsx) rather than a
 * permanently-visible bar — the shared block drag-handle can't reach this
 * node reliably (nested-target scoring always favors the deepest node, i.e.
 * a child card, over its columns parent). The vanilla node view
 * (columns-node-view) keeps the grid itself as the *direct* contentDOM; the
 * responsive grid is pure CSS (`COLUMNS_GRID_CLASS`), so the
 * static renderer needs no JS.
 */
export const Columns = Node.create<ColumnsOptions>({
  name: "columns",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,
  draggable: true,
  allowGapCursor: true,

  addOptions() {
    return {
      getMessages: () => {
        throw new Error("Columns: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      desktop: {
        default: COLUMNS_DEFAULTS.desktop,
        parseHTML: (element) => element.getAttribute("data-desktop"),
        renderHTML: () => ({}),
      },
      tablet: {
        default: COLUMNS_DEFAULTS.tablet,
        parseHTML: (element) => element.getAttribute("data-tablet"),
        renderHTML: () => ({}),
      },
      mobile: {
        default: COLUMNS_DEFAULTS.mobile,
        parseHTML: (element) => element.getAttribute("data-mobile"),
        renderHTML: () => ({}),
      },
      // Per-column width ratios for desktop / tablet. Stored as a JSON array in
      // a data attribute (round-tripped by `normalizeWidths`); the live editor
      // value is a real `number[]` set by the drag handler. Empty / mismatched
      // → equal tracks. Mobile has no ratios (always equal, one column).
      widthsDesktop: {
        default: [],
        parseHTML: (element) => element.getAttribute("data-widths-d"),
        renderHTML: () => ({}),
      },
      widthsTablet: {
        default: [],
        parseHTML: (element) => element.getAttribute("data-widths-t"),
        renderHTML: () => ({}),
      },
      rowGap: {
        default: DEFAULT_GAP,
        parseHTML: (element) => element.getAttribute("data-row-gap"),
        renderHTML: () => ({}),
      },
      columnGap: {
        default: DEFAULT_GAP,
        parseHTML: (element) => element.getAttribute("data-col-gap"),
        renderHTML: () => ({}),
      },
      variant: {
        default: "neutral",
        parseHTML: (element) => element.getAttribute("data-variant"),
        renderHTML: () => ({}),
      },
      color: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-color") ?? "",
        renderHTML: () => ({}),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-content-type="columns"]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const vars = columnsCssVars(node.attrs)
    const widths = columnsWidths(node.attrs)
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "columns",
        "data-desktop": vars["--cols-d"],
        "data-tablet": vars["--cols-t"],
        "data-mobile": vars["--cols-m"],
        "data-row-gap": String(clampGap(node.attrs.rowGap)),
        "data-col-gap": String(clampGap(node.attrs.columnGap)),
        "data-variant": normalizeCardVariant(node.attrs.variant),
        ...(widths.desktop.length
          ? { "data-widths-d": JSON.stringify(widths.desktop) }
          : {}),
        ...(widths.tablet.length
          ? { "data-widths-t": JSON.stringify(widths.tablet) }
          : {}),
        ...(columnsCustomColor(node.attrs)
          ? { "data-color": columnsCustomColor(node.attrs) }
          : {}),
        class:
          `${COLUMNS_GRID_CLASS} !mt-0 !mb-6 ${columnsVariantClass(node.attrs)}`.trim(),
        style: [
          `--cols-d:${vars["--cols-d"]};--cols-t:${vars["--cols-t"]};--cols-m:${vars["--cols-m"]};--row-gap:${vars["--row-gap"]};--col-gap:${vars["--col-gap"]}`,
          vars["--tpl-d"] ? `--tpl-d:${vars["--tpl-d"]}` : "",
          vars["--tpl-t"] ? `--tpl-t:${vars["--tpl-t"]}` : "",
          columnsBackgroundStyle(node.attrs),
        ]
          .filter(Boolean)
          .join(";"),
      }),
      0,
    ]
  },

  renderMarkdown(node, helpers) {
    return helpers.renderChildren(node.content ?? [], "\n\n")
  },

  addCommands() {
    return {
      setColumns:
        ({ desktop = 3, tablet = 2, mobile = 1, items } = {}) =>
        ({ commands }) => {
          const d = clampCols(desktop, COLUMNS_DEFAULTS.desktop)
          const count = Math.max(1, items ?? d)
          return commands.insertContent({
            type: this.name,
            attrs: {
              desktop: d,
              tablet: clampCols(tablet, COLUMNS_DEFAULTS.tablet),
              mobile: clampCols(mobile, COLUMNS_DEFAULTS.mobile),
            },
            content: Array.from({ length: count }, emptyColumnBlock),
          })
        },
    }
  },

  addNodeView() {
    return createColumnsNodeView()
  },
})
