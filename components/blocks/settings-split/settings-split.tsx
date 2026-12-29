"use client"

import * as React from "react"
import { cn } from "cn"

import {
  LiquidGlassConfig,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"
import { useLiquidIndicator } from "@/components/ui/liquid-indicator"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
  useInheritedGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/**
 * Minimal navigation entry contract required by `SettingsSplit` / `SettingsTabs`:
 * a link when it has `href`, otherwise a button. Extend with any domain fields
 * your `renderItem` needs (icons, subtitles, badges, counts…).
 */
export interface SettingsNavItem {
  key: string
  /** Accessible name and tooltip text while the desktop navigation is collapsed. */
  label?: string
  active: boolean
  href?: string
  onClick?: () => void
}

/** Layout context passed to `renderItem`. */
export interface SettingsItemRenderContext {
  /** Where the item is rendered: `"nav"` on desktop (`>= 768px`), `"tabs"` on phones (`< 768px`). */
  layout: "nav" | "tabs"
  /** `true` when the desktop navigation is collapsed to its icon rail (always `false` in `"tabs"`). */
  collapsed: boolean
}

export interface SettingsSplitMessages {
  resize: string
}

export const SETTINGS_SPLIT_MESSAGES: Record<
  LiquidGlassLocale,
  SettingsSplitMessages
> = {
  en: { resize: "Drag to resize, click to collapse or expand" },
  "zh-CN": { resize: "拖动调整宽度，点击收起或展开" },
  "zh-TW": { resize: "拖曳調整寬度，點擊收合或展開" },
  ja: { resize: "ドラッグで幅を調整、クリックで折りたたみ／展開" },
  ko: { resize: "드래그해 너비 조정, 클릭해 접기/펼치기" },
  es: { resize: "Arrastra para cambiar el ancho, clic para contraer o expandir" },
  fr: { resize: "Glisser pour redimensionner, cliquer pour réduire ou développer" },
  de: { resize: "Ziehen zum Anpassen, Klick zum Ein- oder Ausklappen" },
  pt: { resize: "Arraste para redimensionar, clique para recolher ou expandir" },
  ru: { resize: "Потяните для изменения ширины, нажмите для сворачивания" },
  it: { resize: "Trascina per ridimensionare, clicca per comprimere o espandere" },
  ar: { resize: "اسحب لتغيير العرض، انقر للطي أو التوسيع" },
}

export const SETTINGS_SPLIT_MESSAGES_EN: SettingsSplitMessages =
  SETTINGS_SPLIT_MESSAGES.en

/** Expanded width (px) of the navigation: default, minimum and maximum. */
export const SETTINGS_NAV_DEFAULT_WIDTH = 256
export const SETTINGS_NAV_MIN_WIDTH = 232
export const SETTINGS_NAV_MAX_WIDTH = 360
/** Collapsed to icons only: panel padding 8 × 2 + item padding 10 × 2 + 32 tile. */
export const SETTINGS_NAV_ICON_WIDTH = 68
/** Extra drag distance (px) past the edge before collapsing / expanding, so it doesn't flicker at the threshold (same as Sidebar). */
const SNAP = 32

type LinkComponent = React.ElementType<
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>

export interface SettingsSplitProps<
  T extends SettingsNavItem = SettingsNavItem,
> {
  /** Accessible name of the navigation. */
  label: string
  items: readonly T[]
  /** Renders the content of each item for both desktop (`layout: "nav"`) and mobile (`layout: "tabs"`). */
  renderItem: (item: T, context: SettingsItemRenderContext) => React.ReactNode
  /** Collapsed to icons (controlled). */
  collapsed?: boolean
  defaultCollapsed?: boolean
  /** Fires on every collapse / expand; persist it (cookie, localStorage) to restore it on reload. */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Expanded width in px (controlled). */
  width?: number
  defaultWidth?: number
  /** Fires when a drag ends (and on keyboard resizing) with the final width. */
  onWidthChange?: (width: number) => void
  minWidth?: number
  maxWidth?: number
  /**
   * Renders items with `href`, e.g. Next.js `Link`, so navigation stays
   * client-side. Receives `href`, `className`, `aria-*` and `children`.
   * @default "a"
   */
  linkComponent?: LinkComponent
  /**
   * Liquid Glass navigation panel and phone tabs; `false` renders them 100%
   * opaque. Unset, it is inherited from the surrounding surface.
   * @default true
   */
  glass?: boolean
  /** Disables resize transitions and the liquid glass selection indicator animation. */
  disableMotion?: boolean
  /** UI language of this component; overrides the global `locale`. */
  locale?: LiquidGlassLocaleInput
  messages?: Partial<SettingsSplitMessages>
  className?: string
  children: React.ReactNode
}

function isRtl(element: Element) {
  return getComputedStyle(element).direction === "rtl"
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

/**
 * Two-pane layout for settings pages (iPad / Mac), like System Settings: a
 * Liquid Glass navigation of icon tiles on the left, your content on the
 * right, both the same height. The 8px handle between them resizes the
 * navigation like `Sidebar`'s rail: drag between `minWidth` and `maxWidth`,
 * drag `SNAP` past the minimum to collapse to icons (and back out to expand),
 * click to toggle. On phones the navigation becomes `SettingsTabs` above the content.
 */
export function SettingsSplit<T extends SettingsNavItem = SettingsNavItem>({
  locale,
  messages,
  ...props
}: SettingsSplitProps<T> & LiquidGlassTextProps<SettingsSplitMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      disableMotion={props.disableMotion}
      component="settingsSplit"
      locale={locale}
      messages={messages}
    >
      <SettingsSplitRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function SettingsSplitRoot<T extends SettingsNavItem>({
  label,
  items,
  renderItem,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  width: widthProp,
  defaultWidth = SETTINGS_NAV_DEFAULT_WIDTH,
  onWidthChange,
  minWidth = SETTINGS_NAV_MIN_WIDTH,
  maxWidth = SETTINGS_NAV_MAX_WIDTH,
  linkComponent,
  glass,
  disableMotion: disableMotionProp,
  messages: messagesProp,
  className,
  children,
}: SettingsSplitProps<T>) {
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const text = useLiquidGlassTranslation(
    "settingsSplit",
    SETTINGS_SPLIT_MESSAGES,
    { messages: messagesProp }
  )
  const clamp = React.useCallback(
    (value: number) =>
      Number.isFinite(value)
        ? Math.round(Math.min(maxWidth, Math.max(minWidth, value)))
        : SETTINGS_NAV_DEFAULT_WIDTH,
    [maxWidth, minWidth]
  )
  const [collapsed, setCollapsed] = useControllable(
    collapsedProp,
    defaultCollapsed,
    onCollapsedChange
  )
  const [width, setWidthValue] = useControllable(
    widthProp === undefined ? undefined : clamp(widthProp),
    clamp(defaultWidth),
    onWidthChange
  )
  const [resizing, setResizing] = React.useState(false)
  const widthRef = React.useRef(width)
  widthRef.current = width
  const dragRef = React.useRef<{
    /** Measured from this point and width; reset after every collapse / expand. */
    x: number
    /** `-1` in right-to-left layouts, where dragging left widens the navigation. */
    sign: 1 | -1
    width: number
    expanded: boolean
    moved: boolean
  } | null>(null)
  // The browser still dispatches a click after pointerup; a drag must not count as one.
  const suppressClickRef = React.useRef(false)

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      x: event.clientX,
      sign: isRtl(event.currentTarget) ? -1 : 1,
      width: collapsed ? SETTINGS_NAV_ICON_WIDTH : widthRef.current,
      expanded: !collapsed,
      moved: false,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const offset = (event.clientX - drag.x) * drag.sign
    if (!drag.moved) {
      if (Math.abs(offset) < 3) return
      drag.moved = true
      setResizing(true)
    }
    const next = drag.width + offset
    if (drag.expanded) {
      if (next < minWidth - SNAP) {
        setCollapsed(true)
        Object.assign(drag, {
          x: event.clientX,
          width: SETTINGS_NAV_ICON_WIDTH,
          expanded: false,
        })
      } else {
        // Live width while dragging; `onWidthChange` fires once on release.
        widthRef.current = clamp(next)
        setWidthValue(widthRef.current, false)
      }
    } else if (next > SETTINGS_NAV_ICON_WIDTH + SNAP) {
      widthRef.current = minWidth
      setWidthValue(minWidth, false)
      setCollapsed(false)
      Object.assign(drag, { x: event.clientX, width: minWidth, expanded: true })
    }
  }

  const handlePointerEnd = () => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.moved) return
    suppressClickRef.current = true
    setResizing(false)
    setWidthValue(widthRef.current)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    const step = event.shiftKey ? 32 : 16
    const widens =
      event.key === (isRtl(event.currentTarget) ? "ArrowLeft" : "ArrowRight")
    if (collapsed) {
      if (widens) setCollapsed(false)
      return
    }
    const next = width + (widens ? step : -step)
    if (next < minWidth) setCollapsed(true)
    else setWidthValue(clamp(next))
  }

  return (
    <div
      data-slot="settings-split"
      data-resizing={resizing || undefined}
      className={cn(
        "flex flex-col gap-3 md:flex-row md:gap-0",
        resizing && "cursor-col-resize select-none",
        className
      )}
    >
      <div
        style={{ width: collapsed ? SETTINGS_NAV_ICON_WIDTH : width }}
        className={cn(
          "hidden shrink-0 md:block",
          // No width transition while dragging, or it lags behind the pointer.
          !resizing &&
            !reduceMotion &&
            "transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        )}
      >
        <SettingsNav
          label={label}
          items={items}
          renderItem={renderItem}
          collapsed={collapsed}
          linkComponent={linkComponent}
          glass={glass}
          disableMotion={disableMotionProp}
        />
      </div>
      <button
        type="button"
        data-slot="settings-split-handle"
        aria-label={text.resize}
        aria-expanded={!collapsed}
        title={text.resize}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          event.preventDefault()
          if (suppressClickRef.current) {
            suppressClickRef.current = false
            return
          }
          setCollapsed(!collapsed)
        }}
        data-resizing={resizing || undefined}
        // Same grip as Sidebar's resize handle: a resting bar that turns accent and grows on hover / drag
        className="group/handle hidden w-3 shrink-0 cursor-col-resize touch-none items-center justify-center outline-none md:flex"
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
      </button>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        <SettingsTabs
          label={label}
          items={items}
          renderItem={renderItem}
          linkComponent={linkComponent}
          glass={glass}
          disableMotion={disableMotionProp}
        />
        {children}
      </div>
    </div>
  )
}

