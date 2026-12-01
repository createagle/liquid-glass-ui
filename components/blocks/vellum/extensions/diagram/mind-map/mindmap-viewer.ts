import { openImageFullscreen } from "../../../media/fullscreen"

import {
  FORMULA_GAP,
  createFormulaContent,
  createNoteTooltip,
  fixOuterFrameScrollOffset,
  loadMindMapViewerCore,
  parseMindMapData,
  themeConfigFromTokens,
  type CustomNodeContentEl,
  type MindMapInstance,
  type MindMapNode,
} from "./mindmap-shared"

/** Breathing room between the fitted content and the viewer's edges. */
const FIT_PADDING = 24
const MIN_VIEWER_SCALE = 0.3
const MAX_VIEWER_SCALE = 4

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Center the rendered tree's bounding box in the viewer (scaling down if it
 * doesn't fit) — what the library's view.fit() is for, reimplemented here
 * because fit() mixes svg.js rbox() (page coordinates, includes scroll)
 * with a cached getBoundingClientRect (viewport coordinates), which breaks
 * once the container sits in a scrolled page. Measuring both boxes with
 * getBoundingClientRect keeps everything in viewport coordinates, so the
 * scroll offset cancels out of the delta.
 */
function fitViewerContent(
  instance: MindMapInstance,
  el: HTMLElement,
  /** Updated with the container size this fit was computed against. */
  lastFitSize: { width: number; height: number },
) {
  const drawEl = instance.draw.node
  const containerRect = el.getBoundingClientRect()
  const contentRect = drawEl.getBoundingClientRect()
  if (
    !containerRect.width ||
    !containerRect.height ||
    !contentRect.width ||
    !contentRect.height
  ) {
    return
  }
  lastFitSize.width = containerRect.width
  lastFitSize.height = containerRect.height

  // The measured box includes the current view scale — divide it out so the
  // target scale is absolute, not relative to whatever a previous fit set
  // (compounding relative scales shrinks the map a bit more on every refit,
  // and a fullscreen round-trip would come back smaller than it left).
  const currentScale = instance.draw.transform().scaleX || 1
  const availWidth = Math.max(containerRect.width - FIT_PADDING * 2, 50)
  const availHeight = Math.max(containerRect.height - FIT_PADDING * 2, 50)
  const scale = Math.min(
    1,
    (availWidth * currentScale) / contentRect.width,
    (availHeight * currentScale) / contentRect.height,
  )
  if (Math.abs(scale - currentScale) > 0.001) instance.view.setScale(scale)

  // setScale applies the SVG transform synchronously, so re-measuring here
  // sees the scaled box.
  const scaledRect = drawEl.getBoundingClientRect()
  instance.view.translateXY(
    containerRect.left +
      (containerRect.width - scaledRect.width) / 2 -
      scaledRect.left,
    containerRect.top +
      (containerRect.height - scaledRect.height) / 2 -
      scaledRect.top,
  )
}

function hasVisibleContent(instance: MindMapInstance, el: HTMLElement) {
  const containerRect = el.getBoundingClientRect()
  const contentRect = instance.draw.node.getBoundingClientRect()
  if (
    !containerRect.width ||
    !containerRect.height ||
    !contentRect.width ||
    !contentRect.height
  ) {
    return true
  }

  const overlapWidth =
    Math.min(containerRect.right, contentRect.right) -
    Math.max(containerRect.left, contentRect.left)
  const overlapHeight =
    Math.min(containerRect.bottom, contentRect.bottom) -
    Math.max(containerRect.top, contentRect.top)

  return overlapWidth > 8 && overlapHeight > 8
}

function normalizeWheelDelta(event: WheelEvent, el: HTMLElement) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * 16
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    return event.deltaY * Math.max(el.clientHeight, 1)
  }
  return event.deltaY
}

function handleViewerWheel(
  instance: MindMapInstance | null,
  event: WheelEvent,
  el: HTMLElement,
  lastFitSize: { width: number; height: number },
) {
  if (!instance) return

  const currentScale = instance.draw.transform().scaleX || 1
  const delta = normalizeWheelDelta(event, el)
  if (!Number.isFinite(delta) || delta === 0) return

  const nextScale = clamp(
    currentScale * Math.exp(-delta * 0.0015),
    MIN_VIEWER_SCALE,
    MAX_VIEWER_SCALE,
  )
  if (Math.abs(nextScale - currentScale) < 0.001) return

  // Do not use simple-mind-map's mouse-position based wheel zoom here. It
  // converts client coordinates through a cached element rect, which can be
  // stale in a scrolled React page and occasionally sends the view off-screen.
  instance.view.setScale(nextScale, el.clientWidth / 2, el.clientHeight / 2)

  requestAnimationFrame(() => {
    if (!hasVisibleContent(instance, el)) {
      fitViewerContent(instance, el, lastFitSize)
    }
  })
}

