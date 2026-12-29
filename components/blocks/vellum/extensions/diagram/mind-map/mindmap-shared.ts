import { loadKatex, renderKatexSync } from "../../math/render-katex"

/* ------------------------------------------------------------------ */
/* Shared types + helpers between the editing dialog and the read-only */
/* viewer — kept here so both stay in sync instead of drifting apart. */
/* ------------------------------------------------------------------ */

/** Node handle exposing the setters/getters this editor uses. */
export interface MindMapNode {
  setImage: (image: {
    url: string
    title: string
    width: number
    height: number
  }) => void
  setHyperlink: (link: string, title?: string) => void
  setNote: (note: string) => void
  setTag: (tags: string[]) => void
  getData: (key: string) => unknown
  reRender: () => void
  active?: (event?: Event | null) => void
  /** OuterFrame skips root and generalization nodes (OuterFrame.js). */
  isRoot?: boolean
  isGeneralization?: boolean
  getNodeRect: () => { width: number; height: number }
  getNoteContentPosition: () => { left: number; top: number }
  uid: string
  width: number
  height: number
  /** Child nodes of the rendered tree (renderer.root downwards). */
  children?: MindMapNode[]
  /** svg.js G wrapping this node's rendered content (class `smm-node`). */
  group?: { node: SVGGElement }
  /** Rendered image content, when the node has one (MindMapNode.js `_imgData`). */
  _imgData?: {
    /** svg.js wrapper; `.node` is the raw positioned <svg> element. */
    node: { node: Element }
    width: number
    height: number
  } | null
  __formulaContentSize?: { width: number; height: number }
  __formulaRectPatched?: boolean
}

/** The slice of the simple-mind-map instance API this editor uses. */
export interface MindMapInstance {
  getData: (withConfig: boolean) => unknown
  export: (...args: unknown[]) => Promise<unknown>
  resize: () => void
  execCommand: (name: string, ...args: unknown[]) => void
  setLayout: (layout: string) => void
  on: (event: string, handler: (...args: never[]) => void) => void
  off: (event: string, handler: (...args: never[]) => void) => void
  /** The container element the instance was mounted into. */
  el: HTMLElement
  /** Cached container getBoundingClientRect — viewport coordinates. */
  elRect: { left: number; top: number }
  view: {
    enlarge: () => void
    narrow: () => void
    fit: () => void
    setScale: (scale: number, cx?: number, cy?: number) => void
    translateXY: (x: number, y: number) => void
  }
  /** svg.js G element wrapping all rendered content. */
  draw: { node: SVGGraphicsElement; transform: () => { scaleX: number } }
  renderer: {
    activeNodeList: MindMapNode[]
    /** Root of the rendered node tree. */
    root?: MindMapNode
    /**
     * One SET_NODE_DATA command plus the render check the library's own
     * setImage() runs — used to write image + imageKey atomically so a
     * single undo can't split them apart.
     */
    setNodeDataRender: (
      node: MindMapNode,
      data: Record<string, unknown>,
    ) => void
  }
  associativeLine?: {
    createLineFromActiveNode: () => void
    showEditTextBox: (g: unknown) => void
    setActiveLine: (line: unknown) => void
  }
  outerFrame?: {
    removeActiveOuterFrame: () => void
    setActiveOuterFrame: (...args: unknown[]) => void
    showEditTextBox: (g: unknown) => void
    renderOuterFrames: () => void
    /** Body-mounted contenteditable for the frame label (created lazily). */
    textEditNode: HTMLElement | null
  }
  editNodeClassList: string[]
  destroy: () => void
}

/** Element svg.js hands back from an `addCustomContentToNode.create()` call. */
export interface CustomNodeContentEl {
  move: (x: number, y: number) => void
  attr: (name: string, value: string) => void
  on: (event: string, handler: (event: Event) => void) => void
}

/** Vertical gap between the node's text and its formula, and around it. */
export const FORMULA_GAP = 4

/**
 * Renders a node's `formula` field (plain LaTeX we store ourselves) with
 * KaTeX and hands it to simple-mind-map's addCustomContentToNode hook — this
 * avoids the library's own Formula plugin, which requires switching every
 * node's text to Quill-based rich text.
 *
 * addCustomContentToNode only ever draws on *top* of the node's existing box
 * — it never grows it (nodeLayout.js's getNodeRect has no notion of this
 * content). To make the formula look like it's inside the node rather than
 * floating below it, we patch this one node instance's getNodeRect to add
 * the formula's measured size to the box the library computes, so the
 * node's own background shape grows to contain it.
 */
