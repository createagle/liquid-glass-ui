"use client"

import * as React from "react"
import { cn } from "cn"
import {
  BookOpenIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PanelLeftIcon,
} from "lucide-react"

import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  liquidPanelGlassClassName,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
} from "@/components/ui/liquid-surface"

import { hasContent, SkeletonText } from "@/components/ui/skeleton"

import { CHAPTER_SPLIT_MESSAGES, type ChapterSplitMessages } from "./messages"

export type ChapterSplitView = "list" | "content"

/** Width of the list pane in percent of the whole split: default, minimum and maximum. */
export const CHAPTER_LIST_DEFAULT_SIZE = 32
export const CHAPTER_LIST_MIN_SIZE = 20
export const CHAPTER_LIST_MAX_SIZE = 60
/** Space (px) between the two phone pages while one pushes the other. */
const PAGE_GAP = 12
/** Extra drag distance (px) past the minimum / collapsed edge before snapping (same as SettingsSplit / Sidebar). */
const SNAP = 32
/** Edge swipe on phones: share of the width, or speed (px/ms), past which releasing goes back. */
const SWIPE_DISTANCE = 0.35
const SWIPE_VELOCITY = 0.5

export type ChapterSplitLinkComponent = React.ElementType<
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>

function isRtl(element: Element) {
  return getComputedStyle(element).direction === "rtl"
}

/** The entry that is open: a `ChapterSplitItem`, a `Tree` row or a link of your own. */
const CURRENT_ENTRY =
  "[aria-current]:not([aria-current=false]), [aria-selected=true], [data-active]"

function isScrolledOut(entry: Element, list: Element) {
  const row = entry.getBoundingClientRect()
  const box = list.getBoundingClientRect()
  return row.top < box.top || row.bottom > box.bottom
}

function useControllable<V>(
  value: V | undefined,
  defaultValue: V,
  onChange?: (value: V) => void
) {
  const [internal, setInternal] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : internal
  const set = React.useCallback(
    (next: V, notify = true) => {
      if (!isControlled) setInternal(next)
      if (notify) onChange?.(next)
    },
    [isControlled, onChange]
  )
  return [current, set] as const
}

/* -------------------------------------------------------------------------- */
/*                                   Context                                  */
/* -------------------------------------------------------------------------- */

export interface ChapterSplitContextValue {
  /** Page shown on phones; desktop always shows both panes. */
  view: ChapterSplitView
  /** Below the `768px` breakpoint, where only one pane is shown at a time. */
  isMobile: boolean
  /** Whether the desktop list pane can be completely collapsed. */
  collapsible: boolean
  /** Whether the desktop list pane is currently collapsed (`width: 0`). */
  collapsed: boolean
  /** Sets the desktop list pane's collapsed state (no-op when `collapsible` is `false`). */
  setCollapsed: (collapsed: boolean) => void
  /** Toggles the desktop list pane between collapsed and expanded. */
  toggleCollapsed: () => void
  /**
   * Call after the user picks something in the list pane (a list row, a tree
   * node, a search result…): on phones it pushes the content page in.
   * Harmless on desktop.
   */
  showContent: () => void
  /** Back to the list page on phones (what the back button does). */
  showList: () => void
}

const ChapterSplitContext =
  React.createContext<ChapterSplitContextValue | null>(null)

/** Navigation of the surrounding `ChapterSplit`, for whatever you render in its panes. */
export function useChapterSplit() {
  const context = React.useContext(ChapterSplitContext)
  if (!context)
    throw new Error("useChapterSplit must be used within <ChapterSplit>")
  return context
}

interface SwipeState {
  offset: number
  sign: 1 | -1
}

/** Wiring between the root and its parts (not public). */
interface PaneContextValue {
  text: ChapterSplitMessages
  reduceMotion: boolean
  resizing: boolean
  swipe: SwipeState | null
  listId: string
  listPaneRef: React.RefObject<HTMLElement | null>
  listScrollRef: React.RefObject<HTMLDivElement | null>
  contentPaneRef: React.RefObject<HTMLElement | null>
  contentHeadingRef: React.RefObject<HTMLHeadingElement | null>
  swipeHandlers: React.HTMLAttributes<HTMLDivElement>
}

const PaneContext = React.createContext<PaneContextValue | null>(null)

function usePaneContext(part: string) {
  const context = React.useContext(PaneContext)
  if (!context) throw new Error(`${part} must be used within <ChapterSplit>`)
  return context
}

/* -------------------------------------------------------------------------- */
/*                                    Root                                    */
/* -------------------------------------------------------------------------- */

export interface ChapterSplitProps
  extends LiquidGlassTextProps<ChapterSplitMessages> {
  /**
   * Page shown on phones (controlled). `showContent()` from
   * `useChapterSplit()` (or a `ChapterSplitItem` click) switches to
   * `"content"`; the back button and an edge swipe return to `"list"`.
   * Desktop always shows both panes.
   */
  view?: ChapterSplitView
  defaultView?: ChapterSplitView
  onViewChange?: (view: ChapterSplitView) => void
  /** Width of the list pane in percent (controlled, desktop). */
  size?: number
  defaultSize?: number
  /** Fires when a drag ends (and on keyboard resizing / double-click reset) with the final percent; persist it to restore the split. */
  onSizeChange?: (size: number) => void
  minSize?: number
  maxSize?: number
  /**
   * Whether the desktop list pane can be completely collapsed (`0px`) via the
   * divider handle or `ChapterSplitToggleButton`.
   * @default true
   */
  collapsible?: boolean
  /** Completely collapses the list pane on desktop (controlled). */
  collapsed?: boolean
  defaultCollapsed?: boolean
  /** Fires whenever the desktop list pane collapses or expands; persist it to restore on reload. */
  onCollapsedChange?: (collapsed: boolean) => void
  /**
   * Liquid Glass panes; `false` renders them 100% opaque. Unset, it is
   * inherited from the surrounding surface.
   * @default true
   */
  glass?: boolean
  /** Disables the resize and page-push transitions. */
  disableMotion?: boolean
  className?: string
  style?: React.CSSProperties
  /** A `ChapterSplitList` and a `ChapterSplitContent`. */
  children: React.ReactNode
}

