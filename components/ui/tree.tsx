"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DraggableSyntheticListeners,
  type DragEndEvent,
  type DragMoveEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { useDirection } from "@base-ui/react/direction-provider"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  GripVerticalIcon,
  HouseIcon,
  XIcon,
} from "lucide-react"
import {
  AnimatePresence,
  motion,
  useIsPresent,
} from "motion/react"

import { useIsMobile, useIsMobileLayout } from "@/hooks/use-mobile"
import { LIQUID_PRESS_SCALE, LIQUID_SPRINGS } from "@/lib/liquid-motion"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DrawerPageChevron,
  DrawerPageHeader,
  DrawerTitle,
  useDrawerPageContext,
} from "@/components/ui/drawer"
import { FormValue } from "@/components/ui/form-value"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SkeletonText } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
  useLiquidGlassPortalProps,
} from "@/components/ui/liquid-glass-provider"

export interface TreeMessages {
  title: string
  empty: string
  clear: string
  back: string
  root: string
  done: string
  dragHandle: string
}

const TREE_MESSAGES: Record<LiquidGlassLocale, TreeMessages> = {
  en: { title: "Select", empty: "No options", clear: "Clear", back: "Back", root: "Back to top level", done: "Done", dragHandle: "Drag to reorder" },
  "zh-CN": { title: "请选择", empty: "暂无选项", clear: "清除", back: "返回", root: "回到根层级", done: "完成", dragHandle: "拖动调整顺序" },
  "zh-TW": { title: "請選擇", empty: "暫無選項", clear: "清除", back: "返回", root: "回到根層級", done: "完成", dragHandle: "拖動調整順序" },
  ja: { title: "選択してください", empty: "項目がありません", clear: "クリア", back: "戻る", root: "最上位に戻る", done: "完了", dragHandle: "ドラッグして並べ替え" },
  ko: { title: "선택하세요", empty: "항목이 없습니다", clear: "지우기", back: "뒤로", root: "최상위로 돌아가기", done: "완료", dragHandle: "드래그하여 순서 변경" },
  es: { title: "Seleccionar", empty: "Sin opciones", clear: "Borrar", back: "Atrás", root: "Volver al primer nivel", done: "Listo", dragHandle: "Arrastra para reordenar" },
  fr: { title: "Sélectionner", empty: "Aucune option", clear: "Effacer", back: "Retour", root: "Revenir au premier niveau", done: "Terminé", dragHandle: "Glisser pour réorganiser" },
  de: { title: "Auswählen", empty: "Keine Optionen", clear: "Löschen", back: "Zurück", root: "Zur obersten Ebene", done: "Fertig", dragHandle: "Zum Neuordnen ziehen" },
  pt: { title: "Selecionar", empty: "Sem opções", clear: "Limpar", back: "Voltar", root: "Voltar ao primeiro nível", done: "Concluir", dragHandle: "Arraste para reordenar" },
  ru: { title: "Выбрать", empty: "Нет вариантов", clear: "Очистить", back: "Назад", root: "На верхний уровень", done: "Готово", dragHandle: "Перетащите, чтобы изменить порядок" },
  it: { title: "Seleziona", empty: "Nessuna opzione", clear: "Cancella", back: "Indietro", root: "Torna al primo livello", done: "Fine", dragHandle: "Trascina per riordinare" },
  ar: { title: "اختر", empty: "لا توجد خيارات", clear: "مسح", back: "رجوع", root: "العودة إلى المستوى الأول", done: "تم", dragHandle: "اسحب لإعادة الترتيب" },
}
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  usePopoverIsMobile,
} from "@/components/ui/popover"
import { selectTriggerVariants } from "@/components/ui/select"

/* -------------------------------------------------------------------------- */
/*                                    Tree                                    */
/* -------------------------------------------------------------------------- */

type TreeNodeMeta<T> = {
  id: string
  node: T
  parentId: string | null
  depth: number
  childrenIds: string[]
  disabled: boolean
  hasUnloadedChildren: boolean
  canExpand: boolean
}

export interface TreeSortEvent {
  /** Id of the dragged node. */
  id: string
  /** Original parent id (`null` for top level). */
  fromParentId: string | null
  /** New parent id (`null` for top level). */
  toParentId: string | null
  /** Reference sibling id inside `toParentId`, or `null` when dropping into an empty parent. */
  targetId: string | null
  /** Whether to place the node before (`"prev"`) or after (`"next"`) `targetId` (`"next"` when `targetId` is `null`). */
  position: "prev" | "next"
}

/** Placeholder rows while `loading`: tree level and label width of each. */
const TREE_PLACEHOLDER_ROWS = [
  { depth: 0, width: "w-[7em]" },
  { depth: 1, width: "w-[9em]" },
  { depth: 1, width: "w-[6em]" },
  { depth: 0, width: "w-[8em]" },
  { depth: 1, width: "w-[10em]" },
  { depth: 0, width: "w-[6.5em]" },
] as const

/**
 * Where the rows are drawn. A standalone tree uses the macOS Outline View
 * look (soft hover); inside `TreeSelect`'s desktop menu the rows switch to
 * the Menu Item highlight so they match `SelectItem`.
 */
type TreeAppearance = "list" | "menu"

const TreeAppearanceContext = React.createContext<TreeAppearance>("list")

export interface TreeProps<T> {
  data: T[]
  /** Node id. Defaults to `node.id`. */
  getId?: (node: T) => string
  /** Child nodes. Defaults to `node.children`. */
  getChildren?: (node: T) => T[] | undefined
  /**
   * Whether a node can be expanded (or drilled into on phones) before
   * its children are loaded. Defaults to `Boolean(node.hasChildren)` when
   * `loadData` is provided; nodes that already have children are always expandable.
   */
  getHasChildren?: (node: T) => boolean
  /**
   * Async loader called once when expanding or drilling into a node whose
   * children have not been loaded yet. Return the child nodes to let `Tree`
   * attach them automatically, or update `data` yourself and resolve `void`.
   * If the promise rejects, the node stays collapsed and can be retried.
   */
  loadData?: (node: T) => Promise<T[] | void> | T[] | void
  getDisabled?: (node: T) => boolean
  /**
   * Whether a node can be selected in single-select mode; clicking a node that
   * can't be selected only toggles it open. Every node is selectable by default.
   */
  getSelectable?: (node: T) => boolean
  /** Row content. Defaults to `node.label ?? node.name ?? id`. */
  renderLabel?: (node: T) => React.ReactNode
  /** Leading icon of a row, drawn after the disclosure chevron. */
  renderIcon?: (
    node: T,
    state: { expanded: boolean; loading: boolean }
  ) => React.ReactNode
  /**
   * Controls at the end of a row (e.g. a "more" menu). Using them neither
   * selects nor opens the row, and they are left out of the drill-down title bar.
   * Rows are `group/tree-row`, for controls that only show on hover.
   */
  renderActions?: (node: T) => React.ReactNode
  /**
   * How levels are shown on phones (`< 768px`). `"drill"` shows one level at a
   * time and slides to the next one; `"outline"` keeps every level in the same
   * list, expanding in place as on desktop, with touch-sized rows.
   * @default "drill"
   */
  mobileLayout?: "drill" | "outline"
  /** Expanded nodes (controlled). The drill-down layout doesn't use them. */
  expandedIds?: string[]
  /** Initially expanded nodes; `"all"` (default) expands every node. */
  defaultExpandedIds?: string[] | "all"
  onExpandedChange?: (ids: string[]) => void
  /** Selected node in single-select mode (controlled). */
  selectedId?: string | null
  defaultSelectedId?: string | null
  onSelect?: (id: string, node: T) => void
  /**
   * Trailing checkmark on the selected row (Apple menus keep the check on the
   * right); the drill-down layout has a leading radio instead. Pass `false` for
   * navigation trees, where the selected row is highlighted as a whole like a
   * Sidebar item.
   * @default true
   */
  showSelectedCheck?: boolean
  /** Turns on checkboxes (multi-select). */
  checkable?: boolean
  /**
   * Checked nodes (controlled). Only fully checked nodes are listed; the
   * indeterminate state of their ancestors is derived.
   */
  checkedIds?: string[]
  defaultCheckedIds?: string[]
  onCheckedChange?: (ids: string[]) => void
  /**
   * Checks parents and children independently. By default checking a parent
   * checks all its children, and a parent becomes checked once all its
   * children are.
   */
  checkStrictly?: boolean
  /**
   * Material of the row checkboxes. Unset, it is inherited from the surface
   * the tree sits on (glass on a page, opaque inside a `glass={false}` Card).
   */
  glass?: boolean
  /** Disables the expand / collapse height animation. */
  disableMotion?: boolean
  /**
   * Enables drag-and-drop reordering and cross-directory moves: `true` allows
   * dragging any row, or pass a predicate per node (non-draggable rows stay in
   * place and can be crossed over). Drop on the top/bottom quarter of a row to
   * insert before/after it, or on the middle half to nest inside it; in the
   * drill-down layout, drop onto the header bar to move up to the parent level.
   * Disabled in `checkable` mode. Pointer/touch only; provide an alternative
   * (e.g. an edit dialog) for keyboard users.
   * @default false
   */
  sortable?: boolean | ((node: T) => boolean)
  /**
   * Whether a node can accept dragged items as its children.
   * By default every non-disabled node can receive children.
   */
  canDropIn?: (node: T) => boolean
  /**
   * Called on drop with the moved node id, original and new parent ids (`null`
   * for top level), target sibling id (`null` when dropping into an empty
   * parent), and whether to place it before (`"prev"`) or after (`"next"`).
   */
  onSort?: (event: TreeSortEvent) => void
  /**
   * The data is still loading: while `data` is empty, draws placeholder
   * rows (an outline of a few nested rows, or an inset list in the drill-down
   * layout). Nodes that are already there, such as those of an earlier load,
   * stay as they are.
   * For children loaded on demand use `loadData`, which shows a spinner on
   * the row being expanded.
   * @default false
   */
  loading?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

function useControllableState<V>(
  value: V | undefined,
  defaultValue: V,
  onChange?: (value: V) => void
) {
  const [internal, setInternal] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const state = isControlled ? value : internal
  const setState = (next: V) => {
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }
  return [state, setState] as const
}

const defaultGetId = (node: unknown) =>
  String((node as { id: string | number }).id)
const defaultGetChildren = (node: unknown) =>
  (node as { children?: unknown[] }).children
const defaultGetHasChildren = (node: unknown) =>
  Boolean((node as { hasChildren?: boolean }).hasChildren)
const defaultRenderLabel = (node: unknown) => {
  const record = node as { label?: React.ReactNode; name?: React.ReactNode }
  return record.label ?? record.name ?? defaultGetId(node)
}

const treeRowAppearance: Record<TreeAppearance, string> = {
  // macOS 27 Outline View / iOS 27 list row: soft hover and press wash
  list: [
    "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
    "md:hover:bg-black/[0.045] dark:md:hover:bg-white/[0.07] md:active:bg-black/[0.07] dark:md:active:bg-white/[0.11]",
    "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
  ].join(" "),
  // macOS 27 Menu Item: accent highlight with white label (same as SelectItem)
  menu: [
    "active:bg-black/[0.06] dark:active:bg-white/[0.1]",
    "md:hover:bg-(--liquid-blue) md:hover:text-white md:focus-visible:bg-(--liquid-blue) md:focus-visible:text-white",
    "md:active:bg-(--liquid-blue) md:hover:data-selected:text-white md:focus-visible:data-selected:text-white",
    "max-md:focus-visible:ring-3 max-md:focus-visible:ring-(--liquid-blue)/40",
  ].join(" "),
}

/** Children of an expanded row; height-animates in and out. */
function TreeGroup({
  animate,
  children,
}: {
  animate: boolean
  children: React.ReactNode
}) {
  // While collapsing, the group stays mounted until its exit animation ends;
  // `data-exiting` keeps its rows out of arrow-key navigation meanwhile.
  const isPresent = useIsPresent()
  return (
    <motion.ul
      role="group"
      data-exiting={isPresent ? undefined : ""}
      className="flex flex-col gap-px pt-px"
      initial={animate ? { height: 0, opacity: 0, overflow: "hidden" } : false}
      animate={{
        height: "auto",
        opacity: 1,
        transitionEnd: { overflow: "visible" },
      }}
      exit={
        animate
          ? { height: 0, opacity: 0, overflow: "hidden" }
          : { opacity: 0, overflow: "hidden" }
      }
      transition={
        animate ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }
      }
    >
      {children}
    </motion.ul>
  )
}

