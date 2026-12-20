"use client"

import * as React from "react"
import {
  Braces,
  ChevronDown,
  CornerDownRight,
  Frame,
  ImagePlus,
  Link2,
  Plus,
  Redo2,
  Sigma,
  Spline,
  StickyNote,
  Tags,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react"

import { ImageUpload } from "../../../media/image-upload"
import { useHorizontalScroll } from "../../../toolbar/use-horizontal-scroll"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

import type { VellumMessages } from "../../../i18n"
import { MathInputDialog } from "../../math"
import type { DiagramEditDialogProps } from "../diagram-view"
import {
  DEFAULT_MINDMAP_LAYOUT,
  FORMULA_GAP,
  MINDMAP_LAYOUTS,
  OUTER_FRAME_STYLE,
  createFormulaContent,
  createNoteTooltip,
  fixOuterFrameScrollOffset,
  fixOuterFrameTextEditTheme,
  loadMindMapViewerCore,
  parseMindMapData,
  themeConfigFromTokens,
  type CustomNodeContentEl,
  type MindMapInstance,
  type MindMapLayout,
  type MindMapNode,
  type MindMapTreeNode,
} from "./mindmap-shared"
import { normalizeSvgSize } from "../viewer/svg-utils"

/* ------------------------------------------------------------------ */
/* simple-mind-map loading                                             */
/* ------------------------------------------------------------------ */

let editingPluginsRegistered = false

async function loadMindMap() {
  const [MindMap, Drag, Select, KeyboardNavigation, Export, NodeImgAdjust] =
    await Promise.all([
      loadMindMapViewerCore(),
      import("simple-mind-map/src/plugins/Drag.js"),
      import("simple-mind-map/src/plugins/Select.js"),
      import("simple-mind-map/src/plugins/KeyboardNavigation.js"),
      import("simple-mind-map/src/plugins/Export.js"),
      // Drag-resize a node's image on canvas, preserving its aspect ratio
      // (writes imageSize {custom:true}); also adds a remove-image button.
      import("simple-mind-map/src/plugins/NodeImgAdjust.js"),
    ])
  // Note: the library's own Formula plugin requires the RichText (Quill)
  // plugin, which switches every node's text from plain SVG to Quill-based
  // rich text — too big a change just to support formulas. We render
  // formulas ourselves (KaTeX, already used elsewhere in this editor) and
  // attach them via addCustomContentToNode instead (see mindmap-shared.ts).

  if (!editingPluginsRegistered) {
    const ctor = MindMap as unknown as { usePlugin: (plugin: unknown) => void }
    ctor.usePlugin(Drag.default)
    ctor.usePlugin(Select.default)
    ctor.usePlugin(KeyboardNavigation.default)
    ctor.usePlugin(Export.default)
    ctor.usePlugin(NodeImgAdjust.default)
    editingPluginsRegistered = true
  }
  return MindMap
}

/* ------------------------------------------------------------------ */
/* Data handling                                                       */
/* ------------------------------------------------------------------ */

function layoutLabel(layout: MindMapLayout, m: VellumMessages): string {
  const labels: Record<MindMapLayout, string> = {
    logicalStructure: m.layoutLogical,
    mindMap: m.layoutMindMap,
    organizationStructure: m.layoutOrg,
    catalogOrganization: m.layoutCatalog,
    timeline: m.layoutTimeline,
    fishbone: m.layoutFishbone,
  }
  return labels[layout]
}

function parseStored(
  data: string,
  m: VellumMessages,
): { root: MindMapTreeNode; layout: MindMapLayout } {
  return (
    parseMindMapData(data, m.mindMapRoot) ?? {
      root: { data: { text: m.mindMapRoot }, children: [] },
      layout: DEFAULT_MINDMAP_LAYOUT as MindMapLayout,
    }
  )
}

/**
 * `export('svg', false)` returns a blob URL in current versions (data URLs
 * or Blobs in others) — normalize all of them to the raw SVG markup.
 */
async function svgFromExportResult(result: unknown): Promise<string> {
  if (!result) return ""
  if (result instanceof Blob) return result.text()
  if (typeof result !== "string") return ""

  if (result.trim().startsWith("<svg")) return result

  if (result.startsWith("blob:")) {
    try {
      const text = await (await fetch(result)).text()
      URL.revokeObjectURL(result)
      return text
    } catch {
      return ""
    }
  }

  if (result.startsWith("data:")) {
    const commaIndex = result.indexOf(",")
    const meta = result.slice(0, commaIndex)
    const payload = result.slice(commaIndex + 1)
    if (meta.includes("base64")) {
      const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0))
      return new TextDecoder().decode(bytes)
    }
    return decodeURIComponent(payload)
  }
  return ""
}