/**
 * List beside content (chapters, a document tree, a mailbox…). The block owns
 * only the layout: on desktop two Liquid Glass panes side by side with a
 * divider that drags the list's share between `minSize` and `maxSize`
 * percent; on phones one pane at a time, pushed like an iOS navigation stack.
 * What goes into the panes — `ChapterSplitItem` rows, a `Tree`, any data
 * shape — is yours: call `showContent()` from `useChapterSplit()` when an
 * entry is picked.
 */
export function ChapterSplit({
  locale,
  messages,
  ...props
}: ChapterSplitProps) {
  return (
    <LiquidGlassComponentConfig
      component="chapterSplit"
      locale={locale}
      messages={messages}
      glass={props.glass}
      disableMotion={props.disableMotion}
    >
      <ChapterSplitRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function ChapterSplitRoot({
  view: viewProp,
  defaultView = "list",
  onViewChange,
  size: sizeProp,
  defaultSize = CHAPTER_LIST_DEFAULT_SIZE,
  onSizeChange,
  minSize = CHAPTER_LIST_MIN_SIZE,
  maxSize = CHAPTER_LIST_MAX_SIZE,
  collapsible = true,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  disableMotion: disableMotionProp,
  className,
  style,
  children,
}: Omit<ChapterSplitProps, "locale" | "messages">) {
  const text = useLiquidGlassTranslation("chapterSplit", CHAPTER_SPLIT_MESSAGES)
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const isMobile = useIsMobile()
  const listId = `${React.useId()}-list`

  const clampSize = React.useCallback(
    (next: number) =>
      Number.isFinite(next)
        ? Math.round(Math.min(maxSize, Math.max(minSize, next)) * 10) / 10
        : CHAPTER_LIST_DEFAULT_SIZE,
    [maxSize, minSize]
  )
  const [view, setView] = useControllable(viewProp, defaultView, onViewChange)
  const [size, setSize] = useControllable(
    sizeProp === undefined ? undefined : clampSize(sizeProp),
    clampSize(defaultSize),
    onSizeChange
  )
  const [rawCollapsed, setRawCollapsed] = useControllable(
    collapsedProp,
    defaultCollapsed,
    onCollapsedChange
  )
  const collapsed = collapsible && rawCollapsed
  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (!collapsible) return
      setRawCollapsed(next)
    },
    [collapsible, setRawCollapsed]
  )
  const toggleCollapsed = React.useCallback(() => {
    if (!collapsible) return
    setRawCollapsed(!collapsed)
  }, [collapsible, collapsed, setRawCollapsed])

  const rootRef = React.useRef<HTMLDivElement>(null)
  const listPaneRef = React.useRef<HTMLElement>(null)
  const listScrollRef = React.useRef<HTMLDivElement>(null)
  const contentPaneRef = React.useRef<HTMLElement>(null)
  const contentHeadingRef = React.useRef<HTMLHeadingElement>(null)

  // ── Phone navigation & focus ─────────────────────────────────────────────
  // Focus follows the page on phones (screen readers follow the push), also
  // when a controlled `view` changes; going back returns to the list entry
  // that opened the content.
  const returnFocusRef = React.useRef<HTMLElement | null>(null)
  const shownViewRef = React.useRef(view)
  const latest = React.useRef({ view, setView })
  latest.current = { view, setView }

  const showContent = React.useCallback(() => {
    const { view, setView } = latest.current
    const active = document.activeElement
    if (active instanceof HTMLElement && listPaneRef.current?.contains(active))
      returnFocusRef.current = active
    if (view !== "content") setView("content")
  }, [])

  const showList = React.useCallback(() => {
    const { view, setView } = latest.current
    if (view !== "list") setView("list")
  }, [])

  React.useEffect(() => {
    if (shownViewRef.current === view) return
    shownViewRef.current = view
    const target = view
    if (!isMobile) return
    const options = { preventScroll: true }
    if (target === "content") {
      ;(contentHeadingRef.current ?? contentPaneRef.current)?.focus(options)
      return
    }
    const pane = listPaneRef.current
    const list = listScrollRef.current
    // The content may have been opened by a link or moved on with the pager:
    // show where it is in the list. Not `scrollIntoView`, which would also
    // scroll the page around the split.
    const current = list?.querySelector<HTMLElement>(CURRENT_ENTRY)
    if (list && current && isScrolledOut(current, list)) {
      list.scrollTop +=
        current.getBoundingClientRect().top -
        list.getBoundingClientRect().top -
        (list.clientHeight - current.offsetHeight) / 2
    }
    const previous = returnFocusRef.current
    if (
      previous?.isConnected &&
      pane?.contains(previous) &&
      !(current && list?.contains(previous) && isScrolledOut(previous, list))
    ) {
      previous.focus(options)
      return
    }
    ;(
      current ?? pane?.querySelector<HTMLElement>(CURRENT_ENTRY) ?? pane
    )?.focus(options)
  }, [view, isMobile])

  // ── Desktop divider ──────────────────────────────────────────────────────
  const [resizing, setResizing] = React.useState(false)
  const sizeRef = React.useRef(size)
  sizeRef.current = size
  const dragRef = React.useRef<{
    /** Measured from this point and pixel width; reset after every collapse / expand. */
    x: number
    /** `-1` in right-to-left layouts, where the list sits on the right. */
    sign: 1 | -1
    widthPx: number
    containerWidth: number
    expanded: boolean
    moved: boolean
    resized: boolean
  } | null>(null)
  // The browser still dispatches a click after pointerup; a drag must not count as one.
  const suppressClickRef = React.useRef(false)

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const containerWidth = rootRef.current?.getBoundingClientRect().width ?? 0
    if (containerWidth === 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      x: event.clientX,
      sign: isRtl(event.currentTarget) ? -1 : 1,
      widthPx: collapsed ? 0 : (sizeRef.current / 100) * containerWidth,
      containerWidth,
      expanded: !collapsed,
      moved: false,
      resized: false,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const offset = (event.clientX - drag.x) * drag.sign
    if (!drag.moved) {
      if (Math.abs(offset) < 3) return
      drag.moved = true
      setResizing(true)
    }
    const minPx = (minSize / 100) * drag.containerWidth
    const nextPx = drag.widthPx + offset
    if (drag.expanded) {
      if (collapsible && nextPx < minPx - SNAP) {
        setCollapsed(true)
        Object.assign(drag, {
          x: event.clientX,
          widthPx: 0,
          expanded: false,
        })
      } else {
        // Live size while dragging; `onSizeChange` fires once on release.
        sizeRef.current = clampSize((nextPx / drag.containerWidth) * 100)
        drag.resized = true
        setSize(sizeRef.current, false)
      }
    } else if (collapsible && nextPx > SNAP) {
      sizeRef.current = clampSize(minSize)
      drag.resized = true
      setSize(sizeRef.current, false)
      setCollapsed(false)
      Object.assign(drag, {
        x: event.clientX,
        widthPx: minPx,
        expanded: true,
      })
    }
  }

  const handlePointerEnd = () => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.moved) return
    suppressClickRef.current = true
    setResizing(false)
    if (drag.resized) setSize(sizeRef.current)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (collapsible && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault()
      toggleCollapsed()
      return
    }
    if (event.key === "Home") {
      event.preventDefault()
      if (collapsed) return
      if (collapsible && size <= minSize) setCollapsed(true)
      else setSize(clampSize(minSize))
      return
    }
    if (event.key === "End") {
      event.preventDefault()
      if (collapsed) setCollapsed(false)
      setSize(clampSize(maxSize))
      return
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault()
      const step = event.shiftKey ? 10 : 2
      const widens =
        event.key === (isRtl(event.currentTarget) ? "ArrowLeft" : "ArrowRight")
      if (collapsed) {
        if (widens) setCollapsed(false)
        return
      }
      const next = size + (widens ? step : -step)
      if (collapsible && next < minSize) setCollapsed(true)
      else setSize(clampSize(next))
    }
  }

  // ── Phone edge swipe back ────────────────────────────────────────────────
  const [swipe, setSwipe] = React.useState<SwipeState | null>(null)
  const swipeRef = React.useRef<{
    x: number
    y: number
    sign: 1 | -1
    width: number
    active: boolean
    lastX: number
    lastT: number
    velocity: number
  } | null>(null)

  const endSwipe = (
    event: React.PointerEvent<HTMLDivElement>,
    released: boolean
  ) => {
    const gesture = swipeRef.current
    swipeRef.current = null
    if (released && gesture?.active) {
      const dx = (event.clientX - gesture.x) * gesture.sign
      if (
        dx > gesture.width * SWIPE_DISTANCE ||
        gesture.velocity > SWIPE_VELOCITY
      )
        showList()
    }
    setSwipe(null)
  }

  const swipeHandlers: React.HTMLAttributes<HTMLDivElement> = {
    onPointerDown: (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return
      const width = rootRef.current?.clientWidth ?? 0
      if (width === 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      swipeRef.current = {
        x: event.clientX,
        y: event.clientY,
        sign: isRtl(event.currentTarget) ? -1 : 1,
        width,
        active: false,
        lastX: event.clientX,
        lastT: event.timeStamp,
        velocity: 0,
      }
    },
    onPointerMove: (event) => {
      const gesture = swipeRef.current
      if (!gesture) return
      const dx = (event.clientX - gesture.x) * gesture.sign
      if (!gesture.active) {
        const dy = Math.abs(event.clientY - gesture.y)
        if (dy > 10 && dy > Math.abs(dx)) {
          swipeRef.current = null
          return
        }
        if (dx < 6) return
        gesture.active = true
      }
      const dt = event.timeStamp - gesture.lastT
      if (dt > 0)
        gesture.velocity = ((event.clientX - gesture.lastX) * gesture.sign) / dt
      gesture.lastX = event.clientX
      gesture.lastT = event.timeStamp
      setSwipe({
        offset: Math.min(gesture.width, Math.max(0, dx)),
        sign: gesture.sign,
      })
    },
    onPointerUp: (event) => endSwipe(event, true),
    onPointerCancel: (event) => endSwipe(event, false),
  }

  const navigation = React.useMemo<ChapterSplitContextValue>(
    () => ({
      view,
      isMobile,
      collapsible,
      collapsed,
      setCollapsed,
      toggleCollapsed,
      showContent,
      showList,
    }),
    [
      view,
      isMobile,
      collapsible,
      collapsed,
      setCollapsed,
      toggleCollapsed,
      showContent,
      showList,
    ]
  )

  return (
    <ChapterSplitContext.Provider value={navigation}>
      <PaneContext.Provider
        value={{
          text,
          reduceMotion,
          resizing,
          swipe,
          listId,
          listPaneRef,
          listScrollRef,
          contentPaneRef,
          contentHeadingRef,
          swipeHandlers,
        }}
      >
        <div
          ref={rootRef}
          data-slot="chapter-split"
          data-view={view}
          data-collapsed={collapsed || undefined}
          data-resizing={resizing || undefined}
          style={
            { "--chapter-split-size": `${size}%`, ...style } as React.CSSProperties
          }
          className={cn(
            // Phones: both pages share one grid cell and push each other sideways.
            "relative grid grid-cols-1 grid-rows-[minmax(0,1fr)] max-md:overflow-x-clip md:flex md:flex-row",
            resizing && "cursor-col-resize select-none",
            className
          )}
        >
          {children}
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-controls={listId}
            aria-expanded={collapsible ? !collapsed : undefined}
            aria-label={text.resize}
            aria-valuenow={collapsed ? 0 : Math.round(size)}
            aria-valuemin={collapsible ? 0 : minSize}
            aria-valuemax={maxSize}
            title={text.resize}
            data-slot="chapter-split-handle"
            data-collapsed={collapsed || undefined}
            data-resizing={resizing || undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleKeyDown}
            onClick={(event) => {
              if (!collapsible) return
              event.preventDefault()
              if (suppressClickRef.current) {
                suppressClickRef.current = false
                return
              }
              toggleCollapsed()
            }}
            onDoubleClick={() => {
              if (!collapsible) setSize(clampSize(defaultSize))
            }}
            // Same grip as Sidebar / SettingsSplit: a resting bar that turns accent and grows on hover / drag.
            // `order` keeps it between the panes whatever order they are written in.
            className="group/handle hidden w-3 shrink-0 cursor-col-resize touch-none items-center justify-center outline-none md:order-2 md:flex"
          >
            <span
              aria-hidden
              className={cn(
                "h-7 w-1 rounded-full bg-black/[0.14] transition-all duration-150 dark:bg-white/[0.18]",
                reduceMotion && "transition-none",
                "group-hover/handle:h-12 group-hover/handle:w-[4.5px] group-hover/handle:bg-(--liquid-blue)/85",
                "group-focus-visible/handle:h-12 group-focus-visible/handle:w-[4.5px] group-focus-visible/handle:bg-(--liquid-blue)",
                "group-data-resizing/handle:h-14 group-data-resizing/handle:w-[4.5px] group-data-resizing/handle:bg-(--liquid-blue)"
              )}
            />
          </div>
        </div>
      </PaneContext.Provider>
    </ChapterSplitContext.Provider>
  )
}

