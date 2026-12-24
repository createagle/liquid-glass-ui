"use client"
"use no memo"

import * as React from "react"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ColorPicker, ColorPickerPanel } from "@/components/ui/color-picker"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { normalizeColor } from "./color"

export interface ColorPanelProps {
  clearLabel: string
  /** 色值输入框的提示。 */
  placeholder: string
  value: string
  onValueChange: (value: string) => void
}

/**
 * While typing: a half-typed color is not valid yet and must not reach the
 * document, so the field shows the draft and only whole colors are passed on.
 */
function useColorDraft(
  value: string,
  onValueChange: (value: string) => void,
) {
  const [draft, setDraft] = React.useState<string | null>(null)
  return {
    text: draft ?? value.toUpperCase(),
    onTextChange: (next: string) => {
      setDraft(next)
      if (!next.trim() || normalizeColor(next)) {
        onValueChange(normalizeColor(next))
      }
    },
    endDraft: () => setDraft(null),
  }
}

/**
 * Gradient, presets, hex input and clear button, without any popover of its
 * own: the panel is the content of a toolbar popover, a bubble menu popover or
 * a block submenu.
 */
export function ColorPanel({
  clearLabel,
  placeholder,
  value,
  onValueChange,
}: ColorPanelProps) {
  const { text, onTextChange, endDraft } = useColorDraft(value, onValueChange)

  return (
    <div className="flex flex-col gap-3.5">
      <ColorPickerPanel value={value} onValueChange={onValueChange} />
      <div className="flex items-center gap-2">
        <Input
          size="sm"
          value={text}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={7}
          autoComplete="off"
          spellCheck={false}
          dir={text ? "ltr" : undefined}
          onChange={(event) => onTextChange(event.target.value)}
          onBlur={endDraft}
          className="font-mono tabular-nums rtl:text-right"
        />
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground"
            aria-label={clearLabel}
            title={clearLabel}
            onClick={() => {
              endDraft()
              onValueChange("")
            }}
          >
            <XIcon />
          </Button>
        )}
      </div>
    </div>
  )
}

/** A labeled row with the library's `ColorPicker` (swatch, hex input, clear). */
export function ColorPickerField({
  label,
  value,
  onValueChange,
}: Pick<ColorPanelProps, "value" | "onValueChange"> & { label: string }) {
  const id = React.useId()
  const { text, onTextChange, endDraft } = useColorDraft(value, onValueChange)

  return (
    <Field orientation="horizontal">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <ColorPicker
        id={id}
        size="sm"
        title={label}
        value={text}
        onValueChange={onTextChange}
        onBlur={endDraft}
        className="w-48 shrink-0 md:w-40"
      />
    </Field>
  )
}
