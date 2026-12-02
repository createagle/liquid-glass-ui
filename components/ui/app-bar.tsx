"use client"

import * as React from "react"
import { cn } from "cn"

import {
  LiquidGlassComponentConfig,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import { useLiquidIndicator } from "@/components/ui/liquid-indicator"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"

export interface AppBarMessages {
  /** Accessible name of the navigation. */
  label: string
}

const APP_BAR_MESSAGES: Record<LiquidGlassLocale, AppBarMessages> = {
  en: { label: "Main navigation" },
  "zh-CN": { label: "主导航" },
  "zh-TW": { label: "主導覽" },
  ja: { label: "メインナビゲーション" },
  ko: { label: "기본 내비게이션" },
  es: { label: "Navegación principal" },
  fr: { label: "Navigation principale" },
  de: { label: "Hauptnavigation" },
  pt: { label: "Navegação principal" },
  ru: { label: "Основная навигация" },
  it: { label: "Navigazione principale" },
  ar: { label: "التنقل الرئيسي" },
}

export interface AppBarItem {
  href: string
  label: React.ReactNode
  /** Shown in the phone tab bar. */
  icon?: React.ReactNode
  /** Only on desktop (top bar) or only on phones (tab bar). Both by default. */
  show?: "desktop" | "mobile"
  /** Raises the icon out of the phone tab bar on an accent tile (the main action). */
  featured?: boolean
  /** Current only on this exact path, not on pages below it. */
  exact?: boolean
}

export type AppBarLinkComponent = React.ElementType<
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>

export interface AppBarProps {
  items: readonly AppBarItem[]
  /** Path of the current page (Next.js: `usePathname()`); picks the current item. */
  pathname: string | null | undefined
  /** Logo at the start of the desktop bar. */
  brand?: React.ReactNode
  /** Controls at the end of the desktop bar. */
  actions?: React.ReactNode
  /** Last cell of the phone tab bar, usually an `<AppBarTab>` that opens a menu. */
  tabBarEnd?: React.ReactNode
  /** Custom link component (e.g. Next.js `Link`). @default "a" */
  linkComponent?: AppBarLinkComponent
  /**
   * Phones: pads the end of `<body>` by the height of the tab bar, so the last
   * content scrolls clear of it. With `false`, put `pb-(--app-bar-bottom)` on
   * your footer or scroll container instead.
   * @default true
   */
  reserveSpace?: boolean
  /**
   * Liquid Glass bars; `false` renders them 100% opaque. Unset, it is inherited
   * from the global setting.
   * @default true
   */
  glass?: boolean
  /** Disables the indicator's springs, dragging and refraction. */
  disableMotion?: boolean
  /** Desktop bar container, e.g. `max-w-7xl` to line up with your content. */
  className?: string
  /** Phone tab bar capsule. */
  tabBarClassName?: string
}

/**
 * `--app-bar-bottom` is the space the phone tab bar covers at the bottom of the
 * screen, safe area included; `0px` on desktop or without an `AppBar`. Plain
 * CSS, so it is right on the first paint. Hoisted and de-duplicated by React 19.
 *
 * The bar also slides away under bottom drawers and sheets: they are
 * translucent, and it would show through.
 */
const APP_BAR_CSS = `
:root{--app-bar-bottom:0px;--app-bar-inset:max(12px,calc(env(safe-area-inset-bottom) - 10px))}
@media (max-width:767.98px){
:root:has([data-slot=app-bar-tab-bar]){--app-bar-bottom:calc(62px + 12px + var(--app-bar-inset))}
body:has([data-slot=app-bar-tab-bar][data-reserve-space]){padding-top:env(safe-area-inset-top);padding-bottom:var(--app-bar-bottom)}
:root:has([data-open][data-swipe-direction=down],[data-open][data-slot=sheet-content][data-side=bottom]) [data-slot=app-bar-tab-bar]{translate:0 calc(100% + 24px)}
}`

const BAR_SHADOW =
  "shadow-[0_12px_34px_-8px_rgba(0,0,0,0.14),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-0.5px_0_rgba(255,255,255,0.55)] dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.52),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]"

/** Same label colors as `TabsTrigger`. */
const ITEM_TEXT =
  "text-neutral-600 hover:text-neutral-950 data-active:font-semibold data-active:text-neutral-950 dark:text-white/70 dark:hover:text-white dark:data-active:text-white"

const TAB_CELL = cn(
  "relative z-10 flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-[10px] leading-tight font-medium outline-none select-none [-webkit-touch-callout:none]",
  "transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ITEM_TEXT
)

const toPath = (href: string) =>
  href.replace(/[?#].*$/, "").replace(/(.)\/+$/, "$1")

/** The item for `pathname`: the longest `href` that is the page itself or a page above it. */
function findCurrent(items: readonly AppBarItem[], pathname: string) {
  const path = toPath(pathname)
  return items
    .filter((item) => {
      const href = toPath(item.href)
      return (
        path === href ||
        (!item.exact && href !== "/" && path.startsWith(`${href}/`))
      )
    })
    .sort((a, b) => toPath(b.href).length - toPath(a.href).length)[0]?.href
}

/**
 * Site navigation that changes place with the viewport: a top bar on desktop
 * (full width at the top of the page, a floating glass capsule once scrolled),
 * a floating iOS 27 tab bar at the bottom on phones. One list of links feeds
 * both; the current one carries the same liquid indicator as `Tabs`.
 *
 * Render it as a direct child of the page's scroll content, before the content:
 * the top bar is sticky.
 */
function AppBar({
  locale,
  messages,
  ...props
}: AppBarProps & LiquidGlassTextProps<AppBarMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="appBar"
      locale={locale}
      messages={messages}
      glass={props.glass}
      disableMotion={props.disableMotion}
    >
      <AppBarRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function AppBarRoot({
  items,
  pathname,
  brand,
  actions,
  tabBarEnd,
  linkComponent = "a",
  reserveSpace = true,
  glass: glassProp,
  className,
  tabBarClassName,
}: AppBarProps) {
  const t = useLiquidGlassTranslation("appBar", APP_BAR_MESSAGES)
  const glass = useInheritedGlass(glassProp)
  const current = pathname ? findCurrent(items, pathname) : undefined
  const { sentinelRef, scrolled } = useScrolled()

  // The indicator moves as soon as a link is chosen, not when its page has
  // loaded; a navigation that never happens puts it back.
  const [pending, setPending] = React.useState<string | null>(null)
  const [shownPath, setShownPath] = React.useState(pathname)
  if (shownPath !== pathname) {
    setShownPath(pathname)
    setPending(null)
  }
  React.useEffect(() => {
    if (!pending) return
    const timeout = setTimeout(() => setPending(null), 5000)
    return () => clearTimeout(timeout)
  }, [pending])

  const navigation = {
    label: t.label,
    current,
    active: pending ?? current,
    glass,
    linkComponent,
    onNavigate: setPending,
  }

  return (
    <>
      <style href="liquid-glass-app-bar" precedence="default">
        {APP_BAR_CSS}
      </style>
      <div aria-hidden="true" className="pointer-events-none h-0 max-md:hidden">
        <div ref={sentinelRef} className="h-6 w-px" />
      </div>
      <header
        data-slot="app-bar"
        data-scrolled={scrolled ? "" : undefined}
        className={cn(
          "pointer-events-none sticky top-0 z-40 mx-auto w-full max-w-6xl px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 max-md:hidden md:px-6",
          className
        )}
      >
        <div
          className={cn(
            "pointer-events-auto relative isolate flex h-14 items-center gap-4 rounded-full transition-[padding,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            scrolled ? cn("ps-5 pe-2.5", BAR_SHADOW) : "px-0"
          )}
          {...liquidOpaqueSurfaceProps(!glass)}
        >
          <LiquidOpaqueSurface enabled={!glass}>
            <LiquidSurfaceBackdrop
              size="menu"
              radius={28}
              className={cn(
                "transition-opacity duration-300 motion-reduce:transition-none",
                !scrolled && "opacity-0"
              )}
            />
            <OverGlass enabled opaque={!glass}>
              {brand ? <div className="flex shrink-0">{brand}</div> : null}
              <TopNavigation
                {...navigation}
                items={items.filter((item) => item.show !== "mobile")}
              />
              {actions ? (
                <div className="flex shrink-0 items-center gap-2">{actions}</div>
              ) : null}
            </OverGlass>
          </LiquidOpaqueSurface>
        </div>
      </header>
      <TabBar
        {...navigation}
        items={items.filter((item) => item.show !== "desktop")}
        end={tabBarEnd}
        reserveSpace={reserveSpace}
        className={tabBarClassName}
      />
    </>
  )
}

/**
 * Whether the page has scrolled past the sentinel at the bar's resting place.
 * An observer rather than `scrollY`: works in any scroll container, and only
 * fires when the answer changes.
 */
function useScrolled() {
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = React.useState(false)
  React.useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting)
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])
  return { sentinelRef, scrolled }
}

interface NavigationProps {
  label: string
  items: readonly AppBarItem[]
  /** The page being shown. */
  current: string | undefined
  /** Where the indicator is: the current page, or the one being opened. */
  active: string | undefined
  glass: boolean
  linkComponent: AppBarLinkComponent
  onNavigate: (href: string) => void
}

/** Indicator and link behavior shared by both bars. */
function useNavigationIndicator(
  { items, active, glass, current, linkComponent: Link, onNavigate }: NavigationProps,
  {
    swell,
    scrub = true,
    renderItem,
    itemClassName,
  }: {
    swell: { padX: number; padY: number }
    scrub?: boolean
    renderItem: (item: AppBarItem) => React.ReactNode
    itemClassName: string
  }
) {
  const motion = !useLiquidReducedMotion()
  const activeHref = items.some((item) => item.href === active) ? active : undefined
  const { listRef, isDragging, pointerHandlers, indicator, droplet } =
    useLiquidIndicator({
      slot: "app-bar",
      item: '[data-slot="app-bar-link"]',
      valueAttribute: "data-href",
      activeValue: activeHref,
      // Through the link itself, so any router's link component navigates its own way
      onSelect: (_href, element) => element.click(),
      selectOn: "release",
      motion,
      lens: motion && glass,
      scrub: motion && scrub && activeHref !== undefined,
      swell,
    })
  // The click that ends a drag is not a tap on whatever link it lands on.
  const dragged = React.useRef(false)

  return {
    listRef,
    listProps: {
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
    },
    children: (
      <>
        {indicator}
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            draggable={false}
            data-slot="app-bar-link"
            data-href={item.href}
            data-active={item.href === activeHref ? "" : undefined}
            aria-current={item.href === current ? "page" : undefined}
            className={itemClassName}
            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
              // Modified clicks open a new tab or window: this page stays.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                return
              onNavigate(item.href)
            }}
          >
            {renderItem(item)}
          </Link>
        ))}
        {droplet}
      </>
    ),
  }
}

