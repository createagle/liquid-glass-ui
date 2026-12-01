"use client"
"use no memo"

import * as React from "react"
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"

import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"
import { loadKatex, renderKatexSync } from "./render-katex"

const MathInputDialog = React.lazy(() =>
  import("./math-input-dialog").then((module) => ({
    default: module.MathInputDialog,
  })),
)

function MathViewBase({
  editor,
  node,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: TiptapEditorMessages }) {
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [katexReady, setKatexReady] = React.useState(
    () => renderKatexSync("x") !== null,
  )

  const latex = (node.attrs.latex as string) ?? ""
  const display = !!node.attrs.display

  React.useEffect(() => {
    if (katexReady) return
    let cancelled = false
    void loadKatex().then(() => {
      if (!cancelled) setKatexReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [katexReady])

  const html = React.useMemo(
    () => (katexReady ? renderKatexSync(latex, display) : null),
    [katexReady, latex, display],
  )

  return (
    <NodeViewWrapper
      as="span"
      data-content-type="math"
      className={cn(display && "block w-full")}
    >
      {/* The click target is separate from the dialog: dialog clicks bubble
          through the React tree and must not re-open it. */}
      <span
        onClick={() => {
          if (editor.isEditable) setDialogOpen(true)
        }}
        className={cn(
          "rounded px-0.5 transition-colors",
          display && "my-1 block overflow-x-auto text-center",
          editor.isEditable && "cursor-pointer hover:bg-(--tiptap-well)",
        )}
      >
        {html ? (
          <span dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code className={cn(katexReady && "text-destructive")}>{latex}</code>
        )}
      </span>

      {dialogOpen && (
        <React.Suspense fallback={null}>
          <MathInputDialog
            value={latex}
            display={display}
            isOpen={dialogOpen}
            onOpenChange={setDialogOpen}
            messages={m}
            onSubmit={(nextLatex, nextDisplay) => {
              updateAttributes({ latex: nextLatex, display: nextDisplay })
              setDialogOpen(false)
            }}
          />
        </React.Suspense>
      )}
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createMathView(getMessages: () => TiptapEditorMessages) {
  return function MathView(props: ReactNodeViewProps) {
    return <MathViewBase {...props} messages={getMessages()} />
  }
}
