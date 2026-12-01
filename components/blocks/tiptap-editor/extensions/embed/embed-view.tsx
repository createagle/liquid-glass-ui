"use client"
"use no memo"

import * as React from "react"
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"
import { Pencil, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"

import { cn } from "cn"

import {
  BLOCK_NODE_EDIT_EVENT,
  BLOCK_NODE_FULLSCREEN_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import type { TiptapEditorMessages } from "../../i18n"
import { clampDiagramHeight } from "../diagram/diagram-sizing"
import { toggleDiagramFullscreen } from "../diagram/viewer/viewer-fullscreen"
import { normalizeEmbedAspectRatio } from "./embed-sizing"
import { EmbedInputDialog } from "./embed-input-dialog"
import { resolveEmbedUrl } from "./providers"

function EmbedViewBase({
  editor,
  node,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: TiptapEditorMessages }) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  // Height being dragged, shown live before it's committed to the node attrs
  // on pointerup (committing every move would spam the undo history).
  const [draftHeight, setDraftHeight] = React.useState<number | null>(null)

  const src = (node.attrs.src as string) ?? ""
  // Stored srcs are untrusted (documents can be imported from files) — only
  // a src the registry still recognizes gets an iframe.
  const resolved = React.useMemo(() => resolveEmbedUrl(src), [src])

  const attrHeight = clampDiagramHeight(
    node.attrs.height ?? resolved?.provider.defaultHeight,
  )
  const aspectRatio = normalizeEmbedAspectRatio(node.attrs.aspectRatio)
  const height = draftHeight ?? attrHeight
  // While the resize handle is dragging, the iframe must not swallow the
  // window pointermove stream.
  const dragging = draftHeight !== null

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

  useBlockNodeEvent(containerRef, BLOCK_NODE_EDIT_EVENT, () =>
    setDialogOpen(true),
  )
  useBlockNodeEvent(containerRef, BLOCK_NODE_FULLSCREEN_EVENT, () => {
    if (containerRef.current) {
      toggleDiagramFullscreen(containerRef.current)
    }
  })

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
      data-content-type="embed"
      data-diagram-fullscreen-root=""
      className="group/embed relative my-3 overflow-hidden rounded-xl bg-(--tiptap-well) shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]"
    >
      {editor.isEditable && (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={m.edit}
          title={m.edit}
          className="absolute top-2 right-2 z-10"
          onClick={() => setDialogOpen(true)}
        >
          <Pencil />
        </Button>
      )}
      {resolved ? (
        <div
          data-diagram-viewport=""
          className="w-full"
          style={aspectRatio ? { aspectRatio } : { height }}
        >
          <iframe
            src={resolved.src}
            title={resolved.provider.name}
            allow={resolved.provider.allow}
            sandbox={resolved.provider.sandbox}
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className={cn(
              "size-full border-0",
              dragging && "pointer-events-none",
            )}
          />
        </div>
      ) : (
        <div className="flex items-start gap-2 p-4 text-sm text-destructive">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0">
            <div className="font-medium">{m.embedInvalid}</div>
            {src && (
              <div className="mt-1 text-xs break-all opacity-80">{src}</div>
            )}
          </div>
        </div>
      )}

      {resolved && !aspectRatio && editor.isEditable && !isFullscreen && (
        <div
          contentEditable={false}
          role="separator"
          aria-orientation="horizontal"
          aria-label={m.diagramResizeHeight}
          title={m.diagramResizeHeight}
          onPointerDown={startHeightDrag}
          className="tiptap-edit-only absolute bottom-1 left-1/2 h-1.5 w-16 -translate-x-1/2 cursor-ns-resize touch-none rounded-full bg-border opacity-0 transition-opacity group-hover/embed:opacity-100 hover:bg-muted-foreground/60"
        />
      )}

      {dialogOpen && (
        <EmbedInputDialog
          value={src}
          isOpen={dialogOpen}
          onOpenChange={setDialogOpen}
          messages={m}
          onSubmit={(next) => {
            updateAttributes({ src: next.src, provider: next.provider.name })
            setDialogOpen(false)
          }}
        />
      )}
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createEmbedView(getMessages: () => TiptapEditorMessages) {
  return function EmbedView(props: ReactNodeViewProps) {
    return <EmbedViewBase {...props} messages={getMessages()} />
  }
}
