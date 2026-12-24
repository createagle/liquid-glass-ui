import { FileNode } from "../../extensions/file/schema"
import { mergeAttributes, Node, type AnyExtension } from "@tiptap/core"
import { Highlight, TextColor } from "../../extensions/highlight"
import Image from "@tiptap/extension-image"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table"
import TextAlign from "@tiptap/extension-text-align"
import {
  FontSize,
  LineHeight,
  TextStyle,
} from "@tiptap/extension-text-style"
import StarterKit from "@tiptap/starter-kit"

import { BlockVerticalAlignExtension } from "../../extensions/block-vertical-align"
import {
  ToggleNode,
  ToggleTitle,
  ToggleBody,
} from "../../extensions/content-blocks/toggle"
import {
  CARD_BODY_CLASS,
  COLUMNS_GRID_CLASS,
  COLUMNS_VARIANT_CLASS,
  cardAccentClass,
  cardAccentStyle,
  cardCustomColor,
  normalizeCardVariant,
  normalizeIconColor,
  normalizeIconName,
  normalizeIconSize,
} from "../../extensions/content-blocks/icon"
import { CHART_DEFAULT_HEIGHT } from "../../extensions/chart/schema"
import { clampDiagramHeight } from "../../extensions/diagram/diagram-sizing"
import { normalizeEmbedAspectRatio } from "../../extensions/embed/embed-sizing"

const StaticStorageImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        renderHTML: (attributes: Record<string, unknown>) => {
          const width = Number(attributes.width)
          if (!Number.isFinite(width) || width <= 0) return {}
          const safeWidth = Math.min(4096, Math.max(48, Math.round(width)))
          return {
            width: safeWidth,
            style: `width: ${safeWidth}px; height: auto;`,
          }
        },
      },
    }
  },
})

const StaticCard = Node.create({
  name: "card",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,
  addAttributes: () => ({
    variant: { default: "neutral" },
    color: { default: "" },
  }),
  renderHTML({ node, HTMLAttributes }) {
    const attrs = node.attrs as Record<string, unknown>
    const color = cardCustomColor(attrs)
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "card",
        "data-variant": normalizeCardVariant(attrs.variant),
        ...(color ? { "data-color": color } : {}),
        class: `flex flex-col rounded-[16px] border bg-(--vellum-well) p-4 transition-colors duration-200 ${cardAccentClass(attrs)}`,
        ...(cardAccentStyle(attrs) ? { style: cardAccentStyle(attrs) } : {}),
      }),
      ["div", { "data-card-body": "", class: CARD_BODY_CLASS }, 0],
    ]
  },
})

function clampCols(value: unknown, fallback: number): number {
  const number = Number(value)
  return Number.isFinite(number)
    ? Math.min(4, Math.max(1, Math.round(number)))
    : fallback
}

function clampGap(value: unknown): number {
  const number = Number(value)
  if (!Number.isFinite(number)) return 16
  return Math.round(Math.min(64, Math.max(0, number)) / 8) * 8
}

function widths(value: unknown, count: number): number[] {
  if (!Array.isArray(value) || value.length !== count) return []
  const values = value.map(Number)
  return values.every((number) => Number.isFinite(number) && number > 0)
    ? values
    : []
}

const StaticColumns = Node.create({
  name: "columns",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,
  addAttributes: () => ({
    desktop: { default: 3 },
    tablet: { default: 2 },
    mobile: { default: 1 },
    widthsDesktop: { default: [] },
    widthsTablet: { default: [] },
    rowGap: { default: 16 },
    columnGap: { default: 16 },
    variant: { default: "neutral" },
    color: { default: "" },
  }),
  renderHTML({ node, HTMLAttributes }) {
    const attrs = node.attrs as Record<string, unknown>
    const desktop = clampCols(attrs.desktop, 3)
    const tablet = clampCols(attrs.tablet, 2)
    const mobile = clampCols(attrs.mobile, 1)
    const desktopWidths = widths(attrs.widthsDesktop, desktop)
    const tabletWidths = widths(attrs.widthsTablet, tablet)
    const color = cardCustomColor(attrs)
    const style = [
      `--cols-d:${desktop}`,
      `--cols-t:${tablet}`,
      `--cols-m:${mobile}`,
      `--row-gap:${clampGap(attrs.rowGap)}px`,
      `--col-gap:${clampGap(attrs.columnGap)}px`,
      desktopWidths.length
        ? `--tpl-d:${desktopWidths.map((value) => `minmax(0, ${value}fr)`).join(" ")}`
        : "",
      tabletWidths.length
        ? `--tpl-t:${tabletWidths.map((value) => `minmax(0, ${value}fr)`).join(" ")}`
        : "",
      color
        ? `background-color:color-mix(in oklch, ${color} 4%, transparent)`
        : "",
    ]
      .filter(Boolean)
      .join(";")
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "columns",
        "data-desktop": String(desktop),
        "data-tablet": String(tablet),
        "data-mobile": String(mobile),
        "data-row-gap": String(clampGap(attrs.rowGap)),
        "data-col-gap": String(clampGap(attrs.columnGap)),
        "data-variant": normalizeCardVariant(attrs.variant),
        ...(desktopWidths.length
          ? { "data-widths-d": JSON.stringify(desktopWidths) }
          : {}),
        ...(tabletWidths.length
          ? { "data-widths-t": JSON.stringify(tabletWidths) }
          : {}),
        ...(color ? { "data-color": color } : {}),
        class:
          `${COLUMNS_GRID_CLASS} !mt-0 !mb-6 ${color ? "rounded-2xl p-4" : COLUMNS_VARIANT_CLASS[normalizeCardVariant(attrs.variant)]}`.trim(),
        style,
      }),
      0,
    ]
  },
})

