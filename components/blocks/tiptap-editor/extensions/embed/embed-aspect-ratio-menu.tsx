"use client"

"use no memo"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"

import { useIsMobile } from "@/hooks/use-mobile"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"
import { normalizeEmbedAspectRatio } from "./embed-sizing"

const ASPECT_RATIO_PRESETS = [
  { label: "16:9", value: "16 / 9" },
  { label: "4:3", value: "4 / 3" },
  { label: "1:1", value: "1 / 1" },
  { label: "9:16", value: "9 / 16" },
] as const

export interface EmbedAspectRatioItemsProps {
  editor: Editor
  node: PMNode
  pos: number
  messages: TiptapEditorMessages
}

function setAspectRatio(editor: Editor, pos: number, value: string | null) {
  editor
    .chain()
    .focus()
    .command(({ tr }) => {
      tr.setNodeAttribute(pos, "aspectRatio", value)
      return true
    })
    .run()
}

/** Controls rendered inside the embed block's drag-handle context menu. */
export function EmbedAspectRatioItems({
  editor,
  node,
  pos,
  messages: m,
}: EmbedAspectRatioItemsProps) {
  const isMobile = useIsMobile()
  const currentRatio = normalizeEmbedAspectRatio(node.attrs.aspectRatio) ?? ""
  const [draft, setDraft] = React.useState(currentRatio)

  const [currentRatioSnapshot, setcurrentRatioSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (currentRatioSnapshot?.[0] !== currentRatio) {
    setcurrentRatioSnapshot([currentRatio])
    setDraft(currentRatio)
  }

  const commitDraft = () => {
    const value = draft.trim()
    if (!value) {
      setAspectRatio(editor, pos, null)
      return
    }

    const normalized = normalizeEmbedAspectRatio(value)
    if (!normalized) {
      setDraft(currentRatio)
      return
    }
    setAspectRatio(editor, pos, normalized)
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        isMobile ? "px-3 py-2.5" : "w-56 p-1.5",
      )}
      onClick={(event) => event.stopPropagation()}
    >
      <div
        className={cn(
          "text-xs font-medium text-muted-foreground",
          isMobile && "text-[16px]/[21px] text-foreground",
        )}
      >
        {m.embedAspectRatio}
      </div>
      <div className="grid grid-cols-4 gap-1">
        {ASPECT_RATIO_PRESETS.map((preset) => {
          const active =
            currentRatio === normalizeEmbedAspectRatio(preset.value)
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={active}
              onClick={() => setAspectRatio(editor, pos, preset.value)}
              className={cn(
                "h-8 rounded-md border border-border px-1 text-xs text-foreground transition-colors hover:bg-(--tiptap-well)",
                active && "border-(--apple-blue) bg-(--tiptap-well)",
              )}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <Input
          value={draft}
          aria-label={m.embedAspectRatioCustom}
          placeholder={m.embedAspectRatioPlaceholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              commitDraft()
            }
          }}
          onBlur={commitDraft}
          className="h-8 min-w-0 text-xs"
        />
        <button
          type="button"
          disabled={!currentRatio}
          onClick={() => setAspectRatio(editor, pos, null)}
          className="shrink-0 text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
        >
          {m.embedAspectRatioAuto}
        </button>
      </div>
    </div>
  )
}
