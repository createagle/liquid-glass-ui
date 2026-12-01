import type { ChainedCommands, Editor } from "@tiptap/core"
import {
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  List,
  ListOrdered,
  ListTodo,
  TextQuote,
  Type,
  type LucideIcon,
} from "lucide-react"

import type { TiptapEditorMessages } from "../i18n"

/** 「转换为」目标块类型——块手柄菜单与选区气泡菜单共用一份清单。 */
export interface TurnIntoItem {
  key: string
  label: string
  icon: LucideIcon
  /** 当前选区是否已是该类型（气泡菜单的高亮态用）。 */
  isActive: (editor: Editor) => boolean
  /** 在调用方准备好的链（已定位好选区）上追加转换命令。 */
  apply: (chain: ChainedCommands) => ChainedCommands
}

export function getTurnIntoItems(m: TiptapEditorMessages): TurnIntoItem[] {
  return [
    {
      key: "paragraph",
      label: m.paragraph,
      icon: Type,
      isActive: (editor) => editor.isActive("paragraph"),
      apply: (chain) => chain.setParagraph(),
    },
    {
      key: "heading1",
      label: m.heading1,
      icon: Heading1,
      isActive: (editor) => editor.isActive("heading", { level: 1 }),
      apply: (chain) => chain.toggleHeading({ level: 1 }),
    },
    {
      key: "heading2",
      label: m.heading2,
      icon: Heading2,
      isActive: (editor) => editor.isActive("heading", { level: 2 }),
      apply: (chain) => chain.toggleHeading({ level: 2 }),
    },
    {
      key: "heading3",
      label: m.heading3,
      icon: Heading3,
      isActive: (editor) => editor.isActive("heading", { level: 3 }),
      apply: (chain) => chain.toggleHeading({ level: 3 }),
    },
    {
      key: "heading4",
      label: m.heading4,
      icon: Heading4,
      isActive: (editor) => editor.isActive("heading", { level: 4 }),
      apply: (chain) => chain.toggleHeading({ level: 4 }),
    },
    {
      key: "heading5",
      label: m.heading5,
      icon: Heading5,
      isActive: (editor) => editor.isActive("heading", { level: 5 }),
      apply: (chain) => chain.toggleHeading({ level: 5 }),
    },
    {
      key: "heading6",
      label: m.heading6,
      icon: Heading6,
      isActive: (editor) => editor.isActive("heading", { level: 6 }),
      apply: (chain) => chain.toggleHeading({ level: 6 }),
    },
    {
      key: "bulletList",
      label: m.bulletList,
      icon: List,
      isActive: (editor) => editor.isActive("bulletList"),
      apply: (chain) => chain.toggleBulletList(),
    },
    {
      key: "orderedList",
      label: m.orderedList,
      icon: ListOrdered,
      isActive: (editor) => editor.isActive("orderedList"),
      apply: (chain) => chain.toggleOrderedList(),
    },
    {
      key: "taskList",
      label: m.taskList,
      icon: ListTodo,
      isActive: (editor) => editor.isActive("taskList"),
      apply: (chain) => chain.toggleTaskList(),
    },
    {
      key: "blockquote",
      label: m.blockquote,
      icon: TextQuote,
      isActive: (editor) => editor.isActive("blockquote"),
      apply: (chain) => chain.toggleBlockquote(),
    },
    {
      key: "codeBlock",
      label: m.codeBlock,
      icon: Code,
      isActive: (editor) => editor.isActive("codeBlock"),
      apply: (chain) => chain.toggleCodeBlock(),
    },
  ]
}

/** 能作为「转换为」出发点的块节点（其余如图片/图表/表格等不提供转换）。 */
export const TURN_INTO_SOURCE_NODES = new Set([
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "taskList",
  "blockquote",
  "codeBlock",
])

/** 支持文本对齐的块节点（与 extension-kit 里 TextAlign.types 一致）。 */
export const ALIGNABLE_NODES = new Set(["paragraph", "heading"])
