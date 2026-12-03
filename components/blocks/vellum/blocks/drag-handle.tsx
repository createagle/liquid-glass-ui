"use client"
"use no memo"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import {
  DragHandle,
  type DragHandleProps,
} from "@tiptap/extension-drag-handle-react"
import type { Node } from "@tiptap/pm/model"
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  ChevronDown,
  ChevronRight,
  Columns3,
  Copy,
  Frame,
  GripVertical,
  HardDrive,
  Maximize2,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  BLOCK_NODE_DELETE_EVENT,
  BLOCK_NODE_EDIT_EVENT,
  BLOCK_NODE_FULLSCREEN_EVENT,
  dispatchBlockNodeEvent,
} from "./block-node-events"
import { ColorPickerField } from "../controls/color-field"
import { ColumnsSettingsItems } from "../extensions/content-blocks/columns-settings-menu"
import { EmbedAspectRatioItems } from "../extensions/embed/embed-aspect-ratio-menu"
import {
  cardCustomColor,
  colorForCardVariant,
  normalizeBlockColor,
} from "../extensions/content-blocks/icon"
import type { VellumMessages } from "../i18n"
import { toast } from "@/components/ui/toast"
import {
  convertNodeResource,
  describeResourceError,
  getResourceSettings,
  nodeResourceMode,
  type ResourceMode,
} from "../resources"
import {
  ALIGNABLE_NODES,
  getTurnIntoItems,
  TURN_INTO_SOURCE_NODES,
} from "./turn-into"

interface BlockDragHandleProps {
  editor: Editor
  messages: VellumMessages
}

interface BlockTarget {
  name: string
  pos: number
}

interface BlockMenuTarget {
  primary: BlockTarget
  settings: BlockTarget[]
}

const SETTINGS_NODE_NAMES = new Set(["card", "toggle", "columns", "embed"])
const EDITABLE_NODE_NAMES = new Set([
  "file",
  "image",
  "mermaid",
  "chart",
  "excalidraw",
  "mindMap",
  "drawio",
  "embed",
])
const FULLSCREEN_NODE_NAMES = new Set([
  "chart",
  "excalidraw",
  "mindMap",
  "drawio",
  "embed",
])

function collectMenuTarget(
  editor: Editor,
  primaryNode: Node,
  primaryPos: number,
): BlockMenuTarget {
  const primary = { name: primaryNode.type.name, pos: primaryPos }
  const settings = new Map<number, BlockTarget>()

  if (SETTINGS_NODE_NAMES.has(primary.name)) {
    settings.set(primary.pos, primary)
  }

  // Resolve one position inside non-leaf nodes so ProseMirror exposes the
  // full parent chain. Leaf/atom nodes have no interior position, but their
  // own target is already captured above and resolving at `pos` still yields
  // their structural ancestors.
  const resolvePos = Math.min(
    editor.state.doc.content.size,
    primaryPos + (primaryNode.isLeaf ? 0 : 1),
  )
  const $pos = editor.state.doc.resolve(Math.max(0, resolvePos))
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    const node = $pos.node(depth)
    if (!SETTINGS_NODE_NAMES.has(node.type.name)) continue
    const pos = $pos.before(depth)
    settings.set(pos, { name: node.type.name, pos })
  }

  return { primary, settings: [...settings.values()] }
}

/**
 * Stable across renders — @tiptap/extension-drag-handle-react's DragHandle
 * puts this in a useEffect dependency array and re-registers its whole
 * ProseMirror plugin (unregisterPlugin + registerPlugin) whenever it changes
 * identity. That reconfigures editor.state.plugins to a new array reference,
 * which makes prosemirror-view's updatePluginViews() destroy and recreate
 * EVERY plugin view in the editor — including the slash command's Suggestion
 * plugin. A fresh object literal here on every render (the previous code)
 * meant that cycle ran on every keystroke (onUpdate -> onChange ->
 * parent re-render), so the slash menu's freshly created popup got torn down
 * a frame after it opened, right before a user could see or click it.
 */
const DRAG_HANDLE_POSITION_CONFIG = { placement: "left-start" as const }

/**
 * Enable nested drag handles for content inside other blocks (tables inside
 * table cells, cards inside columns, lists inside blockquotes, etc.).
 *
 * - A narrow top-edge zone exposes parent containers without occupying the
 *   horizontal path from a child block to its left-side handle. Using the
 *   left-edge preset here makes the target switch while the pointer travels
 *   toward the grip, effectively making child handles unreachable.
 * - Custom rule: inside table cells, deprioritize plain text blocks so the
 *   nested table/card itself stays the primary drag target.
 */
type NestedDragConfig = Exclude<DragHandleProps["nested"], boolean | undefined>

