"use client"
"use no memo"

import * as React from "react"
import { useDocumentTheme } from "../../use-document-theme"
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"
import { Loader2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

import { cn } from "cn"

import {
  BLOCK_NODE_EDIT_EVENT,
  BLOCK_NODE_FULLSCREEN_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import type { VellumMessages } from "../../i18n"
import {
  getResourceSettings,
  loadDiagramPayload,
  uploadDiagramPayload,
  type DiagramPayload,
} from "../../resources"
import {
  storageErrorMessage,
  type FileStorageAdapter,
  type StorageNodeType,
} from "../../storage"
import { clampDiagramHeight, type DiagramNodeConfig } from "./diagram-node"
import { MindMapNodeViewer } from "./mind-map/mindmap-node-viewer"
import { PannableSvgViewer } from "./viewer/pannable-svg-view"
import { toggleDiagramFullscreen } from "./viewer/viewer-fullscreen"

export interface DiagramEditDialogProps {
  /** Current authoritative source (JSON/XML); empty for a fresh diagram. */
  data: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** Save source plus an optional freshly rendered SVG cache. */
  onSubmit: (data: string, svg: string) => void
  /** Whether the editor chrome is currently in dark mode. */
  isDark: boolean
  messages: VellumMessages
}

export type DiagramEditDialogComponent =
  React.ComponentType<DiagramEditDialogProps>

type StoredDiagram =
  | { src: string; status: "loading" }
  | { src: string; status: "ready"; payload: DiagramPayload }
  | { src: string; status: "error"; message?: string }

/** 上传模式：按 key 取回整份图表；内嵌模式（src 为空）返回 null。 */
function useStoredDiagram(
  adapter: FileStorageAdapter | null,
  src: string | null,
  nodeType: StorageNodeType,
): StoredDiagram | null {
  const [state, setState] = React.useState<StoredDiagram | null>(null)
  React.useEffect(() => {
    if (!src) return
    if (!adapter) {
      setState({ src, status: "error" })
      return
    }
    let cancelled = false
    loadDiagramPayload(adapter, src, nodeType).then(
      (payload) => {
        if (!cancelled) setState({ src, status: "ready", payload })
      },
      (error: unknown) => {
        if (!cancelled)
          setState({ src, status: "error", message: storageErrorMessage(error) })
      },
    )
    return () => {
      cancelled = true
    }
  }, [adapter, src, nodeType])
  if (!src) return null
  return state?.src === src ? state : { src, status: "loading" }
}

function DiagramViewBase({
  editor,
  node,
  updateAttributes,
  config,
  messages: m,
}: ReactNodeViewProps & {
  config: DiagramNodeConfig
  messages: VellumMessages
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const isDark = useDocumentTheme() === "dark"
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  // Height being dragged, shown live before it's committed to the node attrs
  // on pointerup (committing every move would spam the undo history).
  const [draftHeight, setDraftHeight] = React.useState<number | null>(null)

  const { adapter, mode: defaultMode } = getResourceSettings(editor)
  const src = (node.attrs.src as string | null) || null
  const stored = useStoredDiagram(adapter, src, config.name as StorageNodeType)
  const [saving, setSaving] = React.useState(false)
  const mountedRef = React.useRef(true)
  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const data = src
    ? stored?.status === "ready"
      ? stored.payload.data
      : ""
    : ((node.attrs.data as string) ?? "")
  const svg = src
    ? stored?.status === "ready"
      ? stored.payload.svg
      : ""
    : ((node.attrs.svg as string) ?? "")
  const loading = stored?.status === "loading"
  const loadFailed = stored?.status === "error"
  const loadError = stored?.status === "error" ? stored.message : undefined
  const attrHeight = clampDiagramHeight(node.attrs.height)
  const height = draftHeight ?? attrHeight
  const hasContent = Boolean(data && config.name === "mindMap") || Boolean(svg)
  const Icon = config.icon
  const EditDialog = config.dialog

  // Drop the draft once the committed attribute catches up, so the box never
  // flashes back to the old height between pointerup and the PM re-render.
  const [attrHeightSnapshot, setattrHeightSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (attrHeightSnapshot?.[0] !== attrHeight) {
    setattrHeightSnapshot([attrHeight])
    setDraftHeight(null)
  }

  React.useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current)
    }
    document.addEventListener("fullscreenchange", onFullscreenChange)
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange)
  }, [])

  const openDialog = () => {
    // 上传的图表还没取回时不能编辑，否则会以空白内容覆盖。
    if (!src || stored?.status === "ready") setDialogOpen(true)
  }

  /**
   * 保存沿用节点当前的存储方式；新建的空节点用编辑器默认方式。上传失败时改为内嵌保存，
   * 不丢内容。每次保存只写一次属性，撤销一步即可回到修改前。
   */
  const save = async (nextData: string, nextSvg: string) => {
    setDialogOpen(false)
    const svgValue = config.cacheSvg === false ? "" : nextSvg
    const isEmpty = !src && !node.attrs.data && !node.attrs.svg
    const target = src ? "upload" : isEmpty ? defaultMode : "inline"
    if (target === "upload" && adapter) {
      setSaving(true)
      try {
        const key = await uploadDiagramPayload(adapter, {
          type: config.name,
          data: nextData,
          svg: svgValue,
        })
        if (mountedRef.current) updateAttributes({ src: key, data: "", svg: "" })
        return
      } catch (error) {
        toast.add({
          title: m.resourceUploadFailed,
          description: storageErrorMessage(error),
          type: "error",
        })
      } finally {
        if (mountedRef.current) setSaving(false)
      }
    }
    if (mountedRef.current)
      updateAttributes({ src: null, data: nextData, svg: svgValue })
  }

  const toggleFullscreen = () => {
    if (containerRef.current) toggleDiagramFullscreen(containerRef.current)
  }

  useBlockNodeEvent(containerRef, BLOCK_NODE_EDIT_EVENT, openDialog)
  useBlockNodeEvent(containerRef, BLOCK_NODE_FULLSCREEN_EVENT, toggleFullscreen)

  // The drag listeners live on `window`, so unmounting mid-drag (block
  // deleted, editor torn down) would otherwise leave them dangling — and a
  // later pointerup would call updateAttributes on a dead node view.
  const dragCleanupRef = React.useRef<(() => void) | null>(null)
  React.useEffect(() => () => dragCleanupRef.current?.(), [])

  const startHeightDrag = (e: React.PointerEvent) => {
    e.preventDefault()
    const startY = e.clientY
    const startHeight = attrHeight
    let latest = startHeight
    const onMove = (ev: PointerEvent) => {
      latest = clampDiagramHeight(startHeight + (ev.clientY - startY))
      setDraftHeight(latest)
    }
    const onUp = () => {
      dragCleanupRef.current = null
      window.removeEventListener("pointermove", onMove)
      if (latest !== startHeight) {
        updateAttributes({ height: latest })
      } else {
        setDraftHeight(null)
      }
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp, { once: true })
    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }

  return (
    <NodeViewWrapper
      ref={containerRef}
      data-content-type={config.name}
      data-diagram-fullscreen-root=""
      className="group/diagram relative my-3 rounded-xl bg-(--vellum-well) shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]"
    >
      {saving && (
        <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 rounded-xl bg-background/60 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {m.resourceUploading}
        </div>
      )}
      {editor.isEditable && (data || svg) && (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={m.edit}
          title={m.edit}
          className="absolute top-2 end-2 z-10"
          onClick={openDialog}
        >
          <Pencil />
        </Button>
      )}
      {data && config.name === "mindMap" ? (
        <MindMapNodeViewer data={data} height={height} />
      ) : svg ? (
        <PannableSvgViewer svg={svg} height={height} />
      ) : loading || loadFailed ? (
        <div
          role={loading ? "status" : "alert"}
          style={{ height }}
          className="flex w-full items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {m.diagramLoading}
            </>
          ) : (
            loadError ?? m.diagramLoadFailed
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={!editor.isEditable}
          onClick={openDialog}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border p-8 text-muted-foreground",
            editor.isEditable && "cursor-pointer hover:bg-(--vellum-well)",
          )}
        >
          <Icon className="size-6" />
          <span className="text-sm">
            {config.getTitle(m)}
            {editor.isEditable ? ` · ${m.diagramEmpty}` : ""}
          </span>
        </button>
      )}

      {hasContent && editor.isEditable && !isFullscreen && (
        <div
          contentEditable={false}
          role="separator"
          aria-orientation="horizontal"
          aria-label={m.diagramResizeHeight}
          title={m.diagramResizeHeight}
          onPointerDown={startHeightDrag}
          className="vellum-edit-only absolute bottom-1 left-1/2 h-1.5 w-16 -translate-x-1/2 cursor-ns-resize touch-none rounded-full bg-border opacity-0 transition-opacity group-hover/diagram:opacity-100 hover:bg-muted-foreground/60"
        />
      )}

      {dialogOpen && (
        <React.Suspense fallback={null}>
          <EditDialog
            data={data}
            isOpen={dialogOpen}
            onOpenChange={setDialogOpen}
            isDark={isDark}
            messages={m}
            onSubmit={(nextData, nextSvg) => void save(nextData, nextSvg)}
          />
        </React.Suspense>
      )}
    </NodeViewWrapper>
  )
}

/** Bind config + locale accessor once so the node view stays a plain component. */
export function createDiagramView(
  config: DiagramNodeConfig,
  getMessages: () => VellumMessages,
) {
  return function DiagramView(props: ReactNodeViewProps) {
    return (
      <DiagramViewBase
        {...props}
        config={config}
        messages={getMessages()}
      />
    )
  }
}