/** Shared Liquid Glass sliding/refracting indicator for `SettingsNav` and `SettingsTabs`. */
function useSettingsIndicator({
  slot,
  itemSelector,
  items,
  activeKey,
  horizontal,
  glass,
  motion,
  scrub,
  swell,
  radius,
  layoutKey,
}: {
  slot: string
  itemSelector: string
  items: readonly SettingsNavItem[]
  activeKey: string | undefined
  horizontal: boolean
  glass: boolean
  motion: boolean
  scrub: boolean | "active-touch"
  swell: { padX: number; padY: number }
  radius?: number
  layoutKey?: unknown
}) {
  const hasLinks = items.some((item) => Boolean(item.href))
  const { listRef, isDragging, pointerHandlers, indicator, droplet } =
    useLiquidIndicator({
      slot,
      item: itemSelector,
      valueAttribute: "data-key",
      activeValue: activeKey,
      onSelect: (key, element) => {
        const target = items.find((item) => item.key === key)
        if (target?.href) element.click()
        else target?.onClick?.()
      },
      selectOn: hasLinks ? "release" : "move",
      horizontal,
      motion,
      lens: motion && glass,
      scrub: !motion || activeKey === undefined ? false : scrub,
      swell,
      radius,
      layoutKey,
    })

  // Suppress the browser's synthetic trailing click after a pointer drag ends.
  const dragged = React.useRef(false)
  const listProps = {
    "data-dragging": isDragging ? "true" : undefined,
    ...pointerHandlers,
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      dragged.current = false
      pointerHandlers.onPointerDown(event)
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
      dragged.current = isDragging
      pointerHandlers.onPointerUp(event)
    },
    onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
      if (!dragged.current || !event.nativeEvent.isTrusted) return
      dragged.current = false
      event.preventDefault()
      event.stopPropagation()
    },
  }

  return { listRef, isDragging, listProps, indicator, droplet }
}

