"use client"

"use no memo"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { ChoiceChips } from "../../controls/choice-chips"
import { MenuForm } from "../../controls/menu-parts"
import type { VellumMessages } from "../../i18n"
import { normalizeEmbedAspectRatio } from "./embed-sizing"

const ASPECT_RATIO_PRESETS = ["16:9", "4:3", "1:1", "9:16"] as const

/** The stored number back as the preset it came from ("16:9", not "1.7778"). */
function presetOf(ratio: string) {
  return (
    ASPECT_RATIO_PRESETS.find(
      (preset) => normalizeEmbedAspectRatio(preset) === ratio,
    ) ?? null
  )
}

export interface EmbedAspectRatioItemsProps {
  editor: Editor
  node: PMNode
  pos: number
  messages: VellumMessages
}

// No `.focus()`: it would leave the menu and open the phone keyboard
function setAspectRatio(editor: Editor, pos: number, value: string | null) {
  editor
    .chain()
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
  const currentRatio = normalizeEmbedAspectRatio(node.attrs.aspectRatio) ?? ""
  const preset = presetOf(currentRatio)
  const currentText = preset ?? currentRatio
  const [draft, setDraft] = React.useState(currentText)

  const [currentRatioSnapshot, setcurrentRatioSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (currentRatioSnapshot?.[0] !== currentRatio) {
    setcurrentRatioSnapshot([currentRatio])
    setDraft(currentText)
  }

  const commitDraft = () => {
    const value = draft.trim()
    if (value === currentText) return
    if (!value) {
      setAspectRatio(editor, pos, null)
      return
    }

    const normalized = normalizeEmbedAspectRatio(value)
    if (!normalized) {
      setDraft(currentText)
      return
    }
    setAspectRatio(editor, pos, normalized)
  }

  return (
    <MenuForm>
      <ChoiceChips
        label={m.embedAspectRatio}
        items={ASPECT_RATIO_PRESETS.map((value) => ({ value, label: value }))}
        value={preset}
        onValueChange={(value) =>
          setAspectRatio(editor, pos, normalizeEmbedAspectRatio(value))
        }
        className="grid-cols-4"
      />
      <div className="flex items-center gap-2">
        <Input
          size="sm"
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
        />
        {currentRatio && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => setAspectRatio(editor, pos, null)}
          >
            {m.embedAspectRatioAuto}
          </Button>
        )}
      </div>
    </MenuForm>
  )
}