function TopNavigation(props: NavigationProps) {
  const navRef = React.useRef<HTMLElement>(null)
  // Too many links for the width: the row scrolls, and dragging means scrolling.
  const [overflowing, setOverflowing] = React.useState(false)
  const { listRef, listProps, children } = useNavigationIndicator(props, {
    swell: { padX: 11, padY: 9 },
    scrub: !overflowing,
    renderItem: (item) => item.label,
    itemClassName: cn(
      "relative z-10 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[14px] font-medium whitespace-nowrap outline-none select-none",
      "transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40",
      ITEM_TEXT
    ),
  })

  React.useEffect(() => {
    const nav = navRef.current
    const list = listRef.current
    if (!nav || !list) return
    const observer = new ResizeObserver(() =>
      setOverflowing(list.offsetWidth > nav.clientWidth)
    )
    observer.observe(nav)
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef])

  return (
    <nav
      ref={navRef}
      aria-label={props.label}
      className={cn(
        "min-w-0 flex-1",
        overflowing && "overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
      )}
    >
      <div
        ref={listRef}
        data-slot="app-bar-list"
        className={cn(
          "relative isolate flex w-max items-center gap-1",
          !overflowing && "touch-pan-y"
        )}
        {...listProps}
      >
        {children}
      </div>
    </nav>
  )
}