/**
 * The left navigation list on a Liquid Glass panel; each row's content is
 * rendered via `renderItem(item, { layout: "nav", collapsed })`.
 */
function SettingsNav<T extends SettingsNavItem>({
  label,
  items,
  renderItem,
  collapsed,
  linkComponent: Link = "a",
  glass,
  disableMotion: disableMotionProp,
}: {
  label: string
  items: readonly T[]
  renderItem: (item: T, context: SettingsItemRenderContext) => React.ReactNode
  collapsed: boolean
  linkComponent?: LinkComponent
  glass?: boolean
  disableMotion?: boolean
}) {
  const { isGlass, opaque } = useGlassPanel(glass)
  const resolvedGlass = useInheritedGlass(glass)
  const onGlass = useOverGlass()
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const isMotionEnabled = !reduceMotion
  const activeKey = items.find((item) => item.active)?.key

  const { listRef, listProps, indicator, droplet } = useSettingsIndicator({
    slot: "settings-nav",
    itemSelector: '[data-slot="settings-nav-item"]',
    items,
    activeKey,
    horizontal: false,
    glass: resolvedGlass,
    motion: isMotionEnabled,
    scrub: true,
    swell: { padX: 7, padY: 6 },
    radius: 12,
    layoutKey: `${collapsed}-${resolvedGlass}`,
  })

  return (
    <nav
      aria-label={label}
      data-slot="settings-nav"
      data-collapsed={collapsed || undefined}
      className={cn(
        "relative isolate flex h-full flex-col rounded-[22px] p-2",
        isGlass
          ? // Same elevation as the floating glass Sidebar panel
            "bg-transparent shadow-[0_18px_46px_-10px_var(--liquid-panel-shadow),0_4px_14px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] dark:shadow-[0_22px_54px_-10px_rgba(0,0,0,0.64),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]"
          : // On another glass surface: a flat Over-Glass well, never glass on glass
            "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)]"
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? (
          <LiquidSurfaceBackdrop
            radius={22}
            bezel={20}
            size="large"
            className="z-0"
          />
        ) : null}
        <div
          ref={listRef}
          data-slot="settings-nav-list"
          data-surface={onGlass ? "over-glass" : undefined}
          className={cn(
            "group/settings-nav-list relative flex flex-1 flex-col gap-0.5 select-none",
            isMotionEnabled && "touch-pan-x"
          )}
          {...listProps}
        >
          {indicator}
          <OverGlass enabled={isGlass} opaque={opaque}>
            {items.map((item) => {
              const className = cn(
                "group/settings-item relative z-10 flex cursor-pointer items-center gap-3 rounded-[12px] px-2.5 py-2 text-start outline-none select-none",
                "transition-colors duration-150 not-data-active:hover:bg-black/[0.045] dark:not-data-active:hover:bg-white/[0.07]",
                "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
                "[&_svg]:pointer-events-none [&_svg]:shrink-0"
              )
              const body = renderItem(item, { layout: "nav", collapsed })
              const common = {
                draggable: false,
                "data-slot": "settings-nav-item",
                "data-key": item.key,
                "aria-current": item.active ? ("page" as const) : undefined,
                // While collapsed, expose `item.label` to screen readers and the tooltip.
                "aria-label": collapsed ? item.label : undefined,
                "data-active": item.active ? "" : undefined,
                className,
              }
              const control = item.href ? (
                <Link href={item.href} {...common}>
                  {body}
                </Link>
              ) : (
                <button type="button" onClick={item.onClick} {...common}>
                  {body}
                </button>
              )
              return collapsed && item.label ? (
                <Tooltip key={item.key}>
                  <TooltipTrigger render={control} />
                  <TooltipContent side="inline-end">{item.label}</TooltipContent>
                </Tooltip>
              ) : (
                <React.Fragment key={item.key}>{control}</React.Fragment>
              )
            })}
          </OverGlass>
          {droplet}
        </div>
      </LiquidOpaqueSurface>
    </nav>
  )
}

export interface SettingsTabsProps<
  T extends SettingsNavItem = SettingsNavItem,
> {
  label: string
  items: readonly T[]
  /** Renders the content of each tab (`layout: "tabs"`, `collapsed: false`). */
  renderItem: (item: T, context: SettingsItemRenderContext) => React.ReactNode
  linkComponent?: LinkComponent
  /** Liquid Glass track (same material as a glass `TabsList`); `false` renders it opaque. @default true */
  glass?: boolean
  /** Disables the liquid glass indicator animation and drag scrubbing. */
  disableMotion?: boolean
  className?: string
}

/**
 * Phone navigation (hidden from `md` up): an iOS 27 segmented capsule with the
 * same Liquid Glass sliding droplet indicator as `Tabs`. Labels never wrap;
 * they share the row when they fit (with drag-to-scrub), otherwise the strip
 * scrolls sideways (no scrollbar), keeping the current tab in view.
 * `SettingsSplit` renders it automatically; use it directly for a custom layout.
 */
export function SettingsTabs<T extends SettingsNavItem = SettingsNavItem>(
  props: SettingsTabsProps<T>
) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
      disableMotion={props.disableMotion}
    >
      <SettingsTabsImpl {...props} />
    </LiquidGlassConfig>
  )
}