const DRILL_BACK_DROP_ID = "\u0000tree-drill-back"
const TREE_OUTDENT_STEP = 20

type TreeDropIndicator =
  | {
      kind: "before" | "after"
      rowId: string
      depth: number
      event: TreeSortEvent
    }
  | {
      kind: "inside"
      rowId: string
      event: TreeSortEvent
    }
  | {
      kind: "out"
      event: TreeSortEvent
    }

/** Drag state passed down to a sortable tree row (desktop or mobile). */
type TreeRowDrag = {
  setRowRef?: (node: HTMLElement | null) => void
  setActivatorNodeRef?: (node: HTMLElement | null) => void
  listeners?: DraggableSyntheticListeners
  dragging: boolean
}

/** Registers a row as both draggable (via its handle) and a drop target. */
function DraggableTreeRow({
  id,
  disabled,
  children,
}: {
  id: string
  disabled: boolean
  children: (drag: TreeRowDrag) => React.ReactNode
}) {
  const {
    setNodeRef: setDragRef,
    setActivatorNodeRef,
    listeners,
    isDragging,
  } = useDraggable({ id, disabled })
  const { setNodeRef: setDropRef } = useDroppable({ id })

  const setRowRef = React.useCallback(
    (node: HTMLElement | null) => {
      setDragRef(node)
      setDropRef(node)
    },
    [setDragRef, setDropRef]
  )

  return children({
    setRowRef,
    setActivatorNodeRef: disabled ? undefined : setActivatorNodeRef,
    listeners: disabled ? undefined : listeners,
    dragging: isDragging,
  })
}

/** Makes the mobile drill-down back header a drop target for moving a row up to the parent level. */
function DrillBackDropZone({
  children,
}: {
  children: (setRef: (node: HTMLElement | null) => void) => React.ReactNode
}) {
  const { setNodeRef } = useDroppable({ id: DRILL_BACK_DROP_ID })
  return children(setNodeRef)
}

/** Apple-style insertion line with a leading dot aligned to the target depth. */
/** Caller's controls at the end of a row, whose events don't reach the row. */
function TreeRowActions({ children }: { children?: React.ReactNode }) {
  if (children == null || children === false) return null
  return (
    <span
      data-slot="tree-actions"
      // Taller controls don't stretch the row
      className="-my-1 flex shrink-0 items-center gap-0.5"
      // React events of a menu opened from here bubble through its portal too
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        // Escape still closes the dialog or drawer around the tree
        if (event.key !== "Escape") event.stopPropagation()
      }}
    >
      {children}
    </span>
  )
}

function TreeDropLine({
  edge,
  startOffset,
  inset = false,
}: {
  edge: "before" | "after"
  startOffset: string
  inset?: boolean
}) {
  return (
    <span
      aria-hidden
      data-slot="tree-drop-line"
      className={cn(
        "pointer-events-none absolute z-20 flex h-0 items-center",
        edge === "before"
          ? inset
            ? "top-[3px]"
            : "-top-px"
          : inset
            ? "bottom-[3px]"
            : "-bottom-px"
      )}
      style={{ insetInlineStart: startOffset, insetInlineEnd: inset ? 12 : 4 }}
    >
      <span className="size-[7px] shrink-0 rounded-full border-2 border-(--liquid-blue) bg-background" />
      <span className="h-[2px] flex-1 rounded-full bg-(--liquid-blue)" />
    </span>
  )
}

function isNoOpTreeMove(
  activeId: string,
  fromParentId: string | null,
  toParentId: string | null,
  targetId: string | null,
  position: "prev" | "next",
  getSiblings: (parentId: string | null) => string[]
): boolean {
  if (targetId === activeId) return true
  if (fromParentId !== toParentId) return false
  if (targetId === null) return true
  const siblings = getSiblings(toParentId)
  const targetIndex = siblings.indexOf(targetId)
  if (targetIndex < 0) return true
  if (position === "prev") return siblings[targetIndex - 1] === activeId
  return siblings[targetIndex + 1] === activeId
}

const TREE_DND_MEASURING = {
  droppable: { strategy: MeasuringStrategy.Always },
}

/** Pointer/touch only: suppress dnd-kit's default English screen-reader announcements. */
const SILENT_ANNOUNCEMENTS = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
}

/** `event.key` with ← → swapped in right-to-left layouts, where → points at the parent. */
function getInlineKey(event: React.KeyboardEvent<HTMLElement>) {
  if (getComputedStyle(event.currentTarget).direction === "rtl") {
    if (event.key === "ArrowLeft") return "ArrowRight"
    if (event.key === "ArrowRight") return "ArrowLeft"
  }
  return event.key
}

/** Set by `TreeSelect`: the tree is all there is on its drawer page. */
const TreeOwnsPageContext = React.createContext(false)

interface DrillMotion {
  direction: 1 | -1
  rtl: boolean
}

/**
 * iOS navigation push, same as the pages of a bottom drawer: both levels travel
 * side by side, since overlapping ones would show through each other on glass.
 */
const drillVariants = {
  enter: ({ direction, rtl }: DrillMotion) => ({
    x: `${(rtl ? -100 : 100) * direction}%`,
  }),
  center: { x: 0 },
  exit: ({ direction, rtl }: DrillMotion) => ({
    x: `${(rtl ? 100 : -100) * direction}%`,
  }),
}

/** Key of the top level, which has no parent id. */
const DRILL_ROOT_KEY = "\u0000root"

/** The list a drill-down tree scrolls in; `null` when that is the page itself. */
function drillScrollerOf(tree: HTMLElement | null) {
  let element = tree?.parentElement ?? null
  while (element && element !== document.body) {
    const { overflowY } = getComputedStyle(element)
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      element.scrollHeight > element.clientHeight
    ) {
      return element
    }
    element = element.parentElement
  }
  return null
}

/** One level of the mobile drill-down view. */
function TreeDrillLevel({
  animate,
  direction,
  children,
  ref,
}: {
  animate: boolean
  direction: DrillMotion
  children: React.ReactNode
  ref?: React.Ref<HTMLDivElement>
}) {
  // The leaving level stays mounted until its slide ends; `data-exiting`
  // keeps its rows out of arrow-key navigation meanwhile.
  const isPresent = useIsPresent()
  return (
    <motion.div
      ref={ref}
      data-slot="tree-drill-level"
      data-exiting={isPresent ? undefined : ""}
      custom={direction}
      variants={drillVariants}
      initial={animate ? "enter" : false}
      animate="center"
      exit={animate ? "exit" : undefined}
      transition={
        animate ? { duration: 0.38, ease: [0.32, 0.72, 0, 1] } : { duration: 0 }
      }
      className="flex w-full flex-col gap-3"
    >
      {children}
    </motion.div>
  )
}

/**
 * Apple 27 outline list: expand / collapse, single selection (click a row)
 * and checkboxes (multi-select with parent / child cascading and an
 * indeterminate state).
 * Keyboard: ↑ ↓ move focus, ← → collapse / expand, Home / End jump, Enter or
 * Space selects / checks.
 */
function Tree<T>({
  locale,
  messages,
  ...props
}: TreeProps<T> & LiquidGlassTextProps<TreeMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="tree"
      locale={locale}
      messages={messages}
      disableMotion={props.disableMotion}
    >
      <TreeRoot<T> {...props} />
    </LiquidGlassComponentConfig>
  )
}