/**
 * Phone page classes: the page not shown slides out (or fades with reduced
 * motion) and becomes `invisible`. Only the page going away transitions
 * `visibility` (it stays visible until it has slid out); the incoming one
 * turns visible at once, so focus can move into it.
 */
function usePageClassName(page: ChapterSplitView) {
  const { view } = useChapterSplit()
  const { reduceMotion, swipe } = usePaneContext("ChapterSplit panes")
  const hidden = view !== page
  const offscreen =
    page === "list"
      ? "max-md:-translate-x-[calc(100%+12px)] max-md:rtl:translate-x-[calc(100%+12px)]"
      : "max-md:translate-x-[calc(100%+12px)] max-md:rtl:-translate-x-[calc(100%+12px)]"
  return cn(
    "max-md:col-start-1 max-md:row-start-1",
    swipe
      ? "max-md:transition-none"
      : reduceMotion
        ? cn(
            "max-md:duration-200",
            hidden
              ? "max-md:transition-[opacity,visibility]"
              : "max-md:transition-opacity"
          )
        : cn(
            "max-md:duration-[450ms] max-md:ease-[cubic-bezier(0.32,0.72,0,1)]",
            hidden
              ? "max-md:transition-[translate,visibility]"
              : "max-md:transition-[translate]"
          ),
    hidden &&
      (reduceMotion
        ? "max-md:invisible max-md:opacity-0"
        : cn("max-md:invisible", offscreen))
  )
}

