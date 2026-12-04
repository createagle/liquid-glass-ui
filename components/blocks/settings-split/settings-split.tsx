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
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/** One navigation entry: a link when it has `href`, otherwise a button (in-page switch). */
export interface SettingsNavItem {
  key: string
  /** Name; also the screen-reader label and tooltip while collapsed. */
  title: string
  subtitle?: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
  /** Background of the iOS Settings-style icon tile, e.g. `bg-(--liquid-blue)` or `bg-linear-to-br from-sky-400 to-blue-600`. */
  tile: string
  active: boolean
  href?: string
  onClick?: () => void
  /** Small mark after the name (e.g. "Unsaved"); an orange dot while collapsed and on the phone tabs. */
  badge?: React.ReactNode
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

export interface SettingsSplitProps {
  /** Accessible name of the navigation. */
  label: string
  items: SettingsNavItem[]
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
export function SettingsSplit({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof SettingsSplitRoot> & LiquidGlassTextProps<SettingsSplitMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="settingsSplit"
      locale={locale}
      messages={messages}
    >
      <SettingsSplitRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function SettingsSplitRoot({
  label,
  items,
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
  messages: messagesProp,
  className,
  children,
}: SettingsSplitProps) {
  const reduceMotion = useLiquidReducedMotion()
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
          collapsed={collapsed}
          linkComponent={linkComponent}
          glass={glass}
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
          linkComponent={linkComponent}
          glass={glass}
        />
        {children}
      </div>
    </div>
  )
}

/**
 * The left list (iOS Settings: colored icon tile + name + description) on a
 * Liquid Glass panel; shows only the tiles while collapsed.
 */
function SettingsNav({
  label,
  items,
  collapsed,
  linkComponent: Link = "a",
  glass,
}: {
  label: string
  items: SettingsNavItem[]
  collapsed: boolean
  linkComponent?: LinkComponent
  glass?: boolean
}) {
  const { isGlass, opaque } = useGlassPanel(glass)

  return (
    <nav
      aria-label={label}
      data-slot="settings-nav"
      data-collapsed={collapsed || undefined}
      className={cn(
        "relative isolate flex h-full flex-col gap-0.5 rounded-[22px] p-2",
        isGlass
          ? // Same elevation as the floating glass Sidebar panel
            "bg-transparent shadow-[0_18px_46px_-10px_rgba(0,0,0,0.2),0_4px_14px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] dark:shadow-[0_22px_54px_-10px_rgba(0,0,0,0.64),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]"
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
          />
        ) : null}
        <OverGlass enabled={isGlass} opaque={opaque}>
          {items.map((item) => {
            const Icon = item.icon
            const className = cn(
              "group/settings-item flex items-center gap-3 rounded-[12px] px-2.5 py-2 text-start outline-none",
              "transition-colors duration-150 hover:bg-black/[0.045] active:bg-black/[0.07] dark:hover:bg-white/[0.07] dark:active:bg-white/[0.11]",
              "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
              // Active: same tint as an active Sidebar item
              item.active &&
                "bg-(--liquid-blue)/14 hover:bg-(--liquid-blue)/18 dark:bg-(--liquid-blue)/22 dark:hover:bg-(--liquid-blue)/26"
            )
            const body = (
              <>
                <span
                  className={cn(
                    "relative grid size-8 shrink-0 place-items-center rounded-[9px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_1px_2px_rgba(0,0,0,0.12)]",
                    item.tile
                  )}
                >
                  <Icon className="size-[17px]" />
                  {collapsed && item.badge ? (
                    <BadgeDot className="absolute -top-0.5 -end-0.5 ring-2 ring-background" />
                  ) : null}
                </span>
                <span
                  className={cn(
                    "flex min-w-0 flex-1 flex-col",
                    collapsed && "hidden"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate text-[14px] leading-5 font-medium text-foreground",
                        item.active && "font-semibold text-(--liquid-blue)"
                      )}
                    >
                      {item.title}
                    </span>
                    {item.badge}
                  </span>
                  {item.subtitle ? (
                    <span className="truncate text-[12px] leading-4 text-muted-foreground">
                      {item.subtitle}
                    </span>
                  ) : null}
                </span>
              </>
            )
            const common = {
              "aria-current": item.active ? ("page" as const) : undefined,
              // Only the tile is left while collapsed: the name goes to screen readers and the tooltip.
              "aria-label": collapsed ? item.title : undefined,
              "data-active": item.active || undefined,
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
            return collapsed ? (
              <Tooltip key={item.key}>
                <TooltipTrigger render={control} />
                <TooltipContent side="inline-end">{item.title}</TooltipContent>
              </Tooltip>
            ) : (
              <React.Fragment key={item.key}>{control}</React.Fragment>
            )
          })}
        </OverGlass>
      </LiquidOpaqueSurface>
    </nav>
  )
}

export interface SettingsTabsProps {
  label: string
  items: SettingsNavItem[]
  linkComponent?: LinkComponent
  /** Liquid Glass track (same material as a glass `TabsList`); `false` renders it opaque. @default true */
  glass?: boolean
  className?: string
}

/**
 * Phone navigation (hidden from `md` up): an iOS 27 segmented capsule. Labels
 * never wrap; they share the row when they fit, otherwise the strip scrolls
 * sideways (no scrollbar), keeping the current tab in view. `SettingsSplit`
 * renders it automatically; use it directly for a custom layout.
 */
export function SettingsTabs(props: React.ComponentProps<typeof SettingsTabsImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <SettingsTabsImpl {...props} />
    </LiquidGlassConfig>
  )
}

function SettingsTabsImpl({
  label,
  items,
  linkComponent: Link = "a",
  glass: glassProp,
  className,
}: SettingsTabsProps) {
  const glass = useInheritedGlass(glassProp)
  const navRef = React.useRef<HTMLElement>(null)
  const activeKey = items.find((item) => item.active)?.key

  React.useEffect(() => {
    const nav = navRef.current
    const current = nav?.querySelector<HTMLElement>("[aria-current=page]")
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return
    // Scroll only the strip, never the page.
    nav.scrollTo({
      left: current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2,
    })
  }, [activeKey])

  return (
    // The glass layer lives on this wrapper: inside the scroller it would scroll away.
    <div
      data-slot="settings-tabs"
      className={cn(
        "relative isolate shrink-0 rounded-full md:hidden",
        glass
          ? "text-(--lq-text) dark:text-white"
          : "bg-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.92)] dark:bg-[#1c1c1e] dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.48),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22)]",
        className
      )}
    >
      {glass ? <LiquidSurfaceBackdrop size="small" /> : null}
      <nav
        ref={navRef}
        aria-label={label}
        // relative: tabs' offsetLeft is measured from the strip.
        className="relative flex gap-1 overflow-x-auto overscroll-x-contain rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const tabClassName = cn(
            "flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium whitespace-nowrap text-foreground/70 outline-none",
            "transition-[background-color,color] duration-200 active:bg-black/[0.05] dark:active:bg-white/[0.08]",
            "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 focus-visible:ring-inset",
            // Same resting thumb as the segmented Tabs: constant, never fades with the glass tint
            item.active &&
              "bg-[rgba(120,120,128,0.16)] font-semibold text-foreground dark:bg-[rgba(120,120,128,0.32)]"
          )
          const body = (
            <>
              {item.title}
              {item.badge ? <BadgeDot /> : null}
            </>
          )
          const ariaCurrent = item.active ? ("page" as const) : undefined
          return item.href ? (
            <Link
              key={item.key}
              href={item.href}
              aria-current={ariaCurrent}
              className={tabClassName}
            >
              {body}
            </Link>
          ) : (
            <button
              key={item.key}
              type="button"
              aria-current={ariaCurrent}
              onClick={item.onClick}
              className={tabClassName}
            >
              {body}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function BadgeDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-full bg-[#ff8d28]", className)}
    />
  )
}
