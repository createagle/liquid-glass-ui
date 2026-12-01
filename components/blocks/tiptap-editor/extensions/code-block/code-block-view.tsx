"use client"
"use no memo"

import * as React from "react"
import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from "@tiptap/react"
import { common } from "lowlight"
import { Check, ChevronDown, Copy, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"

const LANGUAGES = ["plaintext", ...Object.keys(common).sort()]

function CodeBlockViewBase({
  editor,
  extension,
  node,
  getPos,
  messages: m,
}: ReactNodeViewProps & { messages: TiptapEditorMessages }) {
  const [search, setSearch] = React.useState("")
  const [languageOpen, setLanguageOpen] = React.useState(false)
  const [isCopied, setCopied] = React.useState(false)

  const language: string = node.attrs.language || "plaintext"
  const languageClassPrefix: string =
    extension.options.languageClassPrefix ?? "language-"
  const lineCount = node.textContent.split("\n").length

  const copyCode = () => {
    if (isCopied) return
    void navigator.clipboard.writeText(node.textContent).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    })
  }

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
    <NodeViewWrapper className="my-3 overflow-hidden rounded-xl bg-(--tiptap-well) shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]">
      {/* Header */}
      <div
        contentEditable={false}
        className="flex items-center gap-1 border-b border-black/[0.06] px-2 py-1 dark:border-white/[0.08]"
      >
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
                className="tiptap-edit-interactive gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
              >
                {language}
                <ChevronDown className="tiptap-edit-only size-3!" />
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
              {LANGUAGES.filter(
                (item) =>
                  !search ||
                  item.toLowerCase().startsWith(search.toLowerCase()),
              ).map((item) => (
                <button
                  key={item}
                  type="button"
                  className="flex w-full cursor-default items-center gap-2 rounded-[7px] px-2 py-1 text-left font-mono text-xs hover:bg-(--apple-blue) hover:text-white active:bg-(--apple-blue-pressed)"
                  onClick={() => {
                    editor
                      .chain()
                      .focus(undefined, { scrollIntoView: false })
                      .setCodeBlock({ language: item })
                      .run()
                    setLanguageOpen(false)
                  }}
                >
                  <span className="min-w-0 flex-1 truncate">{item}</span>
                  {item === language && <Check className="size-3.5 shrink-0" />}
                </button>
              ))}
            </ScrollArea>
          </PopoverContent>
        </Popover>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={m.copyCode}
          title={m.copyCode}
          className="ms-auto text-muted-foreground hover:text-foreground"
          onClick={copyCode}
        >
          {isCopied ? <Check className="text-(--tiptap-green)" /> : <Copy />}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={m.deleteBlock}
          title={m.deleteBlock}
          className="tiptap-edit-only text-muted-foreground hover:text-destructive"
          onClick={deleteNode}
        >
          <Trash2 />
        </Button>
      </div>

      {/* Code body with line numbers */}
      <div className="flex overflow-x-auto font-mono text-sm leading-relaxed">
        <div
          contentEditable={false}
          className="sticky left-0 z-10 shrink-0 bg-(--tiptap-well) py-3 ps-3 pe-2 text-end text-muted-foreground/70 select-none"
          aria-hidden
        >
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        {/* `whitespace-pre!` beats the editor's inherited pre-wrap, so long
            lines scroll horizontally instead of wrapping — keeping the
            line-number gutter aligned with logical lines. */}
        <pre className="grow p-3 ps-2 whitespace-pre!">
          <code
            className={language ? languageClassPrefix + language : undefined}
          >
            <NodeViewContent className="min-w-1 whitespace-pre!" />
          </code>
        </pre>
      </div>
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createCodeBlockView(getMessages: () => TiptapEditorMessages) {
  return function CodeBlockView(props: ReactNodeViewProps) {
    return <CodeBlockViewBase {...props} messages={getMessages()} />
  }
}