/* -------------------------------------------------------------------------- */
/*                                    Panes                                   */
/* -------------------------------------------------------------------------- */

/** A full-height Liquid Glass pane (`large`, like Sidebar); a flat Over-Glass well on another glass surface. */
function Pane({
  glass,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & { glass?: boolean }) {
  const { isGlass, opaque } = useGlassPanel(glass)
  return (
    <section
      tabIndex={-1}
      data-glass={isGlass ? "true" : undefined}
      className={cn(
        "relative isolate flex min-h-0 min-w-0 flex-col overflow-clip rounded-[26px] text-foreground outline-none md:rounded-[22px]",
        isGlass
          ? liquidPanelGlassClassName
          : "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)]",
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? (
          <LiquidSurfaceBackdrop radius="auto" bezel={24} size="large" />
        ) : null}
        <OverGlass enabled={isGlass} opaque={opaque}>
          {children}
        </OverGlass>
      </LiquidOpaqueSurface>
    </section>
  )
}

export interface ChapterSplitListProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  /** Heading of the pane and its accessible name; `null` hides it (then pass `aria-label`). @default messages.contents */
  title?: React.ReactNode
  /** Buttons at the end of the heading's row, e.g. "New". */
  actions?: React.ReactNode
  /** Under the heading, outside the scroll area: a cover, progress, a search field… */
  header?: React.ReactNode
  /** Pinned under the scroll area. */
  footer?: React.ReactNode
  /** Material of this pane; unset, inherited from `ChapterSplit`. */
  glass?: boolean
  /**
   * The list is still loading: while `children` is empty (`undefined`,
   * `null` or an empty array), draws placeholder rows shaped like
   * `ChapterSplitItem` (title, some with a second line). Items that are
   * already there stay as they are, and so do the heading, `header` and
   * `footer`.
   * @default false
   */
  loading?: boolean
}

/** Placeholder rows of `ChapterSplitList` while loading: title width and optional second line. */
const LIST_PLACEHOLDER = [
  { title: "w-[62%]", description: "w-[85%]" },
  { title: "w-[48%]" },
  { title: "w-[70%]", description: "w-[64%]" },
  { title: "w-[55%]" },
  { title: "w-[66%]", description: "w-[78%]" },
  { title: "w-[44%]" },
] as const

/**
 * The list pane. Render anything inside — `ChapterSplitItem` rows, a `Tree`,
 * your own list — and call `showContent()` from `useChapterSplit()` when an
 * entry is picked (`ChapterSplitItem` does it for you).
 */
export function ChapterSplitList({
  title,
  actions,
  header,
  footer,
  glass,
  loading = false,
  className,
  style,
  children,
  ...props
}: ChapterSplitListProps) {
  const { collapsed, isMobile } = useChapterSplit()
  const {
    text,
    reduceMotion,
    resizing,
    swipe,
    listId,
    listPaneRef,
    listScrollRef,
  } = usePaneContext("ChapterSplitList")
  const pageClassName = usePageClassName("list")
  const headingId = `${React.useId()}-title`
  const heading = title === undefined ? text.contents : title
  const hasTitleRow = heading !== null || Boolean(actions)

  return (
    <Pane
      ref={listPaneRef}
      id={listId}
      glass={glass}
      data-slot="chapter-split-list"
      data-collapsed={collapsed || undefined}
      aria-hidden={collapsed && !isMobile ? true : undefined}
      aria-labelledby={heading !== null ? headingId : undefined}
      style={
        swipe
          ? {
              translate: `calc((-100% - ${PAGE_GAP}px + ${swipe.offset}px) * ${swipe.sign}) 0`,
              visibility: "visible",
              opacity: 1,
              ...style,
            }
          : style
      }
      className={cn(
        "md:order-1 md:shrink-0",
        collapsed
          ? "md:pointer-events-none md:invisible md:w-0 md:opacity-0"
          : "md:w-(--chapter-split-size)",
        !resizing &&
          !reduceMotion &&
          (collapsed
            ? "md:transition-[width,opacity,visibility] md:duration-200 md:ease-[cubic-bezier(0.22,1,0.36,1)]"
            : "md:transition-[width,opacity] md:duration-200 md:ease-[cubic-bezier(0.22,1,0.36,1)]"),
        pageClassName,
        className
      )}
      {...props}
    >
      {hasTitleRow || header ? (
        <div className="shrink-0 px-5 pt-5 pb-2 md:px-4 md:pt-4 md:pb-1.5">
          {hasTitleRow ? (
            <div className="flex items-center gap-2">
              {heading !== null ? (
                <h2
                  id={headingId}
                  className="min-w-0 flex-1 truncate text-[26px] leading-tight font-bold tracking-[-0.02em] text-foreground md:text-[15px] md:font-semibold md:tracking-[-0.01em]"
                >
                  {heading}
                </h2>
              ) : null}
              {actions ? (
                // Buttons are taller than the heading: they do not add to the height of the row
                <div className="-my-1.5 ms-auto flex shrink-0 items-center gap-1 md:-my-1">
                  {actions}
                </div>
              ) : null}
            </div>
          ) : null}
          {header ? (
            <div className={cn(hasTitleRow && "mt-3 md:mt-2.5")}>
              {header}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        ref={listScrollRef}
        data-slot="chapter-split-list-body"
        aria-busy={loading || undefined}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-3 md:px-2"
      >
        {loading && !hasContent(children) ? (
          <div aria-hidden="true" className="flex flex-col gap-0.5">
            {LIST_PLACEHOLDER.map((row, index) => (
              // Same box as ChapterSplitItem, so the list doesn't jump when the rows arrive
              <div
                key={index}
                data-slot="chapter-split-item-placeholder"
                className="flex min-h-11 flex-col justify-center gap-0.5 px-3 py-2.5 text-[17px] leading-snug md:min-h-8 md:gap-0 md:px-2.5 md:py-1.5 md:text-[13px]"
              >
                <SkeletonText className={row.title} />
                {"description" in row ? (
                  <span className="text-[14px] leading-snug md:text-[12px] md:leading-4">
                    <SkeletonText className={row.description} />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          children
        )}
      </div>
      {footer ? (
        <div className="shrink-0 border-t border-black/[0.07] px-5 py-3 md:px-4 md:py-2.5 dark:border-white/[0.09]">
          {footer}
        </div>
      ) : null}
    </Pane>
  )
}

export interface ChapterSplitContentProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  /**
   * The built-in header (back button on phones, `title`, `description`,
   * `actions`). `false` removes it so you can render your own inside the
   * content — put a `ChapterSplitBackButton` in it (or call `showList()`),
   * or phones have no visible way back besides the edge swipe.
   * @default true
   */
  header?: boolean
  /** Heading of the content (centered beside the back button on phones). */
  title?: React.ReactNode
  /** Second line under the title (desktop). */
  description?: React.ReactNode
  /** Buttons at the end of the header (bookmark, share…). */
  actions?: React.ReactNode
  /** Pinned under the scroll area. */
  footer?: React.ReactNode
  /** Changing it scrolls the content back to the top — pass the id of what is open. */
  scrollKey?: React.Key | null
  /**
   * The scrolling body. Hand it to content that tracks scrolling, such as
   * `<DocsPage scrollContainer={scrollRef}>`.
   */
  scrollRef?: React.Ref<HTMLDivElement>
  /** Material of this pane; unset, inherited from `ChapterSplit`. */
  glass?: boolean
}

/**
 * The content pane: a header (back button on phones, title, description,
 * actions) above a scrolling body. On phones, swiping from its leading edge
 * goes back to the list.
 */
export function ChapterSplitContent({
  header = true,
  title,
  description,
  actions,
  footer,
  scrollKey,
  scrollRef,
  glass,
  className,
  style,
  children,
  ...props
}: ChapterSplitContentProps) {
  const { collapsible } = useChapterSplit()
  const {
    reduceMotion,
    swipe,
    contentPaneRef,
    contentHeadingRef,
    swipeHandlers,
  } = usePaneContext("ChapterSplitContent")
  const pageClassName = usePageClassName("content")
  const headingId = `${React.useId()}-title`
  const headerRef = React.useRef<HTMLElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const setBody = React.useCallback(
    (node: HTMLDivElement | null) => {
      bodyRef.current = node
      if (typeof scrollRef === "function") return scrollRef(node)
      if (scrollRef) scrollRef.current = node
    },
    [scrollRef]
  )
  const hasTitle = header && title !== undefined && title !== null

  // Something new opens at its top.
  React.useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0
    headerRef.current?.toggleAttribute("data-scrolled", false)
  }, [scrollKey])

  return (
    <Pane
      ref={contentPaneRef}
      glass={glass}
      data-slot="chapter-split-content"
      aria-labelledby={hasTitle ? headingId : undefined}
      style={
        swipe
          ? { translate: `${swipe.offset * swipe.sign}px 0`, ...style }
          : style
      }
      className={cn(
        "md:order-3 md:min-w-0 md:flex-1",
        pageClassName,
        className
      )}
      {...props}
    >
      {header ? (
      <header
        ref={headerRef}
        data-slot="chapter-split-header"
        className={cn(
          "flex shrink-0 items-center gap-2 border-b border-transparent px-2.5 py-2.5 md:min-h-14 md:px-5 md:py-2.5",
          "data-scrolled:border-black/[0.07] dark:data-scrolled:border-white/[0.09]",
          !reduceMotion && "transition-colors duration-200",
          // Desktop has no back button: drop an empty header there.
          !hasTitle && !description && !actions && "md:hidden"
        )}
      >
        <ChapterSplitBackButton />
        {collapsible ? <ChapterSplitToggleButton className="-ms-1.5" /> : null}
        <div className="min-w-0 flex-1 text-center md:text-start">
          {hasTitle ? (
            <h2
              ref={contentHeadingRef}
              id={headingId}
              tabIndex={-1}
              className="truncate text-[17px] leading-snug font-semibold tracking-[-0.015em] text-foreground outline-none md:text-[15px]"
            >
              {title}
            </h2>
          ) : null}
          {description ? (
            <div className="hidden truncate text-[12px] leading-4 text-muted-foreground md:block">
              {description}
            </div>
          ) : null}
        </div>
        {/* Reserves the back button's width on phones so the title stays centered */}
        <div className="flex min-w-11 shrink-0 items-center justify-end gap-1 md:min-w-0">
          {actions}
        </div>
      </header>
      ) : null}
      <div
        ref={setBody}
        data-slot="chapter-split-body"
        onScroll={(event) =>
          headerRef.current?.toggleAttribute(
            "data-scrolled",
            event.currentTarget.scrollTop > 0
          )
        }
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {children}
      </div>
      {footer ? (
        <div className="shrink-0 border-t border-black/[0.07] px-4 py-3 md:px-5 md:py-2.5 dark:border-white/[0.09]">
          {footer}
        </div>
      ) : null}
      {/* Swipe from the leading edge to go back (phones); starts under the header row so a back button there stays tappable */}
      <div
        aria-hidden
        data-slot="chapter-split-swipe"
        className="absolute start-0 top-16 bottom-0 z-20 w-4 touch-pan-y md:hidden"
        {...swipeHandlers}
      />
    </Pane>
  )
}

/* -------------------------------------------------------------------------- */
/*                          Optional building blocks                          */
/* -------------------------------------------------------------------------- */

export type ChapterSplitBackButtonProps = React.ComponentProps<typeof Button>

/**
 * The round back button of the phone content page, for a custom header
 * (`<ChapterSplitContent header={false}>`). Goes back to the list unless your
 * `onClick` calls `preventDefault()`; hidden from `md` up, where both panes
 * are visible (override with `className`).
 */
export function ChapterSplitBackButton({
  variant = "secondary",
  size = "icon",
  className,
  onClick,
  children,
  ...props
}: ChapterSplitBackButtonProps) {
  const { showList } = useChapterSplit()
  const { text } = usePaneContext("ChapterSplitBackButton")
  return (
    <Button
      variant={variant}
      size={size}
      data-slot="chapter-split-back"
      aria-label={text.back}
      title={text.back}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) showList()
      }}
      className={cn("md:hidden", className)}
      {...props}
    >
      {children ?? <ChevronLeftIcon className="size-5 rtl:rotate-180" />}
    </Button>
  )
}

export type ChapterSplitToggleButtonProps = React.ComponentProps<typeof Button>

/**
 * Desktop sidebar toggle button (collapses or expands `ChapterSplitList` to
 * `0px`). Rendered automatically in the built-in `ChapterSplitContent` header
 * when `collapsible` is `true`, and exported for custom headers (`header={false}`).
 * Hidden on phones, where `ChapterSplitBackButton` handles navigation.
 */
export function ChapterSplitToggleButton({
  variant = "ghost",
  size = "icon-sm",
  className,
  onClick,
  children,
  ...props
}: ChapterSplitToggleButtonProps) {
  const { collapsible, collapsed, toggleCollapsed } = useChapterSplit()
  const { text, listId } = usePaneContext("ChapterSplitToggleButton")
  if (!collapsible) return null
  const label = collapsed ? text.expand : text.collapse
  return (
    <Button
      variant={variant}
      size={size}
      data-slot="chapter-split-toggle"
      aria-controls={listId}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) toggleCollapsed()
      }}
      className={cn("hidden shrink-0 md:inline-flex", className)}
      {...props}
    >
      {children ?? <PanelLeftIcon className="rtl:rotate-180" />}
    </Button>
  )
}

export interface ChapterSplitGroupProps extends React.ComponentProps<"div"> {
  /** Group heading above its items. */
  label?: React.ReactNode
}

/** Groups `ChapterSplitItem`s under a heading. */
export function ChapterSplitGroup({
  label,
  className,
  children,
  ...props
}: ChapterSplitGroupProps) {
  const labelId = `${React.useId()}-label`
  return (
    <div
      role="group"
      aria-labelledby={label ? labelId : undefined}
      data-slot="chapter-split-group"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    >
      {label ? (
        <div
          id={labelId}
          className="truncate px-3 pt-4 pb-1.5 text-[13px] font-medium text-muted-foreground md:px-2.5 md:pt-3 md:pb-1 md:text-[11px] md:font-semibold md:tracking-[0.01em]"
        >
          {label}
        </div>
      ) : null}
      {children}
    </div>
  )
}

export interface ChapterSplitItemProps
  extends Omit<React.ComponentProps<"button">, "title"> {
  /** The open entry: highlighted, marked `aria-current` and kept in view. */
  active?: boolean
  title: React.ReactNode
  /** Second line under the title. */
  description?: React.ReactNode
  /** Trailing detail, e.g. reading time or a count. */
  meta?: React.ReactNode
  /** Mark after the title (e.g. a `Badge`). */
  badge?: React.ReactNode
  /** Renders a link through `linkComponent` instead of a button. */
  href?: string
  /** @default "a" */
  linkComponent?: ChapterSplitLinkComponent
}

/**
 * A ready-made list row (macOS sidebar row on desktop, iOS disclosure row on
 * phones). A click runs your `onClick`, then `showContent()` unless you call
 * `event.preventDefault()`. ↑ ↓ Home End move between rows.
 */
export function ChapterSplitItem({
  active = false,
  title,
  description,
  meta,
  badge,
  href,
  linkComponent: Link = "a",
  disabled,
  onClick,
  onKeyDown,
  className,
  ...props
}: ChapterSplitItemProps) {
  const { showContent } = useChapterSplit()
  const { listScrollRef } = usePaneContext("ChapterSplitItem")
  const ref = React.useRef<HTMLElement>(null)

  // Keep the open entry in view (only the list scrolls, never the page).
  React.useEffect(() => {
    const scroller = listScrollRef.current
    const item = ref.current
    if (!active || !scroller || !item || !scroller.contains(item)) return
    const box = scroller.getBoundingClientRect()
    const rect = item.getBoundingClientRect()
    if (rect.top >= box.top && rect.bottom <= box.bottom) return
    scroller.scrollTop += rect.top - box.top - (box.height - rect.height) / 2
  }, [active, listScrollRef])

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (disabled) {
      event.preventDefault()
      return
    }
    const followsLink = Boolean(href)
    onClick?.(event as React.MouseEvent<HTMLButtonElement>)
    if (followsLink || !event.defaultPrevented) showContent()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event as React.KeyboardEvent<HTMLButtonElement>)
    if (
      event.defaultPrevented ||
      !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
    )
      return
    const scope =
      event.currentTarget.closest("[data-slot=chapter-split-list]") ??
      event.currentTarget.parentElement
    const items = Array.from(
      scope?.querySelectorAll<HTMLElement>(
        "[data-slot=chapter-split-item]:not([data-disabled])"
      ) ?? []
    )
    const at = items.indexOf(event.currentTarget)
    const target =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : at + (event.key === "ArrowDown" ? 1 : -1)
    if (target < 0 || target >= items.length) return
    event.preventDefault()
    items[target].focus()
  }

  const itemClassName = cn(
    "group/chapter flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2.5 text-start outline-none select-none md:gap-2.5 md:rounded-[10px] md:px-2.5 md:py-1.5",
    "min-h-11 text-[17px] leading-snug text-foreground/90 md:min-h-8 md:text-[13px]",
    "transition-colors duration-150 not-data-active:hover:bg-black/[0.045] dark:not-data-active:hover:bg-white/[0.07]",
    "data-active:bg-(--liquid-blue)/14 data-active:text-(--liquid-blue) dark:data-active:bg-(--liquid-blue)/22",
    "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
    "data-disabled:pointer-events-none data-disabled:opacity-45",
    className
  )
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 md:gap-0">
        <span className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 truncate group-data-active/chapter:font-semibold">
            {title}
          </span>
          {badge}
        </span>
        {description ? (
          <span className="line-clamp-2 text-[14px] leading-snug text-muted-foreground md:text-[12px] md:leading-4">
            {description}
          </span>
        ) : null}
      </span>
      {meta ? (
        <span className="shrink-0 text-[15px] text-muted-foreground tabular-nums md:text-[11.5px]">
          {meta}
        </span>
      ) : null}
      <ChevronRightIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground/60 md:hidden rtl:rotate-180"
      />
    </>
  )
  const common = {
    draggable: false,
    "data-slot": "chapter-split-item",
    "data-active": active ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    onKeyDown: handleKeyDown,
    className: itemClassName,
  }
  if (href) {
    return (
      <Link
        ref={(node: HTMLElement | null) => {
          ref.current = node
        }}
        href={href}
        aria-current={active ? "page" : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={handleClick}
        {...common}
      >
        {body}
      </Link>
    )
  }
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      aria-current={active ? "true" : undefined}
      disabled={disabled}
      onClick={handleClick}
      {...props}
      {...common}
    >
      {body}
    </button>
  )
}