function TabBar({
  end,
  reserveSpace,
  className,
  ...props
}: NavigationProps & {
  end?: React.ReactNode
  reserveSpace: boolean
  className?: string
}) {
  const { glass } = props
  const { listRef, listProps, children } = useNavigationIndicator(props, {
    swell: { padX: 12, padY: 12 },
    renderItem: (item) => (
      <TabContent icon={item.icon} label={item.label} featured={item.featured} />
    ),
    itemClassName: TAB_CELL,
  })

  return (
    <nav
      data-slot="app-bar-tab-bar"
      data-reserve-space={reserveSpace ? "" : undefined}
      aria-label={props.label}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-(--app-bar-inset) transition-[translate] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden"
    >
      <div
        className={cn(
          "pointer-events-auto relative isolate flex h-[62px] w-full max-w-md items-center rounded-full p-1.5",
          BAR_SHADOW,
          className
        )}
        {...liquidOpaqueSurfaceProps(!glass)}
      >
        <LiquidOpaqueSurface enabled={!glass}>
          <LiquidSurfaceBackdrop size="menu" radius={31} />
          <OverGlass enabled opaque={!glass}>
            <div
              ref={listRef}
              data-slot="app-bar-list"
              // `grow` by cell count, so the cells match the ones after the list
              style={{ flexGrow: props.items.length }}
              className="relative isolate flex h-full min-w-0 basis-0 touch-pan-y items-center"
              {...listProps}
            >
              {children}
            </div>
            {end ? (
              <div className="flex h-full min-w-0 flex-1 basis-0">{end}</div>
            ) : null}
          </OverGlass>
        </LiquidOpaqueSurface>
      </div>
    </nav>
  )
}