export function createFormulaContent(node: MindMapNode) {
  const latex = node.getData("formula") as string | undefined
  if (!latex) return null

  const html = renderKatexSync(latex, false)
  if (!html) return null

  const el = document.createElement("div")
  el.innerHTML = html
  el.style.cssText =
    "display: inline-block; font-size: 14px; color: var(--foreground);"

  // addCustomContentToNode only sizes the <foreignObject> from what we
  // return — measure the rendered formula's natural size off-screen first.
  const probe = el.cloneNode(true) as HTMLElement
  probe.style.cssText += "position: fixed; left: -99999px; top: 0;"
  document.body.appendChild(probe)
  const rect = probe.getBoundingClientRect()
  document.body.removeChild(probe)

  const size = {
    width: Math.ceil(rect.width) + FORMULA_GAP * 2,
    height: Math.ceil(rect.height) + FORMULA_GAP,
  }
  node.__formulaContentSize = size

  if (!node.__formulaRectPatched) {
    const originalGetNodeRect = node.getNodeRect.bind(node)
    node.getNodeRect = () => {
      const rect = originalGetNodeRect()
      const formulaSize = node.getData("formula")
        ? node.__formulaContentSize
        : undefined
      if (!formulaSize) return rect
      return {
        width: Math.max(rect.width, formulaSize.width),
        height: rect.height + formulaSize.height + FORMULA_GAP,
      }
    }
    node.__formulaRectPatched = true
  }

  return { el, width: size.width, height: size.height }
}

/**
 * Build a simple-mind-map theme from the project's design tokens.
 *
 * simple-mind-map forwards every color straight through as an SVG
 * presentation attribute (`fill="..."`, `stroke="..."`), and exporting just
 * serializes those attributes verbatim. Passing resolved colors would freeze
 * the diagram at whatever theme was active when it was saved. Passing the
 * literal `var(--token)` reference instead keeps both the live canvas *and*
 * every saved SVG reactive to theme changes forever after, since browsers
 * resolve CSS custom properties inside SVG presentation attributes live
 * (verified: a `fill="var(--foreground)"` rect repaints when `.dark` toggles).
 */
export function themeConfigFromTokens() {
  const v = (name: string) => `var(${name})`

  return {
    backgroundColor: "transparent",
    lineColor: v("--muted-foreground"),
    lineWidth: 2,
    lineStyle: "curve",
    generalizationLineColor: v("--muted-foreground"),
    associativeLineColor: v("--muted-foreground"),
    associativeLineActiveColor: v("--liquid-blue"),
    associativeLineTextColor: v("--foreground"),
    root: {
      fillColor: v("--liquid-blue"),
      color: "#fff",
      borderWidth: 0,
      fontSize: 18,
      borderRadius: 8,
    },
    second: {
      fillColor: v("--muted"),
      color: v("--foreground"),
      borderColor: v("--border"),
      borderWidth: 1,
      fontSize: 15,
      borderRadius: 6,
    },
    node: {
      fillColor: "transparent",
      color: v("--foreground"),
      fontSize: 14,
      // The library's own default for this level is marginY: 0 — with no
      // gap between siblings, Drag.js's reorder hit-test (handleVerticalCheck
      // in Drag.js) falls back to only the node's own top/bottom 25% as the
      // "insert before/after this sibling" zone, a few pixels tall for a
      // typical node. A real gap makes that whole gap the drop target instead.
      marginY: 16,
    },
  }
}

/**
 * Style written into each framed node's `outerFrame` data by ADD_OUTER_FRAME
 * (the plugin's own default is a hardcoded blue). Same var() contract as
 * themeConfigFromTokens(): the literal references are persisted and resolve
 * live, so frames follow theme changes in the canvas and in saved SVGs.
 */
export const OUTER_FRAME_STYLE = {
  strokeColor: "var(--liquid-blue)",
  fill: "color-mix(in oklab, var(--liquid-blue) 8%, transparent)",
  /** Label chip: theme accent background, white text. */
  textFill: "var(--liquid-blue)",
  color: "#fff",
}

