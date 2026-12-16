"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DraggableSyntheticListeners,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
// Alias to avoid shadowing the global `CSS.escape` used below
import { CSS as DndCSS } from "@dnd-kit/utilities"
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
  XIcon,
} from "lucide-react"
import {
  AnimatePresence,
  motion,
  useIsPresent,
} from "motion/react"

import { useIsMobile } from "@/hooks/use-mobile"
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
  done: string
  dragHandle: string
}

const TREE_MESSAGES: Record<LiquidGlassLocale, TreeMessages> = {
  en: { title: "Select", empty: "No options", clear: "Clear", back: "Back", done: "Done", dragHandle: "Drag to reorder" },
  "zh-CN": { title: "请选择", empty: "暂无选项", clear: "清除", back: "返回", done: "完成", dragHandle: "拖动调整顺序" },
  "zh-TW": { title: "請選擇", empty: "暫無選項", clear: "清除", back: "返回", done: "完成", dragHandle: "拖動調整順序" },
  ja: { title: "選択してください", empty: "項目がありません", clear: "クリア", back: "戻る", done: "完了", dragHandle: "ドラッグして並べ替え" },
  ko: { title: "선택하세요", empty: "항목이 없습니다", clear: "지우기", back: "뒤로", done: "완료", dragHandle: "드래그하여 순서 변경" },
  es: { title: "Seleccionar", empty: "Sin opciones", clear: "Borrar", back: "Atrás", done: "Listo", dragHandle: "Arrastra para reordenar" },
  fr: { title: "Sélectionner", empty: "Aucune option", clear: "Effacer", back: "Retour", done: "Terminé", dragHandle: "Glisser pour réorganiser" },
  de: { title: "Auswählen", empty: "Keine Optionen", clear: "Löschen", back: "Zurück", done: "Fertig", dragHandle: "Zum Neuordnen ziehen" },
  pt: { title: "Selecionar", empty: "Sem opções", clear: "Limpar", back: "Voltar", done: "Concluir", dragHandle: "Arraste para reordenar" },
  ru: { title: "Выбрать", empty: "Нет вариантов", clear: "Очистить", back: "Назад", done: "Готово", dragHandle: "Перетащите, чтобы изменить порядок" },
  it: { title: "Seleziona", empty: "Nessuna opzione", clear: "Cancella", back: "Indietro", done: "Fine", dragHandle: "Trascina per riordinare" },
  ar: { title: "اختر", empty: "لا توجد خيارات", clear: "مسح", back: "رجوع", done: "تم", dragHandle: "اسحب لإعادة الترتيب" },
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
  childrenIds: string[]
  disabled: boolean
}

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
  getDisabled?: (node: T) => boolean
  /**
   * Whether a node can be selected in single-select mode; clicking a node that
   * can't be selected only toggles it open. Every node is selectable by default.
   */
  getSelectable?: (node: T) => boolean
  /** Row content. Defaults to `node.label ?? node.name ?? id`. */
  renderLabel?: (node: T) => React.ReactNode
  /** Leading icon of a row, drawn after the disclosure chevron. */
  renderIcon?: (node: T, state: { expanded: boolean }) => React.ReactNode
  /** Expanded nodes (controlled). */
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
   * right). Pass `false` for navigation trees, where the selected row is
   * highlighted as a whole like a Sidebar item.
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
   * Enables drag-and-drop reordering among siblings: `true` allows dragging any
   * row, or pass a predicate per node (non-draggable rows stay in place and can
   * be crossed over). Both desktop outline (moves the row with its expanded
   * children) and mobile drill-down show a leading drag handle per draggable
   * row. Disabled in `checkable` mode. Pointer/touch only; provide an
   * alternative (e.g. an edit dialog) for keyboard users.
   * @default false
   */
  sortable?: boolean | ((node: T) => boolean)
  /** Called on drop with the parent id (`null` for top level) and the reordered sibling ids. */
  onSort?: (parentId: string | null, ids: string[]) => void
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
      className="flex flex-col gap-px overflow-hidden pt-px"
      initial={animate ? { height: 0, opacity: 0 } : false}
      animate={{ height: "auto", opacity: 1 }}
      exit={animate ? { height: 0, opacity: 0 } : { opacity: 0 }}
      transition={
        animate ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }
      }
    >
      {children}
    </motion.ul>
  )
}

/** Drag state passed down to a sortable tree row. */
type TreeRowDrag = {
  setActivatorNodeRef?: (node: HTMLElement | null) => void
  listeners?: DraggableSyntheticListeners
  dragging: boolean
}

