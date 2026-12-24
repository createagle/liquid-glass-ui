import type { Editor } from "@tiptap/core"
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  type LucideIcon,
} from "lucide-react"

import type { BlockVerticalAlign } from "../extensions/block-vertical-align"
import type { VellumMessages } from "../i18n"

export type TextAlignment = "left" | "center" | "right" | "justify"

export interface AlignmentItem<T extends string> {
  value: T
  label: string
  icon: LucideIcon
}

/** 水平对齐——工具栏、选区气泡菜单与块手柄菜单共用一份清单。 */
export function getTextAlignments(
  m: VellumMessages,
): AlignmentItem<TextAlignment>[] {
  return [
    { value: "left", label: m.alignLeft, icon: AlignLeft },
    { value: "center", label: m.alignCenter, icon: AlignCenter },
    { value: "right", label: m.alignRight, icon: AlignRight },
    { value: "justify", label: m.alignJustify, icon: AlignJustify },
  ]
}

/** 块内的垂直对齐（块手柄菜单）。 */
export function getVerticalAlignments(
  m: VellumMessages,
): AlignmentItem<BlockVerticalAlign>[] {
  return [
    { value: "top", label: m.alignTop, icon: AlignVerticalJustifyStart },
    { value: "center", label: m.alignMiddle, icon: AlignVerticalJustifyCenter },
    { value: "bottom", label: m.alignBottom, icon: AlignVerticalJustifyEnd },
  ]
}

/** 当前选区的水平对齐；未设置时为 `"left"`。 */
export function activeTextAlignment(editor: Editor): TextAlignment {
  return (
    (["center", "right", "justify"] as const).find((value) =>
      editor.isActive({ textAlign: value }),
    ) ?? "left"
  )
}
