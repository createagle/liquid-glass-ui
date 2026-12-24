"use client"
"use no memo"

import * as React from "react"
import { useDocumentTheme } from "../../use-document-theme"
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from "@tiptap/react"

import { cn } from "cn"

import {
  BLOCK_NODE_EDIT_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import type { VellumMessages } from "../../i18n"
import { NodeEditButton, NodeError, nodeFrameClassName } from "../node-frame"
import { MermaidInputDialog } from "./mermaid-input-dialog"

import { renderMermaidSvg } from "./render"

function MermaidViewBase({
  editor,
  node,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: VellumMessages }) {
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
      className={cn("relative my-3", nodeFrameClassName)}
    >
      {/* Legacy text content needs a contentDOM, but only the rendered SVG is visible. */}
      <NodeViewContent hidden aria-hidden="true" />
      {editor.isEditable && (
        <NodeEditButton label={m.edit} onClick={openEditor} />
      )}
      {error && <NodeError title={m.mermaidError} detail={error} />}
      <div
        ref={containerRef}
        className={cn(
          "flex justify-center overflow-x-auto p-4 [&_svg]:max-w-full",
          error && "hidden",
        )}
      />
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
export function createMermaidView(getMessages: () => VellumMessages) {
  return function MermaidView(props: ReactNodeViewProps) {
    return <MermaidViewBase {...props} messages={getMessages()} />
  }
}
