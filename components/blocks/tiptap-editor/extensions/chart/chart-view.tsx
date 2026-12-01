"use client"
"use no memo"

import * as React from "react"
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"
import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

import {
  BLOCK_NODE_EDIT_EVENT,
  BLOCK_NODE_FULLSCREEN_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import type { TiptapEditorMessages } from "../../i18n"
import { clampDiagramHeight } from "../diagram/diagram-sizing"
import { toggleDiagramFullscreen } from "../diagram/viewer/viewer-fullscreen"
import {
  CHART_DEFAULT_HEIGHT,
  parseChartData,
  serializeChartData,
  type ChartData,
} from "./schema"

const ChartCanvas = React.lazy(() =>
  import("./chart-canvas").then((module) => ({ default: module.ChartCanvas })),
)

const ChartEditDialog = React.lazy(() =>
  import("./chart-edit-dialog").then((module) => ({
    default: module.ChartEditDialog,
  })),
)

export function ChartView({
  editor,
  node,
  extension,
  updateAttributes,
}: ReactNodeViewProps) {
  const m = (
    extension.options as { getMessages: () => TiptapEditorMessages }
  ).getMessages()
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const [draftHeight, setDraftHeight] = React.useState<number | null>(null)

  const chartData = React.useMemo(
    () => parseChartData(node.attrs.data),
    [node.attrs.data],
  )
  const attrHeight = clampDiagramHeight(
    node.attrs.height ?? CHART_DEFAULT_HEIGHT,
  )
  const height = draftHeight ?? attrHeight

  const [heightSnapshot, setHeightSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (heightSnapshot?.[0] !== attrHeight) {
    setHeightSnapshot([attrHeight])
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
    if (editor.isEditable) setDialogOpen(true)
  }

  const toggleFullscreen = () => {
    if (containerRef.current) toggleDiagramFullscreen(containerRef.current)
  }

  useBlockNodeEvent(containerRef, BLOCK_NODE_EDIT_EVENT, openDialog)
  useBlockNodeEvent(containerRef, BLOCK_NODE_FULLSCREEN_EVENT, toggleFullscreen)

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

  const handleSave = (nextData: ChartData) => {
    updateAttributes({ data: serializeChartData(nextData) })
    setDialogOpen(false)
  }

  return (
    <NodeViewWrapper
      ref={containerRef}
      data-content-type="chart"
      data-diagram-fullscreen-root=""
      className="group/diagram relative my-3 rounded-xl bg-(--tiptap-well) shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]"
    >
      {editor.isEditable && (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={m.edit}
          title={m.edit}
          className="absolute top-2 right-2 z-10"
          onClick={openDialog}
        >
          <Pencil />
        </Button>
      )}

      <React.Suspense
        fallback={
          <div
            style={{ height }}
            className="flex w-full items-center justify-center p-4"
          >
            <Spinner />
          </div>
        }
      >
        <ChartCanvas data={chartData} height={height} />
      </React.Suspense>

      {editor.isEditable && !isFullscreen && (
        <div
          contentEditable={false}
          role="separator"
          aria-orientation="horizontal"
          aria-label={m.diagramResizeHeight}
          title={m.diagramResizeHeight}
          onPointerDown={startHeightDrag}
          className="tiptap-edit-only absolute bottom-1 left-1/2 h-1.5 w-16 -translate-x-1/2 cursor-ns-resize touch-none rounded-full bg-border opacity-0 transition-opacity group-hover/diagram:opacity-100 hover:bg-muted-foreground/60"
        />
      )}

      {dialogOpen && (
        <React.Suspense fallback={null}>
          <ChartEditDialog
            value={chartData}
            isOpen={dialogOpen}
            onOpenChange={setDialogOpen}
            onSubmit={handleSave}
            messages={m}
          />
        </React.Suspense>
      )}
    </NodeViewWrapper>
  )
}