const NESTED_DRAG_CONFIG: NestedDragConfig = {
  edgeDetection: {
    edges: ["top"],
    threshold: 10,
    strength: 500,
  },
  rules: [
    {
      id: "preferTablesInsideCells",
      evaluate: ({ node, parent }) =>
        parent &&
        (parent.type.name === "tableCell" ||
          parent.type.name === "tableHeader") &&
        node.isTextblock
          ? 1000 // exclude — let the structural block (table/card) win
          : 0,
    },
  ],
}

/**
 * Notion-style block handle: a single grip — drag it to move the block,
 * click it to open the block context menu (turn into / align / add below /
 * duplicate / delete).
 */
export function BlockDragHandle({ editor, messages: m }: BlockDragHandleProps) {
  const currentNodeRef = React.useRef<{ node: Node | null; pos: number }>({
    node: null,
    pos: -1,
  })
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [, setMenuRevision] = React.useState(0)
  /** 打开菜单那一刻锁定的目标块——菜单渲染与命令都以它为准。 */
  const [menuTarget, setMenuTarget] = React.useState<BlockMenuTarget | null>(
    null,
  )

  const turnIntoItems = getTurnIntoItems(m)

  const withTarget = (run: (node: Node, pos: number) => void) => {
    const target = menuTarget?.primary
    if (!target) return
    const node = editor.state.doc.nodeAt(target.pos)
    const pos = target.pos
    if (!node || node.type.name !== target.name) return
    run(node, pos)
  }

  const addBlockBelow = () =>
    withTarget((node, pos) => {
      const insertPos = pos + node.nodeSize
      editor
        .chain()
        .insertContentAt(insertPos, { type: "paragraph" })
        .focus(insertPos + 1)
        // Typing "/" into the fresh paragraph opens the slash menu, like Notion.
        .insertContent("/")
        .run()
    })

  const duplicateBlock = () =>
    withTarget((node, pos) => {
      editor
        .chain()
        .insertContentAt(pos + node.nodeSize, node.toJSON())
        .focus()
        .run()
    })

  const deleteBlock = () => {
    // For a block inside Columns, the primary destructive action represents
    // the whole layout. Deleting the hovered direct column lives inside the
    // Columns settings submenu, where that narrower scope is explicit.
    const target =
      menuTarget?.settings.find((item) => item.name === "columns") ??
      menuTarget?.primary
    if (!target) return
    const node = editor.state.doc.nodeAt(target.pos)
    if (!node || node.type.name !== target.name) return
    if (
      target.name !== "columns" &&
      dispatchBlockNodeEvent(editor, target.pos, BLOCK_NODE_DELETE_EVENT)
    ) {
      return
    }
    editor
      .chain()
      .deleteRange({ from: target.pos, to: target.pos + node.nodeSize })
      .focus()
      .run()
  }

  /** 把选区放进目标块后执行转换/对齐——命令作用于悬停块而非光标位置。 */
  const applyToTarget = (
    apply: (chain: ReturnType<Editor["chain"]>) => ReturnType<Editor["chain"]>,
  ) =>
    withTarget((node, pos) => {
      apply(
        editor
          .chain()
          .focus()
          .setTextSelection(pos + 1),
      ).run()
    })

  const editBlock = () =>
    withTarget((_node, pos) => {
      dispatchBlockNodeEvent(editor, pos, BLOCK_NODE_EDIT_EVENT)
    })

  /** 内嵌 ↔ 上传：整份资源异步转换，结果用 toast 反馈；失败时节点保持原样。 */
  const switchResourceMode = (mode: ResourceMode) =>
    withTarget((_node, pos) => {
      void toast
        .promise(convertNodeResource(editor, pos, mode), {
          loading: { title: m.resourceConverting },
          success: { title: mode === "inline" ? m.resourceInlined : m.resourceUploaded },
          error: (error: unknown) => ({
            title: m.resourceConvertFailed,
            description: describeResourceError(error, m),
          }),
        })
        .catch(() => {})
    })

  const fullscreenBlock = () =>
    withTarget((_node, pos) => {
      dispatchBlockNodeEvent(editor, pos, BLOCK_NODE_FULLSCREEN_EVENT)
    })

  React.useEffect(() => {
    if (!menuOpen) return
    const refresh = () => setMenuRevision((revision) => revision + 1)
    editor.on("transaction", refresh)
    return () => {
      editor.off("transaction", refresh)
    }
  }, [editor, menuOpen])

  // See DRAG_HANDLE_POSITION_CONFIG above — must stay referentially stable
  // for the same reason.
  const handleNodeChange = React.useCallback(
    ({ node, pos }: { node: Node | null; pos: number }) => {
      currentNodeRef.current = { node, pos }
    },
    [],
  )

  // 菜单打开期间锁定手柄：否则指针移进菜单，手柄会因 mouseleave 隐藏，
  // 菜单跟着失去锚点。
  const handleOpenChange = (open: boolean) => {
    setMenuOpen(open)
    if (open) {
      const { node, pos } = currentNodeRef.current
      setMenuTarget(node ? collectMenuTarget(editor, node, pos) : null)
      editor.view.dispatch(editor.state.tr.setMeta("lockDragHandle", true))
    } else {
      setMenuTarget(null)
      editor.view.dispatch(editor.state.tr.setMeta("lockDragHandle", false))
    }
  }

  const alignments = [
    { value: "left", label: m.alignLeft, icon: AlignLeft },
    { value: "center", label: m.alignCenter, icon: AlignCenter },
    { value: "right", label: m.alignRight, icon: AlignRight },
    { value: "justify", label: m.alignJustify, icon: AlignJustify },
  ]
  const verticalAlignments = [
    { value: "top", label: m.alignTop, icon: AlignVerticalJustifyStart },
    {
      value: "center",
      label: m.alignMiddle,
      icon: AlignVerticalJustifyCenter,
    },
    { value: "bottom", label: m.alignBottom, icon: AlignVerticalJustifyEnd },
  ]

  const primaryName = menuTarget?.primary.name
  const canTurnInto = primaryName
    ? TURN_INTO_SOURCE_NODES.has(primaryName)
    : false
  const canAlign = primaryName ? ALIGNABLE_NODES.has(primaryName) : false
  const canEdit = primaryName ? EDITABLE_NODE_NAMES.has(primaryName) : false
  const canFullscreen = primaryName
    ? FULLSCREEN_NODE_NAMES.has(primaryName)
    : false
  const primaryNode = menuTarget
    ? editor.state.doc.nodeAt(menuTarget.primary.pos)
    : null
  // 只有存在适配器、且节点已有内容（内嵌或已上传）时才能切换；外链图片走外链转存。
  const resourceMode =
    primaryNode && getResourceSettings(editor).adapter && editor.isEditable
      ? nodeResourceMode(primaryNode)
      : null
  const settingsTargets =
    menuTarget?.settings.flatMap((target) => {
      const node = editor.state.doc.nodeAt(target.pos)
      return node?.type.name === target.name ? [{ target, node }] : []
    }) ?? []

  return (
    <DragHandle
      editor={editor}
      computePositionConfig={DRAG_HANDLE_POSITION_CONFIG}
      onNodeChange={handleNodeChange}
      nested={NESTED_DRAG_CONFIG}
    >
      <DropdownMenu open={menuOpen} onOpenChange={handleOpenChange}>
        <div className="me-1 flex items-center">
          {/* 透明「左侧延伸命中区」：把手紧贴块左缘，越过 grip 左缘一点就会落回
              左侧的父块/单元格内容 —— 插件在 mousemove 里重新命中、把把手跳到
              外层块（看起来像「消失」）。这块和 grip 同属被 portal 到编辑器 DOM
              之外的把手元素，指针停在其上不会触发编辑器的 mousemove 重算，于是
              越过 grip 仍稳稳停在把手上，可继续按住拖拽（元素自身 draggable）。 */}
          <span aria-hidden className="h-6 w-6 shrink-0 cursor-grab" />
          <div className="relative">
            {/* 隐形锚点：radix 触发器默认在 pointerdown 就弹菜单，会抢掉
                HTML5 拖拽的 mousedown。菜单只锚定在它上面，开关由下面
                grip 的 click 控制——拖拽后浏览器不派发 click，天然区分
                「按住拖动」与「点击开菜单」。 */}
            <DropdownMenuTrigger
              nativeButton={false}
              render={
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                />
              }
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={m.dragBlock}
              title={m.dragBlock}
              onClick={() => handleOpenChange(!menuOpen)}
              className="flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-(--vellum-well) hover:text-foreground active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </button>
          </div>
        </div>
        <DropdownMenuContent
          side="bottom"
          align="start"
          // 桌面端固定宽度的下拉菜单；移动端会渲染成底部 Drawer，不能让这个
          // 固定宽度覆盖 Drawer 本该占满的满宽布局（同 chapters-panel 的
          // lesson 菜单）。
          className="w-full min-[769px]:w-max min-[769px]:min-w-48"
          finalFocus={false}
        >
          {canEdit && (
            <DropdownMenuItem onClick={editBlock}>
              <Pencil />
              {m.edit}
            </DropdownMenuItem>
          )}
          {canFullscreen && (
            <DropdownMenuItem onClick={fullscreenBlock}>
              <Maximize2 />
              {m.diagramFullscreen}
            </DropdownMenuItem>
          )}
          {resourceMode && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <HardDrive />
                {m.resourceStorage}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-full min-[769px]:w-max min-[769px]:min-w-48">
                <DropdownMenuRadioGroup
                  value={resourceMode}
                  onValueChange={(value) => {
                    if (value !== resourceMode)
                      switchResourceMode(value as ResourceMode)
                  }}
                >
                  <DropdownMenuRadioItem value="inline">
                    {m.resourceInline}
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="upload">
                    {m.resourceUpload}
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
          {settingsTargets.map(({ target, node }) =>
            target.name === "card" || target.name === "toggle" ? (
              <DropdownMenuSub key={`${target.name}:${target.pos}`}>
                <DropdownMenuSubTrigger>
                  <Palette />
                  {m.cardColor}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-full min-[769px]:w-56">
                  <div
                    className="p-4 md:p-2"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <ColorPickerField
                      inlineOnMobile
                      label={m.cardColor}
                      clearLabel={m.colorClear}
                      placeholder={m.colorPlaceholder}
                      value={
                        cardCustomColor(node.attrs) ||
                        colorForCardVariant(node.attrs.variant)
                      }
                      showLabel={false}
                      onValueChange={(next) => {
                        const color = normalizeBlockColor(next)
                        // No `.focus()`: it would interrupt the picker and open the phone keyboard
                        editor
                          .chain()
                          .command(({ tr }) => {
                            tr.setNodeAttribute(target.pos, "color", color)
                            tr.setNodeAttribute(
                              target.pos,
                              "variant",
                              "neutral",
                            )
                            return true
                          })
                          .run()
                      }}
                    />
                  </div>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : target.name === "columns" ? (
              <DropdownMenuSub key={`${target.name}:${target.pos}`}>
                <DropdownMenuSubTrigger>
                  <Columns3 />
                  {m.columnsSettings}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-full min-[769px]:w-64">
                  <ColumnsSettingsItems
                    editor={editor}
                    node={node}
                    pos={target.pos}
                    activePos={menuTarget?.primary.pos}
                    messages={m}
                  />
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : (
              <DropdownMenuSub key={`${target.name}:${target.pos}`}>
                <DropdownMenuSubTrigger>
                  <Frame />
                  {m.embedAspectRatio}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <EmbedAspectRatioItems
                    editor={editor}
                    node={node}
                    pos={target.pos}
                    messages={m}
                  />
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ),
          )}
          {settingsTargets.map(({ target, node }) =>
            target.name === "card" ? (
              <DropdownMenuItem
                key={`toggle:${target.pos}`}
                onClick={() =>
                  editor.chain().focus().convertCardToToggle(target.pos).run()
                }
              >
                <ChevronRight className="rtl:rotate-180" />
                {m.cardToToggle}
              </DropdownMenuItem>
            ) : target.name === "toggle" ? (
              <DropdownMenuCheckboxItem
                key={`open:${target.pos}`}
                checked={node.attrs.open === true}
                onCheckedChange={(open) => {
                  editor
                    .chain()
                    .command(({ tr }) => {
                      tr.setNodeAttribute(target.pos, "open", open)
                      return true
                    })
                    .run()
                }}
              >
                <ChevronDown />
                {m.toggleDefaultOpen}
              </DropdownMenuCheckboxItem>
            ) : null,
          )}
          {(canEdit || canFullscreen || settingsTargets.length > 0) && (
            <DropdownMenuSeparator />
          )}
          {canTurnInto && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <RefreshCw />
                {m.turnInto}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {turnIntoItems.map((item) => (
                  <DropdownMenuItem
                    key={item.key}
                    onClick={() => applyToTarget(item.apply)}
                  >
                    <item.icon />
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
          {canAlign && (
            <>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <AlignLeft />
                  {m.horizontalAlign}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {alignments.map((alignment) => (
                    <DropdownMenuItem
                      key={alignment.value}
                      onClick={() =>
                        applyToTarget((chain) =>
                          chain.setTextAlign(alignment.value),
                        )
                      }
                    >
                      <alignment.icon />
                      {alignment.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <AlignVerticalJustifyCenter />
                  {m.verticalAlign}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {verticalAlignments.map((alignment) => (
                    <DropdownMenuItem
                      key={alignment.value}
                      onClick={() =>
                        withTarget((_node, pos) => {
                          editor
                            .chain()
                            .focus()
                            .command(({ tr }) => {
                              tr.setNodeAttribute(
                                pos,
                                "verticalAlign",
                                alignment.value,
                              )
                              return true
                            })
                            .run()
                        })
                      }
                    >
                      <alignment.icon />
                      {alignment.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </>
          )}
          {(canTurnInto || canAlign) && <DropdownMenuSeparator />}
          <DropdownMenuItem onClick={addBlockBelow}>
            <Plus />
            {m.addBlock}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={duplicateBlock}>
            <Copy />
            {m.duplicateBlock}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={deleteBlock}>
            <Trash2 />
            {settingsTargets.some(({ target }) => target.name === "columns")
              ? m.columnsDelete
              : m.deleteBlock}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </DragHandle>
  )
}
