"use client"

import * as React from "react"
import { cn } from "cn"
import { MenuIcon } from "lucide-react"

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

import {
  AppBarDetached,
  registerAppBarHost,
  type AppBarAccessoryPlacement,
} from "./accessory"
import { APP_BAR_MESSAGES, type AppBarMessages } from "./messages"
import { BAR_SHADOW, useDesktopEntries } from "./shared"

export interface AppBarItem {
  href: string
  label: React.ReactNode
  /** Shown in the phone tab bar. */
  icon?: React.ReactNode
  /** Only on desktop (top bar) or only on phones (tab bar). Both by default. */
  show?: "desktop" | "mobile"
  /** Raises the icon out of the phone tab bar on an accent tile (the main action). */
  featured?: boolean
  /**
   * Phones: an ordinary tab that splits off when the bar is minimized, as a round icon button at
   * the end of the row (e.g. search), as in iOS 27. `"always"` sets it apart from the open bar too,
   * as in iOS 26. An ordinary link on desktop.
   */
  detached?: boolean | "always"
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
  /** Phone tab bar, e.g. `max-w-lg` to make it wider. */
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
 *
 * `--app-bar-minimized` (0 to 1) folds the phone tab bar into a round button for
 * the current page. It is one animated number that every size and place is
 * calculated from, so nothing can drift apart, and turning back halfway is
 * smooth. The tabs fold in the first part of it and the accessory comes down in
 * the last, into the room they have left. The space reserved at the end of the
 * page stays that of the open bar: changing it would move the page while it is
 * being scrolled.
 *
 * `--app-bar-ends` is the number of round buttons at the end of the row, for which the open bar and
 * the accessory make room. The accessory does so at the start of its way down, before it is level
 * with them. `--app-bar-splits` counts those that are part of the open bar, and only come out of it
 * as it folds: unseen, they are on top of their tab from the start, and go to the end of the row
 * while the bar draws back from under them. `--app-bar-side` is the room both take up in the
 * minimized row.
 *
 * An accessory with a title draws back towards the end, down to a round button with its icon, and
 * the title's own glass grows into the room it leaves. That starts out invisible at the size it ends
 * up with, not at none: glass that never outgrows its canvas needs no new one halfway.
 */
const APP_BAR_CSS = `
@property --app-bar-minimized{syntax:"<number>";inherits:true;initial-value:0}
@property --app-bar-ends{syntax:"<number>";inherits:true;initial-value:0}
:root{--app-bar-bottom:0px;--app-bar-accessory:0px;--app-bar-inset:max(12px,calc(env(safe-area-inset-bottom) - 10px))}
@media (max-width:767.98px){
:root:has([data-slot=app-bar-accessory]){--app-bar-accessory:60px}
:root:has([data-slot=app-bar-tab-bar]){--app-bar-bottom:calc(62px + 12px + var(--app-bar-accessory) + var(--app-bar-inset))}
body:has([data-slot=app-bar-tab-bar][data-reserve-space]){padding-top:env(safe-area-inset-top);padding-bottom:var(--app-bar-bottom)}
:root:has([data-open][data-swipe-direction=down],[data-open][data-slot=sheet-content][data-side=bottom]) [data-slot=app-bar-tab-bar]{translate:0 calc(100% + 24px + var(--app-bar-accessory))}
}
[data-slot=app-bar-dock]{--app-bar-open:calc(100cqw - var(--app-bar-ends)*70px);--app-bar-fold:min(1,var(--app-bar-minimized)*1.5);--app-bar-drop:max(0,(var(--app-bar-minimized) - 0.3)/0.7);--app-bar-side:calc((var(--app-bar-ends) + var(--app-bar-splits))*58px);--app-bar-yield:calc(min(1,var(--app-bar-drop)*1.5)*(100% - var(--app-bar-side) - 50px))}
[data-slot=app-bar-tabs]{width:calc(var(--app-bar-open) - var(--app-bar-fold)*(var(--app-bar-open) - 50px));height:calc(62px - var(--app-bar-fold)*12px)}
[data-slot=app-bar-row]{width:var(--app-bar-open);opacity:calc(1 - var(--app-bar-fold)*4)}
[data-slot=app-bar-expand]{opacity:calc(var(--app-bar-fold)*4);inset-inline-start:calc((1 - var(--app-bar-fold))*(var(--app-bar-from,25px) - 25px));translate:0 calc((1 - var(--app-bar-fold))*-13px)}
[data-slot=app-bar-detached]{width:calc(62px - var(--app-bar-fold)*12px);height:calc(62px - var(--app-bar-fold)*12px)}
[data-slot=app-bar-detached] :is([data-slot=app-bar-link],[data-slot=app-bar-tab])[data-active]{background:none;color:var(--liquid-blue)}
[data-slot=app-bar-accessory],[data-slot=app-bar-accessory-title]{inset-inline-start:calc(var(--app-bar-drop)*58px);bottom:calc((1 - var(--app-bar-drop))*72px)}
[data-slot=app-bar-accessory]{inset-inline-end:calc(min(1,var(--app-bar-drop)*3)*var(--app-bar-side))}
[data-slot=app-bar-accessory][data-splits]{inset-inline-start:var(--app-bar-yield)}
[data-slot=app-bar-accessory-title]{width:max(var(--app-bar-yield) - 8px - var(--app-bar-drop)*58px,(1 - var(--app-bar-drop)*10)*(100% - var(--app-bar-side) - 116px))}
[data-slot=app-bar-accessory-control]{mask-image:linear-gradient(to var(--app-bar-end),#000 38px,rgb(0 0 0/calc(1 - var(--app-bar-drop)*3)) 38px)}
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

/** Same label colors as `TabsTrigger`. */
const ITEM_TEXT =
  "text-neutral-600 hover:text-neutral-950 data-active:font-semibold data-active:text-neutral-950 dark:text-white/70 dark:hover:text-white dark:data-active:text-white"

const TAB_CELL = cn(
  "relative z-10 flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-[10px] leading-tight font-medium outline-none select-none [-webkit-touch-callout:none]",
  "transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ITEM_TEXT
)

/** Modified clicks open a new tab or window: this page stays. */
const opensElsewhere = (event: React.MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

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
        pathname={pathname}
        sentinelRef={sentinelRef}
        items={items.filter((item) => item.show !== "desktop")}
        lastCell={tabBarEnd}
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
              if (!opensElsewhere(event)) onNavigate(item.href)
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

/** How far the page scrolls down before the tab bar answers. */
const MINIMIZE_TRAVEL = 24

/**
 * Minimizes the tab bar when the page scrolls down. As in iOS it stays that way, on the way up and
 * on the next page too, until it is tapped or someone has scrolled back to the very top. Listens to
 * whichever element scrolls the bar's own page.
 */
function useMinimizeOnScroll(
  enabled: boolean,
  pathname: string | null | undefined,
  sentinelRef: React.RefObject<HTMLElement | null>,
  listRef: React.RefObject<HTMLElement | null>
) {
  const [minimized, setMinimized] = React.useState(false)
  const travel = React.useRef(0)
  const last = React.useRef<number | undefined>(undefined)

  // The router takes a new page to its top: nobody has scrolled there
  React.useLayoutEffect(() => {
    last.current = undefined
    travel.current = 0
  }, [pathname])

  React.useEffect(() => {
    if (!enabled) return
    last.current = undefined
    travel.current = 0
    const onScroll = ({ target }: Event) => {
      if (!(target instanceof Node) || !target.contains(sentinelRef.current)) return
      const scroller =
        target instanceof Element ? target : document.scrollingElement
      if (!scroller) return
      // Without the bounce past either end, which would read as turning back
      // (iOS shows more of the page than `clientHeight` once its toolbar is away)
      const height =
        target instanceof Element ? scroller.clientHeight : window.innerHeight
      const top = Math.max(
        0,
        Math.min(scroller.scrollTop, scroller.scrollHeight - height)
      )
      const delta = top - (last.current ?? top)
      last.current = top
      travel.current = delta < 0 ? 0 : travel.current + delta
      if (top === 0 && delta < 0) {
        setMinimized(false)
      } else if (
        travel.current > MINIMIZE_TRAVEL &&
        // Someone is moving through the links with the keyboard
        !listRef.current?.querySelector(":focus-visible")
      ) {
        setMinimized(true)
      }
    }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true })
      setMinimized(false)
    }
  }, [enabled, listRef, sentinelRef])

  const expand = React.useCallback(() => {
    travel.current = 0
    setMinimized(false)
  }, [])

  return [enabled && minimized, expand] as const
}

function TabBar({
  lastCell,
  reserveSpace,
  className,
  pathname,
  sentinelRef,
  items: allItems,
  ...navigation
}: NavigationProps & {
  lastCell?: React.ReactNode
  reserveSpace: boolean
  className?: string
  pathname: string | null | undefined
  sentinelRef: React.RefObject<HTMLElement | null>
}) {
  const reduceMotion = useLiquidReducedMotion()
  const t = useLiquidGlassTranslation("appBar", APP_BAR_MESSAGES)
  const items = allItems.filter((item) => item.detached !== "always")
  const splitting = items.filter((item) => item.detached)
  const apart = allItems.filter((item) => item.detached === "always")
  const props = { ...navigation, items }
  const { glass, active, current, linkComponent: Link, onNavigate } = props
  const desktopEntries = useDesktopEntries()
  const { listRef, listProps, children } = useNavigationIndicator(props, {
    swell: { padX: 12, padY: 12 },
    renderItem: (item) => (
      <TabContent icon={item.icon} label={item.label} featured={item.featured} />
    ),
    itemClassName: TAB_CELL,
  })

  const [center, setCenter] = React.useState<HTMLElement | null>(null)
  const [end, setEnd] = React.useState<HTMLElement | null>(null)
  const [accessories, setAccessories] = React.useState({ center: 0, end: 0 })
  const attach = React.useCallback((placement: AppBarAccessoryPlacement) => {
    const add = (count: number) =>
      setAccessories((counts) => ({ ...counts, [placement]: counts[placement] + count }))
    add(1)
    return () => add(-1)
  }, [])
  React.useEffect(() => {
    if (!center || !end) return
    return registerAppBarHost({
      slots: { center, end },
      glass,
      disableMotion: reduceMotion,
      attach,
    })
  }, [attach, center, end, glass, reduceMotion])

  const hasAccessory = accessories.center + accessories.end > 0
  const [minimized, expand] = useMinimizeOnScroll(
    hasAccessory,
    pathname,
    sentinelRef,
    listRef
  )

  // On the page of a detached item, the tabs keep the place they were left at
  const [shownTab, setShownTab] = React.useState(active)
  if (shownTab !== active && items.some((item) => item.href === active && !item.detached)) {
    setShownTab(active)
  }
  const tab = items.find((item) => item.href === shownTab && !item.detached)

  // Where the middle of a tab is in the open bar, for its icon to leave from and return to
  const cells = items.length + (lastCell ? 1 : 0)
  const middleOf = (item: AppBarItem, from: "start" | "end") => {
    const index = items.indexOf(item) + 0.5
    const share = (from === "start" ? index : cells - index) / cells
    return `6px + (var(--app-bar-open) - 12px) * ${share}`
  }

  const renderDetached = (item: AppBarItem) => (
    <Link
      href={item.href}
      draggable={false}
      data-slot="app-bar-link"
      data-href={item.href}
      data-active={item.href === active ? "" : undefined}
      aria-current={item.href === current ? "page" : undefined}
      className={TAB_CELL}
      onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
        if (!opensElsewhere(event)) onNavigate(item.href)
      }}
    >
      <TabContent icon={item.icon} label={item.label} />
    </Link>
  )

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
        data-slot="app-bar-dock"
        data-minimized={minimized ? "" : undefined}
        style={
          {
            "--app-bar-ends": apart.length + accessories.end,
            "--app-bar-splits": splitting.length,
          } as React.CSSProperties
        }
        className={cn(
          "group/app-bar @container relative h-[62px] w-full max-w-md [--app-bar-minimized:0] data-minimized:[--app-bar-minimized:1]",
          "[transition:--app-bar-minimized_550ms_cubic-bezier(0.32,0.72,0,1),--app-bar-ends_550ms_cubic-bezier(0.32,0.72,0,1)] motion-reduce:[transition:none]",
          reduceMotion && "[transition:none]",
          className
        )}
      >
        <div
          data-slot="app-bar-tabs"
          className={cn(
            "pointer-events-auto absolute start-0 bottom-0 isolate rounded-full",
            BAR_SHADOW
          )}
          {...liquidOpaqueSurfaceProps(!glass)}
        >
          <LiquidOpaqueSurface enabled={!glass}>
            <LiquidSurfaceBackdrop size="menu" radius="auto" />
            <OverGlass enabled opaque={!glass}>
              <div
                data-slot="app-bar-row"
                inert={minimized}
                // As wide as the open bar at all times, so the cells keep their places
                className="absolute start-0 bottom-0 flex h-[62px] items-center p-1.5"
              >
                <div
                  ref={listRef}
                  data-slot="app-bar-list"
                  // `grow` by cell count, so the cells match the ones after the list
                  style={{ flexGrow: items.length }}
                  className="relative isolate flex h-full min-w-0 basis-0 touch-pan-y items-center"
                  {...listProps}
                >
                  {children}
                </div>
                {lastCell ? (
                  // Remounted on the way to desktop, which closes whatever it opened
                  <div key={desktopEntries} className="flex h-full min-w-0 flex-1 basis-0">
                    {lastCell}
                  </div>
                ) : null}
              </div>
              {hasAccessory ? (
                <button
                  type="button"
                  data-slot="app-bar-expand"
                  aria-expanded={minimized ? false : undefined}
                  inert={!minimized}
                  style={
                    tab &&
                    ({
                      "--app-bar-from": `calc(${middleOf(tab, "start")})`,
                    } as React.CSSProperties)
                  }
                  className={cn(
                    "absolute bottom-0 grid size-[50px] cursor-pointer place-items-center rounded-full text-neutral-950 outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 dark:text-white",
                    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5"
                  )}
                  onClick={(event) => {
                    expand()
                    // From the keyboard: on to the links that have come back
                    if (event.detail === 0) {
                      requestAnimationFrame(() =>
                        listRef.current
                          ?.querySelector<HTMLElement>("[data-active], a")
                          ?.focus()
                      )
                    }
                  }}
                >
                  {tab?.icon ?? <MenuIcon />}
                  <span className="sr-only">{t.expand}</span>
                </button>
              ) : null}
            </OverGlass>
          </LiquidOpaqueSurface>
        </div>
        <div ref={setCenter} data-slot="app-bar-accessory-slot" className="contents" />
        <div className="absolute end-0 bottom-0 flex items-end gap-2">
          {splitting.map((item, index) => (
            <AppBarDetached
              key={item.href}
              splits
              glass={glass}
              disableMotion={reduceMotion}
              inert={!minimized}
              style={
                {
                  // (31px is the middle of a round button of the open bar's height)
                  "--app-bar-from": `calc(${middleOf(item, "end")} - ${31 + 70 * (splitting.length - 1 - index)}px)`,
                } as React.CSSProperties
              }
            >
              {renderDetached(item)}
            </AppBarDetached>
          ))}
          <div ref={setEnd} data-slot="app-bar-end-slot" className="contents" />
          {apart.map((item) => (
            <AppBarDetached key={item.href} glass={glass} disableMotion={reduceMotion}>
              {renderDetached(item)}
            </AppBarDetached>
          ))}
        </div>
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
      <span data-slot="app-bar-tab-label" className="max-w-full truncate">
        {label}
      </span>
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

/**
 * A tab bar cell that is not a link, for `tabBarEnd`: `<DropdownMenuTrigger render={<AppBarTab … />}>`.
 * In `<AppBarAccessory placement="end">` it is a round icon button.
 */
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
