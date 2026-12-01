"use client"

import { FileText } from "lucide-react"
import { FileInputDialog } from "../file/file-input-dialog"

import * as React from "react"
import { Extension, type Editor, type Range } from "@tiptap/core"
import { ReactRenderer } from "@tiptap/react"
import Suggestion, {
  exitSuggestion,
  type SuggestionKeyDownProps,
  type SuggestionProps,
} from "@tiptap/suggestion"
import {
  BarChart3,
  Code,
  ChevronRight,
  Columns3,
  Frame,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Image as ImageIcon,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Network,
  PenTool,
  Shapes,
  Sigma,
  SquareStack,
  Star,
  Table as TableIcon,
  TextQuote,
  Type,
  Workflow,
  type LucideIcon,
} from "lucide-react"

import type { FileStorageAdapter } from "../../storage"

import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"
const ChartEditDialog = React.lazy(() =>
  import("../chart/chart-edit-dialog").then((module) => ({
    default: module.ChartEditDialog,
  })),
)
import { EmbedInputDialog } from "../embed"
import { MathInputDialog } from "../math"
import { DEFAULT_MERMAID_CODE } from "../mermaid"
import { ImageInputDialog } from "../image/image-input-dialog"
import { getResourceSettings } from "../../resources"

export interface SlashMenuItem {
  key: string
  title: string
  description: string
  icon: LucideIcon
  keywords: string[]
  category?: BlockCategoryKey
  command: (props: { editor: Editor; range: Range }) => void
}

type BlockCategoryKey = "text" | "list" | "structure" | "media" | "diagram"

const BLOCK_CATEGORY_ORDER: BlockCategoryKey[] = [
  "text",
  "list",
  "structure",
  "media",
  "diagram",
]

function getBlockCategoryLabel(
  m: TiptapEditorMessages,
  category: BlockCategoryKey,
): string {
  switch (category) {
    case "text":
      return m.blockCategoryText
    case "list":
      return m.blockCategoryList
    case "structure":
      return m.blockCategoryStructure
    case "media":
      return m.blockCategoryMedia
    case "diagram":
      return m.blockCategoryDiagram
  }
}

function groupSlashMenuItems(items: SlashMenuItem[]) {
  return BLOCK_CATEGORY_ORDER.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0)
}

