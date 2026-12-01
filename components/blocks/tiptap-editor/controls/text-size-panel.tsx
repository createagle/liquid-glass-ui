"use client"
"use no memo"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import { useEditorState } from "@tiptap/react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "cn"
import type { TiptapEditorMessages } from "../i18n"

/** Preset font sizes (px) shown as quick-pick chips. */
const FONT_SIZE_PRESETS = [12, 14, 16, 18, 20, 24, 30, 36]
/** Preset line-height multipliers (unitless, inherits nicely on inline spans). */
const LINE_HEIGHT_PRESETS = ["1", "1.15", "1.5", "1.75", "2"]

export interface TextSizeFieldProps {
  editor: Editor
  messages: TiptapEditorMessages
}

/** Parse a positive CSS number such as "16px" or "1.5". */
function parsePx(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null
  const n = Number.parseFloat(String(value))
  return Number.isFinite(n) && n > 0 ? n : null
}

interface TextSizeState {
  fontSize: number | null
  lineHeight: string
}

function useTextSizeState(editor: Editor): TextSizeState {
  return (
    useEditorState({
      editor,
      selector: ({ editor: currentEditor }) => {
        if (!currentEditor || currentEditor.isDestroyed) {
          return { fontSize: null, lineHeight: "" }
        }
        const attrs = currentEditor.getAttributes("textStyle")
        return {
          fontSize: parsePx(attrs.fontSize),
          lineHeight: (attrs.lineHeight as string | undefined) ?? "",
        }
      },
    }) ?? { fontSize: null, lineHeight: "" }
  )
}

// No `.focus()` in these: on desktop the panel lives inside a Radix Popover
// that closes on focus-out, so refocusing the editor on every change would
// shut the popover mid-interaction. ProseMirror keeps the selection while
// blurred, so the commands still apply to the selected text.
function applyFontSize(editor: Editor, px: number | null) {
  if (px != null && px > 0) {
    editor.chain().setFontSize(`${px}px`).run()
  } else {
    editor.chain().unsetFontSize().run()
  }
}

function applyLineHeight(editor: Editor, value: string | null) {
  if (value) {
    editor.chain().setLineHeight(value).run()
  } else {
    editor.chain().unsetLineHeight().run()
  }
}

function sanitizeDecimalInput(value: string): string {
  const sanitized = value.replace(/[^\d.]/g, "")
  const [integer, ...fraction] = sanitized.split(".")
  return fraction.length > 0 ? `${integer}.${fraction.join("")}` : integer
}

function parseInputNumber(value: string): number | null {
  const n = Number.parseFloat(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

/**
 * Font-size + line-height controls for the current selection. Both ride the
 * `textStyle` mark (`@tiptap/extension-text-style`'s FontSize / LineHeight),
 * so they apply to the selected text (or, on a collapsed cursor, to the next
 * typed characters). This panel is used by the toolbar popover/drawer and the
 * selection bubble menu.
 */
export function TextSizeField({ editor, messages: m }: TextSizeFieldProps) {
  const state = useTextSizeState(editor)

  // Local draft so typing in the input doesn't dispatch on every keystroke;
  // kept in sync when the selection's font size changes elsewhere.
  const [draft, setDraft] = React.useState("")
  const [lineHeightDraft, setLineHeightDraft] = React.useState("")
  const [state_fontSizeSnapshot, setstate_fontSizeSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (state_fontSizeSnapshot?.[0] !== state.fontSize) {
    setstate_fontSizeSnapshot([state.fontSize])
    setDraft(state.fontSize != null ? String(state.fontSize) : "")
  }

  const [state_lineHeightSnapshot, setstate_lineHeightSnapshot] =
    React.useState<readonly unknown[] | null>(null)
  if (state_lineHeightSnapshot?.[0] !== state.lineHeight) {
    setstate_lineHeightSnapshot([state.lineHeight])
    setLineHeightDraft(state.lineHeight)
  }

  const commitDraft = () => {
    const trimmed = draft.trim()
    if (!trimmed) {
      applyFontSize(editor, null)
      return
    }
    applyFontSize(editor, parseInputNumber(trimmed))
  }

  const commitLineHeightDraft = () => {
    applyLineHeight(
      editor,
      parseInputNumber(lineHeightDraft)?.toString() ?? null,
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Font size */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {m.fontSize}
          </span>
          <div className="flex min-w-0 items-center gap-1.5">
            <Input
              value={draft}
              placeholder={m.fontSizePlaceholder}
              inputMode="decimal"
              onChange={(event) =>
                setDraft(sanitizeDecimalInput(event.target.value))
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  commitDraft()
                }
              }}
              onBlur={commitDraft}
              className="h-8 w-16"
              aria-label={m.fontSize}
            />
            <span className="shrink-0 text-xs text-muted-foreground">px</span>
            <button
              type="button"
              className="shrink-0 text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
              disabled={state.fontSize == null}
              onClick={() => applyFontSize(editor, null)}
            >
              {m.sizeDefault}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {FONT_SIZE_PRESETS.map((px) => (
            <Button
              key={px}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyFontSize(editor, px)}
              className={cn(
                "h-7 px-0 font-normal",
                state.fontSize === px &&
                  "border-(--apple-blue) bg-(--tiptap-well) text-foreground",
              )}
            >
              {px}
            </Button>
          ))}
        </div>
      </div>

      {/* Line height */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {m.lineHeight}
          </span>
          <div className="flex min-w-0 items-center gap-1.5">
            <Input
              value={lineHeightDraft}
              placeholder={m.lineHeightPlaceholder}
              inputMode="decimal"
              onChange={(event) =>
                setLineHeightDraft(sanitizeDecimalInput(event.target.value))
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  commitLineHeightDraft()
                }
              }}
              onBlur={commitLineHeightDraft}
              className="h-8 w-16"
              aria-label={m.lineHeight}
            />
            <button
              type="button"
              className="shrink-0 text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
              disabled={!state.lineHeight}
              onClick={() => applyLineHeight(editor, null)}
            >
              {m.sizeDefault}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {LINE_HEIGHT_PRESETS.map((value) => (
            <Button
              key={value}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applyLineHeight(editor, value)}
              className={cn(
                "h-7 px-0 font-normal",
                state.lineHeight === value &&
                  "border-(--apple-blue) bg-(--tiptap-well) text-foreground",
              )}
            >
              {value}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
