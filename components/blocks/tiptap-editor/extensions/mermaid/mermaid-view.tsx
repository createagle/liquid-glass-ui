"use client"
"use no memo"

import * as React from "react"
import { useDocumentTheme } from "../../use-document-theme"
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from "@tiptap/react"
import { TriangleAlert } from "lucide-react"

import { cn } from "cn"

import {
  BLOCK_NODE_EDIT_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import type { TiptapEditorMessages } from "../../i18n"
import { MermaidInputDialog } from "./mermaid-input-dialog"

import { renderMermaidSvg } from "./render"

function MermaidViewBase({
  editor,
  node,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: TiptapEditorMessages }) {
  const isDark = useDocumentTheme() === "dark"
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [error, setError] = React.useState<string>()

  // `node.textContent` is retained as a fallback for older exported JSON
  // documents. The next edit writes `attrs.code` and migrates it in place.
  const code = (node.attrs.code as string) || node.textContent

  React.useEffect(() => {
    let cancelled = false

    const run = async () => {
      const container = containerRef.current
      if (!container || !code.trim()) return

      try {
        const result = await renderMermaidSvg(code, isDark)
        if (cancelled) return
        container.innerHTML = result.svg
        setError(undefined)
      } catch (renderError) {
        if (cancelled) return
        setError(
          renderError instanceof Error ? renderError.message : m.mermaidError,
        )
      }
    }
    void run()

    return () => {
      cancelled = true
    }
  }, [code, isDark, m.mermaidError])

  const openEditor = () => {
    if (editor.isEditable) setDialogOpen(true)
  }
  useBlockNodeEvent(rootRef, BLOCK_NODE_EDIT_EVENT, openEditor)

  return (
    <NodeViewWrapper
      ref={rootRef}
      data-content-type="mermaid"
      className="group/mermaid relative my-3 rounded-xl bg-(--tiptap-well) shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]"
    >
      {/* Legacy text content needs a contentDOM, but only the rendered SVG is visible. */}
      <NodeViewContent hidden aria-hidden="true" />
      <div
        role={editor.isEditable ? "button" : undefined}
        tabIndex={editor.isEditable ? 0 : undefined}
        aria-label={editor.isEditable ? m.mermaidDialogUpdateTitle : undefined}
        onClick={openEditor}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            openEditor()
          }
        }}
        className={cn(
          "rounded-lg outline-none",
          editor.isEditable &&
            "cursor-pointer hover:bg-(--tiptap-well) focus-visible:ring-3 focus-visible:ring-(--apple-blue)/45",
        )}
      >
        {error ? (
          <div className="flex items-start gap-2 p-4 text-sm text-destructive">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <div className="font-medium">{m.mermaidError}</div>
              <pre className="mt-1 overflow-x-auto text-xs whitespace-pre-wrap opacity-80">
                {error}
              </pre>
            </div>
          </div>
        ) : null}
        <div
          ref={containerRef}
          className={cn(
            "flex justify-center overflow-x-auto p-4 [&_svg]:max-w-full",
            error && "hidden",
          )}
        />
      </div>
      <MermaidInputDialog
        value={code}
        isOpen={dialogOpen}
        onOpenChange={setDialogOpen}
        messages={m}
        onSubmit={(nextCode) => {
          // This is the same NodeView transaction path used by the other
          // diagram blocks. It reliably emits Tiptap's update event, allowing
          // the enclosing lesson editor to autosave the new Mermaid source.
          updateAttributes({ code: nextCode })
          setDialogOpen(false)
        }}
      />
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createMermaidView(getMessages: () => TiptapEditorMessages) {
  return function MermaidView(props: ReactNodeViewProps) {
    return <MermaidViewBase {...props} messages={getMessages()} />
  }
}