function SettingsTabsImpl<T extends SettingsNavItem>({
  label,
  items,
  renderItem,
  linkComponent: Link = "a",
  glass: glassProp,
  disableMotion: disableMotionProp,
  className,
}: SettingsTabsProps<T>) {
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const isMotionEnabled = !reduceMotion
  const isGlassSurface = glass && !onGlass

  const navRef = React.useRef<HTMLElement>(null)
  const [overflowing, setOverflowing] = React.useState(false)
  const activeKey = items.find((item) => item.active)?.key

  const { listRef, isDragging, listProps, indicator, droplet } =
    useSettingsIndicator({
      slot: "settings-tabs",
      itemSelector: '[data-slot="settings-tab"]',
      items,
      activeKey,
      horizontal: true,
      glass,
      motion: isMotionEnabled,
      // When overflowing, mouse can scrub from anywhere; touch scrubs from the active pill and pans elsewhere.
      scrub: overflowing ? "active-touch" : true,
      swell: { padX: 11, padY: 9 },
      layoutKey: `${glass}-${overflowing}-${items.length}`,
    })

  React.useEffect(() => {
    const nav = navRef.current
    const list = listRef.current
    if (!nav || !list) return
    const update = () => {
      if (nav.clientWidth === 0) return
      setOverflowing(list.offsetWidth > nav.clientWidth + 1)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(nav)
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef])

  React.useEffect(() => {
    if (isDragging) return
    const nav = navRef.current
    const current = nav?.querySelector<HTMLElement>("[aria-current=page]")
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return
    // Scroll only the strip, never the page.
    nav.scrollTo({
      left: current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    })
    // The strip only becomes scrollable once `overflowing` is known, after the first run
  }, [activeKey, isDragging, overflowing, reduceMotion])

  return (
    // The glass layer lives on this wrapper: inside the scroller it would scroll away.
    <div
      data-slot="settings-tabs"
      data-glass={isGlassSurface ? "true" : undefined}
      data-surface={onGlass ? "over-glass" : undefined}
      className={cn(
        "relative isolate shrink-0 rounded-full md:hidden",
        onGlass
          ? "bg-(--liquid-fill-over-glass) text-neutral-800/75 dark:text-white/75"
          : glass
            ? "text-neutral-800/75 shadow-[0_10px_30px_-8px_var(--liquid-panel-shadow),0_2px_8px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-0.5px_0_rgba(255,255,255,0.5)] dark:text-white/75 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.48),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]"
            : "bg-white shadow-[0_10px_30px_-8px_var(--liquid-panel-shadow),0_2px_8px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.92)] dark:bg-[#1c1c1e] dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.48),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22)]",
        className
      )}
    >
      {isGlassSurface ? (
        <LiquidSurfaceBackdrop size="small" className="z-0" />
      ) : null}
      <nav
        ref={navRef}
        aria-label={label}
        className={cn(
          "relative",
          // Negative vertical margin + matching padding gives the swollen liquid droplet
          // room to expand past the track without being clipped by `overflow-x-auto`.
          overflowing
            ? "pointer-events-none -my-3 overflow-x-auto overscroll-x-contain rounded-[24px] py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            : "rounded-full"
        )}
      >
        <div
          ref={listRef}
          data-slot="settings-tabs-list"
          data-surface={onGlass ? "over-glass" : undefined}
          className={cn(
            "pointer-events-auto relative isolate flex min-w-full w-max items-center gap-1 p-1 select-none",
            !overflowing && isMotionEnabled && "touch-pan-y"
          )}
          {...listProps}
        >
          {indicator}
          <OverGlass enabled={isGlassSurface}>
            {items.map((item) => {
              const tabClassName = cn(
                "relative z-10 flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium whitespace-nowrap text-neutral-700 outline-none select-none",
                "transition-colors duration-200 hover:text-neutral-950 data-active:font-semibold data-active:text-neutral-950 dark:text-white/75 dark:hover:text-white dark:data-active:text-white",
                "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 focus-visible:ring-inset",
                "[&_svg]:pointer-events-none [&_svg]:shrink-0",
                // On an overflowing strip, keep the active pill scrubbing on touch while other pills pan the strip.
                overflowing && isMotionEnabled && "data-active:touch-pan-y"
              )
              const body = renderItem(item, {
                layout: "tabs",
                collapsed: false,
              })
              const common = {
                draggable: false,
                "data-slot": "settings-tab",
                "data-key": item.key,
                "data-active": item.active ? "" : undefined,
                "aria-current": item.active ? ("page" as const) : undefined,
                className: tabClassName,
              }
              return item.href ? (
                <Link key={item.key} href={item.href} {...common}>
                  {body}
                </Link>
              ) : (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  {...common}
                >
                  {body}
                </button>
              )
            })}
          </OverGlass>
          {droplet}
        </div>
      </nav>
    </div>
  )
}
