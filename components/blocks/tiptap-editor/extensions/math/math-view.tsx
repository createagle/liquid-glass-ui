"use client"
"use no memo"

import * as React from "react"
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"
import katex from "katex"

import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"
import { MathInputDialog } from "./math-input-dialog"

function MathViewBase({
  editor,
  node,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: TiptapEditorMessages }) {
  const [dialogOpen, setDialogOpen] = React.useState(false)

  const latex = (node.attrs.latex as string) ?? ""
  const display = !!node.attrs.display

  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
      })
    } catch {
      return null
    }
  }, [latex, display])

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
          <code className="text-destructive">{latex}</code>
        )}
      </span>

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
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createMathView(getMessages: () => TiptapEditorMessages) {
  return function MathView(props: ReactNodeViewProps) {
    return <MathViewBase {...props} messages={getMessages()} />
  }
}