/**
 * Mounts a live, read-only simple-mind-map instance into `container` from a
 * diagram node's stored `data` JSON — used wherever a mind map is displayed
 * outside the editing dialog (the collapsed editor node view, the static
 * content renderer) so expand/collapse and note hover/click keep working
 * instead of being frozen into the cached SVG snapshot.
 *
 * `readonly: true` disables editing-only interactions (node selection
 * highlighting, history) but does *not* gate node expand/collapse or
 * canvas pan/zoom (verified against KeyCommand.js/View.js/Event.js — none
 * of those check `opt.readonly`), and no Drag/Select/KeyboardNavigation
 * plugins are registered here at all, so there's nothing to drag or select.
 *
 * Mounts into a fresh child div rather than `container` directly: this
 * function awaits a dynamic import before constructing anything, and
 * React 18 Strict Mode's effect-mount/cleanup/mount-again dance in dev can
 * leave two calls racing against the same container — since the library's
 * own destroy() clears its whole root element, whichever finishes first
 * would wipe out the other. Each call owning a private child element makes
 * that race harmless: cleanup only ever removes its own subtree.
 *
 * Returns a cleanup function, or null if `data` didn't contain a usable tree
 * (caller should keep showing the cached SVG in that case).
 */
/** Resolves once `el` has a non-zero box (or is removed from the document). */
function waitForLayout(el: HTMLElement): Promise<void> {
  const ready = () => !el.isConnected || (el.offsetWidth > 0 && el.offsetHeight > 0)
  if (ready() || typeof ResizeObserver === "undefined") return Promise.resolve()
  return new Promise((resolve) => {
    const observer = new ResizeObserver(() => {
      if (!ready()) return
      observer.disconnect()
      resolve()
    })
    observer.observe(el)
  })
}