/** Tree shape simple-mind-map expects for its `data` constructor option. */
export interface MindMapTreeNode {
  data: {
    text: string
    expand?: boolean
    /** Node image: an inline data URL or a plain link, rendered as-is. */
    image?: string
    [key: string]: unknown
  }
  children: MindMapTreeNode[]
}

/** Convert data saved by the earlier mind-elixir integration. */
function fromMindElixir(node: {
  topic?: string
  children?: unknown[]
}): MindMapTreeNode {
  return {
    data: { text: node.topic ?? "" },
    children: (node.children ?? []).map((child) =>
      fromMindElixir(child as { topic?: string; children?: unknown[] }),
    ),
  }
}

export const DEFAULT_MINDMAP_LAYOUT = "logicalStructure"

export const MINDMAP_LAYOUTS = [
  "logicalStructure",
  "mindMap",
  "organizationStructure",
  "catalogOrganization",
  "timeline",
  "fishbone",
] as const

export type MindMapLayout = (typeof MINDMAP_LAYOUTS)[number]

/** Links a node may open: web pages, mail and phone, or a relative address. */
function isSafeHyperlink(value: unknown): value is string {
  if (typeof value !== "string") return false
  const compact = value.replace(/[\u0000-\u0020\u007f]/g, "")
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1]?.toLowerCase()
  return !scheme || ["http", "https", "mailto", "tel"].includes(scheme)
}

/**
 * Stored data is as untrusted as a paste, and simple-mind-map writes some
 * fields into the page as markup: the text of `richText` nodes goes through
 * innerHTML, link and attachment titles are concatenated into `<title>`, and
 * `hyperlink` becomes an `<a href>` with any scheme. This editor produces none
 * of the first two, so drop them (rich text keeps its plain text) and only
 * keep ordinary links. Walks every nested object, which covers children and
 * summaries (`generalization`) alike.
 */
function sanitizeMindMapData(value: unknown): void {
  if (!value || typeof value !== "object") return
  if (!Array.isArray(value)) {
    const data = value as Record<string, unknown>
    if (data.richText && typeof data.text === "string") {
      data.text =
        new DOMParser().parseFromString(data.text, "text/html").body.textContent ?? ""
    }
    delete data.richText
    delete data.resetRichText
    delete data.hyperlinkTitle
    delete data.attachmentUrl
    delete data.attachmentName
    if ("hyperlink" in data && !isSafeHyperlink(data.hyperlink)) delete data.hyperlink
  }
  Object.values(value).forEach(sanitizeMindMapData)
}

/** Parse a diagram node's stored `data` string into a tree + layout, tolerating older formats. */
export function parseMindMapData(
  data: string,
  fallbackRootText: string,
): { root: MindMapTreeNode; layout: MindMapLayout } | null {
  const fallback = {
    root: { data: { text: fallbackRootText }, children: [] },
    layout: DEFAULT_MINDMAP_LAYOUT as MindMapLayout,
  }
  if (!data) return null

  try {
    const parsed = JSON.parse(data)
    sanitizeMindMapData(parsed)
    if (parsed?.root) {
      return {
        root: parsed.root as MindMapTreeNode,
        layout: MINDMAP_LAYOUTS.includes(parsed.layout)
          ? (parsed.layout as MindMapLayout)
          : (DEFAULT_MINDMAP_LAYOUT as MindMapLayout),
      }
    }
    if (parsed?.data) return { ...fallback, root: parsed as MindMapTreeNode }
    if (parsed?.nodeData) {
      return { ...fallback, root: fromMindElixir(parsed.nodeData) }
    }
    return fallback
  } catch {
    return null
  }
}

/**
 * Wires up the themed note tooltip (customNoteContentShow + node_note_click)
 * shared between the editing dialog and the read-only viewer. Returns the
 * option object to pass into `new MindMap({...})` plus a cleanup function.
 */
