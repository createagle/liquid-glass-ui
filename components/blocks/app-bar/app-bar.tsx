"use client"

import * as React from "react"
import { cn } from "cn"

import {
  LiquidGlassComponentConfig,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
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

import { APP_BAR_MESSAGES, type AppBarMessages } from "./messages"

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
 *
 * `--app-bar-scrolled` (0 / 1) turns the desktop bar into a capsule. The
 * scroll-state query needs no JavaScript, so a page restored to a scrolled
 * position has its capsule before hydration; `data-scrolled` covers the other
 * browsers.
 *
 * iOS scrolls on while the page's own thread is busy, and at the start of a fast
 * scroll it is: the links would lie on the page without their capsule until it is
 * done. There the scroll itself drives the same changes, which needs no thread.
 */
const APP_BAR_CSS = `
:root{--app-bar-bottom:0px;--app-bar-inset:max(12px,calc(env(safe-area-inset-bottom) - 10px))}
@media (max-width:767.98px){
:root:has([data-slot=app-bar-tab-bar]){--app-bar-bottom:calc(62px + 12px + var(--app-bar-inset))}
body:has([data-slot=app-bar-tab-bar][data-reserve-space]){padding-top:env(safe-area-inset-top);padding-bottom:var(--app-bar-bottom)}
:root:has([data-open][data-swipe-direction=down],[data-open][data-slot=sheet-content][data-side=bottom]) [data-slot=app-bar-tab-bar]{translate:0 calc(100% + 24px)}
}
[data-slot=app-bar]{container-type:scroll-state}
[data-slot=app-bar]>*{--app-bar-scrolled:0}
[data-slot=app-bar][data-scrolled]>*{--app-bar-scrolled:1}
@container scroll-state(stuck:top){[data-slot=app-bar]>*{--app-bar-scrolled:1}}
@supports (-webkit-touch-callout:none) and (animation-timeline:scroll()){
@media (prefers-reduced-motion:no-preference){
[data-app-bar-scroll]{animation:app-bar-fade linear both;animation-timeline:scroll();animation-range:0px 56px}
[data-app-bar-scroll=inset]{animation-name:app-bar-inset}
}
}
@keyframes app-bar-fade{from{opacity:0}to{opacity:1}}
@keyframes app-bar-inset{from{translate:0}to{translate:var(--app-bar-shift)}}`

/**
 * Everything that changes with `--app-bar-scrolled` shares one timing and only
 * touches `opacity` / `translate`: no layout per frame, and the browser can run
 * it off the main thread.
 */
const BAR_TIMING =
  "duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"

const BAR_FADE = cn("opacity-(--app-bar-scrolled) transition-opacity", BAR_TIMING)

/** Content moves in from the capsule's round ends. */
const BAR_INSET_START = cn(
  "translate-x-[calc(var(--app-bar-scrolled)*var(--app-bar-shift))] transition-[translate] [--app-bar-shift:20px] rtl:[--app-bar-shift:-20px]",
  BAR_TIMING
)
const BAR_INSET_END = cn(
  "translate-x-[calc(var(--app-bar-scrolled)*var(--app-bar-shift))] transition-[translate] [--app-bar-shift:-10px] rtl:[--app-bar-shift:10px]",
  BAR_TIMING
)

/**
 * When the page bounces at its end, iOS takes a sticky bar to be above the screen and lets go of
 * everything painted on it: for a moment there is only an empty capsule. What reaches down into the
 * screen is kept, so each part of the bar has an invisible tail, longer than the bounce goes.
 */
const BAR_KEEP =
  "supports-[-webkit-touch-callout:none]:after:pointer-events-none supports-[-webkit-touch-callout:none]:after:absolute supports-[-webkit-touch-callout:none]:after:start-0 supports-[-webkit-touch-callout:none]:after:top-full supports-[-webkit-touch-callout:none]:after:h-[min(320px,40dvh)] supports-[-webkit-touch-callout:none]:after:w-px"

const BAR_SHADOW =
  "shadow-[0_12px_34px_-8px_rgba(0,0,0,0.14),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-0.5px_0_rgba(255,255,255,0.55)] dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.52),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]"

/** Same label colors as `TabsTrigger`. */
const ITEM_TEXT =
  "text-neutral-600 hover:text-neutral-950 data-active:font-semibold data-active:text-neutral-950 dark:text-white/70 dark:hover:text-white dark:data-active:text-white"

const TAB_CELL = cn(
  "relative z-10 flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-[10px] leading-tight font-medium outline-none select-none [-webkit-touch-callout:none]",
  "transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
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
  const reduceMotion = useLiquidReducedMotion()
  const t = useLiquidGlassTranslation("appBar", APP_BAR_MESSAGES)
  const glass = useInheritedGlass(glassProp)
  const current = pathname ? findCurrent(items, pathname) : undefined
  const { sentinelRef, headerRef } = useScrolledAttribute()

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
        <div ref={sentinelRef} className="h-1 w-px" />
      </div>
      <header
        ref={headerRef}
        data-slot="app-bar"
        className={cn(
          "pointer-events-none sticky top-0 z-40 mx-auto w-full max-w-6xl px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 max-md:hidden md:px-6",
          className
        )}
      >
        <div
          className="pointer-events-auto relative isolate flex h-14 items-center gap-4 rounded-full"
          {...liquidOpaqueSurfaceProps(!glass)}
        >
          <LiquidOpaqueSurface enabled={!glass}>
            <div
              aria-hidden="true"
              data-app-bar-scroll={reduceMotion ? undefined : "fade"}
              className={cn(
                "pointer-events-none absolute inset-0 -z-10 rounded-[inherit]",
                BAR_KEEP,
                BAR_SHADOW,
                BAR_FADE,
                reduceMotion && "transition-none"
              )}
            />
            <LiquidSurfaceBackdrop
              size="menu"
              radius={28}
              data-app-bar-scroll={reduceMotion ? undefined : "fade"}
              className={cn(BAR_FADE, reduceMotion && "transition-none")}
            />
            <OverGlass enabled opaque={!glass}>
              {brand ? (
                <div
                  data-app-bar-scroll={reduceMotion ? undefined : "inset"}
                  className={cn("relative flex shrink-0", BAR_KEEP, BAR_INSET_START, reduceMotion && "transition-none")}
                >
                  {brand}
                </div>
              ) : null}
              <TopNavigation
                {...navigation}
                items={items.filter((item) => item.show !== "mobile")}
              />
              {actions ? (
                <div
                  data-app-bar-scroll={reduceMotion ? undefined : "inset"}
                  className={cn("relative flex shrink-0 items-center gap-2", BAR_KEEP, BAR_INSET_END, reduceMotion && "transition-none")}
                >
                  {actions}
                </div>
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
 * Keeps `data-scrolled` on the bar while the page is scrolled past its resting
 * place. An observer rather than `scrollY`: works in any scroll container, and
 * only fires when the answer changes. It reports after the frame has been drawn,
 * though, so a scroll is looked at by itself too: at the start of a fast one the
 * links would lie on the page without their capsule. Written straight to the
 * element, so the capsule does not wait for the whole bar to render again.
 */
function useScrolledAttribute() {
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  const headerRef = React.useRef<HTMLElement>(null)
  React.useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver((entries) =>
      headerRef.current?.toggleAttribute(
        "data-scrolled",
        !entries[entries.length - 1].isIntersecting
      )
    )
    observer.observe(sentinel)
    const onScroll = ({ target }: Event) => {
      if (!(target instanceof Node) || !target.contains(sentinel)) return
      const top = target instanceof Element ? target.getBoundingClientRect().top : 0
      headerRef.current?.toggleAttribute("data-scrolled", sentinel.getBoundingClientRect().bottom <= top)
    }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      observer.disconnect()
      document.removeEventListener("scroll", onScroll, { capture: true })
    }
  }, [])
  return { sentinelRef, headerRef }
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
  const reduceMotion = useLiquidReducedMotion()
  const navRef = React.useRef<HTMLElement>(null)
  // Too many links for the width: the row scrolls, and dragging means scrolling.
  const [overflowing, setOverflowing] = React.useState(false)
  const { listRef, listProps, children } = useNavigationIndicator(props, {
    swell: { padX: 11, padY: 9 },
    scrub: !overflowing,
    renderItem: (item) => item.label,
    itemClassName: cn(
      "relative z-10 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[14px] font-medium whitespace-nowrap outline-none select-none",
      "transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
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
      data-app-bar-scroll={reduceMotion ? undefined : "inset"}
      className={cn(
        // The end margin is the room both insets take up once scrolled
        "relative me-[30px] min-w-0 flex-1",
        BAR_INSET_START,
        reduceMotion && "transition-none",
        overflowing
          ? "overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
          : BAR_KEEP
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

/**
 * Counts how often the window has grown out of the phone layout. CSS hides the
 * tab bar then, but not a drawer or menu opened from it: those are portaled to
 * `<body>` and would stay open without their trigger.
 */
function useDesktopEntries() {
  const [entries, setEntries] = React.useState(0)

  React.useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)")
    const onChange = () => {
      if (desktop.matches) setEntries((count) => count + 1)
    }
    desktop.addEventListener("change", onChange)
    return () => desktop.removeEventListener("change", onChange)
  }, [])

  return entries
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
  const reduceMotion = useLiquidReducedMotion()
  const { glass } = props
  const desktopEntries = useDesktopEntries()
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
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-(--app-bar-inset) transition-[translate] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden",
        reduceMotion && "transition-none"
      )}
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
              // Remounted on the way to desktop, which closes whatever it opened
              <div key={desktopEntries} className="flex h-full min-w-0 flex-1 basis-0">
                {end}
              </div>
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
        <span className="-mt-5 grid h-10 w-[52px] shrink-0 place-items-center rounded-[16px] bg-(--liquid-blue) bg-linear-to-b from-white/22 to-transparent text-white shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--liquid-blue)_60%,transparent),inset_0_1px_0_rgba(255,255,255,0.35)] [&_svg:not([class*='size-'])]:size-6">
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
