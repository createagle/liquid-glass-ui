"use client"
"use no memo"

import type { Editor } from "@tiptap/core"
import { useEditorState } from "@tiptap/react"

import { ColorField } from "./color-field"
import { normalizeColor } from "./color"
import type { TiptapEditorMessages } from "../i18n"

export interface ColorFieldProps {
  editor: Editor
  messages: TiptapEditorMessages
}

/**
 * Text color picker for the current selection, built on the shared
 * `ColorField`. Rides the `textStyle` mark's `color` attr
 * (`@tiptap/extension-text-style`).
 */
export function TextColorField({ editor, messages: m }: ColorFieldProps) {
  const value =
    useEditorState({
      editor,
      selector: ({ editor }) =>
        editor && !editor.isDestroyed
          ? normalizeColor(editor.getAttributes("textStyle").color)
          : "",
    }) ?? ""

  const apply = (next: string) => {
    // No `.focus()`: on desktop these panels live inside a Radix Popover that
    // closes on focus-out, so pulling focus back into the editor on every
    // color change would slam the popover shut mid-interaction. ProseMirror
    // keeps the selection while blurred, so the command still targets it.
    if (next) {
      editor.chain().setColor(next).run()
    } else {
      editor.chain().unsetColor().run()
    }
  }

  return (
    <ColorField
      label={m.textColor}
      clearLabel={m.colorClear}
      placeholder={m.colorPlaceholder}
      value={value}
      onValueChange={apply}
    />
  )
}

/**
 * Background color picker for the current selection. Reuses the existing
 * `highlight` mark with `multicolor` enabled, so a bare "highlight" (no color
 * picked) still falls back to the default yellow `<mark>` styling in
 * styles.css.
 */
export function BackgroundColorField({ editor, messages: m }: ColorFieldProps) {
  const value =
    useEditorState({
      editor,
      selector: ({ editor }) =>
        editor && !editor.isDestroyed
          ? normalizeColor(editor.getAttributes("highlight").color)
          : "",
    }) ?? ""

  const apply = (next: string) => {
    // See TextColorField above: no `.focus()`, or the desktop popover closes
    // on every change. Selection is preserved while the editor is blurred.
    if (next) {
      editor.chain().setHighlight({ color: next }).run()
    } else {
      editor.chain().unsetHighlight().run()
    }
  }

  return (
    <ColorField
      label={m.backgroundColor}
      clearLabel={m.colorClear}
      placeholder={m.colorPlaceholder}
      value={value}
      onValueChange={apply}
    />
  )
}