export interface ChapterSplitPagerLink {
  title: React.ReactNode
  /** Renders a link through `linkComponent`. */
  href?: string
  onSelect?: () => void
}

export interface ChapterSplitPagerProps
  extends Omit<React.ComponentProps<"nav">, "children"> {
  previous?: ChapterSplitPagerLink | null
  next?: ChapterSplitPagerLink | null
  /** @default "a" */
  linkComponent?: ChapterSplitLinkComponent
}

/** Previous / next links, typically at the end of the content. */
export function ChapterSplitPager({
  previous,
  next,
  linkComponent,
  className,
  ...props
}: ChapterSplitPagerProps) {
  const { text } = usePaneContext("ChapterSplitPager")
  if (!previous && !next) return null
  return (
    <nav
      data-slot="chapter-split-pager"
      aria-label={`${text.previous} / ${text.next}`}
      className={cn(
        "grid grid-cols-2 gap-2.5 border-t border-black/[0.07] px-4 py-4 md:gap-2 md:px-6 dark:border-white/[0.09]",
        className
      )}
      {...props}
    >
      {previous ? (
        <PagerLink
          link={previous}
          label={text.previous}
          isNext={false}
          linkComponent={linkComponent}
        />
      ) : null}
      {next ? (
        <PagerLink
          link={next}
          label={text.next}
          isNext
          linkComponent={linkComponent}
        />
      ) : null}
    </nav>
  )
}

