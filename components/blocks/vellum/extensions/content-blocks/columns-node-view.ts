import type { NodeViewRenderer, NodeViewRendererProps } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"

import {
  clampCols,
  COLUMNS_DEFAULTS,
  columnsCssVars,
  columnsCustomColor,
  columnsVariantClass,
  MIN_COL_FR,
  normalizeWidths,
  type ResizableDevice,
  widthsAttrKey,
  widthsTemplate,
} from "./columns"

/** Which resizable device the current viewport renders, matching the CSS
 *  breakpoints in styles.css. Mobile (below 768px) has no ratios — it always
 *  renders equal tracks — so it returns `null` and no handles are drawn. */
function currentDevice(): ResizableDevice | null {
  if (typeof window === "undefined") return null
  if (window.matchMedia("(min-width: 1024px)").matches) return "desktop"
  if (window.matchMedia("(min-width: 768px)").matches) return "tablet"
  return null
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** How close (px) a pointer must be to a column boundary for a press on the
 *  gap to start a resize instead of a normal editor click. */
const RESIZE_HIT_PX = 6

interface Boundary {
  index: number
  /** X of the boundary centre, relative to the grid's border-box left. */
  x: number
}

/**
 * Vanilla ProseMirror node view for the {@link Columns} block. The grid
 * element is the *direct* contentDOM (a React NodeViewContent would nest an
 * extra wrapper that collapses the grid into a single cell). Block settings
 * are rendered by the shared drag-handle menu, including when this node is an
 * ancestor of the currently hovered child.
 *
 * On top of that it supports **column-edge resizing**. The visible drag bars
 * (`.vellum-col-resizer`) are painted over each inter-column gap but are
 * `pointer-events: none` — they must never sit in front of the content, or
 * they would block `elementFromPoint`, and the shared block drag-handle (which
 * appears in that same gap, to the left of columns 2…N) would vanish whenever
 * the pointer approached it. Instead the resize is driven by a `pointerdown`
 * on the grid itself, but only when the press lands on a bare gap within a few
 * px of a boundary. Dragging rewrites the width ratios for the *current* device
 * (desktop / tablet — never mobile) into the node's `widthsDesktop` /
 * `widthsTablet` attribute; ratios are fractions (each column's share of the
 * row) so they stay correct as the container resizes, and the static renderer
 * reads the same attributes.
 */
export function createColumnsNodeView(): NodeViewRenderer {
  return (props: NodeViewRendererProps) => {
    const { editor } = props
    const getPos = props.getPos as (() => number | undefined) | undefined
    let node = props.node

    const dom = document.createElement("div")
    dom.className = "group/columns relative"

    const grid = document.createElement("div")
    grid.setAttribute("data-content-type", "columns")
    // Editor-only floor on the grid's height, matched to one line of body text
    // (the grid inherits the editor's font-size, so 1.7em == the paragraph
    // line-height). This keeps a single-line columns row exactly as tall as a
    // normal paragraph — no extra gap before the next block — while still giving
    // the resize divider a full line to be grabbed on. Never affects taller
    // content or the static (published) render, which has no node view.
    grid.style.minHeight = "1.7em"
    dom.appendChild(grid)

    let handles: HTMLDivElement[] = []
    let dragging = false
    let rafId = 0

    const commitWidths = (device: ResizableDevice, widths: number[]) => {
      const pos = getPos?.()
      if (pos == null) return
      editor
        .chain()
        .command(({ tr }) => {
          tr.setNodeAttribute(pos, widthsAttrKey(device), widths)
          return true
        })
        .run()
    }

    /** Live column boundaries for the given device, read from the grid's
     *  resolved track sizes. `null` when the device isn't resizable, the grid
     *  isn't laid out, or the track list doesn't match the column count. */
    const readGeometry = (
      device: ResizableDevice,
    ): { tracks: number[]; boundaries: Boundary[] } | null => {
      const count = clampCols(node.attrs[device], COLUMNS_DEFAULTS[device])
      if (count < 2) return null
      if (grid.offsetWidth === 0) return null

      const cs = getComputedStyle(grid)
      const tracks = cs.gridTemplateColumns.split(" ").map(parseFloat)
      if (tracks.length !== count || tracks.some((n) => !Number.isFinite(n))) {
        return null
      }

      const gap = parseFloat(cs.columnGap) || 0
      const boundaries: Boundary[] = []
      const rtl = cs.direction === "rtl"
      // Tracks run from the inline start edge: the right one in RTL
      let acc = parseFloat(cs.paddingInlineStart) || 0
      for (let i = 0; i < count - 1; i++) {
        acc += tracks[i]
        const offset = acc + i * gap + gap / 2
        boundaries.push({ index: i, x: rtl ? grid.offsetWidth - offset : offset })
      }
      return { tracks, boundaries }
    }

    /** X of `event`, relative to the grid's border-box left. */
    const localX = (event: PointerEvent | MouseEvent): number =>
      event.clientX - grid.getBoundingClientRect().left

    const clearHandles = () => {
      handles.forEach((h) => h.remove())
      handles = []
    }

    const startDrag = (
      event: PointerEvent,
      tracks: number[],
      index: number,
      device: ResizableDevice,
    ) => {
      // We own this gesture — keep ProseMirror from starting a selection.
      event.preventDefault()
      event.stopPropagation()

      let widths = normalizeWidths(
        node.attrs[widthsAttrKey(device)],
        tracks.length,
      )
      if (!widths.length)
        widths = Array.from({ length: tracks.length }, () => 1)

      const startX = event.clientX
      const sign = getComputedStyle(grid).direction === "rtl" ? -1 : 1
      const pairPx = tracks[index] + tracks[index + 1]
      const pairFr = widths[index] + widths[index + 1]
      if (pairPx <= 0 || pairFr <= 0) return
      const frPerPx = pairFr / pairPx
      const working = widths.slice()

      dragging = true
      handles[index]?.setAttribute("data-dragging", "true")

      const onMove = (ev: PointerEvent) => {
        const dx = (ev.clientX - startX) * sign
        let wi = widths[index] + dx * frPerPx
        wi = Math.min(pairFr - MIN_COL_FR, Math.max(MIN_COL_FR, wi))
        working[index] = round2(wi)
        working[index + 1] = round2(pairFr - wi)
        // Inline template overrides the CSS var for smooth live preview.
        grid.style.gridTemplateColumns = widthsTemplate(working)
      }

      const cleanup = () => {
        document.removeEventListener("pointermove", onMove, true)
        document.removeEventListener("pointerup", onUp, true)
        document.removeEventListener("pointercancel", onUp, true)
      }

      let settled = false
      const onUp = () => {
        if (settled) return
        settled = true
        cleanup()
        handles[index]?.removeAttribute("data-dragging")
        dragging = false
        // Hand the final value to the matching `--tpl-*` custom property and
        // drop the inline override so there's no flash before the committed
        // attribute re-applies through `applyAttrs`.
        grid.style.setProperty(
          device === "desktop" ? "--tpl-d" : "--tpl-t",
          widthsTemplate(working),
        )
        grid.style.removeProperty("grid-template-columns")
        commitWidths(device, working)
      }

      // Capture-phase document listeners: once the drag starts, the pointer
      // slides over other nodes (paragraphs, cards) inside the contentEditable,
      // and ProseMirror stops propagation of those bubbling pointer events
      // before they reach `window`. Listening on `document` in the capture
      // phase runs `onMove`/`onUp` for every pointer event first — no matter
      // which element it targets — so the drag never loses the stream.
      document.addEventListener("pointermove", onMove, true)
      document.addEventListener("pointerup", onUp, true)
      document.addEventListener("pointercancel", onUp, true)
    }

    /** The boundary within {@link RESIZE_HIT_PX} of `event`, or null. Matching
     *  by x-proximity (not `target === grid`) is deliberate: a column's content
     *  fills nearly the whole track, so a press meant for the divider often
     *  lands a pixel or two onto the adjacent card rather than the bare gap. The
     *  radius stays small so ordinary clicks/drags well inside a column are
     *  never captured. This listener only ever sees events from within the grid
     *  subtree; the block drag-handle is portaled elsewhere, so its presses
     *  never reach here. */
    const boundaryNear = (
      event: PointerEvent | MouseEvent,
    ): Boundary | null => {
      const device = currentDevice()
      if (!device) return null
      const geo = readGeometry(device)
      if (!geo) return null
      const x = localX(event)
      return (
        geo.boundaries.find((b) => Math.abs(b.x - x) <= RESIZE_HIT_PX) ?? null
      )
    }

    const onGridPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || dragging) return
      const device = currentDevice()
      if (!device) return
      const geo = readGeometry(device)
      if (!geo) return
      const x = localX(event)
      const hit = geo.boundaries.find((b) => Math.abs(b.x - x) <= RESIZE_HIT_PX)
      if (!hit) return
      startDrag(event, geo.tracks, hit.index, device)
    }

    // Show the col-resize cursor when the pointer is near a boundary.
    const onGridPointerMove = (event: PointerEvent) => {
      if (dragging) return
      const next = boundaryNear(event) ? "col-resize" : ""
      if (grid.style.cursor !== next) grid.style.cursor = next
    }

    // Double-clicking a boundary resets that device's ratios to equal.
    const onGridDblClick = (event: MouseEvent) => {
      if (!boundaryNear(event)) return
      const device = currentDevice()
      if (!device) return
      event.preventDefault()
      event.stopPropagation()
      grid.style.removeProperty(device === "desktop" ? "--tpl-d" : "--tpl-t")
      grid.style.removeProperty("grid-template-columns")
      commitWidths(device, [])
    }

    const rebuildHandles = () => {
      if (dragging) return
      clearHandles()
      if (!editor.isEditable) return

      const device = currentDevice()
      if (!device) return
      const geo = readGeometry(device)
      if (!geo) return

      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0
      const width = Math.max(10, gap)
      geo.boundaries.forEach((b) => {
        const handle = document.createElement("div")
        handle.className = "vellum-col-resizer"
        handle.setAttribute("aria-hidden", "true")
        handle.style.left = `${grid.offsetLeft + b.x}px`
        handle.style.width = `${width}px`
        // The decoration lives next to the grid in the outer NodeView wrapper.
        // Size it from the contentDOM explicitly: the wrapper may be taller
        // than a short row because of editor decorations/selection geometry,
        // which previously made the divider extend into the empty area below.
        handle.style.top = `${grid.offsetTop}px`
        handle.style.height = `${grid.offsetHeight}px`
        dom.appendChild(handle)
        handles.push(handle)
      })
    }

    const scheduleRebuild = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        rafId = 0
        rebuildHandles()
      })
    }

    const applyAttrs = (n: PMNode) => {
      const vars = columnsCssVars(n.attrs)
      grid.style.setProperty("--cols-d", vars["--cols-d"])
      grid.style.setProperty("--cols-t", vars["--cols-t"])
      grid.style.setProperty("--cols-m", vars["--cols-m"])
      grid.style.setProperty("--row-gap", vars["--row-gap"])
      grid.style.setProperty("--col-gap", vars["--col-gap"])
      if (vars["--tpl-d"]) {
        grid.style.setProperty("--tpl-d", vars["--tpl-d"])
      } else {
        grid.style.removeProperty("--tpl-d")
      }
      if (vars["--tpl-t"]) {
        grid.style.setProperty("--tpl-t", vars["--tpl-t"])
      } else {
        grid.style.removeProperty("--tpl-t")
      }
      const color = columnsCustomColor(n.attrs)
      if (color) {
        grid.setAttribute("data-color", color)
      } else {
        grid.removeAttribute("data-color")
      }
      grid.style.setProperty(
        "background-color",
        color ? `color-mix(in oklch, ${color} 4%, transparent)` : "",
      )
      grid.className = `vellum-columns ${columnsVariantClass(n.attrs)}`.trim()
    }
    applyAttrs(node)

    grid.addEventListener("pointerdown", onGridPointerDown)
    grid.addEventListener("pointermove", onGridPointerMove)
    grid.addEventListener("dblclick", onGridDblClick)

    // Reposition handles when the grid's geometry changes (container resize,
    // breakpoint crossings, content reflow).
    const resizeObserver = new ResizeObserver(scheduleRebuild)
    resizeObserver.observe(grid)

    const desktopMq = window.matchMedia("(min-width: 1024px)")
    const tabletMq = window.matchMedia("(min-width: 768px)")
    desktopMq.addEventListener("change", scheduleRebuild)
    tabletMq.addEventListener("change", scheduleRebuild)

    scheduleRebuild()

    return {
      dom,
      contentDOM: grid,
      update(updatedNode) {
        if (updatedNode.type !== node.type) return false
        node = updatedNode
        applyAttrs(updatedNode)
        scheduleRebuild()
        return true
      },
      ignoreMutation: (mutation) => {
        // The live drag writes `grid-template-columns` / `cursor` (and
        // applyAttrs writes class / CSS vars) straight onto the grid, which is
        // the contentDOM. Those are our own presentational attribute writes —
        // if ProseMirror reacted to them it would redraw and detach this node
        // view mid-drag (leaving `getPos()` returning undefined). Ignore
        // attribute mutations on the grid; still observe content edits inside.
        if (mutation.type === "attributes" && mutation.target === grid) {
          return true
        }
        // Handles are non-content decorations living on `dom` (outside the grid
        // contentDOM) — never let their mutations invalidate the node view.
        return !grid.contains(mutation.target as Node)
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId)
        grid.removeEventListener("pointerdown", onGridPointerDown)
        grid.removeEventListener("pointermove", onGridPointerMove)
        grid.removeEventListener("dblclick", onGridDblClick)
        resizeObserver.disconnect()
        desktopMq.removeEventListener("change", scheduleRebuild)
        tabletMq.removeEventListener("change", scheduleRebuild)
        clearHandles()
      },
    }
  }
}
