import { Highlight, TextColor } from "./highlight"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import TextAlign from "@tiptap/extension-text-align"
import {
  FontSize,
  LineHeight,
  TextStyle,
} from "@tiptap/extension-text-style"
import { Placeholder } from "@tiptap/extensions"
import { Markdown } from "@tiptap/markdown"
import StarterKit from "@tiptap/starter-kit"
import type { AnyExtension } from "@tiptap/core"

import type { ResourceMode } from "../resources"
import type { FileStorageAdapter } from "../storage"

import { BlockVerticalAlignExtension } from "./block-vertical-align"
import { createCodeBlock } from "./code-block"
import { Card, Columns, Toggle, ToggleTitle, ToggleBody } from "./content-blocks"
import { InlineIcon } from "./inline-icon"
import { ChartNode } from "./chart"
import { DrawioNode, ExcalidrawNode, MindMapNode } from "./diagram"
import { Embed } from "./embed"
import { MarkdownClipboard } from "./markdown-clipboard"
import { Math as MathNode } from "./math"
import { Mermaid } from "./mermaid"
import { SlashCommand } from "./slash-command"
import { StorageFile } from "./file"
import { FilePaste } from "./file-paste"
import { StorageImage } from "./image"
import { ResourceStorage } from "./resource-storage"
import { tableExtensions } from "./table"
import { TableControls } from "./table/table-controls"
import type { VellumMessages } from "../i18n"
import { createVellumFeatures, EditorFeatures, type VellumFeatures } from "../features"

export interface VellumExtensionKitOptions {
  /** 通过 getter 注入，让扩展实例保持稳定的同时读到最新 locale 文案。 */
  getMessages: () => VellumMessages
  /** 对象存储 adapter（图片上传/解析）；无则传 () => null。 */
  getAdapter: () => FileStorageAdapter | null | undefined
  /** 覆盖内置占位文案；仅编辑器交互集使用。 */
  getPlaceholder?: () => string | undefined
  /** 新建图片 / 图表节点默认内嵌还是上传（有适配器时生效，默认上传）。 */
  getResourceMode?: () => ResourceMode | undefined
  /**
   * true（默认）＝编辑器完整集（含占位符、markdown、斜杠命令等交互插件）；
   * false＝仅 schema 扩展，供 generateHTML/generateJSON 做 JSON↔HTML 互转。
   */
  interactive?: boolean
  /** 开放哪些块和格式；没开放的不进 schema，粘贴、导入时只留下文字。默认全部开放。 */
  features?: VellumFeatures
}

/**
 * 编辑器与静态转换（doc.ts）共用的扩展工厂：schema 相关扩展只在这里声明
 * 一次，保证「编辑器里能存的」和「转换器能解析的」永远一致。
 */
export function createVellumExtensions({
  getMessages,
  getAdapter,
  getPlaceholder,
  getResourceMode = () => undefined,
  interactive = true,
  features = createVellumFeatures(),
}: VellumExtensionKitOptions): AnyExtension[] {
  const { hasBlock, hasFormat } = features
  const headingLevels = ([1, 2, 3, 4, 5, 6] as const).filter((level) =>
    hasBlock(`heading${level}`),
  )
  const hasList = hasBlock("bulletList") || hasBlock("orderedList")

  return [
    EditorFeatures.configure({ features }),
    // StarterKit 的各项传 false 去掉；传 {} 和不传一样，用默认配置
    StarterKit.configure({
      heading: headingLevels.length > 0 && { levels: headingLevels },
      link: hasFormat("link") && { openOnClick: false },
      codeBlock: false,
      dropcursor: { color: "var(--liquid-blue)", width: 2 },
      bold: hasFormat("bold") && {},
      italic: hasFormat("italic") && {},
      underline: hasFormat("underline") && {},
      strike: hasFormat("strike") && {},
      code: hasFormat("code") && {},
      bulletList: hasBlock("bulletList") && {},
      orderedList: hasBlock("orderedList") && {},
      listItem: hasList && {},
      listKeymap: (hasList || hasBlock("taskList")) && {},
      blockquote: hasBlock("blockquote") && {},
      horizontalRule: hasBlock("divider") && {},
    }),
    ...(interactive
      ? [
          Placeholder.configure({
            placeholder: () => getPlaceholder?.() ?? getMessages().placeholder,
          }),
        ]
      : []),
    ...(hasFormat("textAlign")
      ? [
          TextAlign.configure({
            types: headingLevels.length > 0 ? ["heading", "paragraph"] : ["paragraph"],
          }),
        ]
      : []),
    BlockVerticalAlignExtension,
    ...(hasFormat("textColor") || hasFormat("textSize") ? [TextStyle] : []),
    ...(hasFormat("textColor") ? [TextColor] : []),
    // 字号 / 行高：都挂在 textStyle mark 上（inline span 的 font-size /
    // line-height），作用于选中文本，由 toolbar / bubble menu 的字号面板驱动。
    ...(hasFormat("textSize") ? [FontSize, LineHeight] : []),
    // multicolor 打开后，`highlight` mark 承担「文本背景色」——由 selection
    // bubble menu / toolbar 的颜色面板驱动 setHighlight({ color })。
    ...(hasFormat("backgroundColor") ? [Highlight.configure({ multicolor: true })] : []),
    ResourceStorage.configure({ getAdapter, getMode: getResourceMode }),
    ...(hasBlock("image")
      ? [StorageImage.configure({ getMessages, deferLoading: !interactive })]
      : []),
    ...(hasBlock("file") ? [StorageFile.configure({ getAdapter, getMessages })] : []),
    ...(hasBlock("taskList") ? [TaskList, TaskItem.configure({ nested: true })] : []),
    ...(hasBlock("columns") ? [Columns.configure({ getMessages })] : []),
    ...(hasBlock("card") ? [Card.configure({ getMessages })] : []),
    ...(hasBlock("toggle")
      ? [Toggle.configure({ getMessages }), ToggleTitle, ToggleBody]
      : []),
    ...(hasBlock("inlineIcon") ? [InlineIcon.configure({ getMessages })] : []),
    ...(hasBlock("table") ? tableExtensions : []),
    ...(interactive
      ? [
          Markdown.configure({
            markedOptions: { gfm: true, breaks: false },
          }),
          // 文件粘贴排在 Markdown 粘贴之前：剪贴板里是文件时先由它接管。
          FilePaste.configure({ getAdapter }),
          MarkdownClipboard,
        ]
      : []),
    ...(hasBlock("codeBlock") ? [createCodeBlock(getMessages)] : []),
    ...(hasBlock("mermaid") ? [Mermaid.configure({ getMessages })] : []),
    ...(hasBlock("chart") ? [ChartNode.configure({ getMessages })] : []),
    ...(hasBlock("math") ? [MathNode.configure({ getMessages })] : []),
    ...(hasBlock("excalidraw") ? [ExcalidrawNode.configure({ getMessages })] : []),
    ...(hasBlock("mindMap") ? [MindMapNode.configure({ getMessages })] : []),
    ...(hasBlock("drawio") ? [DrawioNode.configure({ getMessages })] : []),
    ...(hasBlock("embed") ? [Embed.configure({ getMessages })] : []),
    ...(interactive ? [SlashCommand.configure({ getMessages, getAdapter })] : []),
    ...(interactive && hasBlock("table")
      ? [TableControls.configure({ getMessages })]
      : []),
  ]
}