/** Sortable wrapper for an outline `<li>` so the row and its expanded subtree move together. */
function SortableTreeItem({
  id,
  parentId,
  disabled,
  children,
}: {
  id: string
  parentId: string | null
  disabled: boolean
  children: (drag: TreeRowDrag) => React.ReactNode
}) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, data: { parentId }, disabled })
  return (
    <li
      ref={setNodeRef}
      role="none"
      className={isDragging ? "relative z-10" : undefined}
      style={{ transform: DndCSS.Translate.toString(transform), transition }}
    >
      {children({
        setActivatorNodeRef: disabled ? undefined : setActivatorNodeRef,
        listeners: disabled ? undefined : listeners,
        dragging: isDragging,
      })}
    </li>
  )
}

/** Drag state passed down to a sortable mobile drill-down row. */
type TreeDrillDrag = {
  setNodeRef?: (node: HTMLElement | null) => void
  setActivatorNodeRef?: (node: HTMLElement | null) => void
  listeners?: DraggableSyntheticListeners
  style?: React.CSSProperties
  dragging: boolean
}

/** Sortable hook wrapper for a mobile drill-down row (activates via its leading drag handle). */
function SortableDrillItem({
  id,
  parentId,
  disabled,
  children,
}: {
  id: string
  parentId: string | null
  disabled: boolean
  children: (drag: TreeDrillDrag) => React.ReactNode
}) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, data: { parentId }, disabled })

  return children({
    setNodeRef,
    setActivatorNodeRef: disabled ? undefined : setActivatorNodeRef,
    listeners: disabled ? undefined : listeners,
    style: { transform: DndCSS.Translate.toString(transform), transition },
    dragging: isDragging,
  })
}

