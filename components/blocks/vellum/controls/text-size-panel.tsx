"use client"
"use no memo"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import { useEditorState } from "@tiptap/react"

import { Button } from "@/components/ui/button"
import { Field, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { VellumMessages } from "../i18n"
import { ChoiceChips } from "./choice-chips"

/** Preset font sizes (px) shown as quick-pick chips. */
const FONT_SIZE_PRESETS = ["12", "14", "16", "18", "20", "24", "30", "36"]
/** Preset line-height multipliers (unitless, inherits nicely on inline spans). */
const LINE_HEIGHT_PRESETS = ["1", "1.15", "1.5", "1.75", "2"]

export interface TextSizeFieldProps {
  editor: Editor
  messages: VellumMessages
}

/** Parse a positive CSS number such as "16px" or "1.5". */
function parsePositive(value: unknown): number | null {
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
          fontSize: parsePositive(attrs.fontSize),
          lineHeight: (attrs.lineHeight as string | undefined) ?? "",
        }
      },
    }) ?? { fontSize: null, lineHeight: "" }
  )
}

// No `.focus()` in these: on desktop the panel lives inside a Popover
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

/** One setting: name, exact value and reset on the first row, presets below. */
function SizeSetting({
  label,
  placeholder,
  unit,
  resetLabel,
  presets,
  columns,
  value,
  onValueChange,
}: {
  label: string
  placeholder: string
  unit?: string
  resetLabel: string
  presets: readonly string[]
  columns: string
  /** Current value as text; empty while the default applies. */
  value: string
  onValueChange: (value: number | null) => void
}) {
  // Local draft so typing in the input doesn't dispatch on every keystroke;
  // kept in sync when the selection's value changes elsewhere.
  const [draft, setDraft] = React.useState(value)
  const [valueSnapshot, setValueSnapshot] = React.useState(value)
  if (valueSnapshot !== value) {
    setValueSnapshot(value)
    setDraft(value)
  }

  const commitDraft = () => {
    if (draft.trim() !== value) onValueChange(parsePositive(draft))
  }

  return (
    <Field>
      <div className="flex min-h-9 items-center gap-2 md:min-h-7">
        <FieldTitle className="me-auto min-w-0">{label}</FieldTitle>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => onValueChange(null)}
          >
            {resetLabel}
          </Button>
        )}
        <Input
          size="sm"
          value={draft}
          placeholder="–"
          title={placeholder}
          inputMode="decimal"
          aria-label={label}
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
          className="w-16 text-center tabular-nums"
        />
        {unit && (
          <span className="shrink-0 text-muted-foreground">{unit}</span>
        )}
      </div>
      <ChoiceChips
        label={label}
        items={presets.map((preset) => ({ value: preset, label: preset }))}
        value={presets.includes(value) ? value : null}
        onValueChange={(next) => onValueChange(parsePositive(next))}
        className={columns}
      />
    </Field>
  )
}

/**
 * Font-size + line-height controls for the current selection. Both ride the
 * `textStyle` mark (`@tiptap/extension-text-style`'s FontSize / LineHeight),
 * so they apply to the selected text (or, on a collapsed cursor, to the next
 * typed characters). Content of the toolbar and selection bubble menu popovers.
 */
export function TextSizeField({ editor, messages: m }: TextSizeFieldProps) {
  const state = useTextSizeState(editor)

  return (
    <div className="flex flex-col gap-4">
      <SizeSetting
        label={m.fontSize}
        placeholder={m.fontSizePlaceholder}
        unit="px"
        resetLabel={m.sizeDefault}
        presets={FONT_SIZE_PRESETS}
        columns="grid-cols-4"
        value={state.fontSize === null ? "" : String(state.fontSize)}
        onValueChange={(value) => applyFontSize(editor, value)}
      />
      <SizeSetting
        label={m.lineHeight}
        placeholder={m.lineHeightPlaceholder}
        resetLabel={m.sizeDefault}
        presets={LINE_HEIGHT_PRESETS}
        columns="grid-cols-5"
        value={state.lineHeight}
        onValueChange={(value) =>
          applyLineHeight(editor, value === null ? null : String(value))
        }
      />
    </div>
  )
}