function TabContent({
  icon,
  label,
  featured,
}: Pick<AppBarItem, "icon" | "label" | "featured">) {
  return (
    <>
      {featured ? (
        // Rises out of the bar by as much as the tile is taller than a plain icon
        <span className="-mt-5 grid h-10 w-[52px] shrink-0 place-items-center rounded-[16px] bg-(--apple-blue) bg-linear-to-b from-white/22 to-transparent text-white shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--apple-blue)_60%,transparent),inset_0_1px_0_rgba(255,255,255,0.35)] [&_svg:not([class*='size-'])]:size-6">
          {icon}
        </span>
      ) : (
        icon
      )}
      <span className="max-w-full truncate">{label}</span>
    </>
  )
}

export interface AppBarTabProps
  extends Omit<React.ComponentProps<"button">, "children"> {
  icon: React.ReactNode
  label: React.ReactNode
  /** Draws the cell as selected, e.g. on the account pages its menu leads to. */
  active?: boolean
}

/** A tab bar cell that is not a link, for `tabBarEnd`: `<DropdownMenuTrigger render={<AppBarTab … />}>`. */
function AppBarTab({ icon, label, active, className, ...props }: AppBarTabProps) {
  return (
    <button
      type="button"
      data-slot="app-bar-tab"
      data-active={active ? "" : undefined}
      className={cn(
        TAB_CELL,
        "data-active:bg-[rgba(120,120,128,0.16)] dark:data-active:bg-[rgba(120,120,128,0.32)]",
        className
      )}
      {...props}
    >
      <TabContent icon={icon} label={label} />
    </button>
  )
}

export { AppBar, AppBarTab }