/* ------------------------------------------------------------------ */
/* Toolbar building blocks                                             */
/* ------------------------------------------------------------------ */

function ToolbarButton({
  label,
  icon,
  onClick,
  disabled = false,
}: {
  label: string
  icon: React.ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      onClick={onClick}
      className="gap-1 font-normal text-muted-foreground hover:text-foreground"
    >
      {icon}
      {label}
    </Button>
  )
}

function ToolbarDivider() {
  return <Separator orientation="vertical" className="mx-1 h-5! self-center" />
}

/** Which single-field input the secondary dialog is collecting. */
type NodeInputKind = "image" | "link" | "note" | "tag"

function nodeInputValueFromNode(kind: NodeInputKind, node: MindMapNode) {
  switch (kind) {
    case "image":
      return (node.getData("image") as string | undefined) ?? ""
    case "link":
      return (node.getData("hyperlink") as string | undefined) ?? ""
    case "note":
      return (node.getData("note") as string | undefined) ?? ""
    case "tag": {
      const tags = node.getData("tag")
      if (!Array.isArray(tags)) return ""
      return tags
        .map((tag) =>
          typeof tag === "string"
            ? tag
            : ((tag as { text?: string } | null)?.text ?? ""),
        )
        .filter(Boolean)
        .join(", ")
    }
  }
}

/* ------------------------------------------------------------------ */
/* Dialog                                                              */
/* ------------------------------------------------------------------ */

