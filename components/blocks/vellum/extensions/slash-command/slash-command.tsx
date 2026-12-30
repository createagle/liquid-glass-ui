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

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "cn"

import {
  BlockOption,
  getBlockCategoryLabel,
  groupBlocksByCategory,
  type BlockCategoryKey,
} from "../../blocks/block-options"
import { getVellumFeatures } from "../../features"
import type { VellumMessages } from "../../i18n"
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

function buildSlashMenuItems(m: VellumMessages): SlashMenuItem[] {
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
  m: VellumMessages,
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
  /** The query is still running; `items` may be empty only for that reason. */
  loading: boolean
  items: SlashMenuItem[]
  command: (item: SlashMenuItem) => void
  messages: VellumMessages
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
    {
      items,
      loading,
      command,
      messages: m,
      adapter,
      imageInline,
      onDismiss,
    },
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
    // The menu steps aside while one of its dialogs is open, and comes back if
    // the dialog is cancelled: the "/" query is still there to pick from.
    const dialogOpen =
      fileDialogOpen ||
      imageDialogOpen ||
      mathDialogOpen ||
      chartDialogOpen ||
      embedDialogOpen
    const containerRef = React.useRef<HTMLDivElement>(null)
    const groupedItems = React.useMemo(
      () => groupBlocksByCategory(items),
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
        if (dialogOpen) return false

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

    // Tiptap opens the menu before the first results are in. Showing it then would
    // flash "No results", and the phone drawer would lock its height to that line.
    if (loading && items.length === 0) return null

    // Hand-made rather than a `DropdownMenu`: the focus has to stay in the editor
    // while typing the query. Same classes as the menu's parts, so keep in step.
    const list = (
      <>
        {items.length === 0 && (
          <div className="px-2.5 py-3 text-center text-[13px] text-muted-foreground">
            {m.slashNoResults}
          </div>
        )}
        {groupedItems.map((group, groupIndex) => (
          <div
            key={group.category}
            role="group"
            className={cn(isMobile && "flex shrink-0 flex-col gap-1.5")}
          >
            {groupIndex > 0 && !isMobile && (
              <div className="mx-2 my-1 h-px bg-black/[0.08] dark:bg-white/[0.11]" />
            )}
            <div
              className={cn(
                "select-none",
                isMobile
                  ? "px-1 pt-1 text-[13px] font-medium tracking-[-0.01em] text-muted-foreground"
                  : "px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-foreground/50",
              )}
            >
              {getBlockCategoryLabel(m, group.category)}
            </div>
            <div
              className={cn(
                isMobile &&
                  "divide-y divide-black/[0.06] overflow-hidden rounded-2xl bg-black/[0.04] dark:divide-white/[0.08] dark:bg-white/[0.07]",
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
                    data-highlighted={selected && !isMobile ? "" : undefined}
                    className={cn(
                      "flex w-full cursor-default items-center gap-2.5 text-start text-foreground outline-none select-none",
                      isMobile
                        ? "min-h-14 px-3 py-2 active:bg-black/[0.06] dark:active:bg-white/[0.1]"
                        : "rounded-[8px] py-1.5 ps-2 pe-2.5 text-foreground/90 data-[selected=true]:bg-(--liquid-blue) data-[selected=true]:text-white",
                    )}
                    onPointerEnter={() => setSelectedIndex(index)}
                    onClick={() => selectItem(item)}
                  >
                    <BlockOption
                      icon={item.icon}
                      title={item.title}
                      description={item.description}
                    />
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
        className="flex flex-col gap-3 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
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
            <OverGlass opaque={!glass}>{list}</OverGlass>
          </div>
        </LiquidOpaqueSurface>
      </div>
    )

    return (
      <>
        {isMobile ? (
          <Drawer
            open={!dialogOpen}
            onOpenChange={(open) => {
              if (!open) onDismiss()
            }}
          >
            <DrawerContent aria-describedby={undefined}>
              <DrawerHeader className="items-center px-5 pt-3 pb-2 text-center">
                <DrawerTitle className="text-[18px] leading-snug font-semibold tracking-[-0.015em]">
                  {m.slashMenuTitle}
                </DrawerTitle>
              </DrawerHeader>
              {menu}
            </DrawerContent>
          </Drawer>
        ) : (
          !dialogOpen && menu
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
  getMessages: () => VellumMessages
  /** Same lazy pattern for the image storage adapter (upload tab in the image dialog). */
  getAdapter: () => FileStorageAdapter | null | undefined
}

function updateMenuPosition(
  element: HTMLElement,
  clientRect: (() => DOMRect | null) | null | undefined,
) {
  if (window.matchMedia("(max-width: 767px)").matches) {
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
            (item) =>
              getVellumFeatures(editor).hasBlock(item.key) &&
              (!editor.isActive("toggleTitle") || item.key === "inlineIcon"),
          ),
        command: ({ editor, range, props }) => {
          props.command({ editor, range })
        },
        render: () => {
          let component: ReactRenderer<SlashMenuHandle, SlashMenuProps> | null =
            null
          let stopTrackingMenuPosition: (() => void) | null = null
          // Every keystroke first reports an empty, loading list: keep the last
          // results up until the new ones arrive.
          let shownItems: SlashMenuItem[] = []

          const toMenuProps = (props: SuggestionProps<SlashMenuItem>) => ({
            items: props.loading ? shownItems : (shownItems = props.items),
            loading: props.loading,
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
                // Only the menu closes, not the dialog or drawer the editor is in
                props.event.stopPropagation()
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
              shownItems = []
            },
          }
        },
      }),
    ]
  },
})
