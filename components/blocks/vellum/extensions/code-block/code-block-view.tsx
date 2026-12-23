"use client"
"use no memo"

import * as React from "react"
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from "@tiptap/react"
import { Check, ChevronDown, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockHeader,
} from "@/components/ui/code-block"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"

import type { VellumMessages } from "../../i18n"
import { CODE_BLOCK_LANGUAGES, ensureLowlightGrammars } from "./code-block"

function CodeBlockViewBase({
  editor,
  extension,
  node,
  getPos,
  updateAttributes,
  messages: m,
}: ReactNodeViewProps & { messages: VellumMessages }) {
  const [search, setSearch] = React.useState("")
  const [languageOpen, setLanguageOpen] = React.useState(false)

  const language: string = node.attrs.language || "plaintext"
  const languageClassPrefix: string =
    extension.options.languageClassPrefix ?? "language-"
  const lineCount = node.textContent.split("\n").length

  React.useEffect(() => {
    if (!language || language === "plaintext") return
    let cancelled = false
    void ensureLowlightGrammars().then((justLoaded) => {
      if (cancelled || !justLoaded || editor.isDestroyed) return
      const pos = getPos()
      const current = pos === undefined ? null : editor.state.doc.nodeAt(pos)
      if (pos === undefined || current?.type.name !== "codeBlock") return
      // CodeBlockLowlight only recalculates decorations when the document
      // changes, so rewrite this block with its own attributes. The content
      // stays the same: keep it out of the undo history and `onUpdate`.
      editor.view.dispatch(
        editor.state.tr
          .setNodeMarkup(pos, undefined, current.attrs)
          .setMeta("addToHistory", false)
          .setMeta("preventUpdate", true),
      )
    })
    return () => {
      cancelled = true
    }
  }, [editor, getPos, language])

  const deleteNode = () => {
    const pos = getPos()
    if (pos === undefined) return

    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.delete(pos, pos + node.nodeSize)
        return true
      })
      .run()
  }

  return (
    <NodeViewWrapper className="my-3">
      <CodeBlock glass={false} surface="over-glass">
        <CodeBlockHeader contentEditable={false} className="pb-1.5">
          <Popover
            open={languageOpen}
            onOpenChange={(open) => {
              setLanguageOpen(open)
              if (open) setSearch("")
            }}
          >
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-label={m.codeLanguage}
                  className="vellum-edit-interactive -ms-1.5 gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
                >
                  {language}
                  <ChevronDown className="vellum-edit-only size-3!" />
                </Button>
              }
            />
            <PopoverContent align="start" className="w-44 p-1">
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={m.searchLanguage}
                className="mb-1 h-8"
              />
              <ScrollArea className="h-56">
                {CODE_BLOCK_LANGUAGES.filter(
                  (item) =>
                    !search ||
                    item.toLowerCase().startsWith(search.toLowerCase()),
                ).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="flex w-full cursor-default items-center gap-2 rounded-[7px] px-2 py-1 text-start font-mono text-xs hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)"
                    onClick={() => {
                      // Not `setCodeBlock`: that targets the block holding the
                      // caret, which may be a different one.
                      updateAttributes({ language: item })
                      setLanguageOpen(false)
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate">{item}</span>
                    {item === language && (
                      <Check className="size-3.5 shrink-0" />
                    )}
                  </button>
                ))}
              </ScrollArea>
            </PopoverContent>
          </Popover>

          <CodeBlockActions>
            <CodeBlockCopyButton value={node.textContent} />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={m.deleteBlock}
              title={m.deleteBlock}
              className="vellum-edit-only rounded-full text-muted-foreground hover:text-destructive"
              onClick={deleteNode}
            >
              <Trash2 />
            </Button>
          </CodeBlockActions>
        </CodeBlockHeader>

        {/* Editable code body with fixed line-number gutter matching ui/code-block */}
        <div
          dir="ltr"
          className="flex min-h-0 min-w-0 items-stretch overflow-x-hidden text-left font-mono leading-[1.6]"
        >
          <span
            contentEditable={false}
            aria-hidden="true"
            className="flex shrink-0 flex-col border-e border-black/[0.06] py-2 ps-3.5 pe-3 text-muted-foreground/60 select-none md:ps-3 md:pe-2.5 dark:border-white/[0.08]"
          >
            {Array.from({ length: lineCount }, (_, index) => (
              <span key={index} className="min-w-6 text-end tabular-nums">
                {index + 1}
              </span>
            ))}
          </span>
          {/* `whitespace-pre!` beats the editor's inherited pre-wrap, so long
              lines scroll horizontally instead of wrapping — keeping the
              line-number gutter aligned with logical lines. */}
          <pre className="m-0 min-w-0 flex-1 overflow-x-auto border-0 bg-transparent py-2 ps-3 pe-3.5 whitespace-pre! [scrollbar-width:thin] md:ps-2.5 md:pe-3">
            <code
              className={language ? languageClassPrefix + language : undefined}
            >
              <NodeViewContent className="min-w-1 whitespace-pre!" />
            </code>
          </pre>
        </div>
      </CodeBlock>
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createCodeBlockView(getMessages: () => VellumMessages) {
  return function CodeBlockView(props: ReactNodeViewProps) {
    return <CodeBlockViewBase {...props} messages={getMessages()} />
  }
}
