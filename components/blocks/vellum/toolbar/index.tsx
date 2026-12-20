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
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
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
  type LucideIcon,
} from "lucide-react"

import { ImageUpload } from "../media/image-upload"
import { getResourceSettings } from "../resources"
import type { FileStorageAdapter } from "../storage"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  LiquidGlassComponentConfig,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import { cn } from "cn"
import { useIsMobile } from "@/hooks/use-mobile"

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
import { useHorizontalScroll } from "./use-horizontal-scroll"
import {
  blockOptionsMenuClassName,
  renderBlockOptions,
  type BlockOptionItem,
} from "../blocks/block-options"
import { useVellumMessages, type VellumMessages } from "../i18n"

/** 桌面悬浮提示；移动端 Tooltip 不拦截点击，按钮照常立即执行。 */
function ToolbarTooltip({
  label,
  children,
}: {
  label: string
  children: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

export interface EditorToolbarButtonProps
  extends React.ComponentProps<typeof Button> {
  label: string
  active?: boolean
}

function ToolbarButton({
  label,
  active = false,
  className,
  ...props
}: EditorToolbarButtonProps) {
  return (
    <ToolbarTooltip label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        aria-pressed={active}
        className={cn(
          "text-muted-foreground hover:text-foreground",
          active &&
            "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
          className,
        )}
        {...props}
      />
    </ToolbarTooltip>
  )
}

function ToolbarSeparator() {
  return <Separator orientation="vertical" className="mx-1 h-5! self-center!" />
}

/**
 * A toolbar button whose icon carries a bottom bar tinted to the currently
 * applied color, opening a single color picker (text or background). Shared
 * shape for the two split color controls.
 */
function ColorToolbarButton({
  open,
  onOpenChange,
  icon: Icon,
  label,
  indicator,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  icon: LucideIcon
  label: string
  /** Normalized current color, or "" when none is applied. */
  indicator?: string
  children: React.ReactNode
}) {
  const isMobile = useIsMobile()
  const button = (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className={cn(
        "text-muted-foreground hover:text-foreground",
        "relative",
        indicator &&
          "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
      )}
    >
      <Icon />
      <span
        aria-hidden
        className="absolute inset-x-1.5 bottom-1 h-[3px] rounded-full"
        style={{ backgroundColor: indicator || "transparent" }}
      />
    </Button>
  )

  const trigger = (
    <ToolbarTooltip label={label}>
      {isMobile ? (
        <DrawerTrigger render={button} />
      ) : (
        <PopoverTrigger render={button} />
      )}
    </ToolbarTooltip>
  )

  return isMobile ? (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {trigger}
      <DrawerContent className="p-4">
        <DrawerHeader className="p-0 pb-3">
          <DrawerTitle>{label}</DrawerTitle>
        </DrawerHeader>
        {children}
      </DrawerContent>
    </Drawer>
  ) : (
    <Popover open={open} onOpenChange={onOpenChange}>
      {trigger}
      <PopoverContent align="start" className="w-64 p-3">
        {children}
      </PopoverContent>
    </Popover>
  )
}

type BlockTypeKey =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "heading4"
  | "heading5"
  | "heading6"
  | "bulletList"
  | "orderedList"
  | "taskList"
  | "blockquote"
  | "codeBlock"
  | "math"
  | "table"
  | "columns"
  | "card"
  | "toggle"
  | "inlineIcon"
  | "chart"
  | "mermaid"
  | "excalidraw"
  | "mindMap"
  | "drawio"
  | "divider"
  | "file"
  | "image"
  | "embed"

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
  isAlignCenter: false,
  isAlignRight: false,
  isAlignJustify: false,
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
  // 未单独传适配器时沿用编辑器的；资源方式（内嵌 / 上传）始终取自编辑器。
  const resourceSettings = getResourceSettings(editor)
  const storageAdapter = storageAdapterProp ?? resourceSettings.adapter ?? undefined
  const imageInline = !storageAdapter || resourceSettings.mode === "inline"
  const isMobile = useIsMobile()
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
        isAlignCenter: editor.isActive({ textAlign: "center" }),
        isAlignRight: editor.isActive({ textAlign: "right" }),
        isAlignJustify: editor.isActive({ textAlign: "justify" }),
        isInTable: editor.isActive("table"),
      }
    },
  })

  const blockTypes: Array<
    BlockOptionItem & {
      key: BlockTypeKey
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

  const availableBlockTypes = state?.isToggleTitle
    ? blockTypes.filter((block) => ["inlineIcon", "math"].includes(block.key))
    : blockTypes

  const currentBlock = blockTypes.find((block) => block.active) ?? blockTypes[0]

  const alignments = [
    { value: "left", label: m.alignLeft, icon: AlignLeft, active: true },
    {
      value: "center",
      label: m.alignCenter,
      icon: AlignCenter,
      active: state?.isAlignCenter ?? false,
    },
    {
      value: "right",
      label: m.alignRight,
      icon: AlignRight,
      active: state?.isAlignRight ?? false,
    },
    {
      value: "justify",
      label: m.alignJustify,
      icon: AlignJustify,
      active: state?.isAlignJustify ?? false,
    },
  ]
  const currentAlignment =
    alignments.slice(1).find((alignment) => alignment.active) ?? alignments[0]

  const blockPickedRef = React.useRef(false)
  const [linkOpen, setLinkOpen] = React.useState(false)
  const [linkUrl, setLinkUrl] = React.useState("")
  const [fileOpen, setFileOpen] = React.useState(false)
  const [imageOpen, setImageOpen] = React.useState(false)
  const [mathOpen, setMathOpen] = React.useState(false)
  const [chartOpen, setChartOpen] = React.useState(false)
  const [embedOpen, setEmbedOpen] = React.useState(false)
  const toolbarRef = useHorizontalScroll<HTMLDivElement>()
  const [textColorOpen, setTextColorOpen] = React.useState(false)
  const [bgColorOpen, setBgColorOpen] = React.useState(false)
  const [textSizeOpen, setTextSizeOpen] = React.useState(false)

  const applyLink = () => {
    const href = linkUrl.trim()
    if (href) {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
    } else {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
    }
    setLinkOpen(false)
  }

  const insertImage = (src: string) => {
    if (src) {
      editor.chain().focus().setImage({ src }).run()
    }
    setImageOpen(false)
  }

  const linkForm = (
    <div className="flex items-center gap-2">
      <Input
        value={linkUrl}
        onChange={(event) => setLinkUrl(event.target.value)}
        placeholder={m.linkPlaceholder}
        className="h-8"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            applyLink()
          }
        }}
      />
      <Button type="button" size="sm" onClick={applyLink}>
        {m.applyLink}
      </Button>
    </div>
  )

  const linkRemoveButton = state?.isLink ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="mt-1.5 w-full justify-start text-destructive hover:text-destructive"
      onClick={() => {
        editor.chain().focus().extendMarkRange("link").unsetLink().run()
        setLinkOpen(false)
      }}
    >
      {m.removeLink}
    </Button>
  ) : null

  const linkContent = (
    <>
      {linkForm}
      {linkRemoveButton}
    </>
  )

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

        <ToolbarSeparator />

        {/* Block type */}
        <DropdownMenu
          onOpenChange={(open) => {
            if (open) blockPickedRef.current = false
          }}
        >
          <ToolbarTooltip label={m.turnInto}>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "text-muted-foreground hover:text-foreground",
                    "gap-1 px-2 font-normal",
                  )}
                >
                  <currentBlock.icon />
                  <span className="max-w-24 truncate">
                    {currentBlock.label}
                  </span>
                  <ChevronDown className="size-3! text-muted-foreground" />
                </Button>
              }
            />
          </ToolbarTooltip>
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

        <ToolbarSeparator />

        {/* Inline marks */}
        <ToolbarButton
          label={m.bold}
          active={state?.isBold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold />
        </ToolbarButton>
        <ToolbarButton
          label={m.italic}
          active={state?.isItalic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic />
        </ToolbarButton>
        <ToolbarButton
          label={m.underline}
          active={state?.isUnderline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline />
        </ToolbarButton>
        <ToolbarButton
          label={m.strike}
          active={state?.isStrike}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough />
        </ToolbarButton>
        <ToolbarButton
          label={m.inlineCode}
          active={state?.isCode}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code />
        </ToolbarButton>
        <ColorToolbarButton
          open={textColorOpen}
          onOpenChange={setTextColorOpen}
          icon={Baseline}
          label={m.textColor}
          indicator={state?.textColor}
        >
          <TextColorField editor={editor} messages={m} />
        </ColorToolbarButton>
        <ColorToolbarButton
          open={bgColorOpen}
          onOpenChange={setBgColorOpen}
          icon={Highlighter}
          label={m.backgroundColor}
          indicator={state?.backgroundColor}
        >
          <BackgroundColorField editor={editor} messages={m} />
        </ColorToolbarButton>

        {/* Font size & line height */}
        {isMobile ? (
          <Drawer open={textSizeOpen} onOpenChange={setTextSizeOpen}>
            <ToolbarTooltip label={m.textSize}>
              <DrawerTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={m.textSize}
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      state?.hasTextSize &&
                        "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
                    )}
                  >
                    <ALargeSmall />
                  </Button>
                }
              />
            </ToolbarTooltip>
            <DrawerContent className="p-4">
              <DrawerHeader className="p-0 pb-3">
                <DrawerTitle>{m.textSize}</DrawerTitle>
              </DrawerHeader>
              <TextSizeField editor={editor} messages={m} />
            </DrawerContent>
          </Drawer>
        ) : (
          <Popover open={textSizeOpen} onOpenChange={setTextSizeOpen}>
            <ToolbarTooltip label={m.textSize}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={m.textSize}
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      state?.hasTextSize &&
                        "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
                    )}
                  >
                    <ALargeSmall />
                  </Button>
                }
              />
            </ToolbarTooltip>
            <PopoverContent align="start" className="w-64 p-3">
              <TextSizeField editor={editor} messages={m} />
            </PopoverContent>
          </Popover>
        )}

        <ToolbarSeparator />

        {/* Link */}
        {isMobile ? (
          <Drawer
            open={linkOpen}
            onOpenChange={(open) => {
              setLinkOpen(open)
              if (open) setLinkUrl(state?.linkHref ?? "")
            }}
          >
            <ToolbarTooltip label={m.link}>
              <DrawerTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={m.link}
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      state?.isLink &&
                        "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
                    )}
                  >
                    <Link2 />
                  </Button>
                }
              />
            </ToolbarTooltip>
            <DrawerContent className="w-full max-w-none">
              <DrawerHeader className="px-3 pt-0 pb-2">
                <DrawerTitle>{m.link}</DrawerTitle>
                <DrawerDescription>{m.linkPlaceholder}</DrawerDescription>
              </DrawerHeader>
              <div className="px-3 pb-1">{linkContent}</div>
            </DrawerContent>
          </Drawer>
        ) : (
          <Popover
            open={linkOpen}
            onOpenChange={(open) => {
              setLinkOpen(open)
              if (open) setLinkUrl(state?.linkHref ?? "")
            }}
          >
            <ToolbarTooltip label={m.link}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={m.link}
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      state?.isLink &&
                        "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
                    )}
                  >
                    <Link2 />
                  </Button>
                }
              />
            </ToolbarTooltip>
            <PopoverContent align="start" className="w-80 p-2">
              {linkContent}
            </PopoverContent>
          </Popover>
        )}

        {/* 图片插入按钮暂时隐藏，保留实现代码，后续移除 false 条件即可恢复。 */}
        {false &&
          (isMobile ? (
            <Drawer open={imageOpen} onOpenChange={setImageOpen}>
              <ToolbarTooltip label={m.image}>
                <DrawerTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={m.image}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ImagePlus />
                    </Button>
                  }
                />
              </ToolbarTooltip>
              <DrawerContent className="w-full max-w-none">
                <DrawerHeader className="px-3 pt-0 pb-2">
                  <DrawerTitle>{m.image}</DrawerTitle>
                  <DrawerDescription>{m.imagePlaceholder}</DrawerDescription>
                </DrawerHeader>
                <div className="px-3 pb-1">{imageContent}</div>
              </DrawerContent>
            </Drawer>
          ) : (
            <Popover open={imageOpen} onOpenChange={setImageOpen}>
              <ToolbarTooltip label={m.image}>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={m.image}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ImagePlus />
                    </Button>
                  }
                />
              </ToolbarTooltip>
              <PopoverContent align="start" className="w-80 p-3">
                {imageContent}
              </PopoverContent>
            </Popover>
          ))}

        {/* 表格插入按钮暂时隐藏，保留实现代码，后续移除 false 条件即可恢复。 */}
        {false && (
          <DropdownMenu>
            <ToolbarTooltip label={m.table}>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={m.table}
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      state?.isInTable &&
                        "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
                    )}
                  >
                    <TableIcon />
                  </Button>
                }
              />
            </ToolbarTooltip>
            <DropdownMenuContent align="start" className="w-44">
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
        <DropdownMenu>
          <ToolbarTooltip label={m.textAlign}>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={m.textAlign}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <currentAlignment.icon />
                </Button>
              }
            />
          </ToolbarTooltip>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuRadioGroup value={currentAlignment.value}>
              {alignments.map((alignment) => (
                <DropdownMenuRadioItem
                  key={alignment.value}
                  value={alignment.value}
                  onClick={() =>
                    editor.chain().focus().setTextAlign(alignment.value).run()
                  }
                >
                  <alignment.icon />
                  {alignment.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToolbarSeparator />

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
            <ToolbarSeparator />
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
  ToolbarSeparator as EditorToolbarSeparator,
}