export function createNoteTooltip() {
  const noteTooltip = document.createElement("div")
  noteTooltip.style.cssText = `
    position: fixed;
    display: none;
    max-width: 260px;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.8125rem;
    line-height: 1.4;
    white-space: pre-wrap;
    background-color: var(--popover);
    color: var(--popover-foreground);
    border: 1px solid var(--border);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    z-index: 3000;
  `
  document.body.appendChild(noteTooltip)

  let shownForUid: string | null = null
  const show = (note: string, left: number, top: number, uid: string) => {
    noteTooltip.textContent = note
    noteTooltip.style.left = `${left}px`
    noteTooltip.style.top = `${top}px`
    noteTooltip.style.display = "block"
    shownForUid = uid
  }
  const hide = () => {
    noteTooltip.style.display = "none"
    shownForUid = null
  }

  return {
    customNoteContentShow: {
      show: (note: string, left: number, top: number, node: { uid: string }) =>
        show(note, left, top, node.uid),
      hide,
    },
    /** Wire this to `instance.on("node_note_click", ...)`. */
    onNoteClick: (node: MindMapNode) => {
      if (shownForUid === node.uid) {
        hide()
        return
      }
      const { left, top } = node.getNoteContentPosition()
      show((node.getData("note") as string) ?? "", left, top, node.uid)
    },
    destroy: () => {
      noteTooltip.remove()
    },
  }
}

/**
 * OuterFrame positions frames from svg.js rbox() — *page* coordinates that
 * include the window scroll — but anchors them against the instance's cached
 * elRect, a getBoundingClientRect in *viewport* coordinates that is also
 * frozen at construction time (the same mismatch the editing dialog
 * compensates around export). Frames then land wherever the container's page
 * position has drifted from that snapshot: by the scroll offset, and by any
 * layout shift or scrolling that happened since mount — usually straight
 * off-canvas. Re-measuring the container *at render time* and adding the
 * live scroll gives its true page position whether the container scrolls
 * with the page (read-only viewer) or not (the fixed dialog).
 *
 * The plugin registered *bound* copies of renderOuterFrames with
 * node_tree_render_end + data_change at construction, so re-register both
 * with a wrapper that presents that page-coordinate elRect for the duration
 * of each render. Call right after `new MindMap()`.
 */
export function fixOuterFrameScrollOffset(instance: MindMapInstance) {
  const plugin = instance.outerFrame
  if (!plugin) return

  const original = plugin.renderOuterFrames
  const patched = () => {
    const raw = instance.elRect
    const fresh = instance.el.getBoundingClientRect()
    instance.elRect = {
      ...fresh.toJSON(),
      left: fresh.left + window.scrollX,
      top: fresh.top + window.scrollY,
    }
    try {
      original()
    } finally {
      instance.elRect = raw
    }
  }

  instance.off("node_tree_render_end", original)
  instance.off("data_change", original)
  // Also swap the instance property so the plugin's own unBindEvent()
  // removes the very listeners registered here.
  plugin.renderOuterFrames = patched
  instance.on("node_tree_render_end", patched)
  instance.on("data_change", patched)
}

/**
 * The frame-label edit box (double-click an active frame's label) is a
 * body-mounted contenteditable hardcoded to a white background with no text
 * color of its own — the page's inherited light text makes it unreadable in
 * dark mode, the same story as the library's default note tooltip. Restyle
 * it with popover tokens after every show (the element is created lazily by
 * the first one). Editing-dialog only; the read-only viewer no-ops
 * showEditTextBox entirely.
 */
export function fixOuterFrameTextEditTheme(instance: MindMapInstance) {
  const plugin = instance.outerFrame
  if (!plugin) return

  const originalShow = plugin.showEditTextBox
  plugin.showEditTextBox = (g: unknown) => {
    originalShow(g)
    const editNode = plugin.textEditNode
    if (editNode) {
      editNode.style.backgroundColor = "var(--popover)"
      editNode.style.color = "var(--popover-foreground)"
      editNode.style.border = "1px solid var(--border)"
      editNode.style.borderRadius = "0.25rem"
    }
  }
}

let corePluginsRegistered = false

/** Plugins needed just to *render* a saved diagram: existing lines + frames. */
export async function loadMindMapViewerCore() {
  const [{ default: MindMap }, AssociativeLine, OuterFrame] = await Promise.all(
    [
      import("simple-mind-map"),
      import("simple-mind-map/src/plugins/AssociativeLine.js"),
      import("simple-mind-map/src/plugins/OuterFrame.js"),
      loadKatex(),
    ],
  )

  if (!corePluginsRegistered) {
    const ctor = MindMap as unknown as { usePlugin: (plugin: unknown) => void }
    ctor.usePlugin(AssociativeLine.default)
    ctor.usePlugin(OuterFrame.default)
    corePluginsRegistered = true
  }
  return MindMap as unknown as new (
    options: Record<string, unknown>,
  ) => MindMapInstance
}
