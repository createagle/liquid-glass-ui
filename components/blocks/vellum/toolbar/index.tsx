"use client"
"use no memo"

import { FileText } from "lucide-react"
import { FileInputDialog } from "../extensions/file/file-input-dialog"
import { ImageInputDialog } from "../extensions/image/image-input-dialog"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import { useEditorState } from "@tiptap/react"
import {
  ALargeSmall,
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUpToLine,
  BarChart3,
  Baseline,
  Bold,
  ChevronDown,
  ChevronRight,
  Code,
  Columns3,
  Frame,
  Grid2x2,
  Grid2x2X,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTodo,
  Maximize2,
  Minimize2,
  Minus,
  Network,
  PenTool,
  Redo2,
  RemoveFormatting,
  Shapes,
  Sigma,
  SquareStack,
  Star,
  Strikethrough,
  Table as TableIcon,
  TextQuote,
  Type,
  Underline,
  Undo2,
  Workflow,
} from "lucide-react"

import { ImageUpload } from "../media/image-upload"
import { getResourceSettings } from "../resources"
import type { FileStorageAdapter } from "../storage"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  LiquidGlassComponentConfig,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import { cn } from "cn"

import { normalizeColor } from "../controls/color"
const ChartEditDialog = React.lazy(() =>
  import("../extensions/chart/chart-edit-dialog").then((module) => ({
    default: module.ChartEditDialog,
  })),
)
import { EmbedInputDialog } from "../extensions/embed"
import { DEFAULT_MERMAID_CODE } from "../extensions/mermaid"
import { MathInputDialog } from "../extensions/math"
import {
  BackgroundColorField,
  TextColorField,
} from "../controls/text-color-panel"
import { TextSizeField } from "../controls/text-size-panel"
import { renderMenuChoices } from "../controls/menu-parts"
import {
  ColorIcon,
  FormatButton,
  FormatPanel,
  FormatSeparator,
  FormatTooltip,
  LinkForm,
  type FormatButtonProps,
} from "./format-controls"
import { useHorizontalScroll } from "./use-horizontal-scroll"
import {
  activeTextAlignment,
  getTextAlignments,
  type TextAlignment,
} from "../blocks/alignments"
import {
  blockOptionsMenuClassName,
  renderBlockOptions,
  type BlockOptionItem,
} from "../blocks/block-options"
import { getVellumFeatures, type VellumBlockType } from "../features"
import { useVellumMessages, type VellumMessages } from "../i18n"

export type EditorToolbarButtonProps = FormatButtonProps

function ToolbarButton(props: EditorToolbarButtonProps) {
  return (
    <FormatTooltip label={props.label}>
      <FormatButton {...props} />
    </FormatTooltip>
  )
}

export interface EditorToolbarProps {
  editor: Editor
  /** UI language of the editor; overrides the global `<LiquidGlassProvider locale>`. */
  locale?: LiquidGlassLocaleInput
  /** Overrides individual built-in strings; merged over the global `messages.vellum`. */
  messages?: Partial<VellumMessages>
  /** Shared upload and URL resolution for images and file attachments. */
  fileStorageAdapter?: FileStorageAdapter
  /** Whether the editor is currently expanded to fullscreen. */
  fullscreen?: boolean
  /**
   * Called when the fullscreen button at the far end of the toolbar is clicked.
   * When omitted, the fullscreen button is not rendered.
   */
  onFullscreenToggle?: () => void
  /**
   * Custom controls rendered at the end of the scrollable toolbar area (before
   * the fullscreen toggle). Pass a render function to access the `editor` instance.
   */
  extra?: React.ReactNode | ((editor: Editor) => React.ReactNode)
  className?: string
}

const EMPTY_EDITOR_STATE = {
  canUndo: false,
  canRedo: false,
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrike: false,
  isCode: false,
  textColor: "",
  backgroundColor: "",
  hasHighlight: false,
  hasTextSize: false,
  isLink: false,
  linkHref: "",
  isParagraph: false,
  isHeading1: false,
  isHeading2: false,
  isHeading3: false,
  isHeading4: false,
  isHeading5: false,
  isHeading6: false,
  isBulletList: false,
  isOrderedList: false,
  isTaskList: false,
  isBlockquote: false,
  isCodeBlock: false,
  isMath: false,
  isColumns: false,
  isCard: false,
  isToggle: false,
  isToggleTitle: false,
  isInlineIcon: false,
  isChart: false,
  isMermaid: false,
  isExcalidraw: false,
  isMindMap: false,
  isDrawio: false,
  isDivider: false,
  isImage: false,
  isFile: false,
  isEmbed: false,
  textAlign: "left" as TextAlignment,
  isInTable: false,
}