export function MindMapDialog({
  data,
  isOpen,
  onOpenChange,
  onSubmit,
  messages: m,
}: DiagramEditDialogProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const instanceRef = React.useRef<MindMapInstance | null>(null)
  const nodeInputTargetRef = React.useRef<MindMapNode | null>(null)
  const formulaTargetRef = React.useRef<MindMapNode | null>(null)
  const noteTooltipRef = React.useRef<ReturnType<
    typeof createNoteTooltip
  > | null>(null)
  const [ready, setReady] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const toolbarRef = useHorizontalScroll<HTMLDivElement>()
  const [layout, setLayout] = React.useState<MindMapLayout>(
    DEFAULT_MINDMAP_LAYOUT as MindMapLayout,
  )
  const [hasActiveNode, setHasActiveNode] = React.useState(false)
  const [hasFramableNode, setHasFramableNode] = React.useState(false)
  const [frameActive, setFrameActive] = React.useState(false)
  const [canUndo, setCanUndo] = React.useState(false)
  const [canRedo, setCanRedo] = React.useState(false)
  const [nodeInput, setNodeInput] = React.useState<NodeInputKind | null>(null)
  const [nodeInputValue, setNodeInputValue] = React.useState("")
  const [nodeInputIsEditing, setNodeInputIsEditing] = React.useState(false)
  const [formulaOpen, setFormulaOpen] = React.useState(false)
  const [formulaValue, setFormulaValue] = React.useState("")

  React.useEffect(() => {
    if (!isOpen) return

    let cancelled = false
    let resizeObserver: ResizeObserver | null = null

    const mount = async () => {
      const MindMap = await loadMindMap()
      // Wait for the dialog's open animation (zoom-in scale) to finish —
      // the instance caches its container rect at creation time and a
      // mid-animation transform would poison every coordinate afterwards.
      await new Promise((resolve) => setTimeout(resolve, 200))
      await new Promise((resolve) => requestAnimationFrame(resolve))

      const container = containerRef.current
      if (cancelled || !container) return

      // The dialog is non-modal (see below), so opening it never moves focus
      // away from the underlying tiptap editor — KeyCommand.js only responds
      // to a keydown when its target is `document.body` or one of the
      // mind-map's own text-edit overlays, so Tab/Enter/Delete would silently
      // do nothing after merely selecting a node. Blur whatever the page had
      // focused so keydowns land on body by default.
      ;(document.activeElement as HTMLElement | null)?.blur()

      const stored = parseStored(data, m)
      setLayout(stored.layout)

      // Node images are stored inline (data URLs) or as plain links, so the
      // tree renders as-is.
      const resolvedRoot = stored.root
      if (cancelled || !containerRef.current) return

      // The library's default note tooltip is an unclassed body-mounted div
      // hardcoded to a white background — invisible text in dark mode.
      // customNoteContentShow lets us render our own themed one instead.
      const noteTooltip = createNoteTooltip()
      noteTooltipRef.current = noteTooltip

      // Note: the node text editor is appended to document.body with fixed
      // positioning — do NOT re-parent it into the dialog: DialogContent is
      // CSS-transformed, which would hijack the fixed coordinate space. The
      // dialog is non-modal, so body-level focus works fine.
      // Two separate gates block keyboard shortcuts by default (KeyCommand.js):
      // 1. enableShortcutOnlyWhenMouseInSvg requires the mouse to currently be
      //    hovering the canvas — too strict for a dialog where you select a
      //    node then move to the keyboard.
      // 2. defaultEnableCheck requires the keydown's target be `document.body`
      //    or a text-edit overlay — but Radix auto-focuses DialogContent on
      //    open, so a plain node selection (no text-edit box) never satisfies
      //    it and Tab/Enter/Delete silently do nothing until you're actually
      //    typing. Widen it to include anything inside this dialog.
      const dialogEl = container.closest('[data-slot="dialog-content"]')
      const instance = new MindMap({
        el: container,
        data: resolvedRoot,
        layout: stored.layout,
        themeConfig: themeConfigFromTokens(),
        initRootNodePosition: ["center", "center"],
        // Wheel pans the canvas (vertical; Shift+wheel horizontal); zoom is on
        // the toolbar buttons / pinch. (Ctrl/⌘+wheel still zooms.)
        mousewheelAction: "move",
        // Placeholder label shown while an unlabeled outer frame is active
        // (double-click it to edit); the library default is hardcoded Chinese.
        defaultOuterFrameText: m.mindMapOuterFrame,
        enableShortcutOnlyWhenMouseInSvg: false,
        customCheckEnableShortcut: (e: Event) => {
          const target = e.target as HTMLElement
          if (target === document.body) return true
          if (dialogEl?.contains(target)) return true
          return instance.editNodeClassList.some((cls: string) =>
            target.classList?.contains(cls),
          )
        },
        customNoteContentShow: noteTooltip.customNoteContentShow,
        // The hyperlink icon is a real SVG <a target="_blank"> — without
        // this, clicking it in the editor navigates to the URL. Providing
        // customHyperlinkJump makes the library preventDefault() the click
        // (nodeCreateContents.js); reopen the link editor instead, matching
        // how note/tag icon clicks behave.
        customHyperlinkJump: (...args: unknown[]) =>
          openNodeInput("link", args[1] as MindMapNode),
        addCustomContentToNode: {
          create: createFormulaContent,
          // create() only returns the content — simple-mind-map adds it at
          // the node's origin (0,0). createFormulaContent already grew the
          // node's own box (via the patched getNodeRect) to fit the text
          // *and* the formula stacked below it, so by now node.width/height
          // is that combined box — anchor the formula along its bottom edge.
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
            element.attr("cursor", "pointer")
            element.on("click", (event) => {
              event.stopPropagation()
              openFormulaInput(node)
            })
            element.move(
              (node.width - content.width) / 2,
              node.height - content.height - FORMULA_GAP,
            )
          },
        },
      })

      fixOuterFrameScrollOffset(instance)
      fixOuterFrameTextEditTheme(instance)

      instance.on("node_note_click", (...args: unknown[]) => {
        openNodeInput("note", args[0] as MindMapNode)
      })
      instance.on("node_tag_click", (...args: unknown[]) => {
        openNodeInput("tag", args[0] as MindMapNode)
      })
      // Single click selects the node; double click on its image reopens
      // the image editor, matching how note/tag icons behave.
      instance.on("node_img_dblclick", (...args: unknown[]) => {
        openNodeInput("image", args[0] as MindMapNode)
      })

      // Edit chip drawn into each image node's own SVG group, so it pans
      // and zooms with the canvas for free. Hover-revealed on pointer
      // devices, always visible on touch (styles.css .vellum-mm-img-edit).
      // Node groups are rebuilt on every tree render, so re-attach on each
      // render_end; buttons of pruned groups die with their group.
      const attachImageEditButtons = () => {
        const walk = (mapNode?: MindMapNode) => {
          if (!mapNode) return
          const group = mapNode.group?.node
          if (group) {
            group
              .querySelectorAll(":scope > .vellum-mm-img-edit")
              .forEach((element) => element.remove())
            const imgData = mapNode._imgData
            const imgEl = imgData?.node?.node
            if (imgData && imgEl) {
              const x = Number.parseFloat(imgEl.getAttribute("x") ?? "0")
              const y = Number.parseFloat(imgEl.getAttribute("y") ?? "0")
              const button = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "g",
              )
              button.setAttribute("class", "vellum-mm-img-edit")
              button.setAttribute(
                "transform",
                `translate(${x + imgData.width - 52}, ${y + 4})`,
              )
              // Lucide "pencil", drawn inside a 20px chip.
              button.innerHTML =
                '<rect width="20" height="20" rx="4"></rect>' +
                '<g transform="translate(4, 4) scale(0.5)">' +
                '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>' +
                '<path d="m15 5 4 4"></path>' +
                "</g>"
              button.addEventListener("click", (event) => {
                event.stopPropagation()
                openNodeInput("image", mapNode)
              })
              button.addEventListener("dblclick", (event) =>
                event.stopPropagation(),
              )
              group.appendChild(button)
            }
          }
          ;(mapNode.children ?? []).forEach(walk)
        }
        walk(instance.renderer.root)
      }
      instance.on("node_tree_render_end", attachImageEditButtons)

      instance.on("node_active", (...args: unknown[]) => {
        const activeList = (args[1] as MindMapNode[] | undefined) ?? []
        setHasActiveNode(activeList.length > 0)
        // ADD_OUTER_FRAME silently skips root and generalization nodes —
        // mirror that in the button state instead of offering a dead click.
        setHasFramableNode(
          activeList.some((node) => !node.isRoot && !node.isGeneralization),
        )
      })
      // Clicking a frame activates it (and clears the node selection); the
      // toolbar button flips to "remove" while one is active.
      instance.on("outer_frame_active", () => setFrameActive(true))
      instance.on("outer_frame_deactivate", () => setFrameActive(false))
      instance.on("outer_frame_delete", () => setFrameActive(false))
      instance.on("back_forward", (...args: unknown[]) => {
        const index = args[0] as number
        const length = args[1] as number
        setCanUndo(index > 0)
        setCanRedo(index < length - 1)
      })
      instanceRef.current = instance

      // Keep the canvas in sync with the container: the instance caches its
      // element rect at creation, so maximizing the dialog (or a window
      // resize) would otherwise leave a stale canvas size and poisoned
      // coordinates. resize() re-measures and, when the size actually
      // changed, re-renders the layout against the new canvas.
      resizeObserver = new ResizeObserver(() => {
        instanceRef.current?.resize()
      })
      resizeObserver.observe(container)

      setReady(true)
    }
    void mount()

    return () => {
      cancelled = true
      resizeObserver?.disconnect()
      instanceRef.current?.destroy()
      instanceRef.current = null
      nodeInputTargetRef.current = null
      formulaTargetRef.current = null
      noteTooltipRef.current?.destroy()
      noteTooltipRef.current = null
      setReady(false)
      setHasActiveNode(false)
      setHasFramableNode(false)
      setFrameActive(false)
      setCanUndo(false)
      setCanRedo(false)
      setNodeInputIsEditing(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once per dialog open
  }, [isOpen])

  const run = (action: (instance: MindMapInstance) => void) => {
    const instance = instanceRef.current
    if (instance) action(instance)
  }

  function activeNode() {
    return instanceRef.current?.renderer.activeNodeList[0]
  }

  function openNodeInput(kind: NodeInputKind, node = activeNode()) {
    if (!node) return
    node.active?.(null)
    nodeInputTargetRef.current = node
    const currentValue = nodeInputValueFromNode(kind, node)
    setNodeInputValue(currentValue)
    setNodeInputIsEditing(currentValue.length > 0)
    setNodeInput(kind)
  }

  function openFormulaInput(node = activeNode()) {
    if (!node) return
    node.active?.(null)
    formulaTargetRef.current = node
    setFormulaValue((node.getData("formula") as string | undefined) ?? "")
    setFormulaOpen(true)
  }

  const submitNodeInput = () => {
    const node = nodeInputTargetRef.current ?? activeNode()
    const value = nodeInputValue.trim()
    if (!node) {
      setNodeInput(null)
      return
    }

    switch (nodeInput) {
      case "image": {
        if (!value) break
        const applyImage = (displayUrl: string) => {
          const image = new window.Image()
          image.onload = () => {
            const maxWidth = 200
            const scale = Math.min(1, maxWidth / image.naturalWidth)
            // One atomic SET_NODE_DATA (the same shape the library's
            // setImage() writes) so a single undo removes the whole image.
            run((i) =>
              i.renderer.setNodeDataRender(node, {
                image: displayUrl,
                imageTitle: "",
                imageSize: {
                  width: Math.round(image.naturalWidth * scale),
                  height: Math.round(image.naturalHeight * scale),
                  custom: false,
                },
              }),
            )
          }
          image.src = displayUrl
        }
        applyImage(value)
        break
      }
      case "link":
        node.setHyperlink(value)
        break
      case "note":
        node.setNote(value)
        break
      case "tag":
        node.setTag(
          value
            .split(/[,，\s]+/)
            .map((tag) => tag.trim())
            .filter(Boolean)
            .slice(0, 5),
        )
        break
    }
    nodeInputTargetRef.current = null
    setNodeInputIsEditing(false)
    setNodeInput(null)
  }

  const handleSave = async () => {
    const instance = instanceRef.current
    if (!instance) return
    setSaving(true)

    try {
      const root = instance.getData(false) as MindMapTreeNode

      // Refresh the cached container rect — the export math mixes it with
      // svg.js `rbox()` coordinates, so a stale rect shifts content away.
      instance.resize()

      // svg.js `rbox()` includes the page scroll offset while the cached
      // `elRect` (getBoundingClientRect) does not; when the host page is
      // scrolled, exported content drifts out of the SVG viewport by exactly
      // that amount. Compensate for the duration of the export.
      const patchable = instance as unknown as {
        elRect: { left: number; top: number }
      }
      const originalElRect = patchable.elRect
      const rectJson =
        typeof (originalElRect as DOMRect).toJSON === "function"
          ? ((originalElRect as DOMRect).toJSON() as Record<string, number>)
          : { ...originalElRect }
      patchable.elRect = {
        ...rectJson,
        left: originalElRect.left + window.scrollX,
        top: originalElRect.top + window.scrollY,
      }

      let exported: unknown
      try {
        // svg() always embeds this as a literal <title> on the exported SVG
        // (Export.js), which browsers show as a native hover tooltip over the
        // whole diagram — an empty name keeps that tooltip empty instead of
        // showing the literal word "mindmap" on every rendered diagram.
        exported = await instance.export("svg", false, "")
      } finally {
        patchable.elRect = originalElRect
      }

      onSubmit(
        JSON.stringify({ layout, root }),
        normalizeSvgSize(await svgFromExportResult(exported)),
      )
    } finally {
      setSaving(false)
    }
  }

  const nodeInputLabels: Record<
    NodeInputKind,
    { title: string; placeholder: string; multiline?: boolean }
  > = {
    image: { title: m.mindMapImage, placeholder: m.imagePlaceholder },
    link: { title: m.mindMapLink, placeholder: m.linkPlaceholder },
    note: {
      title: m.mindMapNote,
      placeholder: m.mindMapNotePlaceholder,
      multiline: true,
    },
    tag: { title: m.mindMapTag, placeholder: m.mindMapTagPlaceholder },
  }

  return (
    // Non-modal: no focus trap / Tab hijack, so simple-mind-map's keyboard
    // shortcuts (Tab / Enter / Delete) and its body-mounted node text editor
    // keep working.
    <Dialog
      open={isOpen}
      onOpenChange={(open, details) => {
        if (
          details.reason === "outside-press" ||
          details.reason === "escape-key"
        )
          return
        onOpenChange(open)
      }}
      modal={false}
    >
      <DialogContent className="h-[85dvh] w-[calc(100%-2rem)] md:max-w-6xl">
        <DialogHeader>
          <DialogTitle>{m.mindMap}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex min-h-0 flex-1 flex-col gap-3 space-y-0">
          {/* Toolbar */}
          <div
            ref={toolbarRef}
            data-slot="vellum-mindmap-toolbar"
            className="no-scrollbar flex min-w-0 shrink-0 flex-nowrap items-center gap-0.5 overflow-x-auto overscroll-x-contain select-none md:flex-wrap md:overflow-x-visible"
          >
            <ToolbarButton
              label={m.undo}
              icon={<Undo2 />}
              disabled={!ready || !canUndo}
              onClick={() => run((i) => i.execCommand("BACK"))}
            />
            <ToolbarButton
              label={m.redo}
              icon={<Redo2 />}
              disabled={!ready || !canRedo}
              onClick={() => run((i) => i.execCommand("FORWARD"))}
            />
            <ToolbarDivider />
            <ToolbarButton
              label={m.mindMapInsertChild}
              icon={<Plus />}
              disabled={!ready || !hasActiveNode}
              onClick={() => run((i) => i.execCommand("INSERT_CHILD_NODE"))}
            />
            <ToolbarButton
              label={m.mindMapInsertSibling}
              icon={<CornerDownRight />}
              disabled={!ready || !hasActiveNode}
              onClick={() => run((i) => i.execCommand("INSERT_NODE"))}
            />
            <ToolbarButton
              label={m.mindMapDeleteNode}
              icon={<Trash2 />}
              disabled={!ready || !hasActiveNode}
              onClick={() => run((i) => i.execCommand("REMOVE_NODE"))}
            />
            <ToolbarDivider />
            <ToolbarButton
              label={m.mindMapImage}
              icon={<ImagePlus />}
              disabled={!ready || !hasActiveNode}
              onClick={() => openNodeInput("image")}
            />
            <ToolbarButton
              label={m.mindMapLink}
              icon={<Link2 />}
              disabled={!ready || !hasActiveNode}
              onClick={() => openNodeInput("link")}
            />
            <ToolbarButton
              label={m.mindMapNote}
              icon={<StickyNote />}
              disabled={!ready || !hasActiveNode}
              onClick={() => openNodeInput("note")}
            />
            <ToolbarButton
              label={m.mindMapTag}
              icon={<Tags />}
              disabled={!ready || !hasActiveNode}
              onClick={() => openNodeInput("tag")}
            />
            <ToolbarButton
              label={m.mathFormula}
              icon={<Sigma />}
              disabled={!ready || !hasActiveNode}
              onClick={() => openFormulaInput()}
            />
            <ToolbarDivider />
            <ToolbarButton
              label={m.mindMapSummary}
              icon={<Braces />}
              disabled={!ready || !hasActiveNode}
              onClick={() => run((i) => i.execCommand("ADD_GENERALIZATION"))}
            />
            <ToolbarButton
              label={
                frameActive ? m.mindMapRemoveOuterFrame : m.mindMapOuterFrame
              }
              icon={<Frame />}
              disabled={!ready || (!frameActive && !hasFramableNode)}
              onClick={() =>
                run((i) =>
                  frameActive
                    ? i.outerFrame?.removeActiveOuterFrame()
                    : i.execCommand("ADD_OUTER_FRAME", null, OUTER_FRAME_STYLE),
                )
              }
            />
            <ToolbarButton
              label={m.mindMapAssociativeLine}
              icon={<Spline />}
              disabled={!ready || !hasActiveNode}
              onClick={() => {
                run((i) => i.associativeLine?.createLineFromActiveNode())
              }}
            />
            <ToolbarDivider />
            <ToolbarButton
              label={m.mindMapZoomOut}
              icon={<ZoomOut />}
              disabled={!ready}
              onClick={() => run((i) => i.view.narrow())}
            />
            <ToolbarButton
              label={m.mindMapZoomIn}
              icon={<ZoomIn />}
              disabled={!ready}
              onClick={() => run((i) => i.view.enlarge())}
            />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!ready}
                    className="gap-1 font-normal text-muted-foreground hover:text-foreground"
                  >
                    {layoutLabel(layout, m)}
                    <ChevronDown className="size-3! text-muted-foreground" />
                  </Button>
                }
              />
              <DropdownMenuContent align="start" className="w-40">
                {MINDMAP_LAYOUTS.map((item) => (
                  <DropdownMenuItem
                    key={item}
                    className={cn(item === layout && "bg-(--vellum-well)")}
                    onClick={() => {
                      setLayout(item)
                      run((i) => i.setLayout(item))
                    }}
                  >
                    {layoutLabel(item, m)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-background shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)]">
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Spinner />
              </div>
            )}
            <div ref={containerRef} className="h-full w-full" />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose
            render={
              <Button type="button" variant="secondary">
                {m.cancel}
              </Button>
            }
          />
          <Button
            type="button"
            disabled={!ready || saving}
            onClick={handleSave}
          >
            {saving && <Spinner data-icon="inline-start" />}
            {data ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Single-field input for image / link / note / tag */}
      <Dialog
        open={nodeInput !== null}
        onOpenChange={(open) => {
          if (!open) {
            nodeInputTargetRef.current = null
            setNodeInputIsEditing(false)
            setNodeInput(null)
          }
        }}
      >
        <DialogContent className="md:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {nodeInput ? nodeInputLabels[nodeInput].title : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {nodeInput === "image" ? (
              <ImageUpload
                inline
                messages={m}
                value={nodeInputValue}
                onValueChange={setNodeInputValue}
              />
            ) : nodeInput && nodeInputLabels[nodeInput].multiline ? (
              <Textarea
                id="vellum-mindmap-node-input"
                aria-label={
                  nodeInput ? nodeInputLabels[nodeInput].title : undefined
                }
                value={nodeInputValue}
                onChange={(event) => setNodeInputValue(event.target.value)}
                placeholder={nodeInputLabels[nodeInput].placeholder}
                className="min-h-24"
              />
            ) : (
              <Input
                id="vellum-mindmap-node-input"
                aria-label={
                  nodeInput ? nodeInputLabels[nodeInput].title : undefined
                }
                value={nodeInputValue}
                onChange={(event) => setNodeInputValue(event.target.value)}
                placeholder={
                  nodeInput ? nodeInputLabels[nodeInput].placeholder : ""
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    submitNodeInput()
                  }
                }}
              />
            )}
          </div>
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="secondary">
                  {m.cancel}
                </Button>
              }
            />
            <Button
              type="button"
              disabled={
                (nodeInput === "image" || nodeInput === "link") &&
                nodeInputValue.trim().length === 0
              }
              onClick={submitNodeInput}
            >
              {nodeInputIsEditing ? m.update : m.insert}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* LaTeX formula for the active node (shared symbol-palette dialog) */}
      <MathInputDialog
        isOpen={formulaOpen}
        value={formulaValue}
        allowEmptySubmit={formulaValue.trim().length > 0}
        onOpenChange={(open) => {
          if (!open) {
            formulaTargetRef.current = null
            setFormulaValue("")
          }
          setFormulaOpen(open)
        }}
        messages={m}
        onSubmit={(latex) => {
          const node = formulaTargetRef.current ?? activeNode()
          if (node) {
            run((i) => {
              i.execCommand("SET_NODE_DATA", node, { formula: latex })
              node.reRender()
            })
          }
          formulaTargetRef.current = null
          setFormulaValue("")
          setFormulaOpen(false)
        }}
      />
    </Dialog>
  )
}