function buildSlashMenuItems(m: TiptapEditorMessages): SlashMenuItem[] {
  return [
    {
      key: "paragraph",
      title: m.paragraph,
      description: m.paragraphDesc,
      icon: Type,
      keywords: ["text", "paragraph", "p", "正文", "文本"],
      category: "text",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).setParagraph().run(),
    },
    {
      key: "heading1",
      title: m.heading1,
      description: m.heading1Desc,
      icon: Heading1,
      keywords: ["heading", "h1", "title", "标题", "一级"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setHeading({ level: 1 })
          .run(),
    },
    {
      key: "heading2",
      title: m.heading2,
      description: m.heading2Desc,
      icon: Heading2,
      keywords: ["heading", "h2", "subtitle", "标题", "二级"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setHeading({ level: 2 })
          .run(),
    },
    {
      key: "heading3",
      title: m.heading3,
      description: m.heading3Desc,
      icon: Heading3,
      keywords: ["heading", "h3", "标题", "三级"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setHeading({ level: 3 })
          .run(),
    },
    {
      key: "heading4",
      title: m.heading4,
      description: m.heading4Desc,
      icon: Heading4,
      keywords: ["heading", "h4", "标题", "四级"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setHeading({ level: 4 })
          .run(),
    },
    {
      key: "heading5",
      title: m.heading5,
      description: m.heading5Desc,
      icon: Heading5,
      keywords: ["heading", "h5", "标题", "五级"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setHeading({ level: 5 })
          .run(),
    },
    {
      key: "heading6",
      title: m.heading6,
      description: m.heading6Desc,
      icon: Heading6,
      keywords: ["heading", "h6", "标题", "六级"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setHeading({ level: 6 })
          .run(),
    },
    {
      key: "bulletList",
      title: m.bulletList,
      description: m.bulletListDesc,
      icon: List,
      keywords: ["list", "bullet", "ul", "无序", "列表"],
      category: "list",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).toggleBulletList().run(),
    },
    {
      key: "orderedList",
      title: m.orderedList,
      description: m.orderedListDesc,
      icon: ListOrdered,
      keywords: ["list", "ordered", "ol", "number", "有序", "编号"],
      category: "list",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
    },
    {
      key: "taskList",
      title: m.taskList,
      description: m.taskListDesc,
      icon: ListTodo,
      keywords: ["todo", "task", "checkbox", "待办", "任务"],
      category: "list",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).toggleTaskList().run(),
    },
    {
      key: "table",
      title: m.table,
      description: m.tableDesc,
      icon: TableIcon,
      keywords: ["table", "grid", "表格"],
      category: "structure",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      key: "columns",
      title: m.columns,
      description: m.columnsDesc,
      icon: Columns3,
      keywords: ["columns", "grid", "layout", "分栏", "多列", "并排"],
      category: "structure",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).setColumns().run(),
    },
    {
      key: "card",
      title: m.card,
      description: m.cardDesc,
      icon: SquareStack,
      keywords: ["card", "callout", "container", "卡片", "容器", "面板"],
      category: "structure",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).insertCard().run(),
    },
    {
      key: "toggle",
      title: m.toggle,
      description: m.toggleDesc,
      icon: ChevronRight,
      keywords: [
        "toggle", "details", "collapse", "answer",
        "折叠", "展开", "收起", "参考答案",
      ],
      category: "structure",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).insertToggle().run(),
    },
    {
      key: "inlineIcon",
      title: m.inlineIcon,
      description: m.inlineIconDesc,
      icon: Star,
      keywords: ["icon", "iconify", "symbol", "图标", "符号", "emoji"],
      category: "media",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).insertInlineIcon().run(),
    },
    {
      key: "blockquote",
      title: m.blockquote,
      description: m.blockquoteDesc,
      icon: TextQuote,
      keywords: ["quote", "blockquote", "引用"],
      category: "text",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
    },
    {
      key: "codeBlock",
      title: m.codeBlock,
      description: m.codeBlockDesc,
      icon: Code,
      keywords: ["code", "codeblock", "pre", "代码"],
      category: "text",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .toggleCodeBlock({ language: "plaintext" })
          .run(),
    },
    {
      key: "math",
      title: m.mathFormula,
      description: m.mathDesc,
      icon: Sigma,
      keywords: ["math", "latex", "formula", "公式", "数学"],
      category: "structure",
      // Opens the LaTeX dialog (handled by the menu component).
      command: () => {},
    },
    {
      key: "chart",
      title: m.chart,
      description: m.chartDesc,
      icon: BarChart3,
      keywords: [
        "chart",
        "bar",
        "line",
        "area",
        "pie",
        "radar",
        "radial",
        "graph",
        "data",
        "图表",
        "数据图表",
        "柱状图",
        "折线图",
        "面积图",
        "饼图",
        "雷达图",
        "径向图",
      ],
      category: "diagram",
      // Opens the chart editor dialog (handled by the menu component).
      command: () => {},
    },
    {
      key: "mermaid",
      title: m.mermaid,
      description: m.mermaidDesc,
      icon: Shapes,
      keywords: ["mermaid", "diagram", "flowchart", "图表", "流程图"],
      category: "diagram",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setMermaid({ code: DEFAULT_MERMAID_CODE })
          .run(),
    },
    {
      key: "excalidraw",
      title: m.excalidraw,
      description: m.excalidrawDesc,
      icon: PenTool,
      keywords: ["excalidraw", "draw", "whiteboard", "画板", "手绘", "白板"],
      category: "diagram",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertContent({ type: "excalidraw", attrs: { data: "", svg: "" } })
          .run(),
    },
    {
      key: "mindMap",
      title: m.mindMap,
      description: m.mindMapDesc,
      icon: Network,
      keywords: ["mindmap", "mind", "思维导图", "脑图"],
      category: "diagram",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertContent({ type: "mindMap", attrs: { data: "", svg: "" } })
          .run(),
    },
    {
      key: "drawio",
      title: m.drawio,
      description: m.drawioDesc,
      icon: Workflow,
      keywords: ["drawio", "diagram", "diagrams.net", "流程图", "架构图"],
      category: "diagram",
      command: ({ editor, range }) =>
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertContent({ type: "drawio", attrs: { data: "", svg: "" } })
          .run(),
    },
    {
      key: "divider",
      title: m.divider,
      description: m.dividerDesc,
      icon: Minus,
      keywords: ["divider", "hr", "separator", "分割", "分隔"],
      category: "structure",
      command: ({ editor, range }) =>
        editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
    },
    {
      key: "file",
      title: m.file,
      description: m.fileDesc,
      icon: FileText,
      keywords: ["file", "attachment", "pdf", "文件", "附件"],
      category: "media",
      command: () => {},
    },
    {
      key: "image",
      title: m.image,
      description: m.imageDesc,
      icon: ImageIcon,
      keywords: ["image", "img", "picture", "photo", "图片"],
      category: "media",
      // Opens the image dialog (handled by the menu component).
      command: () => {},
    },
    {
      key: "embed",
      title: m.embed,
      description: m.embedDesc,
      icon: Frame,
      keywords: [
        "embed",
        "video",
        "bilibili",
        "youtube",
        "figma",
        "design",
        "嵌入",
        "视频",
        "b站",
        "设计",
        "设计稿",
        "web",
        "iframe",
        "demo",
        "网页",
        "演示",
      ],
      category: "media",
      // Opens the embed dialog (handled by the menu component).
      command: () => {},
    },
  ]
}