export function EditorToolbar({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof EditorToolbarRoot> & LiquidGlassTextProps<VellumMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="vellum"
      locale={locale}
      messages={messages}
    >
      <EditorToolbarRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function EditorToolbarRoot({
  editor,
  messages: messagesProp,
  fileStorageAdapter: storageAdapterProp,
  fullscreen = false,
  onFullscreenToggle,
  extra,
  className,
}: EditorToolbarProps) {
  const m = useVellumMessages(messagesProp)
  const { hasBlock, hasFormat } = getVellumFeatures(editor)
  // 未单独传适配器时沿用编辑器的；资源方式（内嵌 / 上传）始终取自编辑器。
  const resourceSettings = getResourceSettings(editor)
  const storageAdapter = storageAdapterProp ?? resourceSettings.adapter ?? undefined
  const imageInline = !storageAdapter || resourceSettings.mode === "inline"
  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      if (!editor || editor.isDestroyed) {
        return EMPTY_EDITOR_STATE
      }

      return {
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
        isBold: editor.isActive("bold"),
        isItalic: editor.isActive("italic"),
        isUnderline: editor.isActive("underline"),
        isStrike: editor.isActive("strike"),
        isCode: editor.isActive("code"),
        textColor: normalizeColor(editor.getAttributes("textStyle").color),
        backgroundColor: normalizeColor(
          editor.getAttributes("highlight").color,
        ),
        hasHighlight: editor.isActive("highlight"),
        hasTextSize: Boolean(
          editor.getAttributes("textStyle").fontSize ||
          editor.getAttributes("textStyle").lineHeight,
        ),
        isLink: editor.isActive("link"),
        linkHref:
          (editor.getAttributes("link").href as string | undefined) ?? "",
        isParagraph: editor.isActive("paragraph"),
        isHeading1: editor.isActive("heading", { level: 1 }),
        isHeading2: editor.isActive("heading", { level: 2 }),
        isHeading3: editor.isActive("heading", { level: 3 }),
        isHeading4: editor.isActive("heading", { level: 4 }),
        isHeading5: editor.isActive("heading", { level: 5 }),
        isHeading6: editor.isActive("heading", { level: 6 }),
        isBulletList: editor.isActive("bulletList"),
        isOrderedList: editor.isActive("orderedList"),
        isTaskList: editor.isActive("taskList"),
        isBlockquote: editor.isActive("blockquote"),
        isCodeBlock: editor.isActive("codeBlock"),
        isMath: editor.isActive("math"),
        isColumns: editor.isActive("columns"),
        isCard: editor.isActive("card"),
        isToggle: editor.isActive("toggle"),
        isToggleTitle: editor.isActive("toggleTitle"),
        isInlineIcon: editor.isActive("inlineIcon"),
        isChart: editor.isActive("chart"),
        isMermaid: editor.isActive("mermaid"),
        isExcalidraw: editor.isActive("excalidraw"),
        isMindMap: editor.isActive("mindMap"),
        isDrawio: editor.isActive("drawio"),
        isDivider: editor.isActive("horizontalRule"),
        isImage: editor.isActive("image"),
        isFile: editor.isActive("file"),
        isEmbed: editor.isActive("embed"),
        textAlign: activeTextAlignment(editor),
        isInTable: editor.isActive("table"),
      }
    },
  })

  const blockTypes: Array<
    BlockOptionItem & {
      key: VellumBlockType
      active: boolean
      command: () => void
    }
  > = [
    {
      key: "paragraph",
      label: m.paragraph,
      description: m.paragraphDesc,
      icon: Type,
      active: state?.isParagraph ?? false,
      category: "text",
      command: () => editor.chain().focus().setParagraph().run(),
    },
    {
      key: "heading1",
      label: m.heading1,
      description: m.heading1Desc,
      icon: Heading1,
      active: state?.isHeading1 ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      key: "heading2",
      label: m.heading2,
      description: m.heading2Desc,
      icon: Heading2,
      active: state?.isHeading2 ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      key: "heading3",
      label: m.heading3,
      description: m.heading3Desc,
      icon: Heading3,
      active: state?.isHeading3 ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      key: "heading4",
      label: m.heading4,
      description: m.heading4Desc,
      icon: Heading4,
      active: state?.isHeading4 ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleHeading({ level: 4 }).run(),
    },
    {
      key: "heading5",
      label: m.heading5,
      description: m.heading5Desc,
      icon: Heading5,
      active: state?.isHeading5 ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleHeading({ level: 5 }).run(),
    },
    {
      key: "heading6",
      label: m.heading6,
      description: m.heading6Desc,
      icon: Heading6,
      active: state?.isHeading6 ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleHeading({ level: 6 }).run(),
    },
    {
      key: "bulletList",
      label: m.bulletList,
      description: m.bulletListDesc,
      icon: List,
      active: state?.isBulletList ?? false,
      category: "list",
      command: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      key: "orderedList",
      label: m.orderedList,
      description: m.orderedListDesc,
      icon: ListOrdered,
      active: state?.isOrderedList ?? false,
      category: "list",
      command: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      key: "taskList",
      label: m.taskList,
      description: m.taskListDesc,
      icon: ListTodo,
      active: state?.isTaskList ?? false,
      category: "list",
      command: () => editor.chain().focus().toggleTaskList().run(),
    },
    {
      key: "blockquote",
      label: m.blockquote,
      description: m.blockquoteDesc,
      icon: TextQuote,
      active: state?.isBlockquote ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      key: "codeBlock",
      label: m.codeBlock,
      description: m.codeBlockDesc,
      icon: Code,
      active: state?.isCodeBlock ?? false,
      category: "text",
      command: () => editor.chain().focus().toggleCodeBlock().run(),
    },
    {
      key: "table",
      label: m.table,
      description: m.tableDesc,
      icon: TableIcon,
      active: state?.isInTable ?? false,
      category: "structure",
      command: () =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      key: "columns",
      label: m.columns,
      description: m.columnsDesc,
      icon: Columns3,
      active: state?.isColumns ?? false,
      category: "structure",
      command: () => editor.chain().focus().setColumns().run(),
    },
    {
      key: "card",
      label: m.card,
      description: m.cardDesc,
      icon: SquareStack,
      active: state?.isCard ?? false,
      category: "structure",
      command: () => editor.chain().focus().insertCard().run(),
    },
    {
      key: "toggle",
      label: m.toggle,
      description: m.toggleDesc,
      icon: ChevronRight,
      active: state?.isToggle ?? false,
      category: "structure",
      command: () => editor.chain().focus().insertToggle().run(),
    },
    {
      key: "math",
      label: m.mathFormula,
      description: m.mathDesc,
      icon: Sigma,
      active: state?.isMath ?? false,
      category: "structure",
      command: () => setMathOpen(true),
    },
    {
      key: "chart",
      label: m.chart,
      description: m.chartDesc,
      icon: BarChart3,
      active: state?.isChart ?? false,
      category: "diagram",
      command: () => setChartOpen(true),
    },
    {
      key: "mermaid",
      label: m.mermaid,
      description: m.mermaidDesc,
      icon: Shapes,
      active: state?.isMermaid ?? false,
      category: "diagram",
      command: () =>
        editor.chain().focus().setMermaid({ code: DEFAULT_MERMAID_CODE }).run(),
    },
    {
      key: "excalidraw",
      label: m.excalidraw,
      description: m.excalidrawDesc,
      icon: PenTool,
      active: state?.isExcalidraw ?? false,
      category: "diagram",
      command: () =>
        editor
          .chain()
          .focus()
          .insertContent({ type: "excalidraw", attrs: { data: "", svg: "" } })
          .run(),
    },
    {
      key: "mindMap",
      label: m.mindMap,
      description: m.mindMapDesc,
      icon: Network,
      active: state?.isMindMap ?? false,
      category: "diagram",
      command: () =>
        editor
          .chain()
          .focus()
          .insertContent({ type: "mindMap", attrs: { data: "", svg: "" } })
          .run(),
    },
    {
      key: "drawio",
      label: m.drawio,
      description: m.drawioDesc,
      icon: Workflow,
      active: state?.isDrawio ?? false,
      category: "diagram",
      command: () =>
        editor
          .chain()
          .focus()
          .insertContent({ type: "drawio", attrs: { data: "", svg: "" } })
          .run(),
    },
    {
      key: "divider",
      label: m.divider,
      description: m.dividerDesc,
      icon: Minus,
      active: state?.isDivider ?? false,
      category: "structure",
      command: () => editor.chain().focus().setHorizontalRule().run(),
    },
    {
      key: "file",
      label: m.file,
      description: m.fileDesc,
      icon: FileText,
      active: state?.isFile ?? false,
      category: "media",
      command: () => setFileOpen(true),
    },
    {
      key: "image",
      label: m.image,
      description: m.imageDesc,
      icon: ImagePlus,
      active: state?.isImage ?? false,
      category: "media",
      command: () => setImageOpen(true),
    },
    {
      key: "embed",
      label: m.embed,
      description: m.embedDesc,
      icon: Frame,
      active: state?.isEmbed ?? false,
      category: "media",
      command: () => setEmbedOpen(true),
    },
    {
      key: "inlineIcon",
      label: m.inlineIcon,
      description: m.inlineIconDesc,
      icon: Star,
      active: state?.isInlineIcon ?? false,
      category: "media",
      command: () => editor.chain().focus().insertInlineIcon().run(),
    },
  ]

  const enabledBlockTypes = blockTypes.filter((block) => hasBlock(block.key))
  const availableBlockTypes = state?.isToggleTitle
    ? enabledBlockTypes.filter((block) =>
        ["inlineIcon", "math"].includes(block.key),
      )
    : enabledBlockTypes

  const currentBlock = blockTypes.find((block) => block.active) ?? blockTypes[0]

  const marks = [
    {
      format: "bold" as const,
      label: m.bold,
      icon: Bold,
      active: state?.isBold,
      toggle: () => editor.chain().focus().toggleBold().run(),
    },
    {
      format: "italic" as const,
      label: m.italic,
      icon: Italic,
      active: state?.isItalic,
      toggle: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      format: "underline" as const,
      label: m.underline,
      icon: Underline,
      active: state?.isUnderline,
      toggle: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      format: "strike" as const,
      label: m.strike,
      icon: Strikethrough,
      active: state?.isStrike,
      toggle: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      format: "code" as const,
      label: m.inlineCode,
      icon: Code,
      active: state?.isCode,
      toggle: () => editor.chain().focus().toggleCode().run(),
    },
  ].filter((mark) => hasFormat(mark.format))

  const panels = [
    {
      format: "textColor" as const,
      label: m.textColor,
      icon: <ColorIcon icon={Baseline} color={state?.textColor} />,
      active: Boolean(state?.textColor),
      content: <TextColorField editor={editor} messages={m} />,
    },
    {
      format: "backgroundColor" as const,
      label: m.backgroundColor,
      icon: <ColorIcon icon={Highlighter} color={state?.backgroundColor} />,
      active: state?.hasHighlight,
      content: <BackgroundColorField editor={editor} messages={m} />,
    },
    {
      format: "textSize" as const,
      label: m.textSize,
      icon: <ALargeSmall />,
      active: state?.hasTextSize,
      content: <TextSizeField editor={editor} messages={m} />,
    },
  ].filter((panel) => hasFormat(panel.format))

  const alignments = getTextAlignments(m)
  const textAlign = state?.textAlign ?? "left"
  const AlignmentIcon = (
    alignments.find((item) => item.value === textAlign) ?? alignments[0]
  ).icon

  const blockPickedRef = React.useRef(false)
  const [linkOpen, setLinkOpen] = React.useState(false)
  const [fileOpen, setFileOpen] = React.useState(false)
  const [imageOpen, setImageOpen] = React.useState(false)
  const [mathOpen, setMathOpen] = React.useState(false)
  const [chartOpen, setChartOpen] = React.useState(false)
  const [embedOpen, setEmbedOpen] = React.useState(false)
  const toolbarRef = useHorizontalScroll<HTMLDivElement>()

  const applyLink = (href: string) => {
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
    setLinkOpen(false)
  }
  const removeLink = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    setLinkOpen(false)
  }

  const insertImage = (src: string) => {
    if (src) {
      editor.chain().focus().setImage({ src }).run()
    }
    setImageOpen(false)
  }

  const imageContent = (
    <ImageUpload
      adapter={storageAdapter}
      inline={imageInline}
      messages={m}
      onValueChange={insertImage}
    />
  )

  const resolvedExtra = typeof extra === "function" ? extra(editor) : extra
  const hasExtra =
    resolvedExtra !== null &&
    resolvedExtra !== undefined &&
    resolvedExtra !== false

  return (
    <TooltipProvider delay={300}>
      <div
        data-slot="vellum-toolbar"
        className={cn(
          "relative flex min-w-0 shrink-0 items-center border-b border-black/[0.06] px-2.5 py-2 select-none md:items-start dark:border-white/[0.08]",
          className,
        )}
      >
        <div
          ref={toolbarRef}
          className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-0.5 overflow-x-auto overscroll-x-contain md:flex-wrap md:overflow-x-visible"
        >
        {/* Undo / redo */}
        <ToolbarButton
          label={m.undo}
          disabled={!state?.canUndo}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 />
        </ToolbarButton>
        <ToolbarButton
          label={m.redo}
          disabled={!state?.canRedo}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 />
        </ToolbarButton>

        {/* Block type */}
        {enabledBlockTypes.length > 1 && (
          <>
            <FormatSeparator />
            <DropdownMenu
              onOpenChange={(open) => {
                if (open) blockPickedRef.current = false
              }}
            >
              <FormatTooltip label={m.turnInto}>
                <DropdownMenuTrigger
                  render={
                    <FormatButton
                      label={`${m.turnInto}: ${currentBlock.label}`}
                      size="sm"
                      className="gap-1 px-2 font-normal md:px-2"
                    >
                      <currentBlock.icon />
                      <span className="max-w-24 truncate">
                        {currentBlock.label}
                      </span>
                      <ChevronDown className="size-3!" />
                    </FormatButton>
                  }
                />
              </FormatTooltip>
              <DropdownMenuContent
                title={m.turnInto}
                align="start"
                className={blockOptionsMenuClassName}
                // 选中后焦点由命令或随后打开的对话框接管；直接关闭则回到按钮
                finalFocus={() => !blockPickedRef.current}
              >
                {renderBlockOptions({
                  items: availableBlockTypes,
                  messages: m,
                  value: currentBlock.key,
                  onSelect: (block) => {
                    blockPickedRef.current = true
                    block.command()
                  },
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}

        {/* Inline marks */}
        {(marks.length > 0 || panels.length > 0) && <FormatSeparator />}
        {marks.map((mark) => (
          <ToolbarButton
            key={mark.format}
            label={mark.label}
            active={mark.active}
            onClick={mark.toggle}
          >
            <mark.icon />
          </ToolbarButton>
        ))}
        {panels.map((panel) => (
          <Popover key={panel.format}>
            <FormatTooltip label={panel.label}>
              <PopoverTrigger
                render={<FormatButton label={panel.label} active={panel.active} />}
              >
                {panel.icon}
              </PopoverTrigger>
            </FormatTooltip>
            <FormatPanel title={panel.label}>{panel.content}</FormatPanel>
          </Popover>
        ))}

        {/* Link */}
        {hasFormat("link") && (
          <>
            <FormatSeparator />
            <Popover open={linkOpen} onOpenChange={setLinkOpen}>
              <FormatTooltip label={m.link}>
                <PopoverTrigger
                  render={<FormatButton label={m.link} active={state?.isLink} />}
                >
                  <Link2 />
                </PopoverTrigger>
              </FormatTooltip>
              <FormatPanel title={m.link}>
                <LinkForm
                  href={state?.linkHref ?? ""}
                  messages={m}
                  onApply={applyLink}
                  onRemove={removeLink}
                />
              </FormatPanel>
            </Popover>
          </>
        )}

        {/* 图片插入按钮暂时隐藏，保留实现代码，后续移除 false 条件即可恢复。 */}
        {false && (
          <Popover open={imageOpen} onOpenChange={setImageOpen}>
            <FormatTooltip label={m.image}>
              <PopoverTrigger render={<FormatButton label={m.image} />}>
                <ImagePlus />
              </PopoverTrigger>
            </FormatTooltip>
            <FormatPanel title={m.image} className="w-80">
              {imageContent}
            </FormatPanel>
          </Popover>
        )}

        {/* 表格插入按钮暂时隐藏，保留实现代码，后续移除 false 条件即可恢复。 */}
        {false && (
          <DropdownMenu>
            <FormatTooltip label={m.table}>
              <DropdownMenuTrigger
                render={<FormatButton label={m.table} active={state?.isInTable} />}
              >
                <TableIcon />
              </DropdownMenuTrigger>
            </FormatTooltip>
            <DropdownMenuContent title={m.table} align="start">
              {state?.isInTable ? (
                <>
                  <DropdownMenuItem
                    onClick={() => editor.chain().focus().addRowBefore().run()}
                  >
                    <ArrowUpToLine />
                    {m.addRowAbove}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => editor.chain().focus().addRowAfter().run()}
                  >
                    <ArrowDownToLine />
                    {m.addRowBelow}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().addColumnBefore().run()
                    }
                  >
                    <ArrowLeftToLine />
                    {m.addColumnLeft}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().addColumnAfter().run()
                    }
                  >
                    <ArrowRightToLine />
                    {m.addColumnRight}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      editor.chain().focus().toggleHeaderRow().run()
                    }
                  >
                    <Grid2x2 />
                    {m.toggleHeaderRow}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => editor.chain().focus().deleteRow().run()}
                    className="text-destructive"
                  >
                    {m.deleteRow}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => editor.chain().focus().deleteColumn().run()}
                    className="text-destructive"
                  >
                    {m.deleteColumn}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => editor.chain().focus().deleteTable().run()}
                    className="text-destructive"
                  >
                    <Grid2x2X />
                    {m.deleteTable}
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                      .run()
                  }
                >
                  <TableIcon />
                  {m.insertTable}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* Alignment */}
        {hasFormat("textAlign") && (
          <DropdownMenu>
            <FormatTooltip label={m.textAlign}>
              <DropdownMenuTrigger
                render={
                  <FormatButton
                    label={m.textAlign}
                    active={textAlign !== "left"}
                  />
                }
              >
                <AlignmentIcon />
              </DropdownMenuTrigger>
            </FormatTooltip>
            <DropdownMenuContent title={m.textAlign} align="start">
              {renderMenuChoices({
                items: alignments,
                value: textAlign,
                onSelect: (value) =>
                  editor.chain().focus().setTextAlign(value).run(),
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <FormatSeparator />

        {/* Clear formatting */}
        <ToolbarButton
          label={m.clearFormatting}
          onClick={() =>
            editor.chain().focus().unsetAllMarks().clearNodes().run()
          }
        >
          <RemoveFormatting />
        </ToolbarButton>

        {hasExtra && (
          <>
            <FormatSeparator />
            {resolvedExtra}
          </>
        )}
        </div>

        {onFullscreenToggle && (
          <div className="flex shrink-0 items-center max-md:ms-1 max-md:border-s max-md:border-black/[0.08] max-md:ps-1 md:ms-1 dark:max-md:border-white/[0.1]">
            <ToolbarButton
              data-slot="vellum-fullscreen"
              label={fullscreen ? m.exitFullscreen : m.fullscreen}
              aria-pressed={fullscreen}
              onClick={onFullscreenToggle}
            >
              {fullscreen ? <Minimize2 /> : <Maximize2 />}
            </ToolbarButton>
          </div>
        )}
      </div>

      <ImageInputDialog
        isOpen={imageOpen}
        onOpenChange={setImageOpen}
        adapter={storageAdapter}
        inline={imageInline}
        messages={m}
        onSubmit={insertImage}
      />
      <FileInputDialog
        isOpen={fileOpen}
        onOpenChange={setFileOpen}
        adapter={storageAdapter}
        messages={m}
        onSubmit={(file) => {
          setFileOpen(false)
          editor
            .chain()
            .focus()
            .insertContent({ type: "file", attrs: file })
            .run()
        }}
      />
      <MathInputDialog
        isOpen={mathOpen}
        onOpenChange={setMathOpen}
        messages={m}
        onSubmit={(latex, display) => {
          setMathOpen(false)
          editor.chain().focus().insertMath({ latex, display }).run()
        }}
      />
      {chartOpen && (
        <React.Suspense fallback={null}>
          <ChartEditDialog
            isOpen={chartOpen}
            onOpenChange={setChartOpen}
            messages={m}
            onSubmit={(data) => {
              setChartOpen(false)
              editor.chain().focus().insertChart(data).run()
            }}
          />
        </React.Suspense>
      )}

      <EmbedInputDialog
        isOpen={embedOpen}
        onOpenChange={setEmbedOpen}
        messages={m}
        onSubmit={(embed) => {
          setEmbedOpen(false)
          editor
            .chain()
            .focus()
            .setEmbed({
              src: embed.src,
              provider: embed.provider.name,
              height: embed.provider.defaultHeight,
              aspectRatio: embed.provider.defaultAspectRatio,
            })
            .run()
        }}
      />
    </TooltipProvider>
  )
}

export {
  ToolbarButton as EditorToolbarButton,
  FormatSeparator as EditorToolbarSeparator,
}