function PagerLink({
  link,
  label,
  isNext,
  linkComponent: Link = "a",
}: {
  link: ChapterSplitPagerLink
  label: string
  isNext: boolean
  linkComponent?: ChapterSplitLinkComponent
}) {
  const className = cn(
    "flex min-w-0 cursor-pointer flex-col gap-0.5 rounded-[16px] px-3.5 py-2.5 outline-none select-none md:rounded-[12px] md:px-3 md:py-2",
    "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] transition-colors duration-150 hover:bg-black/[0.06] active:bg-black/[0.08]",
    "dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)] dark:hover:bg-white/[0.08] dark:active:bg-white/[0.1]",
    "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
    isNext ? "col-start-2 items-end text-end" : "items-start text-start"
  )
  const body = (
    <>
      <span className="flex items-center gap-1 text-[13px] text-muted-foreground md:text-[11.5px]">
        {isNext ? null : (
          <ChevronLeftIcon aria-hidden className="size-3.5 rtl:rotate-180" />
        )}
        {label}
        {isNext ? (
          <ChevronRightIcon aria-hidden className="size-3.5 rtl:rotate-180" />
        ) : null}
      </span>
      <span className="w-full truncate text-[15px] font-medium text-(--liquid-blue) md:text-[13px]">
        {link.title}
      </span>
    </>
  )
  return link.href ? (
    <Link
      href={link.href}
      rel={isNext ? "next" : "prev"}
      data-slot="chapter-split-pager-link"
      onClick={link.onSelect}
      className={className}
    >
      {body}
    </Link>
  ) : (
    <button
      type="button"
      data-slot="chapter-split-pager-link"
      onClick={link.onSelect}
      className={className}
    >
      {body}
    </button>
  )
}

export interface ChapterSplitEmptyProps extends React.ComponentProps<"div"> {
  /** @default a book icon */
  icon?: React.ReactNode
}

/** Placeholder for the content pane while nothing is open; the text defaults to `messages.empty`. */
export function ChapterSplitEmpty({
  icon,
  className,
  children,
  ...props
}: ChapterSplitEmptyProps) {
  const { text } = usePaneContext("ChapterSplitEmpty")
  return (
    <div
      data-slot="chapter-split-empty"
      className={cn(
        "flex h-full min-h-48 flex-col items-center justify-center gap-3 p-8 text-center text-muted-foreground [&_svg:not([class*='size-'])]:size-8",
        className
      )}
      {...props}
    >
      <span aria-hidden className="opacity-50">
        {icon ?? <BookOpenIcon />}
      </span>
      <div className="text-[15px] md:text-[13px]">{children ?? text.empty}</div>
    </div>
  )
}