export async function mountMindMapViewer(
  container: HTMLElement,
  data: string,
): Promise<(() => void) | null> {
  const parsed = parseMindMapData(data, "")
  if (!parsed) return null

  // Node images are inline data URLs or plain links: render as-is.
  const root = parsed.root

  const MindMap = await loadMindMapViewerCore()
  const noteTooltip = createNoteTooltip()

  const el = document.createElement("div")
  el.style.cssText = "width: 100%; height: 100%;"
  container.appendChild(el)

  // simple-mind-map throws on a 0x0 container. Hidden ancestors (collapsed
  // toggles, inactive tabs, display:none previews) report exactly that, so
  // wait until the map actually has room to lay out.
  await waitForLayout(el)
  if (!el.isConnected) {
    noteTooltip.destroy?.()
    return () => el.remove()
  }

  let instance: MindMapInstance | null = null
  const lastFitSize = { width: 0, height: 0 }

  instance = new MindMap({
    el,
    data: root,
    layout: parsed.layout,
    themeConfig: themeConfigFromTokens(),
    initRootNodePosition: ["center", "center"],
    readonly: true,
    // Default wheel handling mixes client coordinates with a cached element
    // rect. In a scrolled page that can occasionally fling the map outside
    // the viewport, so preview mode owns wheel zoom itself.
    customHandleMousewheel: (event: WheelEvent) =>
      handleViewerWheel(instance, event, el, lastFitSize),
    // Defaults to true in the library (defaultOptions.js) regardless of
    // `readonly` — without this, clicking a line still shows draggable
    // start/end control-point handles (associativeLineControls.js).
    enableAdjustAssociativeLinePoints: false,
    customNoteContentShow: noteTooltip.customNoteContentShow,
    addCustomContentToNode: {
      create: createFormulaContent,
      handle: ({
        content,
        element,
        node,
      }: {
        content: { width: number; height: number } | null
        element: CustomNodeContentEl
        node: MindMapNode
      }) => {
        if (!content) return
        element.move(
          (node.width - content.width) / 2,
          node.height - content.height - FORMULA_GAP,
        )
      },
    },
  })

  fixOuterFrameScrollOffset(instance)

  instance.on("node_note_click", (...args: unknown[]) => {
    noteTooltip.onNoteClick(args[0] as MindMapNode)
  })

  // Read-only image affordance: clicking a node image opens the shared
  // fullscreen lightbox, using the rendered <image> href directly.
  const hrefOf = (element?: Element | null) =>
    element?.getAttribute("href") ?? element?.getAttribute("xlink:href")
  instance.on("node_img_click", (...args: unknown[]) => {
    const image = args[1] as { node?: Element } | undefined
    const href = hrefOf(image?.node)
    if (href) openImageFullscreen(href)
  })

  // Centered "view" chip over each node image — drawn into the node's own
  // SVG group so it pans/zooms with the canvas. Hover-revealed on pointer
  // devices, always visible on touch (styles.css .vellum-mm-img-view).
  // Groups are rebuilt every tree render, so re-attach on each render_end.
  const attachImageViewChips = () => {
    const walk = (mapNode?: MindMapNode) => {
      if (!mapNode) return
      const group = mapNode.group?.node
      if (group) {
        group
          .querySelectorAll(":scope > .vellum-mm-img-view")
          .forEach((element) => element.remove())
        const imgData = mapNode._imgData
        const imgEl = imgData?.node?.node
        const href = hrefOf(imgEl)
        if (imgData && imgEl && href) {
          const x = Number.parseFloat(imgEl.getAttribute("x") ?? "0")
          const y = Number.parseFloat(imgEl.getAttribute("y") ?? "0")
          const chip = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "g",
          )
          chip.setAttribute("class", "vellum-mm-img-view")
          chip.setAttribute(
            "transform",
            `translate(${x + imgData.width / 2 - 14}, ${y + imgData.height / 2 - 14})`,
          )
          // Lucide "eye" inside a 28px pill.
          chip.innerHTML =
            '<rect width="28" height="28" rx="14"></rect>' +
            '<g transform="translate(5, 5) scale(0.75)">' +
            '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>' +
            '<circle cx="12" cy="12" r="3"></circle>' +
            "</g>"
          chip.addEventListener("click", (event) => {
            event.stopPropagation()
            openImageFullscreen(href)
          })
          group.appendChild(chip)
        }
      }
      ;(mapNode.children ?? []).forEach(walk)
    }
    walk(instance.renderer.root)
  }
  instance.on("node_tree_render_end", attachImageViewChips)

  // Fit on the first completed render, then again only after renders where
  // the container size no longer matches the size the last fit was computed
  // against (i.e. renders caused by a resize — see the observer below). Not
  // on every render_end: that also fires after expand/collapse, where
  // re-centering would yank the view out from under a user who has already
  // panned or zoomed.
  let fitted = false
  instance.on("node_tree_render_end", () => {
    if (fitted) {
      const rect = el.getBoundingClientRect()
      const sizeChanged =
        Math.abs(rect.width - lastFitSize.width) > 1 ||
        Math.abs(rect.height - lastFitSize.height) > 1
      if (!sizeChanged) return
    }
    fitted = true
    fitViewerContent(instance, el, lastFitSize)
  })

  // Container size changes (height drag in the editor, fullscreen toggle):
  // the library sizes its SVG canvas once at init, so tell it to re-measure.
  // When the dimensions actually changed, resize() kicks off an
  // *asynchronous* re-render that re-anchors the whole layout to the new
  // canvas size — so no fitting here: fitting now would measure the old
  // layout, and the pending re-render would then shove the content
  // off-screen (exactly what happened on exiting fullscreen). The refit
  // rides on that render's node_tree_render_end via the size comparison
  // above, which stays correct however many resize/render cycles overlap.
  // The `fitted` guard skips the observer's initial fire-on-observe.
  const resizeObserver = new ResizeObserver(() => {
    if (fitted) instance.resize()
  })
  resizeObserver.observe(el)

  // AssociativeLine's own dblclick handlers (on the line's text and its
  // invisible click-path) call showEditTextBox() unconditionally — the
  // library never checks `opt.readonly` there, so without this the line
  // text is clickable into a live contenteditable box in a supposedly
  // read-only view. No-op it instead of trying to intercept every entry
  // point that leads to it. Same story for setActiveLine(): the click-path's
  // click handler calls it unconditionally, painting the fat invisible
  // overlay in the active color (a thick blue stroke over the line) and
  // rendering placeholder text — pure editing affordances, so drop them too.
  if (instance.associativeLine) {
    instance.associativeLine.showEditTextBox = () => {}
    instance.associativeLine.setActiveLine = () => {}
  }

  // Same for OuterFrame: clicking a frame activates it (selection stroke,
  // placeholder label, Del-to-delete) and double-clicking its label opens a
  // live text editor — none of it gated on `opt.readonly` either. Both entry
  // points funnel through these two instance methods, so drop them.
  if (instance.outerFrame) {
    instance.outerFrame.setActiveOuterFrame = () => {}
    instance.outerFrame.showEditTextBox = () => {}
  }

  return () => {
    resizeObserver.disconnect()
    noteTooltip.destroy()
    instance.destroy()
    el.remove()
  }
}