/** Only match droppable targets that share the dragged item's parent. */
const siblingsOnly: CollisionDetection = (args) => {
  const parentId = args.active.data.current?.parentId
  return closestCenter({
    ...args,
    droppableContainers: args.droppableContainers.filter(
      (container) => container.data.current?.parentId === parentId
    ),
  })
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
  getDisabled,
  getSelectable,
  renderLabel = defaultRenderLabel,
  renderIcon,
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
  onSort,
  className,
  ...ariaProps
}: TreeProps<T>) {
  const appearance = React.useContext(TreeAppearanceContext)
  const glass = useInheritedGlass(glassProp)
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const animate = !reduceMotion
  const isMobile = useIsMobile()
  const t = useLiquidGlassTranslation("tree", TREE_MESSAGES)
  const rootRef = React.useRef<HTMLElement>(null)

  // Flatten into id → meta: cascading checks, indeterminate and expansion all look nodes up.
  const metaMap = React.useMemo(() => {
    const map = new Map<string, TreeNodeMeta<T>>()
    const walk = (nodes: T[], parentId: string | null) => {
      nodes.forEach((node) => {
        const id = getId(node)
        const children = getChildren(node) ?? []
        map.set(id, {
          id,
          node,
          parentId,
          childrenIds: children.map(getId),
          disabled: getDisabled?.(node) ?? false,
        })
        walk(children, id)
      })
    }
    walk(data, null)
    return map
  }, [data, getId, getChildren, getDisabled])

  const allExpandableIds = React.useMemo(
    () =>
      [...metaMap.values()]
        .filter((meta) => meta.childrenIds.length > 0)
        .map((meta) => meta.id),
    [metaMap]
  )
  const expandable = allExpandableIds.length > 0

  // The internal state may stay `"all"` so data that arrives later is still
  // fully expanded; callbacks only ever receive arrays.
  const [expandedState, setExpandedState] = useControllableState<
    string[] | "all"
  >(
    expandedIds,
    defaultExpandedIds,
    onExpandedChange as ((ids: string[] | "all") => void) | undefined
  )
  const isExpanded = (id: string) =>
    expandedState === "all"
      ? (metaMap.get(id)?.childrenIds.length ?? 0) > 0
      : expandedState.includes(id)
  const toggleExpand = (id: string) => {
    const current = expandedState === "all" ? allExpandableIds : expandedState
    setExpandedState(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    )
  }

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
    if ((metaMap.get(id)?.childrenIds.length ?? 0) > 0) toggleExpand(id)
  }

  /* ------------------------ iOS 27 drill-down state ----------------------- */

  // Mobile shows one level at a time; `drillPath` lists the ids of the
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
  const levelKey = levelParent?.id ?? "\u0000root"
  const pushLevel = (id: string, viaKeyboard = false) => {
    focusAfterDrill.current = viaKeyboard
    setDrillDirection(1)
    setDrillPath([...levelPath, id])
  }
  const popLevel = (viaKeyboard = false) => {
    if (levelPath.length === 0) return
    focusAfterDrill.current = viaKeyboard
    setDrillDirection(-1)
    setDrillPath(levelPath.slice(0, -1))
  }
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
      if (isExpanded(id)) collectVisible(getChildren(node) ?? [])
    })
  }
  if (isMobile) {
    const levelNodes = levelParent
      ? (getChildren(levelParent.node) ?? [])
      : data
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
        if (hasChildren && !isExpanded(id)) {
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
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const parentId = (active.data.current?.parentId as string | null) ?? null
    const siblings = parentId
      ? (metaMap.get(parentId)?.childrenIds ?? [])
      : data.map(getId)
    const from = siblings.indexOf(String(active.id))
    const to = siblings.indexOf(String(over.id))
    if (from < 0 || to < 0) return
    onSort?.(parentId, arrayMove(siblings, from, to))
  }
  const wrapDnd = (content: React.ReactNode) =>
    reorderable ? (
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={siblingsOnly}
        // Restrict dragging vertically within the current sibling list
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        accessibility={{
          announcements: SILENT_ANNOUNCEMENTS,
          screenReaderInstructions: { draggable: "" },
        }}
        onDragEnd={onDragEnd}
      >
        {content}
      </DndContext>
    ) : (
      content
    )

  const renderNodes = (
    nodes: T[],
    depth: number,
    parentId: string | null = null
  ): React.ReactNode => {
    const items = nodes.map((node) => {
      const id = getId(node)
      const children = getChildren(node) ?? []
      const hasChildren = children.length > 0
      const expanded = hasChildren && isExpanded(id)
      const disabled = getDisabled?.(node) ?? false
      const isSelected = selectionEnabled && selected === id
      const isChecked = checkedSet.has(id)
      const isIndeterminate = !isChecked && indeterminateSet.has(id)
      const showCheck = isSelected && showSelectedCheck
      const icon = renderIcon?.(node, { expanded })
      const canDrag = isNodeSortable(node)

      const renderItem = (drag: TreeRowDrag) => (
        <>
          <div
            data-slot="tree-row"
            data-id={id}
            data-dragging={drag.dragging ? "" : undefined}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={hasChildren ? expanded : undefined}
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
              "[&_svg]:pointer-events-none [&_svg]:shrink-0",
              treeRowAppearance[appearance],
              isSelected &&
                (showSelectedCheck
                  ? "font-medium text-(--liquid-blue)"
                  : // Navigation tree: whole-row highlight, same as an active Sidebar item
                    "bg-(--liquid-blue)/14 font-semibold text-(--liquid-blue) md:hover:bg-(--liquid-blue)/18 dark:bg-(--liquid-blue)/22 dark:md:hover:bg-(--liquid-blue)/26"),
              "data-disabled:pointer-events-none data-disabled:opacity-40",
              // Lift the dragged row above siblings
              drag.dragging &&
                "bg-(--liquid-surface-sheet) shadow-[0_6px_18px_-4px_rgba(0,0,0,0.22)] md:hover:bg-(--liquid-surface-sheet) dark:shadow-[0_6px_18px_-4px_rgba(0,0,0,0.6)]"
            )}
            onClick={() => activateRow(id, node)}
            onFocus={(event) => {
              if (event.target === event.currentTarget) setFocusedId(id)
            }}
            onKeyDown={(event) => onRowKeyDown(event, id, node)}
          >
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
                    "flex size-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-foreground/40 outline-none transition-colors",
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
                aria-hidden
                className={cn(
                  "relative flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors md:size-5",
                  hasChildren &&
                    "after:absolute after:-inset-1.5 hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/[0.1] md:after:-inset-0.5",
                  appearance === "menu" &&
                    "md:group-hover/tree-row:bg-transparent md:group-hover/tree-row:text-white/85 md:group-focus-visible/tree-row:text-white/85"
                )}
                onClick={(event) => {
                  if (!hasChildren) return
                  event.stopPropagation()
                  toggleExpand(id)
                }}
              >
                {hasChildren && (
                  <ChevronRightIcon
                    className={cn(
                      "size-[18px] stroke-[2.25] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:size-3.5",
                      reduceMotion && "transition-none",
                      expanded ? "rotate-90" : "rtl:rotate-180"
                    )}
                  />
                )}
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
                {renderNodes(children, depth + 1, id)}
              </TreeGroup>
            )}
          </AnimatePresence>
        </>
      )

      return reorderable ? (
        <SortableTreeItem
          key={id}
          id={id}
          parentId={parentId}
          disabled={!canDrag}
        >
          {renderItem}
        </SortableTreeItem>
      ) : (
        <li key={id} role="none">
          {renderItem({ dragging: false })}
        </li>
      )
    })

    // Each level gets its own SortableContext so reordering stays within siblings
    return reorderable ? (
      <SortableContext
        items={nodes.map(getId)}
        strategy={verticalListSortingStrategy}
      >
        {items}
      </SortableContext>
    ) : (
      items
    )
  }

  if (isMobile) {
    const levelNodes = levelParent
      ? (getChildren(levelParent.node) ?? [])
      : data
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
      "group/tree-row flex min-h-[50px] w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start text-[16px] text-foreground outline-none select-none",
      "transition-colors active:bg-black/[0.06] dark:active:bg-white/[0.1]",
      "focus-visible:bg-black/[0.05] dark:focus-visible:bg-white/[0.08]",
      "data-disabled:pointer-events-none data-disabled:opacity-40",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0"
    )
    const drillCardClassName =
      "overflow-hidden rounded-2xl bg-black/[0.04] divide-y divide-black/[0.06] dark:bg-white/[0.07] dark:divide-white/[0.08]"

    const drillBackClassName =
      "inline-flex h-8 cursor-pointer items-center gap-0.5 rounded-full pe-2 ps-0.5 text-[15px] leading-none font-medium text-(--liquid-blue) transition-opacity outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 active:opacity-60"

    const renderDrillIcon = (node: T, expanded: boolean) => {
      const icon = renderIcon?.(node, { expanded })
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
      const hasChildren = (metaMap.get(id)?.childrenIds.length ?? 0) > 0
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
          if (hasChildren) {
            event.preventDefault()
            pushLevel(id, true)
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
          if (showRadios && hasChildren && isNodeSelectable(node)) {
            activateRow(id, node)
          } else if (hasChildren) {
            pushLevel(id, true)
          } else {
            activateRow(id, node)
          }
          break
        case "Enter":
          event.preventDefault()
          if (hasChildren) pushLevel(id, true)
          else activateRow(id, node)
          break
      }
    }

    const levelParentId = levelParent?.id ?? null
    const showDrillDragColumn =
      reorderable && levelNodes.some((node) => isNodeSortable(node))

    const renderDrillRows = () => {
      const items = levelNodes.map((node) => {
        const id = getId(node)
        const hasChildren = (getChildren(node) ?? []).length > 0
        const disabled = getDisabled?.(node) ?? false
        const isSelected = selectionEnabled && selected === id
        const isChecked = checkedSet.has(id)
        const isIndeterminate = !isChecked && indeterminateSet.has(id)
        const canDrag = isNodeSortable(node)

        const renderRow = (drag: TreeDrillDrag) => (
          <div
            ref={drag.setNodeRef}
            data-slot="tree-row"
            data-id={id}
            data-dragging={drag.dragging ? "" : undefined}
            role="treeitem"
            aria-level={levelDepth + 1}
            aria-haspopup={hasChildren ? "tree" : undefined}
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
              drag.dragging &&
                "relative z-10 rounded-xl bg-(--liquid-surface-sheet) shadow-[0_8px_24px_-6px_rgba(0,0,0,0.22)] dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]"
            )}
            style={drag.style}
            onClick={() =>
              hasChildren
                ? pushLevel(id, Boolean(barSlot))
                : activateRow(id, node)
            }
            onFocus={(event) => {
              if (event.target === event.currentTarget) setFocusedId(id)
            }}
            onKeyDown={(event) => onDrillKeyDown(event, id, node)}
          >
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
            {renderDrillIcon(node, false)}
            <span className="min-w-0 flex-1 truncate">{renderLabel(node)}</span>
            {hasChildren ? (
              <ChevronRightIcon className="size-[18px] text-foreground/40 rtl:rotate-180" />
            ) : null}
          </div>
        )

        return reorderable ? (
          <SortableDrillItem
            key={id}
            id={id}
            parentId={levelParentId}
            disabled={!canDrag}
          >
            {renderRow}
          </SortableDrillItem>
        ) : (
          <React.Fragment key={id}>
            {renderRow({ dragging: false })}
          </React.Fragment>
        )
      })

      return reorderable ? (
        <SortableContext
          items={levelNodes.map(getId)}
          strategy={verticalListSortingStrategy}
        >
          {items}
        </SortableContext>
      ) : (
        items
      )
    }

    return wrapDnd(
      <div
        ref={rootRef as React.RefObject<HTMLDivElement>}
        role="tree"
        aria-multiselectable={checkable || undefined}
        data-slot="tree"
        data-layout="drill"
        className={cn("relative overflow-hidden", className)}
        {...ariaProps}
      >
        {levelParent && barSlot
          ? createPortal(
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
              >
                <DrawerTitle className="truncate">
                  {renderLabel(levelParent.node)}
                </DrawerTitle>
              </DrawerPageHeader>,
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
            {levelParent && !barSlot ? (
              // iOS 27 navigation bar: back button + title of the opened parent
              <div
                data-slot="tree-drill-header"
                className="relative flex min-h-11 items-center justify-center px-20"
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
                  {renderLabel(levelParent.node)}
                </span>
              </div>
            ) : null}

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

  return wrapDnd(
    <ul
      ref={rootRef as React.RefObject<HTMLUListElement>}
      role="tree"
      aria-multiselectable={checkable || undefined}
      data-slot="tree"
      className={cn(
        "flex flex-col gap-px [--tree-indent:22px] md:[--tree-indent:18px]",
        className
      )}
      {...ariaProps}
    >
      {renderNodes(data, 0)}
    </ul>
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
      | "getDisabled"
      | "getSelectable"
      | "renderLabel"
      | "renderIcon"
      | "defaultExpandedIds"
      | "disableMotion"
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
 * mobile an iOS 27 bottom Drawer with drill-down navigation.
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
  getDisabled,
  getSelectable,
  renderLabel = defaultRenderLabel,
  renderIcon,
  defaultExpandedIds = "all",
  disableMotion: disableMotionProp,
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

  // Nodes shown on the trigger, in tree order. In multiple mode a fully checked
  // parent stands for its whole subtree, so its children aren't listed again.
  const displayNodes = React.useMemo(() => {
    const result: T[] = []
    const checked = multiple ? new Set(values) : null
    const walk = (nodes: T[]) => {
      for (const node of nodes) {
        const id = getId(node)
        const hit = checked ? checked.has(id) : id === value
        if (hit) result.push(node)
        if (!hit || (checked && checkStrictly)) walk(getChildren(node) ?? [])
      }
    }
    if (multiple ? values.length > 0 : value) walk(data)
    return result
  }, [data, value, values, multiple, checkStrictly, getId, getChildren])
  const firstNode = displayNodes[0]
  const hasValue = displayNodes.length > 0

  // Bring the selected row into view each time the list opens.
  React.useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => {
      scrollRef.current
        ?.querySelector<HTMLElement>(
          '[data-slot="tree-row"][data-selected], [data-slot="tree-row"][aria-checked="true"]'
        )
        ?.scrollIntoView({ block: "nearest" })
    })
    return () => cancelAnimationFrame(frame)
  }, [open])

  const variant = onGlass ? "over-glass" : glass ? "glass" : "default"
  const shouldAnimate = !reduceMotion && !disabled
  const placeholderText = placeholder ?? t.title

  const tree =
    data.length > 0 ? (
      <Tree
        data={data}
        getId={getId}
        getChildren={getChildren}
        getDisabled={getDisabled}
        getSelectable={getSelectable}
        renderLabel={renderLabel}
        renderIcon={renderIcon}
        defaultExpandedIds={defaultExpandedIds}
        disableMotion={disableMotionProp}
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
              {renderIcon?.(firstNode, { expanded: false })}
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
        <DrawerPageChevron>
          <ChevronsUpDownIcon className="pointer-events-none size-4 text-muted-foreground/80 md:size-3.5" />
        </DrawerPageChevron>
      </PopoverTrigger>

      <TreeSelectPopup
        mobile={
          <PopoverContent
            glass={glass}
            mobileTitle={title ?? t.title}
            className={contentClassName}
          >
            {/* Mobile Tree is the iOS 27 drill-down list: one level per page with a back button */}
            <div ref={scrollRef} data-slot="tree-select-content">
              {data.length > 0 ? (
                <TreeOwnsPageContext.Provider value={true}>
                  {tree}
                </TreeOwnsPageContext.Provider>
              ) : (
                <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.07]">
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
