import type { ChainedCommands, Editor } from "@tiptap/core"
import type { Node as PMNode } from "@tiptap/pm/model"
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
} from "lucide-react"

import type { VellumMessages } from "../i18n"
import type { BlockOptionItem } from "./block-options"

/** 「转换为」目标块类型——块手柄菜单与选区气泡菜单共用一份清单。 */
export interface TurnIntoItem extends BlockOptionItem {
  /** 当前选区是否已是该类型（气泡菜单的高亮态用）。 */
  isActive: (editor: Editor) => boolean
  /** 在调用方准备好的链（已定位好选区）上追加转换命令。 */
  apply: (chain: ChainedCommands) => ChainedCommands
}

export function getTurnIntoItems(m: VellumMessages): TurnIntoItem[] {
  return [
    {
      key: "paragraph",
      label: m.paragraph,
      description: m.paragraphDesc,
      category: "text",
      icon: Type,
      isActive: (editor) => editor.isActive("paragraph"),
      apply: (chain) => chain.setParagraph(),
    },
    {
      key: "heading1",
      label: m.heading1,
      description: m.heading1Desc,
      category: "text",
      icon: Heading1,
      isActive: (editor) => editor.isActive("heading", { level: 1 }),
      apply: (chain) => chain.toggleHeading({ level: 1 }),
    },
    {
      key: "heading2",
      label: m.heading2,
      description: m.heading2Desc,
      category: "text",
      icon: Heading2,
      isActive: (editor) => editor.isActive("heading", { level: 2 }),
      apply: (chain) => chain.toggleHeading({ level: 2 }),
    },
    {
      key: "heading3",
      label: m.heading3,
      description: m.heading3Desc,
      category: "text",
      icon: Heading3,
      isActive: (editor) => editor.isActive("heading", { level: 3 }),
      apply: (chain) => chain.toggleHeading({ level: 3 }),
    },
    {
      key: "heading4",
      label: m.heading4,
      description: m.heading4Desc,
      category: "text",
      icon: Heading4,
      isActive: (editor) => editor.isActive("heading", { level: 4 }),
      apply: (chain) => chain.toggleHeading({ level: 4 }),
    },
    {
      key: "heading5",
      label: m.heading5,
      description: m.heading5Desc,
      category: "text",
      icon: Heading5,
      isActive: (editor) => editor.isActive("heading", { level: 5 }),
      apply: (chain) => chain.toggleHeading({ level: 5 }),
    },
    {
      key: "heading6",
      label: m.heading6,
      description: m.heading6Desc,
      category: "text",
      icon: Heading6,
      isActive: (editor) => editor.isActive("heading", { level: 6 }),
      apply: (chain) => chain.toggleHeading({ level: 6 }),
    },
    {
      key: "bulletList",
      label: m.bulletList,
      description: m.bulletListDesc,
      category: "list",
      icon: List,
      isActive: (editor) => editor.isActive("bulletList"),
      apply: (chain) => chain.toggleBulletList(),
    },
    {
      key: "orderedList",
      label: m.orderedList,
      description: m.orderedListDesc,
      category: "list",
      icon: ListOrdered,
      isActive: (editor) => editor.isActive("orderedList"),
      apply: (chain) => chain.toggleOrderedList(),
    },
    {
      key: "taskList",
      label: m.taskList,
      description: m.taskListDesc,
      category: "list",
      icon: ListTodo,
      isActive: (editor) => editor.isActive("taskList"),
      apply: (chain) => chain.toggleTaskList(),
    },
    {
      key: "blockquote",
      label: m.blockquote,
      description: m.blockquoteDesc,
      category: "text",
      icon: TextQuote,
      isActive: (editor) => editor.isActive("blockquote"),
      apply: (chain) => chain.toggleBlockquote(),
    },
    {
      key: "codeBlock",
      label: m.codeBlock,
      description: m.codeBlockDesc,
      category: "text",
      icon: Code,
      isActive: (editor) => editor.isActive("codeBlock"),
      apply: (chain) => chain.toggleCodeBlock(),
    },
  ]
}

/** 某个块在「转换为」清单里的键；块手柄菜单按目标块（而非选区）标出当前类型。 */
export function turnIntoKeyOf(node: PMNode): string {
  return node.type.name === "heading"
    ? `heading${node.attrs.level}`
    : node.type.name
}

/** 块类型的名称，用作手机端块菜单的标题；列表项等没有名称的块为 `undefined`。 */
export function blockTypeLabel(
  node: PMNode,
  m: VellumMessages,
): string | undefined {
  const key = turnIntoKeyOf(node)
  if (key === "horizontalRule") return m.divider
  if (key === "math") return m.mathFormula
  const labels: Partial<Record<string, string>> = {
    ...Object.fromEntries(
      getTurnIntoItems(m).map((item) => [item.key, item.label]),
    ),
    table: m.table,
    columns: m.columns,
    card: m.card,
    toggle: m.toggle,
    chart: m.chart,
    mermaid: m.mermaid,
    excalidraw: m.excalidraw,
    mindMap: m.mindMap,
    drawio: m.drawio,
    file: m.file,
    image: m.image,
    embed: m.embed,
  }
  return labels[key]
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