function TreeRoot<T>({
  data,
  getId = defaultGetId,
  getChildren = defaultGetChildren as (node: T) => T[] | undefined,
  getHasChildren,
  loadData,
  getDisabled,
  getSelectable,
  renderLabel = defaultRenderLabel,
  renderIcon,
  renderActions,
  expandedIds,
  defaultExpandedIds = "all",
  onExpandedChange,
  selectedId,
  defaultSelectedId,
  onSelect,
  showSelectedCheck = true,
  checkable = false,
  checkedIds,
  defaultCheckedIds,
  onCheckedChange,
  checkStrictly = false,
  glass: glassProp,
  disableMotion: disableMotionProp,
  sortable = false,
  canDropIn,
  onSort,
  loading = false,
  mobileLayout = "drill",
  className,
  ...ariaProps
}: TreeProps<T>) {
  const appearance = React.useContext(TreeAppearanceContext)
  const portalProps = useLiquidGlassPortalProps()
  const glass = useInheritedGlass(glassProp)
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const animate = !reduceMotion
  // The outline adapts with CSS alone; only the drill-down layout has a DOM of
  // its own, and both are rendered until the viewport is known
  const drillsOnMobile = mobileLayout === "drill"
  const isMobileLayout = useIsMobileLayout()
  const layoutPending = drillsOnMobile && isMobileLayout === null
  const isDrill = drillsOnMobile && isMobileLayout === true
  const showsDrill = layoutPending || isDrill
  const showsOutline = !isDrill
  const t = useLiquidGlassTranslation("tree", TREE_MESSAGES)
  const rootRef = React.useRef<HTMLElement>(null)
  // Placeholder rows only while there's nothing to show; loaded nodes stay
  const placeholder = loading && data.length === 0

  const [loadingIds, setLoadingIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const [loadedIds, setLoadedIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const [loadedChildren, setLoadedChildren] = React.useState<Map<string, T[]>>(
    () => new Map()
  )
  const inFlightRef = React.useRef<Set<string>>(new Set())
  const mountedRef = React.useRef(true)
  const loadDataRef = React.useRef(loadData)
  loadDataRef.current = loadData
  const pendingDrillIdRef = React.useRef<string | null>(null)
  const pendingCheckCascadeRef = React.useRef<Set<string>>(new Set())

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const resolveChildren = React.useCallback(
    (node: T): T[] => {
      const own = getChildren(node)
      if (own && own.length > 0) return own
      const id = getId(node)
      return loadedChildren.get(id) ?? own ?? []
    },
    [getChildren, getId, loadedChildren]
  )

  // Flatten into id → meta: cascading checks, indeterminate, expansion, lazy loading and DnD all look nodes up.
  const metaMap = React.useMemo(() => {
    const map = new Map<string, TreeNodeMeta<T>>()
    const walk = (nodes: T[], parentId: string | null, depth: number) => {
      nodes.forEach((node) => {
        const id = getId(node)
        const children = resolveChildren(node)
        const hasUnloadedChildren =
          children.length === 0 &&
          !loadedIds.has(id) &&
          (getHasChildren
            ? getHasChildren(node)
            : loadData
              ? defaultGetHasChildren(node)
              : false)
        const canExpand = children.length > 0 || hasUnloadedChildren
        map.set(id, {
          id,
          node,
          parentId,
          depth,
          childrenIds: children.map(getId),
          disabled: getDisabled?.(node) ?? false,
          hasUnloadedChildren,
          canExpand,
        })
        walk(children, id, depth + 1)
      })
    }
    walk(data, null, 0)
    return map
  }, [
    data,
    getId,
    resolveChildren,
    getDisabled,
    getHasChildren,
    loadData,
    loadedIds,
  ])
  const metaMapRef = React.useRef(metaMap)
  metaMapRef.current = metaMap

  // Nodes whose children are already loaded — expanded when `expandedState === "all"`.
  const allExpandableIds = React.useMemo(
    () =>
      [...metaMap.values()]
        .filter((meta) => meta.childrenIds.length > 0)
        .map((meta) => meta.id),
    [metaMap]
  )
  const expandable = React.useMemo(
    () => [...metaMap.values()].some((meta) => meta.canExpand),
    [metaMap]
  )

  // The internal state may stay `"all"` so data that arrives later is still
  // fully expanded; callbacks only ever receive arrays.
  const [expandedState, setExpandedState] = useControllableState<
    string[] | "all"
  >(
    expandedIds,
    defaultExpandedIds,
    onExpandedChange as ((ids: string[] | "all") => void) | undefined
  )
  const expandedStateRef = React.useRef(expandedState)
  expandedStateRef.current = expandedState
  const allExpandableIdsRef = React.useRef(allExpandableIds)
  allExpandableIdsRef.current = allExpandableIds
  const setExpandedStateRef = React.useRef(setExpandedState)
  setExpandedStateRef.current = setExpandedState

  const isExpanded = (id: string) =>
    expandedState === "all"
      ? (metaMap.get(id)?.childrenIds.length ?? 0) > 0
      : expandedState.includes(id)
  const [selected, setSelected] = useControllableState<string | null>(
    selectedId,
    defaultSelectedId ?? null
  )
  const selectionEnabled =
    selectedId !== undefined || defaultSelectedId !== undefined || !!onSelect

  const [checked, setChecked] = useControllableState<string[]>(
    checkedIds,
    defaultCheckedIds ?? [],
    onCheckedChange
  )
  const checkedSet = React.useMemo(() => new Set(checked), [checked])
  const checkedSetRef = React.useRef(checkedSet)
  checkedSetRef.current = checkedSet
  const checkableRef = React.useRef(checkable)
  checkableRef.current = checkable
  const checkStrictlyRef = React.useRef(checkStrictly)
  checkStrictlyRef.current = checkStrictly

  // Indeterminate: not checked itself, but has a checked descendant.
  const indeterminateSet = React.useMemo(() => {
    const result = new Set<string>()
    if (checkStrictly) return result
    checkedSet.forEach((id) => {
      let parentId = metaMap.get(id)?.parentId ?? null
      while (parentId) {
        if (!checkedSet.has(parentId)) result.add(parentId)
        parentId = metaMap.get(parentId)?.parentId ?? null
      }
    })
    return result
  }, [checkedSet, metaMap, checkStrictly])

  const descendantsOf = (id: string): string[] =>
    (metaMap.get(id)?.childrenIds ?? []).flatMap((childId) => [
      childId,
      ...descendantsOf(childId),
    ])

  const toggleCheck = (id: string) => {
    const set = new Set(checkedSet)
    if (checkStrictly) {
      if (set.has(id)) set.delete(id)
      else set.add(id)
    } else {
      // Disabled descendants keep their state, so a parent may never become
      // fully checked; once every enabled descendant is checked, the next
      // click unchecks them instead of being a no-op.
      const enabledDescendants = descendantsOf(id).filter(
        (item) => !metaMap.get(item)?.disabled
      )
      const nextChecked = !(
        set.has(id) ||
        (enabledDescendants.length > 0 &&
          enabledDescendants.every((item) => set.has(item)))
      )
      ;[id, ...enabledDescendants].forEach((item) => {
        if (nextChecked) set.add(item)
        else set.delete(item)
      })
      // A parent is checked only when all of its children are: resync the
      // subtree bottom-up, then every ancestor.
      const syncFromChildren = (nodeId: string) => {
        const meta = metaMap.get(nodeId)
        if (!meta || meta.childrenIds.length === 0) return
        if (meta.childrenIds.every((childId) => set.has(childId))) {
          set.add(nodeId)
        } else {
          set.delete(nodeId)
        }
      }
      const syncSubtree = (nodeId: string) => {
        metaMap.get(nodeId)?.childrenIds.forEach(syncSubtree)
        syncFromChildren(nodeId)
      }
      syncSubtree(id)
      let parentId = metaMap.get(id)?.parentId ?? null
      while (parentId) {
        syncFromChildren(parentId)
        parentId = metaMap.get(parentId)?.parentId ?? null
      }
    }
    setChecked([...set])
  }

  const activateRow = (id: string, node: T) => {
    if (checkable) {
      toggleCheck(id)
      return
    }
    if (selectionEnabled && (getSelectable?.(node) ?? true)) {
      setSelected(id)
      onSelect?.(id, node)
      return
    }
    if (metaMap.get(id)?.canExpand) toggleExpand(id)
  }

  /* ------------------------ iOS 27 drill-down state ----------------------- */

  // This layout shows one level at a time; `drillPath` lists the ids of the
  // opened parents from the root down. It starts at the level that holds the
  // selected node, so reopening a TreeSelect lands where the user left off.
  const [drillPath, setDrillPath] = React.useState<string[]>(() => {
    const path: string[] = []
    if (!selectionEnabled || !selected) return path
    let parentId = metaMap.get(selected)?.parentId ?? null
    while (parentId) {
      path.unshift(parentId)
      parentId = metaMap.get(parentId)?.parentId ?? null
    }
    return path
  })
  const [drillDirection, setDrillDirection] = React.useState<1 | -1>(1)
  const rtl = useDirection() === "rtl"
  const drillMotion = React.useMemo<DrillMotion>(
    () => ({ direction: drillDirection, rtl }),
    [drillDirection, rtl]
  )
  const focusAfterDrill = React.useRef(false)
  // Drop any part of the path that no longer exists (data changed).
  const levelPath: string[] = []
  for (const id of drillPath) {
    const meta = metaMap.get(id)
    if (!meta || meta.childrenIds.length === 0) break
    if (meta.parentId !== (levelPath[levelPath.length - 1] ?? null)) break
    levelPath.push(id)
  }
  const drawerPage = useDrawerPageContext()
  const ownsPage = React.useContext(TreeOwnsPageContext)
  const levelParent = levelPath.length
    ? metaMap.get(levelPath[levelPath.length - 1])
    : undefined
  const levelKey = levelParent?.id ?? DRILL_ROOT_KEY
  const levelPathRef = React.useRef(levelPath)
  levelPathRef.current = levelPath

  // A level opens at its top and is found again where it was left, instead of
  // inheriting the scroll position of the level before it.
  const drillScroll = React.useRef<{
    list: HTMLElement
    from: number
    tops: Map<string, number>
  } | null>(null)
  const keepDrillScroll = () => {
    const list = drillScrollerOf(rootRef.current)
    const path = levelPathRef.current
    const tops = drillScroll.current?.tops ?? new Map<string, number>()
    if (list) tops.set(path[path.length - 1] ?? DRILL_ROOT_KEY, list.scrollTop)
    drillScroll.current = list && { list, from: list.scrollTop, tops }
  }
  const keepDrillScrollRef = React.useRef(keepDrillScroll)
  keepDrillScrollRef.current = keepDrillScroll
  React.useLayoutEffect(() => {
    const kept = drillScroll.current
    const root = rootRef.current
    if (!kept || !root) return
    const { list, from, tops } = kept
    if (drillDirection === 1) {
      const top =
        root.getBoundingClientRect().top -
        list.getBoundingClientRect().top +
        list.scrollTop -
        parseFloat(getComputedStyle(list).paddingTop)
      list.scrollTop = Math.min(from, Math.max(0, top))
    } else {
      list.scrollTop = tops.get(levelKey) ?? 0
    }
    // The leaving level slides out from where it was on screen. Its content is
    // moved, not the level: Motion measures the level and cancels any shift.
    const moved = list.scrollTop - from
    for (const level of root.querySelectorAll<HTMLElement>(
      ':scope > [data-slot="tree-drill-level"]'
    )) {
      // (Empty for a level that comes back before its slide has ended)
      const offset = level.hasAttribute("data-exiting") ? `0 ${moved}px` : ""
      for (const part of level.children) {
        ;(part as HTMLElement).style.translate = offset
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the level changes
  }, [levelKey])

  const pushLevel = (id: string, viaKeyboard = false) => {
    pendingDrillIdRef.current = null
    keepDrillScroll()
    focusAfterDrill.current = viaKeyboard
    setDrillDirection(1)
    setDrillPath([...levelPath, id])
  }
  const popLevel = (viaKeyboard = false) => {
    pendingDrillIdRef.current = null
    if (levelPath.length === 0) return
    keepDrillScroll()
    focusAfterDrill.current = viaKeyboard
    setDrillDirection(-1)
    setDrillPath(levelPath.slice(0, -1))
  }
  const popToRoot = (viaKeyboard = false) => {
    pendingDrillIdRef.current = null
    if (levelPath.length === 0) return
    keepDrillScroll()
    focusAfterDrill.current = viaKeyboard
    setDrillDirection(-1)
    setDrillPath([])
  }

  const expandLoadedId = React.useCallback((id: string) => {
    const current =
      expandedStateRef.current === "all"
        ? allExpandableIdsRef.current
        : expandedStateRef.current
    if (current.includes(id)) return
    const next = [...current, id]
    expandedStateRef.current = next
    setExpandedStateRef.current(next)
  }, [])

  const loadNode = React.useCallback(
    (
      id: string,
      node: T,
      options: { mode: "expand" | "drill" | "none"; viaKeyboard?: boolean }
    ) => {
      const loader = loadDataRef.current
      if (!loader) return false
      if (inFlightRef.current.has(id)) {
        if (options.mode === "drill") {
          pendingDrillIdRef.current = id
        }
        return true
      }

      inFlightRef.current.add(id)
      if (options.mode === "drill") {
        pendingDrillIdRef.current = id
      }
      setLoadingIds((prev) => {
        const next = new Set(prev)
        next.add(id)
        return next
      })

      Promise.resolve()
        .then(() => loader(node))
        .then((result) => {
          if (!mountedRef.current) return
          if (
            checkableRef.current &&
            !checkStrictlyRef.current &&
            checkedSetRef.current.has(id)
          ) {
            pendingCheckCascadeRef.current.add(id)
          }
          if (Array.isArray(result)) {
            setLoadedChildren((prev) => {
              const next = new Map(prev)
              next.set(id, result)
              return next
            })
          }
          setLoadedIds((prev) => {
            if (prev.has(id)) return prev
            const next = new Set(prev)
            next.add(id)
            return next
          })

          const knownEmpty = Array.isArray(result) && result.length === 0
          if (!knownEmpty) {
            if (options.mode === "expand") {
              expandLoadedId(id)
            } else if (
              options.mode === "drill" &&
              pendingDrillIdRef.current === id
            ) {
              pendingDrillIdRef.current = null
              const currentParent =
                levelPathRef.current[levelPathRef.current.length - 1] ?? null
              if (metaMapRef.current.get(id)?.parentId === currentParent) {
                keepDrillScrollRef.current()
                focusAfterDrill.current = Boolean(options.viaKeyboard)
                setDrillDirection(1)
                setDrillPath([...levelPathRef.current, id])
              }
            }
          } else if (pendingDrillIdRef.current === id) {
            pendingDrillIdRef.current = null
          }
        })
        .catch(() => {
          // Keep the node unloaded and collapsed so the user can retry.
          if (pendingDrillIdRef.current === id) {
            pendingDrillIdRef.current = null
          }
        })
        .finally(() => {
          inFlightRef.current.delete(id)
          if (!mountedRef.current) return
          setLoadingIds((prev) => {
            if (!prev.has(id)) return prev
            const next = new Set(prev)
            next.delete(id)
            return next
          })
        })

      return true
    },
    [expandLoadedId]
  )

  const toggleExpand = (id: string) => {
    const meta = metaMap.get(id)
    if (meta?.hasUnloadedChildren && loadData) {
      loadNode(id, meta.node, { mode: "expand" })
      return
    }
    const current = expandedState === "all" ? allExpandableIds : expandedState
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]
    expandedStateRef.current = next
    setExpandedState(next)
  }

  const openDrillNode = (id: string, node: T, viaKeyboard = false) => {
    const meta = metaMap.get(id)
    if (meta?.hasUnloadedChildren && loadData) {
      loadNode(id, node, { mode: "drill", viaKeyboard })
      return
    }
    pushLevel(id, viaKeyboard)
  }

  // Auto-load any node explicitly listed in `expandedIds` / `defaultExpandedIds`.
  const autoLoadAttemptedRef = React.useRef<Set<string>>(new Set())
  React.useEffect(() => {
    if (!loadData || expandedState === "all") return
    const active = new Set(expandedState)
    for (const id of autoLoadAttemptedRef.current) {
      if (!active.has(id)) autoLoadAttemptedRef.current.delete(id)
    }
    for (const id of expandedState) {
      if (autoLoadAttemptedRef.current.has(id)) continue
      const meta = metaMap.get(id)
      if (meta?.hasUnloadedChildren && !inFlightRef.current.has(id)) {
        autoLoadAttemptedRef.current.add(id)
        loadNode(id, meta.node, { mode: "none" })
      }
    }
  }, [expandedState, metaMap, loadData, loadNode])

  // When a checked parent finishes lazy-loading its children, cascade the check
  // to newly loaded enabled descendants (and resync if any descendant is disabled).
  React.useEffect(() => {
    if (
      !checkable ||
      checkStrictly ||
      pendingCheckCascadeRef.current.size === 0
    ) {
      return
    }
    let changed = false
    const set = new Set(checkedSet)
    const syncFromChildren = (nodeId: string) => {
      const meta = metaMap.get(nodeId)
      if (!meta || meta.childrenIds.length === 0) return
      if (meta.childrenIds.every((childId) => set.has(childId))) {
        set.add(nodeId)
      } else {
        set.delete(nodeId)
      }
    }
    const syncSubtree = (nodeId: string) => {
      metaMap.get(nodeId)?.childrenIds.forEach(syncSubtree)
      syncFromChildren(nodeId)
    }
    for (const id of [...pendingCheckCascadeRef.current]) {
      const meta = metaMap.get(id)
      if (!meta) {
        pendingCheckCascadeRef.current.delete(id)
        continue
      }
      if (meta.childrenIds.length === 0) {
        if (loadedIds.has(id)) pendingCheckCascadeRef.current.delete(id)
        continue
      }
      pendingCheckCascadeRef.current.delete(id)
      if (!set.has(id)) continue
      const enabledDescendants = descendantsOf(id).filter(
        (item) => !metaMap.get(item)?.disabled
      )
      enabledDescendants.forEach((item) => {
        if (!set.has(item)) {
          set.add(item)
          changed = true
        }
      })
      const hadParent = set.has(id)
      syncSubtree(id)
      let parentId = meta.parentId
      while (parentId) {
        syncFromChildren(parentId)
        parentId = metaMap.get(parentId)?.parentId ?? null
      }
      if (set.has(id) !== hadParent) changed = true
    }
    if (changed) {
      setChecked([...set])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metaMap, loadedIds, checkable, checkStrictly])
  React.useEffect(() => {
    if (!focusAfterDrill.current) return
    focusAfterDrill.current = false
    rootRef.current
      ?.querySelector<HTMLElement>(
        '[data-slot="tree-row"]:not([data-disabled]):not([data-exiting] *)'
      )
      ?.focus()
  }, [levelKey])

  // Roving tabindex: one row in the tree is tabbable — the last focused one,
  // else the selected one, else the first row.
  const visibleIds: string[] = []
  const collectVisible = (nodes: T[]) => {
    nodes.forEach((node) => {
      const id = getId(node)
      if (!metaMap.get(id)?.disabled) visibleIds.push(id)
      if (isExpanded(id)) collectVisible(resolveChildren(node))
    })
  }
  if (isDrill) {
    const levelNodes = levelParent ? resolveChildren(levelParent.node) : data
    levelNodes.forEach((node) => {
      const id = getId(node)
      if (!metaMap.get(id)?.disabled) visibleIds.push(id)
    })
  } else {
    collectVisible(data)
  }
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const tabStopId =
    [focusedId, selectionEnabled ? selected : null].find(
      (id): id is string => !!id && visibleIds.includes(id)
    ) ?? visibleIds[0]

  const focusRow = (
    target: "next" | "prev" | "first" | "last",
    from: HTMLElement
  ) => {
    const rows = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(
        '[data-slot="tree-row"]:not([data-disabled]):not([data-exiting] *)'
      ) ?? []
    )
    const index = rows.indexOf(from)
    const next =
      target === "first"
        ? rows[0]
        : target === "last"
          ? rows[rows.length - 1]
          : rows[index + (target === "next" ? 1 : -1)]
    next?.focus()
  }

  const onRowKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    id: string,
    node: T
  ) => {
    const meta = metaMap.get(id)
    const hasChildren = (meta?.childrenIds.length ?? 0) > 0
    const canExpand = meta?.canExpand ?? hasChildren
    switch (getInlineKey(event)) {
      case "ArrowDown":
        event.preventDefault()
        focusRow("next", event.currentTarget)
        break
      case "ArrowUp":
        event.preventDefault()
        focusRow("prev", event.currentTarget)
        break
      case "Home":
        event.preventDefault()
        focusRow("first", event.currentTarget)
        break
      case "End":
        event.preventDefault()
        focusRow("last", event.currentTarget)
        break
      case "ArrowRight":
        if (canExpand && !isExpanded(id)) {
          event.preventDefault()
          toggleExpand(id)
        }
        break
      case "ArrowLeft":
        if (hasChildren && isExpanded(id)) {
          event.preventDefault()
          toggleExpand(id)
        } else if (meta?.parentId) {
          // Already collapsed (or a leaf): jump to the parent row, like Finder.
          event.preventDefault()
          rootRef.current
            ?.querySelector<HTMLElement>(
              `[data-slot="tree-row"][data-id="${CSS.escape(meta.parentId)}"]`
            )
            ?.focus()
        }
        break
      case "Enter":
      case " ":
        event.preventDefault()
        activateRow(id, node)
        break
    }
  }

  // Keep DndContext mounted whenever `onSort` is provided so toggling `sortable` does not remount the tree
  const reorderable = !!onSort && !checkable
  // Skip draggable/droppable registrations while both SSR layouts are mounted so IDs never collide
  const dndActive = reorderable && !layoutPending
  const isNodeSortable = (node: T) =>
    reorderable &&
    !(getDisabled?.(node) ?? false) &&
    (typeof sortable === "function" ? sortable(node) : sortable)
  // Show a leading drag column whenever at least one node is currently draggable so locked rows stay aligned
  const showDragColumn =
    reorderable &&
    (typeof sortable === "function"
      ? Array.from(metaMap.values()).some(({ node }) => isNodeSortable(node))
      : sortable)
  // Stable id avoids SSR/client hydration mismatch from dnd-kit's global counter
  const dndId = React.useId()
  const sensors = useSensors(
    // Require 4px movement before starting a drag so normal clicks still select/expand
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  )

  const [activeDragId, setActiveDragId] = React.useState<string | null>(null)
  const [dropIndicator, setDropIndicator] =
    React.useState<TreeDropIndicator | null>(null)
  const activeDragIdRef = React.useRef<string | null>(null)
  const dropIndicatorRef = React.useRef<TreeDropIndicator | null>(null)
  const lastPointerRef = React.useRef<{ x: number; y: number } | null>(null)

  const draggedSubtreeIds = React.useMemo(() => {
    if (!activeDragId) return new Set<string>()
    return new Set<string>([activeDragId, ...descendantsOf(activeDragId)])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDragId, metaMap])

  const rootIds = React.useMemo(() => data.map(getId), [data, getId])
  const getSiblings = React.useCallback(
    (parentId: string | null) =>
      parentId === null
        ? rootIds
        : (metaMap.get(parentId)?.childrenIds ?? []),
    [rootIds, metaMap]
  )

  const updateDropIndicator = React.useCallback(
    (next: TreeDropIndicator | null) => {
      const prev = dropIndicatorRef.current
      const same =
        prev === next ||
        (prev !== null &&
          next !== null &&
          prev.kind === next.kind &&
          ("rowId" in prev ? prev.rowId : null) ===
            ("rowId" in next ? next.rowId : null) &&
          ("depth" in prev ? prev.depth : null) ===
            ("depth" in next ? next.depth : null) &&
          prev.event.toParentId === next.event.toParentId &&
          prev.event.targetId === next.event.targetId &&
          prev.event.position === next.event.position)
      if (same) return
      dropIndicatorRef.current = next
      setDropIndicator(next)
    },
    []
  )

  const computeDropIndicator = React.useCallback(
    (
      overId: string,
      overRect: { top: number; height: number },
      pointerY: number,
      deltaX: number
    ): TreeDropIndicator | null => {
      const activeId = activeDragIdRef.current
      if (!activeId) return null
      const activeMeta = metaMap.get(activeId)
      if (!activeMeta) return null

      // Mobile drill-down: dropping on the back header moves the node up to the parent level.
      if (overId === DRILL_BACK_DROP_ID) {
        if (!isDrill || !levelParent) return null
        return {
          kind: "out",
          event: {
            id: activeId,
            fromParentId: activeMeta.parentId,
            toParentId: levelParent.parentId,
            targetId: levelParent.id,
            position: "next",
          },
        }
      }

      const overMeta = metaMap.get(overId)
      if (!overMeta) return null
      // Never drop a parent into its own descendant.
      if (overId !== activeId && draggedSubtreeIds.has(overId)) return null

      const canDropIntoOver =
        !overMeta.disabled && (canDropIn ? canDropIn(overMeta.node) : true)
      const ratio = (pointerY - overRect.top) / Math.max(overRect.height, 1)
      const zone: "top" | "middle" | "bottom" =
        canDropIntoOver && overId !== activeId
          ? ratio < 0.25
            ? "top"
            : ratio > 0.75
              ? "bottom"
              : "middle"
          : ratio < 0.5
            ? "top"
            : "bottom"

      const signedDeltaX = rtl ? -deltaX : deltaX

      // Dragging the last child of a folder toward inline-start pulls it out to an ancestor level.
      if (overId === activeId) {
        if (
          isDrill ||
          zone !== "bottom" ||
          signedDeltaX > -TREE_OUTDENT_STEP ||
          overMeta.parentId === null
        ) {
          return null
        }
        let anchorId = overId
        let anchorMeta = overMeta
        let steps = Math.floor(-signedDeltaX / TREE_OUTDENT_STEP)
        while (steps > 0 && anchorMeta.parentId !== null) {
          const siblings = getSiblings(anchorMeta.parentId)
          const isLast =
            anchorId === activeId
              ? siblings[siblings.length - 1] === activeId
              : siblings.filter((s) => s !== activeId).at(-1) === anchorId
          if (!isLast) break
          const parent = metaMap.get(anchorMeta.parentId)
          if (!parent) break
          anchorId = parent.id
          anchorMeta = parent
          steps -= 1
        }
        if (anchorId === activeId) return null
        const event: TreeSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: anchorMeta.parentId,
          targetId: anchorId,
          position: "next",
        }
        if (
          isNoOpTreeMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "after",
          rowId: overId,
          depth: anchorMeta.depth,
          event,
        }
      }

      if (zone === "top") {
        const event: TreeSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overMeta.parentId,
          targetId: overId,
          position: "prev",
        }
        if (
          isNoOpTreeMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "before",
          rowId: overId,
          depth: overMeta.depth,
          event,
        }
      }

      if (zone === "middle") {
        const children = overMeta.childrenIds
        const lastChild =
          children.length > 0 ? children[children.length - 1] : null
        if (lastChild === activeId) return null
        const event: TreeSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overId,
          targetId: lastChild,
          position: "next",
        }
        if (
          isNoOpTreeMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return { kind: "inside", rowId: overId, event }
      }

      // zone === "bottom"
      const isExpandedHere =
        !isDrill && overMeta.childrenIds.length > 0 && isExpanded(overId)
      if (isExpandedHere) {
        if (!canDropIntoOver) return null
        const event: TreeSortEvent = {
          id: activeId,
          fromParentId: activeMeta.parentId,
          toParentId: overId,
          targetId: overMeta.childrenIds[0],
          position: "prev",
        }
        if (
          isNoOpTreeMove(
            event.id,
            event.fromParentId,
            event.toParentId,
            event.targetId,
            event.position,
            getSiblings
          )
        ) {
          return null
        }
        return {
          kind: "after",
          rowId: overId,
          depth: overMeta.depth + 1,
          event,
        }
      }

      let anchorId = overId
      let anchorMeta = overMeta
      if (!isDrill && signedDeltaX <= -TREE_OUTDENT_STEP) {
        let steps = Math.floor(-signedDeltaX / TREE_OUTDENT_STEP)
        while (steps > 0 && anchorMeta.parentId !== null) {
          const siblings = getSiblings(anchorMeta.parentId).filter(
            (s) => s !== activeId
          )
          if (siblings[siblings.length - 1] !== anchorId) break
          const parent = metaMap.get(anchorMeta.parentId)
          if (!parent) break
          anchorId = parent.id
          anchorMeta = parent
          steps -= 1
        }
      }

      const event: TreeSortEvent = {
        id: activeId,
        fromParentId: activeMeta.parentId,
        toParentId: anchorMeta.parentId,
        targetId: anchorId,
        position: "next",
      }
      if (
        isNoOpTreeMove(
          event.id,
          event.fromParentId,
          event.toParentId,
          event.targetId,
          event.position,
          getSiblings
        )
      ) {
        return null
      }
      return {
        kind: "after",
        rowId: overId,
        depth: anchorMeta.depth,
        event,
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [metaMap, draggedSubtreeIds, canDropIn, rtl, isDrill, levelParent, getSiblings, expandedState]
  )

  const treeCollisionDetection: CollisionDetection = React.useCallback((args) => {
    lastPointerRef.current = args.pointerCoordinates
    const pointY = args.pointerCoordinates
      ? args.pointerCoordinates.y
      : args.collisionRect.top + args.collisionRect.height / 2
    const pointX = args.pointerCoordinates
      ? args.pointerCoordinates.x
      : args.collisionRect.left + args.collisionRect.width / 2

    const backContainer = args.droppableContainers.find(
      (container) => container.id === DRILL_BACK_DROP_ID
    )
    if (backContainer) {
      const backRect = args.droppableRects.get(backContainer.id)
      if (
        backRect &&
        pointY >= backRect.top - 24 &&
        pointY <= backRect.bottom + 4 &&
        pointX >= backRect.left - 48 &&
        pointX <= backRect.right + 48
      ) {
        return [{ id: backContainer.id }]
      }
    }

    let minTop = Infinity
    let maxBottom = -Infinity
    let minLeft = Infinity
    let maxRight = -Infinity
    let bestId: string | number | null = null
    let bestDist = Infinity

    for (const container of args.droppableContainers) {
      if (container.id === DRILL_BACK_DROP_ID) continue
      const rect = args.droppableRects.get(container.id)
      if (!rect || rect.height === 0) continue
      if (rect.top < minTop) minTop = rect.top
      if (rect.bottom > maxBottom) maxBottom = rect.bottom
      if (rect.left < minLeft) minLeft = rect.left
      if (rect.right > maxRight) maxRight = rect.right

      const dist =
        pointY < rect.top
          ? rect.top - pointY
          : pointY > rect.bottom
            ? pointY - rect.bottom
            : 0
      if (dist < bestDist) {
        bestDist = dist
        bestId = container.id
      }
    }

    if (
      bestId === null ||
      pointY < minTop - 36 ||
      pointY > maxBottom + 36 ||
      pointX < minLeft - 96 ||
      pointX > maxRight + 96
    ) {
      return []
    }

    return [{ id: bestId }]
  }, [])

  // Auto-expand a collapsed folder after hovering inside it during drag (outline).
  const autoExpandId =
    !isDrill && dropIndicator?.kind === "inside" ? dropIndicator.rowId : null
  React.useEffect(() => {
    if (!autoExpandId) return
    const meta = metaMap.get(autoExpandId)
    if (!meta || !meta.canExpand || isExpanded(autoExpandId)) {
      return
    }
    const timer = window.setTimeout(() => {
      if (!isExpanded(autoExpandId)) toggleExpand(autoExpandId)
    }, 550)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExpandId])

  const resetDrag = React.useCallback(() => {
    activeDragIdRef.current = null
    setActiveDragId(null)
    updateDropIndicator(null)
    lastPointerRef.current = null
  }, [updateDropIndicator])

  const onDragStart = ({ active }: DragStartEvent) => {
    const id = String(active.id)
    activeDragIdRef.current = id
    setActiveDragId(id)
    updateDropIndicator(null)
  }

  const updateFromEvent = ({ over, delta }: DragMoveEvent | DragOverEvent) => {
    if (!over) {
      updateDropIndicator(null)
      return
    }
    const pointerY =
      lastPointerRef.current?.y ?? over.rect.top + over.rect.height / 2
    updateDropIndicator(
      computeDropIndicator(String(over.id), over.rect, pointerY, delta.x)
    )
  }

  const onDragEnd = ({ over, delta }: DragEndEvent) => {
    const resolved = over
      ? computeDropIndicator(
          String(over.id),
          over.rect,
          lastPointerRef.current?.y ?? over.rect.top + over.rect.height / 2,
          delta.x
        )
      : null
    resetDrag()
    if (resolved) onSort?.(resolved.event)
  }

  const activeDragMeta = activeDragId ? metaMap.get(activeDragId) : undefined
  const activeDescendantCount = Math.max(0, draggedSubtreeIds.size - 1)
  const dragOverlay =
    activeDragMeta && typeof document !== "undefined"
      ? createPortal(
          <DragOverlay dropAnimation={null} zIndex={60}>
            <div {...portalProps}>
              <div
                data-slot="tree-drag-overlay"
                className={cn(
                  "pointer-events-none flex max-w-xs items-center gap-1.5 rounded-[10px] bg-(--liquid-surface-sheet) px-2.5 py-1.5 text-[16px] text-foreground backdrop-blur-md select-none",
                  "shadow-[0_12px_32px_-8px_rgba(0,0,0,0.24),0_0_0_0.5px_rgba(0,0,0,0.08)]",
                  "dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.6),0_0_0_0.5px_rgba(255,255,255,0.16)]",
                  "md:rounded-[7px] md:px-2 md:py-1 md:text-[13px]",
                  "[&_svg]:pointer-events-none [&_svg]:shrink-0"
                )}
              >
                <GripVerticalIcon className="size-4 text-foreground/40 md:size-3.5" />
                {(() => {
                  const icon = renderIcon?.(activeDragMeta.node, {
                    expanded: false,
                    loading: false,
                  })
                  return icon != null && icon !== false ? (
                    <span className="flex shrink-0 items-center text-(--liquid-blue) [&_svg:not([class*='size-'])]:size-5 md:[&_svg:not([class*='size-'])]:size-4">
                      {icon}
                    </span>
                  ) : null
                })()}
                <span className="min-w-0 flex-1 truncate font-medium">
                  {renderLabel(activeDragMeta.node)}
                </span>
                {activeDescendantCount > 0 ? (
                  <span
                    dir="ltr"
                    className="shrink-0 rounded-full bg-(--liquid-blue)/16 px-1.5 py-0.5 text-[11px] leading-none font-medium text-(--liquid-blue) tabular-nums"
                  >
                    +{activeDescendantCount}
                  </span>
                ) : null}
              </div>
            </div>
          </DragOverlay>,
          document.body
        )
      : null

  const wrapDnd = (content: React.ReactNode) =>
    reorderable ? (
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={treeCollisionDetection}
        measuring={TREE_DND_MEASURING}
        accessibility={{
          announcements: SILENT_ANNOUNCEMENTS,
          screenReaderInstructions: { draggable: "" },
        }}
        onDragStart={onDragStart}
        onDragMove={updateFromEvent}
        onDragOver={updateFromEvent}
        onDragEnd={onDragEnd}
        onDragCancel={resetDrag}
      >
        {content}
        {dragOverlay}
      </DndContext>
    ) : (
      content
    )

  const renderNodes = (nodes: T[], depth: number): React.ReactNode =>
    nodes.map((node) => {
      const id = getId(node)
      const meta = metaMap.get(id)
      const children = resolveChildren(node)
      const hasChildren = children.length > 0
      const canExpand = meta?.canExpand ?? hasChildren
      const isLoading = loadingIds.has(id)
      const expanded = hasChildren && isExpanded(id)
      const disabled = getDisabled?.(node) ?? false
      const isSelected = selectionEnabled && selected === id
      const isChecked = checkedSet.has(id)
      const isIndeterminate = !isChecked && indeterminateSet.has(id)
      const showCheck = isSelected && showSelectedCheck
      const icon = renderIcon?.(node, { expanded, loading: isLoading })
      const canDrag = isNodeSortable(node)
      const inDraggedSubtree = draggedSubtreeIds.has(id)
      const rowDrop =
        dropIndicator &&
        "rowId" in dropIndicator &&
        dropIndicator.rowId === id
          ? dropIndicator
          : null

      const renderItem = (drag: TreeRowDrag) => (
        <>
          <div
            ref={drag.setRowRef}
            data-slot="tree-row"
            data-id={id}
            data-loading={isLoading ? "" : undefined}
            data-dragging={drag.dragging || inDraggedSubtree ? "" : undefined}
            data-drop-inside={rowDrop?.kind === "inside" ? "" : undefined}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={canExpand ? expanded : undefined}
            aria-busy={isLoading || undefined}
            aria-selected={selectionEnabled ? isSelected : undefined}
            aria-checked={
              checkable ? (isIndeterminate ? "mixed" : isChecked) : undefined
            }
            aria-disabled={disabled || undefined}
            data-selected={isSelected ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            tabIndex={id === tabStopId ? 0 : -1}
            className={cn(
              // Apple iOS 27 list row (44pt touch target, 16pt) ↔ macOS 27 Outline View row (28px, 13px)
              "group/tree-row relative flex min-h-11 w-full cursor-default items-center gap-1.5 rounded-[10px] pe-2.5 ps-1.5 text-[16px] text-foreground outline-none select-none",
              "transition-colors duration-100 motion-reduce:transition-none",
              "md:min-h-7 md:rounded-[7px] md:pe-2 md:ps-1 md:text-[13px]",
              // Same row height inside an article with a line height of its own
              "leading-normal",
              "[&_svg]:pointer-events-none [&_svg]:shrink-0",
              treeRowAppearance[appearance],
              isSelected &&
                (showSelectedCheck
                  ? "font-medium text-(--liquid-blue)"
                  : // Navigation tree: whole-row highlight, same as an active Sidebar item
                    "bg-(--liquid-blue)/14 font-semibold text-(--liquid-blue) md:hover:bg-(--liquid-blue)/18 dark:bg-(--liquid-blue)/22 dark:md:hover:bg-(--liquid-blue)/26"),
              "data-disabled:pointer-events-none data-disabled:opacity-40",
              (drag.dragging || inDraggedSubtree) && "opacity-45",
              rowDrop?.kind === "inside" &&
                "bg-(--liquid-blue)/14 ring-2 ring-inset ring-(--liquid-blue) dark:bg-(--liquid-blue)/22"
            )}
            onClick={() => activateRow(id, node)}
            onFocus={(event) => {
              if (event.target === event.currentTarget) setFocusedId(id)
            }}
            onKeyDown={(event) => onRowKeyDown(event, id, node)}
          >
            {rowDrop &&
            (rowDrop.kind === "before" || rowDrop.kind === "after") ? (
              <TreeDropLine
                edge={rowDrop.kind}
                startOffset={`calc(28px + ${rowDrop.depth} * var(--tree-indent))`}
              />
            ) : null}
            {showDragColumn ? (
              canDrag ? (
                <button
                  type="button"
                  ref={drag.setActivatorNodeRef}
                  data-slot="tree-drag-handle"
                  aria-label={t.dragHandle}
                  tabIndex={-1}
                  {...drag.listeners}
                  onClick={(event) => event.stopPropagation()}
                  className={cn(
                    "relative flex size-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-foreground/40 outline-none transition-colors",
                    // Touch target as tall as the row
                    "after:absolute after:-inset-y-3 after:-start-2.5 after:-end-0.5 md:after:hidden",
                    "hover:bg-black/[0.06] hover:text-foreground active:cursor-grabbing dark:hover:bg-white/[0.1]",
                    appearance === "menu" &&
                      "md:group-hover/tree-row:bg-transparent md:group-hover/tree-row:text-white/80 md:group-focus-visible/tree-row:text-white/80"
                  )}
                >
                  <GripVerticalIcon className="size-3.5" />
                </button>
              ) : (
                <span aria-hidden className="size-5 shrink-0" />
              )
            ) : null}
            {/* Top level has no indent spacer, otherwise it would cost an extra gap.
                Each level indents by `--tree-indent`, 6px of which is the gap. */}
            {depth > 0 && (
              <span
                aria-hidden
                className="shrink-0"
                style={{ width: `calc(${depth} * var(--tree-indent) - 6px)` }}
              />
            )}
            {/* A flat list has no chevron column; otherwise leaves keep the empty
                column so their labels line up with expandable siblings. */}
            {expandable && (
              <span
                aria-hidden={!isLoading || undefined}
                className={cn(
                  "relative flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors md:size-5",
                  canExpand &&
                    !isLoading &&
                    "after:absolute after:-inset-x-1.5 after:-inset-y-2.5 hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1] md:after:-inset-0.5",
                  appearance === "menu" &&
                    "md:group-hover/tree-row:bg-transparent md:group-hover/tree-row:text-white/85 md:group-focus-visible/tree-row:text-white/85"
                )}
                onClick={(event) => {
                  if (!canExpand) return
                  event.stopPropagation()
                  if (isLoading) return
                  toggleExpand(id)
                }}
              >
                {isLoading ? (
                  <Spinner className="size-4 text-current md:size-3.5" />
                ) : canExpand ? (
                  <ChevronRightIcon
                    className={cn(
                      "size-[18px] stroke-[2.25] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:size-3.5",
                      reduceMotion && "transition-none",
                      expanded ? "rotate-90" : "rtl:rotate-180"
                    )}
                  />
                ) : null}
              </span>
            )}
            {checkable && (
              <span
                className="flex shrink-0 items-center px-0.5"
                onClick={(event) => event.stopPropagation()}
              >
                <Checkbox
                  size="sm"
                  glass={glass}
                  checked={isChecked}
                  indeterminate={isIndeterminate}
                  disabled={disabled}
                  tabIndex={-1}
                  onCheckedChange={() => toggleCheck(id)}
                  // The whole row checks on touch: leave the space to the chevron
                  className="max-md:after:hidden"
                />
              </span>
            )}
            {icon != null && icon !== false && (
              <span
                data-slot="tree-icon"
                className={cn(
                  "flex shrink-0 items-center text-(--liquid-blue) [&_svg:not([class*='size-'])]:size-5 md:[&_svg:not([class*='size-'])]:size-4",
                  appearance === "menu" &&
                    "md:group-hover/tree-row:text-white md:group-focus-visible/tree-row:text-white"
                )}
              >
                {icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate py-2 md:py-1">
              {renderLabel(node)}
            </span>
            <TreeRowActions>{renderActions?.(node)}</TreeRowActions>
            {showCheck && (
              <CheckIcon
                data-slot="tree-check"
                className="size-[18px] stroke-[2.25] text-(--liquid-blue) md:size-3.5 md:group-hover/tree-row:text-current md:group-focus-visible/tree-row:text-current"
              />
            )}
          </div>
          <AnimatePresence initial={false}>
            {expanded && (
              <TreeGroup key="group" animate={animate}>
                {renderNodes(children, depth + 1)}
              </TreeGroup>
            )}
          </AnimatePresence>
        </>
      )

      return (
        <li key={id} role="none">
          {dndActive ? (
            <DraggableTreeRow id={id} disabled={!canDrag}>
              {renderItem}
            </DraggableTreeRow>
          ) : (
            renderItem({ dragging: false })
          )}
        </li>
      )
    })

  const drillCardClassName =
    "overflow-hidden rounded-2xl bg-black/[0.04] divide-y divide-black/[0.06] dark:bg-white/[0.07] dark:divide-white/[0.08]"

  if (placeholder) {
    return (
      <>
        {showsDrill ? (
          <div
            role="tree"
            aria-busy="true"
            data-slot="tree"
            data-layout="drill"
            className={cn(
              "relative overflow-hidden",
              className,
              layoutPending && "md:hidden"
            )}
            {...ariaProps}
          >
            <div className={drillCardClassName}>
              {TREE_PLACEHOLDER_ROWS.slice(0, 5).map((row, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  data-slot="tree-row-placeholder"
                  className="flex min-h-[50px] items-center px-4 py-2.5 text-[16px]"
                >
                  <SkeletonText className={cn(row.width, "max-w-[70%]")} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {showsOutline ? (
          <ul
            role="tree"
            aria-busy="true"
            data-slot="tree"
            className={cn(
              "flex flex-col gap-px [--tree-indent:22px] md:[--tree-indent:18px]",
              className,
              layoutPending && "max-md:hidden"
            )}
            {...ariaProps}
          >
            {TREE_PLACEHOLDER_ROWS.map((row, index) => (
              <li
                key={index}
                aria-hidden="true"
                data-slot="tree-row-placeholder"
                className="flex min-h-11 items-center gap-1.5 ps-1.5 pe-2.5 text-[16px] md:min-h-7 md:ps-1 md:pe-2 md:text-[13px]"
              >
                {row.depth > 0 ? (
                  <span
                    className="shrink-0"
                    style={{
                      width: `calc(${row.depth} * var(--tree-indent) - 6px)`,
                    }}
                  />
                ) : null}
                {/* Chevron column, so the bars line up with real labels */}
                <span className="size-6 shrink-0 md:size-5" />
                <SkeletonText className={row.width} />
              </li>
            ))}
          </ul>
        ) : null}
      </>
    )
  }

  let drillTree: React.ReactNode = null
  if (showsDrill) {
    const levelNodes = levelParent ? resolveChildren(levelParent.node) : data
    const levelDepth = levelPath.length
    // One navigation bar: an opened level takes over the one of the drawer page
    const barSlot = ownsPage ? drawerPage?.barSlot : null
    // Single-select pickers put a radio in front of every selectable row:
    // the radio picks the node right where it is listed (parents included),
    // while tapping a parent row opens its level. Rows that can't be selected
    // keep an empty radio column so the labels stay aligned.
    const showRadios = !checkable && selectionEnabled && showSelectedCheck
    const isNodeSelectable = (node: T) => getSelectable?.(node) ?? true
    const radioColumn = showRadios && levelNodes.some(isNodeSelectable)

    const drillRowClassName = cn(
      // Apple iOS 27 inset grouped list row (50pt, 16pt), same as Select / DropdownMenu on mobile
      "group/tree-row relative flex min-h-[50px] w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start text-[16px] text-foreground outline-none select-none",
      "transition-colors active:bg-black/[0.06] dark:active:bg-white/[0.1]",
      "focus-visible:bg-black/[0.05] dark:focus-visible:bg-white/[0.08]",
      "data-disabled:pointer-events-none data-disabled:opacity-40",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0"
    )

    const drillBackClassName =
      "inline-flex h-8 cursor-pointer items-center gap-0.5 rounded-full pe-2 ps-0.5 text-[15px] leading-none font-medium text-(--liquid-blue) transition-opacity outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 active:opacity-60"

    // One level down, "Back" already leads to the root
    const renderRootButton = (className?: string) =>
      levelPath.length > 1 ? (
        <button
          type="button"
          data-slot="tree-drill-root"
          aria-label={t.root}
          // Unmounts with the level: a keyboard press moves the focus to the rows
          onClick={(event) => popToRoot(Boolean(barSlot) || event.detail === 0)}
          className={cn(
            "relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground/55 transition-opacity outline-none after:absolute after:-inset-1.5 focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 active:opacity-60",
            className
          )}
        >
          <HouseIcon aria-hidden="true" className="size-[18px]" />
        </button>
      ) : null

    const renderDrillIcon = (
      node: T,
      expanded: boolean,
      loading: boolean
    ) => {
      const icon = renderIcon?.(node, { expanded, loading })
      return icon != null && icon !== false ? (
        <span
          data-slot="tree-icon"
          className="flex shrink-0 items-center text-(--liquid-blue) [&_svg:not([class*='size-'])]:size-5"
        >
          {icon}
        </span>
      ) : null
    }

    const onDrillKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>,
      id: string,
      node: T
    ) => {
      const canExpand = metaMap.get(id)?.canExpand ?? false
      switch (getInlineKey(event)) {
        case "ArrowDown":
          event.preventDefault()
          focusRow("next", event.currentTarget)
          break
        case "ArrowUp":
          event.preventDefault()
          focusRow("prev", event.currentTarget)
          break
        case "Home":
          event.preventDefault()
          focusRow("first", event.currentTarget)
          break
        case "End":
          event.preventDefault()
          focusRow("last", event.currentTarget)
          break
        case "ArrowRight":
          if (canExpand) {
            event.preventDefault()
            openDrillNode(id, node, true)
          }
          break
        case "ArrowLeft":
        case "Backspace":
          if (levelPath.length > 0) {
            event.preventDefault()
            popLevel(true)
          }
          break
        case " ":
          // Space toggles the radio (selects a parent without opening it)
          event.preventDefault()
          if (showRadios && canExpand && isNodeSelectable(node)) {
            activateRow(id, node)
          } else if (canExpand) {
            openDrillNode(id, node, true)
          } else {
            activateRow(id, node)
          }
          break
        case "Enter":
          event.preventDefault()
          if (canExpand) openDrillNode(id, node, true)
          else activateRow(id, node)
          break
      }
    }

    const showDrillDragColumn =
      reorderable && levelNodes.some((node) => isNodeSortable(node))
    const isDropOutActive = dropIndicator?.kind === "out"

    const renderDrillRows = () =>
      levelNodes.map((node) => {
        const id = getId(node)
        const meta = metaMap.get(id)
        const canExpand = meta?.canExpand ?? false
        const isLoading = loadingIds.has(id)
        const disabled = getDisabled?.(node) ?? false
        const isSelected = selectionEnabled && selected === id
        const isChecked = checkedSet.has(id)
        const isIndeterminate = !isChecked && indeterminateSet.has(id)
        const canDrag = isNodeSortable(node)
        const rowDrop =
          dropIndicator &&
          "rowId" in dropIndicator &&
          dropIndicator.rowId === id
            ? dropIndicator
            : null

        const renderRow = (drag: TreeRowDrag) => (
          <div
            ref={drag.setRowRef}
            data-slot="tree-row"
            data-id={id}
            data-loading={isLoading ? "" : undefined}
            data-dragging={drag.dragging ? "" : undefined}
            data-drop-inside={rowDrop?.kind === "inside" ? "" : undefined}
            role="treeitem"
            aria-level={levelDepth + 1}
            aria-haspopup={canExpand ? "tree" : undefined}
            aria-busy={isLoading || undefined}
            aria-selected={selectionEnabled ? isSelected : undefined}
            aria-checked={
              checkable
                ? isIndeterminate
                  ? "mixed"
                  : isChecked
                : undefined
            }
            aria-disabled={disabled || undefined}
            data-selected={isSelected ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            tabIndex={id === tabStopId ? 0 : -1}
            className={cn(
              drillRowClassName,
              isSelected &&
                (showRadios
                  ? "font-medium"
                  : // Navigation tree: accent label, like an active Sidebar item
                    "font-semibold text-(--liquid-blue)"),
              drag.dragging && "opacity-45",
              rowDrop?.kind === "inside" &&
                "bg-(--liquid-blue)/14 ring-2 ring-inset ring-(--liquid-blue) dark:bg-(--liquid-blue)/22"
            )}
            onClick={() =>
              canExpand
                ? openDrillNode(id, node, Boolean(barSlot))
                : activateRow(id, node)
            }
            onFocus={(event) => {
              if (event.target === event.currentTarget) setFocusedId(id)
            }}
            onKeyDown={(event) => onDrillKeyDown(event, id, node)}
          >
            {rowDrop &&
            (rowDrop.kind === "before" || rowDrop.kind === "after") ? (
              <TreeDropLine edge={rowDrop.kind} startOffset="12px" inset />
            ) : null}
            {showDrillDragColumn ? (
              canDrag ? (
                <button
                  type="button"
                  ref={drag.setActivatorNodeRef}
                  data-slot="tree-drag-handle"
                  aria-label={t.dragHandle}
                  tabIndex={-1}
                  {...drag.listeners}
                  onClick={(event) => event.stopPropagation()}
                  className="-ms-2 -my-1.5 flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-foreground/40 outline-none active:cursor-grabbing active:bg-black/[0.06] active:text-foreground dark:active:bg-white/[0.1]"
                >
                  <GripVerticalIcon className="size-[18px]" />
                </button>
              ) : (
                <span aria-hidden className="-ms-2 size-9 shrink-0" />
              )
            ) : null}
            {checkable ? (
              <span
                className="-my-2 -ms-1 flex shrink-0 items-center self-stretch py-2 pe-1 ps-1"
                onClick={(event) => event.stopPropagation()}
              >
                <Checkbox
                  glass={glass}
                  checked={isChecked}
                  indeterminate={isIndeterminate}
                  disabled={disabled}
                  tabIndex={-1}
                  onCheckedChange={() => toggleCheck(id)}
                />
              </span>
            ) : null}
            {radioColumn ? (
              <span
                data-slot="tree-radio"
                className="-my-2 -ms-1 flex shrink-0 items-center self-stretch py-2 pe-1 ps-1"
                onClick={(event) => event.stopPropagation()}
              >
                {isNodeSelectable(node) ? (
                  <RadioGroup
                    value={isSelected ? id : null}
                    onValueChange={() => activateRow(id, node)}
                    glass={glass}
                    className="contents"
                  >
                    <RadioGroupItem
                      value={id}
                      disabled={disabled}
                      tabIndex={-1}
                      aria-label={
                        typeof renderLabel(node) === "string"
                          ? (renderLabel(node) as string)
                          : undefined
                      }
                    />
                  </RadioGroup>
                ) : (
                  <span aria-hidden className="size-[22px]" />
                )}
              </span>
            ) : null}
            {renderDrillIcon(node, false, isLoading)}
            <span className="min-w-0 flex-1 truncate">{renderLabel(node)}</span>
            <TreeRowActions>{renderActions?.(node)}</TreeRowActions>
            {isLoading ? (
              <Spinner className="size-[18px] text-foreground/45" />
            ) : canExpand ? (
              <ChevronRightIcon className="size-[18px] text-foreground/40 rtl:rotate-180" />
            ) : null}
          </div>
        )

        return dndActive ? (
          <DraggableTreeRow key={id} id={id} disabled={!canDrag}>
            {renderRow}
          </DraggableTreeRow>
        ) : (
          <React.Fragment key={id}>
            {renderRow({ dragging: false })}
          </React.Fragment>
        )
      })

    const renderBarSlotHeader = (setDropRef?: (node: HTMLElement | null) => void) => (
      <div
        ref={setDropRef}
        data-drop-out={isDropOutActive ? "" : undefined}
        className={cn(
          "rounded-xl transition-colors",
          isDropOutActive &&
            "bg-(--liquid-blue)/14 ring-2 ring-inset ring-(--liquid-blue) dark:bg-(--liquid-blue)/22"
        )}
      >
        <DrawerPageHeader
          data-slot="tree-drill-header"
          leading={
            <button
              type="button"
              data-slot="drawer-back"
              // Unmounts with the level, so the focus goes to the parent row
              onClick={() => popLevel(true)}
              className={cn(
                "relative after:absolute after:-inset-2",
                drillBackClassName
              )}
            >
              <ChevronLeftIcon className="-ms-0.5 size-[18px] shrink-0 stroke-[2.25] rtl:rotate-180" />
              <span>{t.back}</span>
            </button>
          }
          trailing={renderRootButton()}
        >
          <DrawerTitle className="truncate">
            {renderLabel(levelParent!.node)}
          </DrawerTitle>
        </DrawerPageHeader>
      </div>
    )

    const renderInlineHeader = (setDropRef?: (node: HTMLElement | null) => void) => (
      // iOS 27 navigation bar: back button + title of the opened parent (also drop target to move up)
      <div
        ref={setDropRef}
        data-slot="tree-drill-header"
        data-drop-out={isDropOutActive ? "" : undefined}
        className={cn(
          "relative flex min-h-11 items-center justify-center rounded-xl px-20 transition-colors",
          isDropOutActive &&
            "bg-(--liquid-blue)/14 ring-2 ring-inset ring-(--liquid-blue) dark:bg-(--liquid-blue)/22"
        )}
      >
        <button
          type="button"
          data-slot="tree-drill-back"
          onClick={() => popLevel()}
          className={cn(
            "absolute top-1/2 start-0 -translate-y-1/2",
            drillBackClassName
          )}
        >
          <ChevronLeftIcon className="-ms-0.5 size-[18px] shrink-0 stroke-[2.25] rtl:rotate-180" />
          <span>{t.back}</span>
        </button>
        <span className="truncate text-[17px] leading-[1.25] font-semibold tracking-[-0.015em] text-foreground">
          {renderLabel(levelParent!.node)}
        </span>
        {renderRootButton("absolute top-1/2 end-0 -translate-y-1/2")}
      </div>
    )

    drillTree = (
      <div
        ref={layoutPending ? undefined : (rootRef as React.RefObject<HTMLDivElement>)}
        role="tree"
        aria-multiselectable={checkable || undefined}
        data-slot="tree"
        data-layout="drill"
        className={cn(
          "relative overflow-hidden",
          className,
          layoutPending && "md:hidden"
        )}
        {...ariaProps}
      >
        {!layoutPending && levelParent && barSlot
          ? createPortal(
              dndActive ? (
                <DrillBackDropZone>{renderBarSlotHeader}</DrillBackDropZone>
              ) : (
                renderBarSlotHeader()
              ),
              barSlot
            )
          : null}
        <AnimatePresence
          initial={false}
          mode="popLayout"
          custom={drillMotion}
        >
          <TreeDrillLevel
            key={levelKey}
            animate={animate}
            direction={drillMotion}
          >
            {levelParent && !barSlot
              ? dndActive
                ? (
                    <DrillBackDropZone>{renderInlineHeader}</DrillBackDropZone>
                  )
                : renderInlineHeader()
              : null}

            {levelNodes.length > 0 ? (
              <div role="group" className={drillCardClassName}>
                {renderDrillRows()}
              </div>
            ) : null}
          </TreeDrillLevel>
        </AnimatePresence>
      </div>
    )
  }

  const outlineTree = showsOutline ? (
    <ul
      ref={layoutPending ? undefined : (rootRef as React.RefObject<HTMLUListElement>)}
      role="tree"
      aria-multiselectable={checkable || undefined}
      data-slot="tree"
      className={cn(
        "flex flex-col gap-px [--tree-indent:22px] md:[--tree-indent:18px]",
        className,
        layoutPending && "max-md:hidden"
      )}
      {...ariaProps}
    >
      {renderNodes(data, 0)}
    </ul>
  ) : null

  return wrapDnd(
    <>
      {drillTree}
      {outlineTree}
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 TreeSelect                                 */
/* -------------------------------------------------------------------------- */

interface TreeSelectBaseProps<T>
  extends
    Pick<
      TreeProps<T>,
      | "data"
      | "getId"
      | "getChildren"
      | "getHasChildren"
      | "loadData"
      | "getDisabled"
      | "getSelectable"
      | "renderLabel"
      | "renderIcon"
      | "defaultExpandedIds"
      | "mobileLayout"
      | "disableMotion"
      | "loading"
    >,
    Pick<VariantProps<typeof selectTriggerVariants>, "size"> {
  /**
   * Multiple mode only: parents and children are checked independently
   * (no cascading), same as `Tree`'s `checkStrictly`.
   */
  checkStrictly?: boolean
  /** Trigger text while nothing is selected. */
  placeholder?: React.ReactNode
  /** Title of the iOS 27 bottom Drawer on mobile; pass the field label. */
  title?: React.ReactNode
  /** Shown when `data` is empty. */
  emptyText?: React.ReactNode
  /** Shows a clear button on the trigger once something is selected. */
  allowClear?: boolean
  disabled?: boolean
  /** Form field name; the value is submitted through a hidden input. */
  name?: string
  required?: boolean
  /**
   * Trigger material and popup surface, same as `Select`: `true` is the shared
   * Liquid Glass control + glass menu, `false` the opaque Bordered trigger and
   * an opaque menu. Unset, it is inherited from the surrounding surface.
   * @default true
   */
  glass?: boolean
  id?: string
  className?: string
  /** Extra classes for the desktop menu / mobile Drawer. */
  contentClassName?: string
  onBlur?: React.FocusEventHandler<HTMLButtonElement>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean | "true" | "false"
}

export interface TreeSelectSingleProps {
  multiple?: false
  /** Id of the selected node; `null` means nothing is selected. */
  value?: string | null
  defaultValue?: string | null
  /** Receives the selected id, or `null` when cleared. */
  onValueChange?: (value: string | null) => void
}

export interface TreeSelectMultipleProps {
  /** Checkboxes with parent / child cascading instead of a single pick. */
  multiple: true
  /** Fully checked node ids (parents included when all their children are). */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type TreeSelectProps<T> = TreeSelectBaseProps<T> &
  (TreeSelectSingleProps | TreeSelectMultipleProps)

/**
 * Chooses the popup by the enclosing `<Popover>`'s own mode, so the content can
 * never be a desktop `Popover.Portal` inside the mobile Drawer root (or the
 * reverse) while the viewport crosses the breakpoint.
 */
function TreeSelectPopup({
  mobile,
  desktop,
}: {
  mobile: React.ReactNode
  desktop: React.ReactNode
}) {
  return <>{usePopoverIsMobile() ? mobile : desktop}</>
}

/**
 * Picks one node — or several with `multiple` — from a tree. The trigger looks
 * exactly like `SelectTrigger`; desktop opens a macOS 27 Liquid Glass menu,
 * mobile an iOS 27 bottom Drawer with drill-down navigation, or with the whole
 * outline when `mobileLayout="outline"`.
 */
function TreeSelect<T>({
  locale,
  messages,
  ...props
}: TreeSelectProps<T> & LiquidGlassTextProps<TreeMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="tree"
      locale={locale}
      messages={messages}
      disableMotion={props.disableMotion}
    >
      <TreeSelectRoot<T> {...props} />
    </LiquidGlassComponentConfig>
  )
}

function TreeSelectRoot<T>({
  data,
  getId = defaultGetId,
  getChildren = defaultGetChildren as (node: T) => T[] | undefined,
  getHasChildren,
  loadData,
  getDisabled,
  getSelectable,
  renderLabel = defaultRenderLabel,
  renderIcon,
  defaultExpandedIds = "all",
  mobileLayout = "drill",
  disableMotion: disableMotionProp,
  loading = false,
  multiple = false,
  value: valueProp,
  defaultValue: defaultValueProp,
  onValueChange: onValueChangeProp,
  checkStrictly = false,
  placeholder,
  title,
  emptyText,
  allowClear = false,
  disabled = false,
  name,
  required,
  size = "default",
  glass: glassProp,
  id,
  className,
  contentClassName,
  onBlur,
  ...ariaProps
}: TreeSelectProps<T>) {
  const portalProps = useLiquidGlassPortalProps()
  const isMobile = useIsMobile()
  const t = useLiquidGlassTranslation("tree", TREE_MESSAGES)
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const [open, setOpen] = React.useState(false)
  // Keep lazy-loaded branches alive across popover open/close cycles so the
  // trigger can render selected lazy nodes and reopening skips duplicate fetches.
  const [lazyChildren, setLazyChildren] = React.useState<Map<string, T[]>>(
    () => new Map()
  )
  const [lazyLoadedIds, setLazyLoadedIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const mountedRef = React.useRef(true)
  const inFlightLoadsRef = React.useRef<Map<string, Promise<T[] | void>>>(
    new Map()
  )
  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const resolvedGetChildren = React.useCallback(
    (node: T): T[] | undefined => {
      const own = getChildren(node)
      if (own && own.length > 0) return own
      const nodeId = getId(node)
      return lazyChildren.has(nodeId) ? lazyChildren.get(nodeId) : own
    },
    [getChildren, getId, lazyChildren]
  )

  const resolvedGetHasChildren = React.useMemo(() => {
    if (!loadData && !getHasChildren) return undefined
    return (node: T): boolean => {
      const nodeId = getId(node)
      if (lazyLoadedIds.has(nodeId)) {
        return (resolvedGetChildren(node)?.length ?? 0) > 0
      }
      return getHasChildren ? getHasChildren(node) : defaultGetHasChildren(node)
    }
  }, [loadData, getHasChildren, getId, lazyLoadedIds, resolvedGetChildren])

  const resolvedLoadData = React.useMemo(() => {
    if (!loadData) return undefined
    return (node: T): Promise<T[] | void> => {
      const nodeId = getId(node)
      const existing = inFlightLoadsRef.current.get(nodeId)
      if (existing) return existing
      const promise = Promise.resolve()
        .then(() => loadData(node))
        .then((result) => {
          if (mountedRef.current) {
            setLazyLoadedIds((prev) => {
              if (prev.has(nodeId)) return prev
              const next = new Set(prev)
              next.add(nodeId)
              return next
            })
            if (Array.isArray(result)) {
              setLazyChildren((prev) => {
                const next = new Map(prev)
                next.set(nodeId, result)
                return next
              })
            }
          }
          return result
        })
        .finally(() => {
          inFlightLoadsRef.current.delete(nodeId)
        })
      inFlightLoadsRef.current.set(nodeId, promise)
      return promise
    }
  }, [loadData, getId])

  // One state per mode; the props of the other mode are ignored.
  const [value, setValue] = useControllableState<string | null>(
    multiple ? undefined : (valueProp as string | null | undefined),
    multiple ? null : ((defaultValueProp as string | null | undefined) ?? null),
    multiple
      ? undefined
      : (onValueChangeProp as ((value: string | null) => void) | undefined)
  )
  const [values, setValues] = useControllableState<string[]>(
    multiple ? (valueProp as string[] | undefined) : undefined,
    multiple ? ((defaultValueProp as string[] | undefined) ?? []) : [],
    multiple
      ? (onValueChangeProp as ((value: string[]) => void) | undefined)
      : undefined
  )
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const outlineInDrawer = isMobile && mobileLayout === "outline"

  // Nodes shown on the trigger, in tree order. In multiple mode a fully checked
  // parent stands for its whole subtree, so its children aren't listed again.
  const displayNodes = React.useMemo(() => {
    const result: T[] = []
    const checked = multiple ? new Set(values) : null
    const walk = (nodes: T[]) => {
      for (const node of nodes) {
        const nodeId = getId(node)
        const hit = checked ? checked.has(nodeId) : nodeId === value
        if (hit) result.push(node)
        if (!hit || (checked && checkStrictly)) {
          walk(resolvedGetChildren(node) ?? [])
        }
      }
    }
    if (multiple ? values.length > 0 : value) walk(data)
    return result
  }, [data, value, values, multiple, checkStrictly, getId, resolvedGetChildren])
  const firstNode = displayNodes[0]
  const hasValue = displayNodes.length > 0

  // Bring the selected row into view each time the list opens.
  React.useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => {
      const row = scrollRef.current?.querySelector<HTMLElement>(
        '[data-slot="tree-row"][data-selected], [data-slot="tree-row"][aria-checked="true"]'
      )
      if (!row) return
      const list = outlineInDrawer
        ? row.closest<HTMLElement>(".overflow-y-auto")
        : null
      if (list) {
        // In the middle, like the other lists of a drawer. `scrollIntoView`
        // would also scroll the page behind it.
        const offset =
          row.getBoundingClientRect().top - list.getBoundingClientRect().top
        list.scrollTop += offset - (list.clientHeight - row.offsetHeight) / 2
      } else {
        row.scrollIntoView({ block: "nearest" })
      }
    })
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const variant = onGlass ? "over-glass" : glass ? "glass" : "default"
  const shouldAnimate = !reduceMotion && !disabled
  const placeholderText = placeholder ?? t.title
  const hasRows = data.length > 0 || loading

  const tree =
    hasRows ? (
      <Tree
        data={data}
        getId={getId}
        getChildren={resolvedGetChildren}
        getHasChildren={resolvedGetHasChildren}
        loadData={resolvedLoadData}
        getDisabled={getDisabled}
        getSelectable={getSelectable}
        renderLabel={renderLabel}
        renderIcon={renderIcon}
        defaultExpandedIds={defaultExpandedIds}
        mobileLayout={mobileLayout}
        disableMotion={disableMotionProp}
        loading={loading}
        aria-label={typeof title === "string" ? title : undefined}
        {...(multiple
          ? {
              checkable: true,
              checkStrictly,
              checkedIds: values,
              onCheckedChange: setValues,
            }
          : {
              selectedId: value || null,
              onSelect: (nextId: string) => {
                setValue(nextId)
                setOpen(false)
              },
            })}
      />
    ) : (
      <div className="px-3 py-6 text-center text-[15px] text-muted-foreground md:text-[13px]">
        {emptyText ?? t.empty}
      </div>
    )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <FormValue
        name={name}
        value={multiple ? values : (value ?? "")}
        required={required}
        disabled={disabled}
      />
      <PopoverTrigger
        disabled={disabled}
        render={
          <motion.button
            type="button"
            id={id}
            data-slot="tree-select-trigger"
            data-variant={variant}
            data-size={size ?? "default"}
            data-placeholder={!hasValue ? "" : undefined}
            aria-busy={loading || undefined}
            onBlur={onBlur}
            whileTap={
              shouldAnimate
                ? {
                    scale: isMobile
                      ? LIQUID_PRESS_SCALE.ios
                      : LIQUID_PRESS_SCALE.macos,
                  }
                : undefined
            }
            transition={
              isMobile ? LIQUID_SPRINGS.iosPress : LIQUID_SPRINGS.macosPress
            }
            className={cn(selectTriggerVariants({ variant, size }), className)}
            {...ariaProps}
          />
        }
      >
        {variant === "glass" ? (
          <LiquidSurfaceBackdrop size="small" />
        ) : null}
        <span
          data-slot="tree-select-value"
          className="flex min-w-0 flex-1 items-center gap-2 truncate text-start"
        >
          {firstNode ? (
            <>
              {renderIcon?.(firstNode, { expanded: false, loading: false })}
              <span className="truncate">{renderLabel(firstNode)}</span>
              {displayNodes.length > 1 ? (
                // Multiple mode: "+N" for the other picks, like Mail's recipient field
                <span
                  data-slot="tree-select-count"
                  dir="ltr"
                  className="shrink-0 rounded-full bg-black/[0.07] px-1.5 text-[12px] leading-[18px] font-semibold text-muted-foreground tabular-nums md:text-[11px] md:leading-4 dark:bg-white/[0.12]"
                >
                  +{displayNodes.length - 1}
                </span>
              ) : null}
            </>
          ) : (
            placeholderText
          )}
        </span>
        {allowClear && hasValue && !disabled ? (
          <span
            role="button"
            tabIndex={-1}
            aria-label={t.clear}
            data-slot="tree-select-clear"
            className="relative -me-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors after:absolute after:-inset-1.5 hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1] md:size-4"
            onPointerDown={(event) => {
              event.stopPropagation()
              event.preventDefault()
            }}
            onClick={(event) => {
              event.stopPropagation()
              event.preventDefault()
              if (multiple) setValues([])
              else setValue(null)
            }}
          >
            <XIcon className="size-3.5 md:size-3" />
          </span>
        ) : null}
        {loading ? (
          <Spinner
            aria-hidden="true"
            className="pointer-events-none size-4 text-muted-foreground md:size-3.5"
          />
        ) : (
          <DrawerPageChevron>
            <ChevronsUpDownIcon className="pointer-events-none size-4 text-muted-foreground/80 md:size-3.5" />
          </DrawerPageChevron>
        )}
      </PopoverTrigger>

      <TreeSelectPopup
        mobile={
          <PopoverContent
            glass={glass}
            mobileTitle={title ?? t.title}
            className={contentClassName}
          >
            <div
              ref={scrollRef}
              data-slot="tree-select-content"
              className={cn(
                // The list scrolls by itself, which keeps "Done" in view
                hasRows &&
                  multiple && [
                    "min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain",
                    // Levels slide in from the edge of the screen, not of the cards
                    mobileLayout === "drill" ? "-mx-5 px-5" : "rounded-2xl",
                  ],
                hasRows && mobileLayout === "outline" && [
                  // The drawer keeps the height it opens with: leave room for
                  // the levels that are still closed
                  (defaultExpandedIds !== "all" || loadData) &&
                    "min-h-[40dvh] in-data-[slot=drawer-page]:min-h-0",
                ]
              )}
            >
              {hasRows && mobileLayout === "drill" ? (
                // One level per page with a back button; every level draws its own card
                <TreeOwnsPageContext.Provider value={true}>
                  {tree}
                </TreeOwnsPageContext.Provider>
              ) : (
                <div
                  className={cn(
                    "rounded-2xl bg-black/[0.04] dark:bg-white/[0.07]",
                    hasRows && "p-1.5"
                  )}
                >
                  {tree}
                </div>
              )}
            </div>
            {multiple ? (
              <PopoverClose
                render={<Button variant="default" className="w-full" />}
              >
                {t.done}
              </PopoverClose>
            ) : null}
          </PopoverContent>
        }
        desktop={
          <PopoverPrimitive.Portal {...portalProps}>
            <PopoverPrimitive.Positioner
              side="bottom"
              align="start"
              sideOffset={6}
              className="isolate z-50 outline-none"
            >
              <PopoverPrimitive.Popup
                data-slot="tree-select-content"
                data-glass={glass ? "true" : "false"}
                {...liquidOpaqueSurfaceProps(!glass)}
                className={cn(
                  // Apple macOS 27 Liquid Glass floating menu (r=14px), same surface as SelectContent
                  "relative isolate z-50 flex max-h-[min(var(--available-height),20rem)] w-(--anchor-width) min-w-56 origin-(--transform-origin) flex-col overflow-hidden rounded-[14px] text-neutral-900 outline-none",
                  "shadow-[0_18px_44px_-10px_rgba(0,0,0,0.18),0_4px_12px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
                  "dark:text-white dark:shadow-[0_20px_48px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.2)]",
                  "duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:opacity-0 data-ending-style:opacity-0",
                  reduceMotion
                    ? "transition-opacity"
                    : "transition-[transform,opacity] data-starting-style:scale-[0.96] data-ending-style:scale-[0.97]",
                  "bg-transparent",
                  contentClassName
                )}
              >
                <LiquidOpaqueSurface enabled={!glass}>
                  <LiquidSurfaceBackdrop
                    radius={14}
                    bezel={14}
                    size="menu"
                  />
                  <div
                    ref={scrollRef}
                    className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-1.5"
                  >
                    <OverGlass opaque={!glass}>
                      <TreeAppearanceContext.Provider value="menu">
                        {tree}
                      </TreeAppearanceContext.Provider>
                    </OverGlass>
                  </div>
                </LiquidOpaqueSurface>
              </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
          </PopoverPrimitive.Portal>
        }
      />
    </Popover>
  )
}

export { Tree, TreeSelect }