const StaticInlineIcon = Node.create({
  name: "inlineIcon",
  inline: true,
  group: "inline",
  atom: true,
  marks: "",
  addAttributes: () => ({
    name: { default: "lucide:star" },
    size: { default: 20 },
    color: { default: "" },
    backgroundColor: { default: "" },
  }),
  renderHTML({ node, HTMLAttributes }) {
    const name = normalizeIconName(node.attrs.name)
    const size = normalizeIconSize(node.attrs.size)
    const color = normalizeIconColor(node.attrs.color)
    const backgroundColor = normalizeIconColor(node.attrs.backgroundColor)
    const padding = Math.max(2, Math.round(size * 0.18))
    const radius = Math.max(4, Math.round((size + padding * 2) * 0.22))
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "inline-icon",
        "data-block-icon": name,
        "data-icon-size": String(size),
        "data-icon-color": color,
        ...(backgroundColor ? { "data-icon-bg": backgroundColor } : {}),
        class: "inline-flex",
        style: [
          `width:${size}px`,
          `height:${size}px`,
          color ? `color:${color}` : "",
          backgroundColor
            ? `background-color:${backgroundColor};padding:${padding}px;border-radius:${radius}px`
            : "",
        ]
          .filter(Boolean)
          .join(";"),
      }),
    ]
  },
})

function staticDiagram(name: string) {
  return Node.create({
    name,
    group: "block",
    atom: true,
    marks: "",
    addAttributes: () => ({
      data: { default: "" },
      svg: { default: "" },
      src: { default: null },
      height: { default: 384 },
    }),
    renderHTML({ node, HTMLAttributes }) {
      return [
        "div",
        mergeAttributes(HTMLAttributes, {
          "data-content-type": name,
          "data-source": String(node.attrs.data ?? ""),
          ...(node.attrs.src ? { "data-storage-src": String(node.attrs.src) } : {}),
          "data-height": String(clampDiagramHeight(node.attrs.height)),
        }),
      ]
    },
  })
}

const StaticChart = Node.create({
  name: "chart",
  group: "block",
  atom: true,
  marks: "",
  addAttributes: () => ({
    data: { default: "" },
    height: { default: CHART_DEFAULT_HEIGHT },
  }),
  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "chart",
        "data-chart-data": String(node.attrs.data ?? ""),
        "data-height": String(
          clampDiagramHeight(node.attrs.height ?? CHART_DEFAULT_HEIGHT),
        ),
      }),
    ]
  },
})

const StaticMermaid = Node.create({
  name: "mermaid",
  group: "block",
  content: "text*",
  atom: true,
  marks: "",
  priority: 150,
  addAttributes: () => ({ code: { default: "" } }),
  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-content-type": "mermaid" }),
      String(node.attrs.code || node.textContent || ""),
    ]
  },
})

const StaticMath = Node.create({
  name: "math",
  inline: true,
  group: "inline",
  atom: true,
  marks: "",
  addAttributes: () => ({
    latex: { default: "" },
    display: { default: false },
  }),
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "math",
        "data-latex": String(node.attrs.latex ?? ""),
        ...(node.attrs.display ? { "data-display": "true" } : {}),
      }),
      String(node.attrs.latex ?? ""),
    ]
  },
})

const StaticEmbed = Node.create({
  name: "embed",
  group: "block",
  atom: true,
  marks: "",
  addAttributes: () => ({
    src: { default: "" },
    provider: { default: "" },
    height: { default: null },
    aspectRatio: { default: null },
  }),
  renderHTML({ node, HTMLAttributes }) {
    const aspectRatio = normalizeEmbedAspectRatio(node.attrs.aspectRatio)
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "embed",
        "data-provider": String(node.attrs.provider ?? ""),
        "data-src": String(node.attrs.src ?? ""),
        "data-height": String(clampDiagramHeight(node.attrs.height)),
        ...(aspectRatio ? { "data-aspect-ratio": aspectRatio } : {}),
      }),
    ]
  },
})

/** Schema-only extensions: no React node views, dialogs or browser libraries. */
export function createStaticVellumExtensions(): AnyExtension[] {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4, 5, 6] },
      link: { openOnClick: false },
      codeBlock: { HTMLAttributes: { spellcheck: "false" } },
    }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    BlockVerticalAlignExtension,
    TextStyle,
    TextColor,
    FontSize,
    LineHeight,
    Highlight.configure({ multicolor: true }),
    StaticStorageImage,
    FileNode,
    TaskList,
    TaskItem.configure({ nested: true }),
    StaticColumns,
    StaticCard,
    ToggleNode,
    ToggleTitle,
    ToggleBody,
    StaticInlineIcon,
    Table.configure({ renderWrapper: true }),
    TableRow,
    TableHeader,
    TableCell,
    StaticMermaid,
    StaticChart,
    StaticMath,
    staticDiagram("excalidraw"),
    staticDiagram("mindMap"),
    staticDiagram("drawio"),
    StaticEmbed,
  ]
}
