"use client"
"use no memo"

import * as React from "react"
import { posToDOMRect, type Editor } from "@tiptap/core"
import { NodeSelection } from "@tiptap/pm/state"
import { useEditorState } from "@tiptap/react"
import { BubbleMenu, type BubbleMenuProps } from "@tiptap/react/menus"
import {
  ALargeSmall,
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  ChevronDown,
  Code,
  Highlighter,
  Italic,
  Link2,
  Strikethrough,
  Underline,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { cn } from "cn"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import type { VellumMessages } from "../i18n"
import { useHorizontalScroll } from "./use-horizontal-scroll"
import {
  BackgroundColorField,
  TextColorField,
} from "../controls/text-color-panel"
import { TextSizeField } from "../controls/text-size-panel"
import {
  blockOptionsMenuClassName,
  renderBlockOptions,
} from "../blocks/block-options"
import { getTurnIntoItems } from "../blocks/turn-into"

interface SelectionBubbleMenuProps {
  editor: Editor
  messages: VellumMessages
}

/**
 * 只在真实文本选区上出现：空选区、节点选区（图片/图表等原子块）、代码块
 * 内（行内 mark 都不适用）、纯空白选区都不弹。
 */
const shouldShow: BubbleMenuProps["shouldShow"] = (props) => {
  const { editor, state } = props
  if (!editor.isEditable) return false
  const { selection } = state
  if (selection.empty) return false
  if (selection instanceof NodeSelection) return false
  if (editor.isActive("codeBlock")) return false
  return Boolean(
    state.doc.textBetween(selection.from, selection.to, " ").trim(),
  )
}

/**
 * 普通格式按钮阻止 mousedown 转移焦点；作为浮层触发器时，交由
 * DropdownMenu / Popover 管理焦点，操作仍使用编辑器保留的选区。
 */
function BubbleButton({
  label,
  active = false,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { label: string; active?: boolean }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      tabIndex={-1}
      aria-label={label}
      title={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1 rounded-full px-1.5 text-[13px] text-foreground/80 transition-colors hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1] [&_svg]:size-4 [&_svg]:shrink-0",
        active &&
          "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed)",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Notion 式选中文本气泡菜单：转换为 + 行内格式 + 链接。
 *
 * 菜单与表单分别复用项目 DropdownMenu / Popover，由基础组件统一移动端底部浮层。
 * 操作使用 ProseMirror 保留的选区，关闭浮层后再将焦点交还编辑器。
 */
export function SelectionBubbleMenu({
  editor,
  messages: m,
}: SelectionBubbleMenuProps) {
  const glass = useInheritedGlass(undefined)
  const [panel, setPanel] = React.useState<
    | null
    | "turnInto"
    | "alignment"
    | "link"
    | "textColor"
    | "bgColor"
    | "textSize"
  >(null)
  const [linkUrl, setLinkUrl] = React.useState("")
  const scrollRef = useHorizontalScroll<HTMLDivElement>()

  // 为虚拟选区补充真实 DOM 上下文，让 Floating UI 识别编辑器的裁剪祖先。
  const getSelectionReference = React.useCallback(() => ({
    contextElement: editor.view.dom,
    getBoundingClientRect: () => {
      const { from, to } = editor.state.selection
      return posToDOMRect(editor.view, from, to)
    },
  }), [editor])

  // 插件默认只监听 window；编辑器和页面内部的滚动事件不会冒泡。
  // 捕获祖先容器的滚动，并按动画帧更新桌面端选区定位。
  React.useEffect(() => {
    const doc = editor.view.dom.ownerDocument
    const desktop = window.matchMedia("(min-width: 768px)")
    let frame: number | undefined
    const onScroll = (event: Event) => {
      if (!desktop.matches || editor.isDestroyed || frame !== undefined) return
      const target = event.target
      if (!(target instanceof Node) || !target.contains(editor.view.dom)) return
      frame = requestAnimationFrame(() => {
        frame = undefined
        if (editor.isDestroyed || !desktop.matches) return
        editor.view.dispatch(
          editor.state.tr.setMeta("selectionBubbleMenu", "updatePosition"),
        )
      })
    }
    doc.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      doc.removeEventListener("scroll", onScroll, true)
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [editor])

  const floatingOptions = React.useMemo<BubbleMenuProps["options"]>(
    () => ({
      strategy: "fixed",
      placement: "top-start",
      offset: 8,
      flip: true,
      shift: true,
      hide: { strategy: "referenceHidden" },
      // 插件 show() 只是把元素 append 并置为可见，定位是之后异步算的，
      // 首次显示（刷新后第一次选中）常落在错误位置且不再自纠。显示后
      // 下一帧通过插件的 meta 通道强制重算一次位置。
      onShow: () => {
        requestAnimationFrame(() => {
          if (editor.isDestroyed) return
          editor.view.dispatch(
            editor.state.tr.setMeta("selectionBubbleMenu", "updatePosition"),
          )
        })
      },
    }),
    [editor],
  )

  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      if (!editor || editor.isDestroyed) return null
      return {
        isBold: editor.isActive("bold"),
        isItalic: editor.isActive("italic"),
        isUnderline: editor.isActive("underline"),
        isStrike: editor.isActive("strike"),
        isCode: editor.isActive("code"),
        hasTextColor: Boolean(editor.getAttributes("textStyle").color),
        hasBackgroundColor: editor.isActive("highlight"),
        hasTextSize: Boolean(
          editor.getAttributes("textStyle").fontSize ||
          editor.getAttributes("textStyle").lineHeight,
        ),
        isLink: editor.isActive("link"),
        isAlignCenter: editor.isActive({ textAlign: "center" }),
        isAlignRight: editor.isActive({ textAlign: "right" }),
        isAlignJustify: editor.isActive({ textAlign: "justify" }),
        linkHref:
          (editor.getAttributes("link").href as string | undefined) ?? "",
      }
    },
  })

  // 选区变化（重新选择/点到别处）时收起展开的面板，避免残留。
  React.useEffect(() => {
    const close = () => setPanel(null)
    editor.on("selectionUpdate", close)
    return () => {
      editor.off("selectionUpdate", close)
    }
  }, [editor])

  const turnIntoItems = getTurnIntoItems(m)
  const currentBlock =
    turnIntoItems.find((item) => item.isActive(editor)) ?? turnIntoItems[0]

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

  const applyLink = () => {
    const href = linkUrl.trim()
    if (href) {
      editor.chain().extendMarkRange("link").setLink({ href }).run()
    } else {
      editor.chain().extendMarkRange("link").unsetLink().run()
    }
    setPanel(null)
  }

  const setPopupOpen = (next: Exclude<typeof panel, null>, open: boolean) => {
    if (open && next === "link") setLinkUrl(state?.linkHref ?? "")
    setPanel(open ? next : null)
  }
  const restoreFocus = () => (editor.isDestroyed ? false : editor.view.dom)
  const forms = [
    {
      key: "textColor" as const,
      label: m.textColor,
      icon: Baseline,
      active: state?.hasTextColor,
      content: <TextColorField editor={editor} messages={m} />,
    },
    {
      key: "bgColor" as const,
      label: m.backgroundColor,
      icon: Highlighter,
      active: state?.hasBackgroundColor,
      content: <BackgroundColorField editor={editor} messages={m} />,
    },
    {
      key: "textSize" as const,
      label: m.textSize,
      icon: ALargeSmall,
      active: state?.hasTextSize,
      content: <TextSizeField editor={editor} messages={m} />,
    },
  ]

  return (
    <BubbleMenu
      editor={editor}
      pluginKey="selectionBubbleMenu"
      getReferencedVirtualElement={getSelectionReference}
      shouldShow={shouldShow}
      options={floatingOptions}
      className="z-50 max-md:fixed! max-md:top-auto! max-md:bottom-[max(0.5rem,env(safe-area-inset-bottom),var(--app-bar-bottom,0px))]! max-md:left-2! max-md:w-[calc(100%-1rem)]!"
    >
      <div
        data-slot="vellum-bubble-menu"
        className={cn(
          // Floating Liquid Glass capsule (`menu` material, same rim as menus).
          "relative isolate flex items-center gap-0.5 rounded-full bg-transparent p-1 text-foreground max-md:w-full",
          "shadow-[0_18px_44px_-10px_rgba(0,0,0,0.18),0_4px_12px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
          "dark:shadow-[0_20px_48px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.2)]",
        )}
        {...liquidOpaqueSurfaceProps(!glass)}
      >
        <LiquidOpaqueSurface enabled={!glass}>
        <LiquidSurfaceBackdrop radius="auto" bezel={14} size="menu" />
        <OverGlass opaque={!glass}>
        <div
          ref={scrollRef}
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 select-none max-md:overflow-x-auto max-md:overscroll-x-contain"
        >
        <DropdownMenu
          open={panel === "turnInto"}
          onOpenChange={(open) => setPopupOpen("turnInto", open)}
        >
          <DropdownMenuTrigger
            render={
              <BubbleButton label={m.turnInto} active={panel === "turnInto"} />
            }
          >
            <currentBlock.icon />
            <span className="max-w-20 truncate">{currentBlock.label}</span>
            <ChevronDown className="size-3!" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            title={m.turnInto}
            side="top"
            align="start"
            className={blockOptionsMenuClassName}
            finalFocus={restoreFocus}
          >
            {renderBlockOptions({
              items: turnIntoItems,
              messages: m,
              value: turnIntoItems.find((item) => item.isActive(editor))?.key ?? "",
              onSelect: (item) => {
                item.apply(editor.chain()).run()
                setPanel(null)
              },
            })}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="mx-0.5 h-4 w-px shrink-0 bg-black/[0.1] dark:bg-white/[0.14]" />
        <BubbleButton
          label={m.bold}
          active={state?.isBold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold />
        </BubbleButton>
        <BubbleButton
          label={m.italic}
          active={state?.isItalic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic />
        </BubbleButton>
        <BubbleButton
          label={m.underline}
          active={state?.isUnderline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline />
        </BubbleButton>
        <BubbleButton
          label={m.strike}
          active={state?.isStrike}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough />
        </BubbleButton>
        <BubbleButton
          label={m.inlineCode}
          active={state?.isCode}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code />
        </BubbleButton>
        {forms.map((form) => (
          <Popover
            key={form.key}
            open={panel === form.key}
            onOpenChange={(open) => setPopupOpen(form.key, open)}
          >
            <PopoverTrigger
              render={
                <BubbleButton
                  label={form.label}
                  active={panel === form.key || form.active}
                />
              }
            >
              <form.icon />
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              finalFocus={restoreFocus}
            >
              <PopoverHeader>
                <PopoverTitle>{form.label}</PopoverTitle>
                <PopoverDescription>{m.colorPlaceholder}</PopoverDescription>
              </PopoverHeader>
              {form.content}
            </PopoverContent>
          </Popover>
        ))}
        <div className="mx-0.5 h-4 w-px shrink-0 bg-black/[0.1] dark:bg-white/[0.14]" />
        <DropdownMenu
          open={panel === "alignment"}
          onOpenChange={(open) => setPopupOpen("alignment", open)}
        >
          <DropdownMenuTrigger
            render={
              <BubbleButton
                label={m.textAlign}
                active={
                  panel === "alignment" || currentAlignment !== alignments[0]
                }
              />
            }
          >
            <currentAlignment.icon />
            <ChevronDown className="size-3!" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            title={m.textAlign}
            side="top"
            align="start"
            finalFocus={restoreFocus}
          >
            <DropdownMenuRadioGroup value={currentAlignment.value}>
            {alignments.map((item) => (
              <DropdownMenuRadioItem
                key={item.value}
                value={item.value}
                onClick={() => {
                  editor.chain().setTextAlign(item.value).run()
                  setPanel(null)
                }}
              >
                <item.icon />
                {item.label}
              </DropdownMenuRadioItem>
            ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover
          open={panel === "link"}
          onOpenChange={(open) => setPopupOpen("link", open)}
        >
          <PopoverTrigger
            render={
              <BubbleButton
                label={m.link}
                active={panel === "link" || state?.isLink}
              />
            }
          >
            <Link2 />
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            finalFocus={restoreFocus}
          >
            <PopoverHeader>
              <PopoverTitle>{m.link}</PopoverTitle>
              <PopoverDescription>{m.linkPlaceholder}</PopoverDescription>
            </PopoverHeader>
            <Input
              autoFocus
              aria-label={m.link}
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.target.value)}
              placeholder={m.linkPlaceholder}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  applyLink()
                }
              }}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={applyLink}>
                {m.applyLink}
              </Button>
              {state?.isLink && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    editor.chain().extendMarkRange("link").unsetLink().run()
                    setPanel(null)
                  }}
                >
                  {m.removeLink}
                </Button>
              )}
            </div>
          </PopoverContent>
        </Popover>
        </div>
        </OverGlass>
        </LiquidOpaqueSurface>
      </div>
    </BubbleMenu>
  )
}