function filterSlashMenuItems(
  m: TiptapEditorMessages,
  query: string,
): SlashMenuItem[] {
  const items = buildSlashMenuItems(m)
  const q = query.trim().toLowerCase()
  if (!q) return items

  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.key.toLowerCase().includes(q) ||
      item.keywords.some((keyword) => keyword.toLowerCase().includes(q)),
  )
}

/* ------------------------------------------------------------------ */
/* Menu component                                                      */
/* ------------------------------------------------------------------ */

interface SlashMenuProps {
  items: SlashMenuItem[]
  command: (item: SlashMenuItem) => void
  messages: TiptapEditorMessages
  adapter: FileStorageAdapter | null
  /** 图片按编辑器资源方式内嵌（data URL）而不是上传。 */
  imageInline: boolean
  onDismiss: () => void
}

export interface SlashMenuHandle {
  onKeyDown: (props: SuggestionKeyDownProps) => boolean
}

const SlashMenu = React.forwardRef<SlashMenuHandle, SlashMenuProps>(
  function SlashMenu(
    { items, command, messages: m, adapter, imageInline, onDismiss },
    ref,
  ) {
    const isMobile = useIsMobile()
    const glass = useInheritedGlass(undefined)
    const [selectedIndex, setSelectedIndex] = React.useState(0)
    const [fileDialogOpen, setFileDialogOpen] = React.useState(false)
    const [imageDialogOpen, setImageDialogOpen] = React.useState(false)
    const [mathDialogOpen, setMathDialogOpen] = React.useState(false)
    const [chartDialogOpen, setChartDialogOpen] = React.useState(false)
    const [embedDialogOpen, setEmbedDialogOpen] = React.useState(false)
    const containerRef = React.useRef<HTMLDivElement>(null)
    const groupedItems = React.useMemo(
      () => groupSlashMenuItems(items),
      [items],
    )

    React.useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    React.useEffect(() => {
      containerRef.current
        ?.querySelector('[data-selected="true"]')
        ?.scrollIntoView({ block: "nearest" })
    }, [selectedIndex])

    // Items whose input can't come from the "/" query open a Dialog first
    // (reference block-editor pattern) and only run the suggestion command
    // once the dialog is submitted.
    const selectItem = (item: SlashMenuItem | undefined) => {
      if (!item) return
      if (item.key === "file") {
        setFileDialogOpen(true)
        return
      }
      if (item.key === "image") {
        setImageDialogOpen(true)
        return
      }
      if (item.key === "math") {
        setMathDialogOpen(true)
        return
      }
      if (item.key === "chart") {
        setChartDialogOpen(true)
        return
      }
      if (item.key === "embed") {
        setEmbedDialogOpen(true)
        return
      }
      command(item)
    }

    React.useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        // Keyboard stays inside the dialog while one is open.
        if (
          fileDialogOpen ||
          imageDialogOpen ||
          mathDialogOpen ||
          chartDialogOpen ||
          embedDialogOpen
        )
          return false

        if (event.key === "ArrowUp") {
          setSelectedIndex((i) => (i + items.length - 1) % items.length)
          return true
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((i) => (i + 1) % items.length)
          return true
        }
        if (event.key === "Enter") {
          selectItem(items[selectedIndex])
          return true
        }
        return false
      },
    }))

    const list = (
      <>
        {items.length === 0 && (
          <div className="px-2.5 py-3 text-[13px] text-muted-foreground">
            {m.slashNoResults}
          </div>
        )}
        {groupedItems.map((group, groupIndex) => (
          <div key={group.category} role="group">
            {groupIndex > 0 && !isMobile && (
              <div className="mx-1 my-1 h-px bg-black/[0.06] dark:bg-white/[0.08]" />
            )}
            <div
              className={cn(
                "select-none",
                isMobile
                  ? "px-1 pt-3 pb-1.5 text-[13px]/[18px] font-medium text-muted-foreground"
                  : "px-2.5 pt-1 pb-0.5 text-[11px] font-semibold tracking-[0.01em] text-muted-foreground",
              )}
            >
              {getBlockCategoryLabel(m, group.category)}
            </div>
            <div
              className={cn(
                isMobile &&
                  "overflow-hidden rounded-[14px] bg-black/[0.05] dark:bg-white/[0.08]",
              )}
            >
              {group.items.map((item) => {
                const index = items.indexOf(item)
                const selected = index === selectedIndex
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    data-selected={selected}
                    className={cn(
                      "group/slash-item flex w-full cursor-default items-center gap-2.5 text-left text-foreground outline-none select-none",
                      isMobile
                        ? "min-h-14 px-3 py-2 active:bg-black/[0.06] dark:active:bg-white/[0.1] [&:not(:last-child)]:shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.1)] dark:[&:not(:last-child)]:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.12)]"
                        : "rounded-[8px] px-2 py-1.5 data-[selected=true]:bg-(--apple-blue) data-[selected=true]:text-white",
                    )}
                    onPointerEnter={() => setSelectedIndex(index)}
                    onClick={() => selectItem(item)}
                  >
                    <span
                      className={cn(
                        "flex shrink-0 items-center justify-center",
                        isMobile
                          ? "size-9 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.1]"
                          : "size-8 rounded-[7px] bg-black/[0.05] group-data-[selected=true]/slash-item:bg-white/20 dark:bg-white/[0.08]",
                      )}
                    >
                      <item.icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate",
                          isMobile
                            ? "text-[16px]/[21px]"
                            : "text-[13px]/[18px] font-medium",
                        )}
                      >
                        {item.title}
                      </span>
                      <span
                        className={cn(
                          "block truncate text-muted-foreground",
                          isMobile
                            ? "mt-0.5 text-[13px]/[18px]"
                            : "text-[11.5px]/[15px] group-data-[selected=true]/slash-item:text-white/80",
                        )}
                      >
                        {item.description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </>
    )

    const menu = isMobile ? (
      <div
        data-slot="slash-menu"
        ref={containerRef}
        role="listbox"
        aria-label={m.slashMenuTitle}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(12px+env(safe-area-inset-bottom))]"
      >
        {list}
      </div>
    ) : (
      <div
        data-slot="slash-menu"
        data-glass={glass ? "true" : "false"}
        className={cn(
          // Same floating Liquid Glass menu as DropdownMenuContent (r=14, `menu` material).
          "relative isolate w-72 overflow-hidden rounded-[14px] bg-transparent text-foreground",
          "shadow-[0_18px_44px_-10px_rgba(0,0,0,0.18),0_4px_12px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
          "dark:shadow-[0_20px_48px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.2)]",
        )}
        {...liquidOpaqueSurfaceProps(!glass)}
      >
        <LiquidOpaqueSurface enabled={!glass}>
          <LiquidSurfaceBackdrop radius={14} bezel={14} size="menu" />
          <div
            ref={containerRef}
            role="listbox"
            aria-label={m.slashMenuTitle}
            className="flex max-h-80 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1.5"
          >
            {list}
          </div>
        </LiquidOpaqueSurface>
      </div>
    )

    return (
      <>
        {isMobile ? (
          <Drawer
            open
            onOpenChange={(open) => {
              if (!open) onDismiss()
            }}
          >
            <DrawerContent
              aria-describedby={undefined}
              className="max-h-[72dvh] overflow-hidden px-0 pb-0"
            >
              <DrawerTitle className="sr-only">{m.slashMenuTitle}</DrawerTitle>
              {menu}
            </DrawerContent>
          </Drawer>
        ) : (
          menu
        )}

        <FileInputDialog
          isOpen={fileDialogOpen}
          onOpenChange={setFileDialogOpen}
          adapter={adapter}
          messages={m}
          onSubmit={(file) => {
            setFileDialogOpen(false)
            command({
              key: "file",
              title: m.file,
              description: "",
              icon: FileText,
              keywords: [],
              command: ({ editor, range }) =>
                editor
                  .chain()
                  .focus()
                  .deleteRange(range)
                  .insertContent({ type: "file", attrs: file })
                  .run(),
            })
          }}
        />
        <ImageInputDialog
          isOpen={imageDialogOpen}
          onOpenChange={setImageDialogOpen}
          adapter={adapter}
          inline={imageInline}
          messages={m}
          onSubmit={(src) => {
            setImageDialogOpen(false)
            command({
              key: "image",
              title: m.image,
              description: "",
              icon: ImageIcon,
              keywords: [],
              command: ({ editor, range }) =>
                editor
                  .chain()
                  .focus()
                  .deleteRange(range)
                  .setImage({ src })
                  .run(),
            })
          }}
        />

        <MathInputDialog
          isOpen={mathDialogOpen}
          onOpenChange={setMathDialogOpen}
          messages={m}
          onSubmit={(latex, display) => {
            setMathDialogOpen(false)
            command({
              key: "math",
              title: m.mathFormula,
              description: "",
              icon: Sigma,
              keywords: [],
              command: ({ editor, range }) =>
                editor
                  .chain()
                  .focus()
                  .deleteRange(range)
                  .insertMath({ latex, display })
                  .run(),
            })
          }}
        />

        {chartDialogOpen && (
          <React.Suspense fallback={null}>
            <ChartEditDialog
              isOpen={chartDialogOpen}
              onOpenChange={setChartDialogOpen}
              messages={m}
              onSubmit={(data) => {
                setChartDialogOpen(false)
                command({
                  key: "chart",
                  title: m.chart,
                  description: "",
                  icon: BarChart3,
                  keywords: [],
                  command: ({ editor, range }) =>
                    editor
                      .chain()
                      .focus()
                      .deleteRange(range)
                      .insertChart(data)
                      .run(),
                })
              }}
            />
          </React.Suspense>
        )}

        <EmbedInputDialog
          isOpen={embedDialogOpen}
          onOpenChange={setEmbedDialogOpen}
          messages={m}
          onSubmit={(embed) => {
            setEmbedDialogOpen(false)
            command({
              key: "embed",
              title: m.embed,
              description: "",
              icon: Frame,
              keywords: [],
              command: ({ editor, range }) =>
                editor
                  .chain()
                  .focus()
                  .deleteRange(range)
                  .setEmbed({
                    src: embed.src,
                    provider: embed.provider.name,
                    height: embed.provider.defaultHeight,
                    aspectRatio: embed.provider.defaultAspectRatio,
                  })
                  .run(),
            })
          }}
        />
      </>
    )
  },
)

/* ------------------------------------------------------------------ */
/* Suggestion extension                                                */
/* ------------------------------------------------------------------ */

export interface SlashCommandOptions {
  /** Read messages lazily so locale changes apply without recreating the editor. */
  getMessages: () => TiptapEditorMessages
  /** Same lazy pattern for the image storage adapter (upload tab in the image dialog). */
  getAdapter: () => FileStorageAdapter | null | undefined
}

function updateMenuPosition(
  element: HTMLElement,
  clientRect: (() => DOMRect | null) | null | undefined,
) {
  if (window.matchMedia("(max-width: 768px)").matches) {
    element.style.removeProperty("top")
    element.style.removeProperty("left")
    return
  }

  const rect = clientRect?.()
  if (!rect) return

  const menuRect = element.getBoundingClientRect()
  const gap = 6

  let top = rect.bottom + gap
  if (top + menuRect.height > window.innerHeight - 8) {
    top = Math.max(8, rect.top - menuRect.height - gap)
  }
  const left = Math.min(rect.left, window.innerWidth - menuRect.width - 8)

  element.style.top = `${top}px`
  element.style.left = `${Math.max(8, left)}px`
}

function trackMenuPosition(
  element: HTMLElement,
  clientRect: (() => DOMRect | null) | null | undefined,
) {
  let frame = 0

  const update = () => {
    frame = 0
    updateMenuPosition(element, clientRect)
  }

  const scheduleUpdate = () => {
    if (frame) return
    frame = window.requestAnimationFrame(update)
  }

  document.addEventListener("scroll", scheduleUpdate, true)
  window.addEventListener("resize", scheduleUpdate)
  window.visualViewport?.addEventListener("scroll", scheduleUpdate)
  window.visualViewport?.addEventListener("resize", scheduleUpdate)

  scheduleUpdate()

  return () => {
    if (frame) window.cancelAnimationFrame(frame)
    document.removeEventListener("scroll", scheduleUpdate, true)
    window.removeEventListener("resize", scheduleUpdate)
    window.visualViewport?.removeEventListener("scroll", scheduleUpdate)
    window.visualViewport?.removeEventListener("resize", scheduleUpdate)
  }
}

export const SlashCommand = Extension.create<SlashCommandOptions>({
  name: "slashCommand",

  addOptions() {
    return {
      getMessages: () => {
        throw new Error("SlashCommand: getMessages option is required")
      },
      getAdapter: () => null,
    }
  },

  addProseMirrorPlugins() {
    const { getMessages, getAdapter } = this.options

    return [
      Suggestion<SlashMenuItem>({
        editor: this.editor,
        char: "/",
        allowSpaces: false,
        allow: ({ editor }) => !editor.isActive("codeBlock"),
        items: ({ editor, query }) =>
          filterSlashMenuItems(getMessages(), query).filter(
            (item) => !editor.isActive("toggleTitle") || item.key === "inlineIcon",
          ),
        command: ({ editor, range, props }) => {
          props.command({ editor, range })
        },
        render: () => {
          let component: ReactRenderer<SlashMenuHandle, SlashMenuProps> | null =
            null
          let stopTrackingMenuPosition: (() => void) | null = null

          const toMenuProps = (props: SuggestionProps<SlashMenuItem>) => ({
            items: props.items,
            command: props.command,
            messages: getMessages(),
            adapter: getAdapter() ?? null,
            imageInline: getResourceSettings(props.editor).mode === "inline",
            onDismiss: () => exitSuggestion(props.editor.view),
          })

          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashMenu, {
                editor: props.editor,
                props: toMenuProps(props),
              })

              const element = component.element as HTMLElement
              element.style.position = "fixed"
              element.style.zIndex = "50"

              // A glass ancestor uses backdrop-filter, which creates a fixed
              // positioning containing block. Mount at body level so the
              // clientRect viewport coordinates remain accurate.
              document.body.appendChild(element)

              updateMenuPosition(element, props.clientRect)
              stopTrackingMenuPosition = trackMenuPosition(
                element,
                props.clientRect,
              )
            },
            onUpdate: (props) => {
              if (!component) return
              component.updateProps(toMenuProps(props))
              stopTrackingMenuPosition?.()
              updateMenuPosition(
                component.element as HTMLElement,
                props.clientRect,
              )
              stopTrackingMenuPosition = trackMenuPosition(
                component.element as HTMLElement,
                props.clientRect,
              )
            },
            onKeyDown: (props) => {
              if (props.event.key === "Escape") {
                if (component) {
                  ;(component.element as HTMLElement).style.display = "none"
                }
                return true
              }
              return component?.ref?.onKeyDown(props) ?? false
            },
            onExit: () => {
              stopTrackingMenuPosition?.()
              stopTrackingMenuPosition = null
              component?.element.remove()
              component?.destroy()
              component = null
            },
          }
        },
      }),
    ]
  },
})
