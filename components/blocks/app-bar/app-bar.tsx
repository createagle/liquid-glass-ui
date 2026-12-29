"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronRightIcon, MenuIcon } from "lucide-react"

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
  AppBarInlineButton,
  AppBarJoint,
  PLACEMENTS,
  registerAppBarHost,
  type AppBarAccessoryPlacement,
} from "./accessory"
import { AppBarPart, useKept, type Kept } from "./action"
import { APP_BAR_MESSAGES, type AppBarMessages } from "./messages"
import {
  BAR_FADE,
  BAR_INSET_END,
  BAR_INSET_START,
  BAR_KEEP,
  BAR_SHADOW,
  reserveCss,
  useDesktopEntries,
} from "./shared"

export interface AppBarItem {
  href: string
  label: React.ReactNode
  /** Shown in the phone tab bar, and in the minimized desktop bar for a `detached` item. */
  icon?: React.ReactNode
  /** Only on desktop (top bar) or only on phones (tab bar). Both by default. */
  show?: "desktop" | "mobile"
  /** Raises the icon out of the phone tab bar on an accent tile (the main action). */
  featured?: boolean
  /**
   * Phones: an ordinary tab that splits off when the bar is minimized, as a round icon button at
   * the end of the row (e.g. search), as in iOS 27. `"always"` sets it apart from the open bar too,
   * as in iOS 26. On desktop an ordinary link, which joins the `actions` when the bar is minimized:
   * its icon, or its label without one. A page can decide otherwise, see `useAppBarActions`.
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
  /**
   * Controls at the end of the desktop bar. They stay when it is minimized; wrap one in an
   * `<AppBarAction>` to have it only in the open bar, only in the minimized one, or as the page
   * says.
   */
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
 *
 * The desktop bar is the same upside down: the accessory hangs below it, and the header is taller by
 * as much from the first paint on (`app-bar-accessory-mark` is in the page of the server already).
 * First the glass of the bar draws back to the logo and the current link, off the `actions`, which
 * have their own by then. Only after that does the accessory come up between the two, so they never
 * run into each other: `--app-bar-fold` slows down into its end (from `--app-bar-early`) and
 * `--app-bar-drop` starts slowly (from `--app-bar-late`). Both ends are as wide as their content, so `useBarWidths` measures them:
 * `--app-bar-lead` is the width of the minimized bar, `--app-bar-tail` that of the minimized actions
 * with the gap before them. `--app-bar-place` and `--app-bar-middle` are where the accessory ends up
 * and how wide: in the center of the bar, unless one of the ends is in the way. When one is, the
 * accessory gets clear of it at the start of its way up (`--app-bar-near`).
 *
 * Two accessories (`center-start`, `center-end`) are at the two sides at first. They come together
 * while the bar draws back (`--app-bar-meet`), and as they touch, the glass of each gives way to one
 * behind both (`--app-bar-joined`), which then goes the way of a single one. `--app-bar-share` is how
 * many there are: one without the other has the middle to itself.
 *
 * An `AppBarPart` is as wide as its content (`--app-bar-action`) times how much of it is there: that
 * goes from `--app-bar-in-open` to `--app-bar-in-minimized` with the bar, and the latter has a
 * transition of its own, for a page that chooses differently from the one before. At no width it takes
 * back the gap beside it, too. `--app-bar-change` is what the actions lose in all,
 * given back as a margin: the links keep their room. The glass of the actions is as wide as it will
 * be for as long as it is invisible, for the same reason as that of the title, and never narrower
 * than a round button.
 */
const APP_BAR_CSS = `
@property --app-bar-minimized{syntax:"<number>";inherits:true;initial-value:0}
@property --app-bar-ends{syntax:"<number>";inherits:true;initial-value:0}
@property --app-bar-splits{syntax:"<number>";inherits:true;initial-value:0}
@property --app-bar-tail{syntax:"<length>";inherits:true;initial-value:0px}
@property --app-bar-change{syntax:"<length>";inherits:true;initial-value:0px}
@property --app-bar-tailed{syntax:"<number>";inherits:true;initial-value:0}
@property --app-bar-in-minimized{syntax:"<number>";inherits:false;initial-value:0}
:root{--app-bar-bottom:0px;--app-bar-accessory:0px;--app-bar-inset:max(12px,calc(env(safe-area-inset-bottom) - 10px))}
@media (max-width:767.98px){
:root:has([data-slot=app-bar-tab-bar]){--app-bar-bottom:calc(62px + 12px + var(--app-bar-accessory) + var(--app-bar-inset))}
body:has([data-slot=app-bar-tab-bar][data-reserve-space]){padding-top:env(safe-area-inset-top);padding-bottom:var(--app-bar-bottom)}
:root:has([data-open][data-swipe-direction=down],[data-open][data-slot=sheet-content][data-side=bottom]) [data-slot=app-bar-tab-bar]{translate:0 calc(100% + 24px + var(--app-bar-accessory))}
}
${reserveCss("[data-slot=app-bar-accessory-mark]:not([data-media])")}
[data-slot=app-bar-dock],[data-slot=app-bar-surface]{--app-bar-joined:calc((var(--app-bar-share) - 1)*max(0,min(1,(var(--app-bar-meet) - 0.9)*10)))}
[data-slot=app-bar-dock]{--app-bar-open:calc(100cqw - var(--app-bar-ends)*70px);--app-bar-fold:min(1,var(--app-bar-minimized)*1.5);--app-bar-meet:var(--app-bar-fold);--app-bar-drop:max(0,(var(--app-bar-minimized) - 0.3)/0.7);--app-bar-side:calc((var(--app-bar-ends) + var(--app-bar-splits))*58px);--app-bar-yield:calc(min(1,var(--app-bar-drop)*1.5)*(100% - var(--app-bar-side) - 50px))}
[data-slot=app-bar-tabs]{width:calc(var(--app-bar-open) - var(--app-bar-fold)*(var(--app-bar-open) - 50px));height:calc(62px - var(--app-bar-fold)*12px)}
[data-slot=app-bar-row]{width:var(--app-bar-open);opacity:calc(1 - var(--app-bar-fold)*4)}
[data-slot=app-bar-expand]{opacity:calc(var(--app-bar-fold)*4)}
[data-slot=app-bar-tabs] [data-slot=app-bar-expand]{inset-inline-start:calc((1 - var(--app-bar-fold))*(var(--app-bar-from,25px) - 25px));translate:0 calc((1 - var(--app-bar-fold))*-13px)}
[data-slot=app-bar-dock] [data-slot=app-bar-detached]{width:calc(62px - var(--app-bar-fold)*12px);height:calc(62px - var(--app-bar-fold)*12px)}
[data-slot=app-bar-detached] :is([data-slot=app-bar-link],[data-slot=app-bar-tab])[data-active]{background:none;color:var(--liquid-blue)}
[data-slot=app-bar-dock] :is([data-slot=app-bar-accessory],[data-slot=app-bar-accessory-title],[data-slot=app-bar-joint]){inset-inline-start:calc(var(--app-bar-drop)*58px);bottom:calc((1 - var(--app-bar-drop))*72px)}
[data-slot=app-bar-dock] :is([data-slot=app-bar-accessory],[data-slot=app-bar-joint]){inset-inline-end:calc(min(1,var(--app-bar-drop)*3)*var(--app-bar-side))}
[data-slot=app-bar-dock] [data-half]{width:calc((100% - var(--app-bar-drop)*58px - min(1,var(--app-bar-drop)*3)*var(--app-bar-side) - (var(--app-bar-share) - 1)*(1 - var(--app-bar-meet))*8px)/var(--app-bar-share))}
[data-slot=app-bar-dock] [data-half=start]{inset-inline-end:auto}
[data-slot=app-bar-dock] [data-half=end]{inset-inline-start:auto}
[data-slot=app-bar-dock] [data-slot=app-bar-accessory][data-splits]{inset-inline-start:var(--app-bar-yield)}
[data-slot=app-bar-dock] [data-slot=app-bar-accessory-title]{width:max(var(--app-bar-yield) - 8px - var(--app-bar-drop)*58px,(1 - var(--app-bar-drop)*10)*(100% - var(--app-bar-side) - 116px))}
[data-slot=app-bar-accessory-control]{mask-image:linear-gradient(to var(--app-bar-end),#000 38px,rgb(0 0 0/calc(1 - var(--app-bar-drop)*3)) 38px)}
[data-slot=app-bar-surface]{--app-bar-early:min(1,var(--app-bar-minimized)*1.7);--app-bar-late:max(0,(var(--app-bar-minimized) - 0.3)/0.7);--app-bar-fold:calc(var(--app-bar-early)*(2 - var(--app-bar-early)));--app-bar-drop:calc(var(--app-bar-late)*var(--app-bar-late)*(2 - var(--app-bar-late)));--app-bar-room:var(--app-bar-tail);--app-bar-rest:min(448px,100%);--app-bar-middle:max(160px,min(448px,100% - var(--app-bar-lead) - 8px - var(--app-bar-room)));--app-bar-place:max(var(--app-bar-lead) + 8px,min((100% - var(--app-bar-middle))/2,100% - var(--app-bar-room) - var(--app-bar-middle)));--app-bar-near:min(1,var(--app-bar-drop)*5);--app-bar-meet:max(var(--app-bar-near),var(--app-bar-early)*var(--app-bar-early)*(3 - 2*var(--app-bar-early)));--app-bar-half:min(224px,50% - 4px);--app-bar-home:calc((100% - var(--app-bar-rest))/2);--app-bar-from-rest:calc(var(--app-bar-home) + var(--app-bar-near)*(var(--app-bar-place) - var(--app-bar-home)));--app-bar-yield:max(var(--app-bar-from-rest),var(--app-bar-home) + var(--app-bar-drop)*(100% - var(--app-bar-tail) - 50px - var(--app-bar-home)));--app-bar-title:max(0px,min(var(--app-bar-middle),var(--app-bar-yield) - 8px - var(--app-bar-from-rest)),(1 - var(--app-bar-drop)*10)*var(--app-bar-middle))}
[data-slot=app-bar-surface]:has([data-slot=app-bar-accessory][data-splits]){--app-bar-room:calc(var(--app-bar-tail) + 58px)}
[data-slot=app-bar-surface]>[data-app-bar-body]{inset-inline-end:calc(var(--app-bar-fold)*(100% - var(--app-bar-lead,0px)));inset-block:calc(var(--app-bar-fold)*3px)}
[data-slot=app-bar-surface] [data-slot=app-bar-list]{opacity:calc(1 - var(--app-bar-fold)*4);inset-inline-start:calc(var(--app-bar-fold)*var(--app-bar-link,0px)*-1)}
[data-slot=app-bar-surface] [data-slot=app-bar-expand]{inset-inline-start:calc((1 - var(--app-bar-fold))*var(--app-bar-link,0px) - var(--app-bar-fold)*var(--app-bar-tuck,0px))}
[data-slot=app-bar-surface] [data-slot=app-bar-tail]{inset-inline-end:calc(var(--app-bar-fold)*-1px);margin-inline-start:calc(var(--app-bar-fold)*var(--app-bar-change,0px))}
[data-app-bar-actions-glass]{inset-block:calc((100% - 50px)/2);inset-inline:min(-9px,100% + 17px - (1 - var(--app-bar-fold)*33)*var(--app-bar-tail),100% + 9px - min(50px,var(--app-bar-tail) - 8px)) -9px;opacity:calc((var(--app-bar-fold) - 0.03)*20*var(--app-bar-tailed))}
[data-slot=app-bar-action]{--app-bar-in-open:0;--app-bar-in-minimized:0;--app-bar-there:calc((1 - var(--app-bar-fold))*var(--app-bar-in-open) + var(--app-bar-fold)*var(--app-bar-in-minimized));width:calc(var(--app-bar-action,0px)*var(--app-bar-there));margin-inline-end:calc((1 - var(--app-bar-there))*-8px);opacity:calc(var(--app-bar-there)*2 - 1)}
[data-slot=app-bar-action][data-in-open]{--app-bar-in-open:1;width:calc(var(--app-bar-action)*var(--app-bar-there))}
[data-slot=app-bar-action][data-in-minimized]{--app-bar-in-minimized:1}
[data-slot=app-bar-surface] :is([data-slot=app-bar-accessory],[data-slot=app-bar-accessory-title],[data-slot=app-bar-joint]){top:calc(64px - var(--app-bar-drop)*61px);inset-inline-start:var(--app-bar-from-rest)}
[data-slot=app-bar-surface] [data-slot=app-bar-accessory]{width:calc(var(--app-bar-rest) + var(--app-bar-near)*(var(--app-bar-middle) - var(--app-bar-rest)))}
[data-slot=app-bar-surface] [data-slot=app-bar-accessory][data-splits]{inset-inline-start:var(--app-bar-yield);width:min(var(--app-bar-rest) - var(--app-bar-drop)*(var(--app-bar-rest) - 50px),100% - var(--app-bar-home) - var(--app-bar-near)*(var(--app-bar-tail) - var(--app-bar-home)) - var(--app-bar-yield))}
[data-slot=app-bar-surface] [data-slot=app-bar-accessory][data-half]{width:calc(var(--app-bar-half) + var(--app-bar-meet)*(var(--app-bar-middle)/var(--app-bar-share) - var(--app-bar-half)))}
[data-slot=app-bar-surface] :is([data-half=start],[data-slot=app-bar-joint]){inset-inline-start:calc(var(--app-bar-meet)*var(--app-bar-place))}
[data-slot=app-bar-surface] :is([data-half=end],[data-slot=app-bar-joint]){inset-inline-end:calc(var(--app-bar-meet)*(100% - var(--app-bar-place) - var(--app-bar-middle)))}
[data-slot=app-bar-surface] [data-slot=app-bar-accessory][data-half=end]{inset-inline-start:auto}
[data-slot=app-bar-surface] [data-slot=app-bar-accessory-title]{width:var(--app-bar-title);padding-inline:min(16px,var(--app-bar-title)/2)}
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

/** Same label colors as `TabsTrigger`. */
const ITEM_TEXT =
  "text-neutral-600 not-data-active:hover:text-neutral-950 data-active:font-semibold data-active:text-(--liquid-blue) dark:text-white/70 dark:not-data-active:hover:text-white dark:data-active:text-(--liquid-blue)"

const TAB_CELL = cn(
  "relative z-10 flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-[10px] leading-tight font-medium outline-none select-none [-webkit-touch-callout:none]",
  "transition-colors duration-200 ease-out focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  // At the end of the desktop bar, like the icon buttons there
  "md:hover:bg-(--liquid-fill-bordered-mac) md:active:bg-(--liquid-fill-bordered-mac-pressed) md:[&_svg:not([class*='size-'])]:size-4",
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
 * both; the current one carries the same liquid indicator as `Tabs`. On a page with an
 * `<AppBarAccessory>`, both minimize on the way down to make room for it.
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

  // Where the accessories of the page go. One is only in the bar that is showing, so this is the
  // number of those in either.
  const [accessories, setAccessories] = React.useState<Accessories>({
    center: 0,
    "center-start": 0,
    "center-end": 0,
    end: 0,
  })
  const attach = React.useCallback((placement: AppBarAccessoryPlacement) => {
    const add = (count: number) =>
      setAccessories((counts) => ({ ...counts, [placement]: counts[placement] + count }))
    add(1)
    return () => add(-1)
  }, [])
  const desktop = useSlots()
  const mobile = useSlots()
  const desktopSlots = desktop.slots
  const mobileSlots = mobile.slots
  React.useEffect(() => {
    if (!desktopSlots || !mobileSlots) return
    return registerAppBarHost({
      slots: { desktop: desktopSlots, mobile: mobileSlots },
      glass,
      disableMotion: reduceMotion,
      attach,
    })
  }, [attach, desktopSlots, glass, mobileSlots, reduceMotion])
  const hasAccessory = PLACEMENTS.some((placement) => accessories[placement] > 0)
  const [minimized, expand] = useMinimizeOnScroll(hasAccessory, pathname, sentinelRef)

  const navigation = {
    label: t.label,
    current,
    active: pending ?? current,
    glass,
    linkComponent,
    onNavigate: setPending,
  }

  const links = items.filter((item) => item.show !== "mobile")
  const kept = useKept("desktop")
  const isKept = (item: AppBarItem) => kept(item.href, Boolean(item.detached))
  const shownLink = useShownItem(
    links.filter((item) => !hasAccessory || !isKept(item)),
    navigation.active
  )
  const surfaceRef = useBarWidths(shownLink?.href, minimized, hasAccessory, brand != null, kept)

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
          ref={surfaceRef}
          data-slot="app-bar-surface"
          data-minimized={minimized ? "" : undefined}
          style={{ "--app-bar-share": shareOf(accessories) } as React.CSSProperties}
          className={cn(
            // Minimized, the page can be reached between the pieces
            "group/app-bar pointer-events-auto relative isolate flex h-14 items-center gap-4 rounded-full data-minimized:pointer-events-none",
            "[--app-bar-minimized:0] data-minimized:[--app-bar-minimized:1] [transition:--app-bar-minimized_650ms_cubic-bezier(0.4,0,0.15,1),--app-bar-tail_300ms_ease,--app-bar-change_300ms_ease,--app-bar-tailed_300ms_ease] motion-reduce:[transition:none]",
            reduceMotion && "[transition:none]"
          )}
          {...liquidOpaqueSurfaceProps(!glass)}
        >
          <LiquidOpaqueSurface enabled={!glass}>
            <div
              aria-hidden="true"
              data-app-bar-body=""
              data-app-bar-scroll={reduceMotion ? undefined : "fade"}
              className={cn(
                "absolute inset-0 -z-10 rounded-[inherit] group-data-minimized/app-bar:pointer-events-auto",
                BAR_KEEP,
                BAR_SHADOW,
                BAR_FADE,
                reduceMotion && "transition-none"
              )}
            />
            <LiquidSurfaceBackdrop
              size="menu"
              radius="auto"
              data-app-bar-body=""
              data-app-bar-scroll={reduceMotion ? undefined : "fade"}
              className={cn(BAR_FADE, reduceMotion && "transition-none")}
            />
            <OverGlass enabled opaque={!glass}>
              {brand ? (
                <div
                  data-slot="app-bar-brand"
                  data-app-bar-scroll={reduceMotion ? undefined : "inset"}
                  className={cn("pointer-events-auto relative flex shrink-0", BAR_KEEP, BAR_INSET_START, reduceMotion && "transition-none")}
                >
                  {brand}
                </div>
              ) : null}
              <TopNavigation
                {...navigation}
                items={links}
                shown={shownLink}
                foldable={hasAccessory}
                folded={minimized}
                onExpand={expand}
              />
              <CenterSlots
                refs={desktop.refs}
                accessories={accessories}
                glass={glass}
                disableMotion={reduceMotion}
              />
              <div
                data-slot="app-bar-tail"
                data-app-bar-scroll={reduceMotion ? undefined : "inset"}
                className={cn(
                  "pointer-events-auto relative isolate flex shrink-0 items-center gap-2 rounded-full",
                  BAR_KEEP,
                  BAR_INSET_END,
                  reduceMotion && "transition-none",
                  !actions && !hasAccessory && "hidden"
                )}
              >
                {hasAccessory ? (
                  <>
                    <div
                      aria-hidden="true"
                      data-app-bar-actions-glass=""
                      className={cn("absolute -z-10 rounded-[inherit]", BAR_SHADOW)}
                    />
                    <LiquidSurfaceBackdrop size="menu" radius="auto" data-app-bar-actions-glass="" />
                  </>
                ) : null}
                {(hasAccessory ? links : []).map((item) => (
                  <AppBarPart key={item.href} open={false} minimized={isKept(item)}>
                    {item.icon ? (
                      <AppBarInlineButton>
                        <DetachedLink {...navigation} item={item} />
                      </AppBarInlineButton>
                    ) : (
                      <DetachedLink
                        {...navigation}
                        item={item}
                        className="h-8 px-3 text-[14px] whitespace-nowrap"
                      />
                    )}
                  </AppBarPart>
                ))}
                <div ref={desktop.refs.end} data-slot="app-bar-end-slot" className="contents" />
                {actions}
              </div>
            </OverGlass>
          </LiquidOpaqueSurface>
        </div>
      </header>
      <TabBar
        {...navigation}
        items={items.filter((item) => item.show !== "desktop")}
        accessories={accessories}
        slotRefs={mobile.refs}
        minimized={minimized}
        onExpand={expand}
        lastCell={tabBarEnd}
        reserveSpace={reserveSpace}
        className={tabBarClassName}
      />
    </>
  )
}

/** How many accessories the page has at each placement. */
type Accessories = Record<AppBarAccessoryPlacement, number>
type SlotRefs = Record<AppBarAccessoryPlacement, React.RefCallback<HTMLElement>>

/** Whether the middle is for two accessories, `center-start` and `center-end`. */
const shareOf = (accessories: Accessories) =>
  !accessories.center && accessories["center-start"] && accessories["center-end"] ? 2 : 1

/** Where a bar takes the accessories of the page, once it is there. */
function useSlots() {
  const [elements, setElements] = React.useState<
    Partial<Record<AppBarAccessoryPlacement, HTMLElement | null>>
  >({})
  const [refs] = React.useState(
    () =>
      Object.fromEntries(
        PLACEMENTS.map((placement) => [
          placement,
          (element: HTMLElement | null) =>
            setElements((others) => ({ ...others, [placement]: element })),
        ])
      ) as SlotRefs
  )
  const slots = PLACEMENTS.every((placement) => elements[placement])
    ? (elements as Record<AppBarAccessoryPlacement, HTMLElement>)
    : null
  return { slots, refs }
}

/** What goes in the middle of either bar. */
function CenterSlots({
  refs,
  accessories,
  ...material
}: {
  refs: SlotRefs
  accessories: Accessories
  glass: boolean
  disableMotion: boolean
}) {
  return (
    <>
      {shareOf(accessories) === 2 ? <AppBarJoint {...material} /> : null}
      {(["center-start", "center-end", "center"] as const).map((placement) => (
        <div
          key={placement}
          ref={refs[placement]}
          data-slot="app-bar-accessory-slot"
          className={placement !== "center" && accessories.center ? "hidden" : "contents"}
        />
      ))}
    </>
  )
}

/** The active one of `items`. On the page of none of them (a detached one), the last that was. */
function useShownItem(items: readonly AppBarItem[], active: string | undefined) {
  const [shown, setShown] = React.useState(active)
  if (shown !== active && items.some((item) => item.href === active)) setShown(active)
  return items.find((item) => item.href === shown)
}

/**
 * The width of the actions in the open bar and in the minimized one, from wherever they are between
 * the two: an `AppBarPart` comes and goes.
 */
function widthsOfTail(tail: HTMLElement) {
  const actions = [...tail.querySelectorAll<HTMLElement>('[data-slot="app-bar-action"]')].map(
    (action) => {
      const there = (action.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0
      // (Away, it takes back the gap beside it)
      const takes = (is: boolean) => (is ? there : -8)
      return {
        now:
          action.getBoundingClientRect().width +
          parseFloat(getComputedStyle(action).marginInlineEnd),
        open: takes("inOpen" in action.dataset),
        minimized: takes("inMinimized" in action.dataset),
      }
    }
  )
  const sum = (state: "now" | "open" | "minimized") =>
    actions.reduce((total, action) => total + action[state], 0)
  // No width may stand for less than none, with nothing but parts that are (almost) away
  const now = tail.getBoundingClientRect().width || sum("now") + 8 * (actions.length - 1)
  // The same whole number from every step of the way, which are a fraction of a pixel off
  const width = (state: "open" | "minimized") =>
    Math.max(0, Math.ceil(now - sum("now") + sum(state) - 0.1))
  return { open: width("open"), minimized: width("minimized") }
}

/** Measures the two ends of the desktop bar that its accessory goes between, see `APP_BAR_CSS`. */
function useBarWidths(
  shown: string | undefined,
  minimized: boolean,
  hasAccessory: boolean,
  hasBrand: boolean,
  kept: Kept
) {
  const surfaceRef = React.useRef<HTMLDivElement>(null)
  // Again when it folds, as the row of links may have been scrolled since, and when the page chooses
  // something else for the actions
  React.useLayoutEffect(() => {
    const surface = surfaceRef.current
    if (!surface || !hasAccessory) return
    const find = (slot: string) => surface.querySelector<HTMLElement>(`[data-slot="${slot}"]`)
    const brand = hasBrand ? find("app-bar-brand") : null
    const list = find("app-bar-list")
    const current = find("app-bar-expand")
    const tail = find("app-bar-tail")
    const measure = () => {
      const set = (name: string, width: number) =>
        surface.style.setProperty(`--app-bar-${name}`, `${width}px`)
      // The current link is 9px from the end of its glass, all around; a logo has 20px before it
      set("lead", (brand ? 20 + brand.offsetWidth + 16 : 9) + (current?.offsetWidth ?? 0) + 9)
      set("tuck", brand ? 0 : 11)
      const actions = tail ? widthsOfTail(tail) : { open: 0, minimized: 0 }
      set("tail", actions.minimized ? actions.minimized + 18 + 8 : 0)
      set("change", actions.open - actions.minimized)
      surface.style.setProperty("--app-bar-tailed", actions.minimized ? "1" : "0")
      const link = [...(list?.children ?? [])].find(
        (child) => child instanceof HTMLElement && child.dataset.href === shown
      )
      if (!list || !(link instanceof HTMLElement)) return set("link", 0)
      const offset =
        getComputedStyle(list).direction === "rtl"
          ? list.offsetWidth - link.offsetLeft - link.offsetWidth
          : link.offsetLeft
      set("link", Math.max(0, offset - Math.abs(list.parentElement?.scrollLeft ?? 0)))
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const part of [brand, list, current, tail]) if (part) observer.observe(part)
    return () => observer.disconnect()
  }, [hasAccessory, hasBrand, kept, minimized, shown])
  return surfaceRef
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

function TopNavigation({
  shown,
  foldable,
  folded,
  onExpand,
  ...props
}: NavigationProps & {
  /** What is left of the links once they are folded. */
  shown: AppBarItem | undefined
  foldable: boolean
  folded: boolean
  onExpand: () => void
}) {
  const reduceMotion = useLiquidReducedMotion()
  const viewportRef = React.useRef<HTMLDivElement>(null)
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
    const viewport = viewportRef.current
    const list = listRef.current
    if (!viewport || !list) return
    const observer = new ResizeObserver(() =>
      setOverflowing(list.offsetWidth > viewport.clientWidth)
    )
    observer.observe(viewport)
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef])

  return (
    <nav
      aria-label={props.label}
      data-app-bar-scroll={reduceMotion ? undefined : "inset"}
      className={cn(
        // The end margin is the room both insets take up once scrolled
        "relative me-[30px] min-w-0 flex-1",
        BAR_KEEP,
        BAR_INSET_START,
        reduceMotion && "transition-none"
      )}
    >
      <div
        ref={viewportRef}
        inert={folded}
        className={cn(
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
      </div>
      {foldable ? (
        <ExpandButton
          listRef={listRef}
          minimized={folded}
          onExpand={onExpand}
          current={shown !== undefined && shown.href === props.active}
          className="top-0 flex h-8 items-center gap-1 bg-(--liquid-fill-bordered-mac) px-3.5 text-[14px] font-semibold whitespace-nowrap hover:bg-(--liquid-fill-bordered-mac-hover) [&_svg:not([class*='size-'])]:size-4"
        >
          {shown ? (
            <>
              {shown.label}
              <ChevronRightIcon className="-me-1 size-3.5 opacity-50 rtl:rotate-180" />
            </>
          ) : (
            <MenuIcon />
          )}
        </ExpandButton>
      ) : null}
    </nav>
  )
}

/** What the minimized navigation of either bar has become: brings the links back. */
function ExpandButton({
  listRef,
  minimized,
  onExpand,
  current,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  listRef: React.RefObject<HTMLElement | null>
  minimized: boolean
  onExpand: () => void
  /** Shows the current item: same color as in the open bar, which it fades out of. */
  current: boolean
}) {
  const t = useLiquidGlassTranslation("appBar", APP_BAR_MESSAGES)
  return (
    <button
      type="button"
      data-slot="app-bar-expand"
      aria-expanded={minimized ? false : undefined}
      inert={!minimized}
      className={cn(
        "pointer-events-auto absolute cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
        current ? "text-(--liquid-blue)" : "text-neutral-950 dark:text-white",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      onClick={(event) => {
        onExpand()
        // From the keyboard: on to the links that have come back
        if (event.detail === 0) {
          requestAnimationFrame(() =>
            (
              listRef.current?.querySelector<HTMLElement>("[data-active]") ??
              listRef.current?.querySelector("a")
            )?.focus()
          )
        }
      }}
      {...props}
    >
      {children}
      <span className="sr-only">{t.expand}</span>
    </button>
  )
}

/** A link that has been set apart from the others. */
function DetachedLink({
  item,
  active,
  current,
  linkComponent: Link,
  onNavigate,
  className,
}: Omit<NavigationProps, "items"> & { item: AppBarItem; className?: string }) {
  return (
    <Link
      href={item.href}
      draggable={false}
      data-slot="app-bar-link"
      data-href={item.href}
      data-active={item.href === active ? "" : undefined}
      aria-current={item.href === current ? "page" : undefined}
      className={cn(TAB_CELL, className)}
      onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
        if (!opensElsewhere(event)) onNavigate(item.href)
      }}
    >
      <TabContent icon={item.icon} label={item.label} />
    </Link>
  )
}

/** How far the page scrolls down before the bars answer. */
const MINIMIZE_TRAVEL = 24

/**
 * Minimizes both bars when the page scrolls down. As in iOS they stay that way, on the way up and
 * on the next page too, until one is tapped or someone has scrolled back to the very top. Listens to
 * whichever element scrolls the bar's own page.
 */
function useMinimizeOnScroll(
  enabled: boolean,
  pathname: string | null | undefined,
  sentinelRef: React.RefObject<HTMLElement | null>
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
        !document.activeElement?.matches('[data-slot="app-bar-list"] :focus-visible')
      ) {
        setMinimized(true)
      }
    }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true })
      setMinimized(false)
    }
  }, [enabled, sentinelRef])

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
  accessories,
  slotRefs,
  minimized,
  onExpand,
  items: allItems,
  ...navigation
}: NavigationProps & {
  lastCell?: React.ReactNode
  reserveSpace: boolean
  className?: string
  accessories: Accessories
  slotRefs: SlotRefs
  minimized: boolean
  onExpand: () => void
}) {
  const reduceMotion = useLiquidReducedMotion()
  const kept = useKept("mobile")
  const items = allItems.filter((item) => item.detached !== "always")
  const splitting = items.filter((item) => kept(item.href, Boolean(item.detached)))
  const apart = allItems.filter((item) => item.detached === "always")
  const props = { ...navigation, items }
  const { glass, active } = props
  const desktopEntries = useDesktopEntries()
  const { listRef, listProps, children } = useNavigationIndicator(props, {
    swell: { padX: 12, padY: 12 },
    renderItem: (item) => (
      <TabContent icon={item.icon} label={item.label} featured={item.featured} />
    ),
    itemClassName: TAB_CELL,
  })

  const tab = useShownItem(items.filter((item) => !splitting.includes(item)), active)

  // Where the middle of a tab is in the open bar, for its icon to leave from and return to
  const cells = items.length + (lastCell ? 1 : 0)
  const middleOf = (item: AppBarItem, from: "start" | "end") => {
    const index = items.indexOf(item) + 0.5
    const share = (from === "start" ? index : cells - index) / cells
    return `6px + (var(--app-bar-open) - 12px) * ${share}`
  }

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
            "--app-bar-share": shareOf(accessories),
            "--app-bar-splits": splitting.length,
          } as React.CSSProperties
        }
        className={cn(
          "group/app-bar @container relative h-[62px] w-full max-w-md [--app-bar-minimized:0] data-minimized:[--app-bar-minimized:1]",
          "[transition:--app-bar-minimized_550ms_cubic-bezier(0.32,0.72,0,1),--app-bar-ends_550ms_cubic-bezier(0.32,0.72,0,1),--app-bar-splits_550ms_cubic-bezier(0.32,0.72,0,1)] motion-reduce:[transition:none]",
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
              {PLACEMENTS.some((placement) => accessories[placement] > 0) ? (
                <ExpandButton
                  listRef={listRef}
                  minimized={minimized}
                  onExpand={onExpand}
                  current={tab !== undefined && tab.href === active}
                  style={
                    tab &&
                    ({
                      "--app-bar-from": `calc(${middleOf(tab, "start")})`,
                    } as React.CSSProperties)
                  }
                  className="bottom-0 grid size-[50px] place-items-center [&_svg:not([class*='size-'])]:size-5"
                >
                  {tab?.icon ?? <MenuIcon />}
                </ExpandButton>
              ) : null}
            </OverGlass>
          </LiquidOpaqueSurface>
        </div>
        <CenterSlots
          refs={slotRefs}
          accessories={accessories}
          glass={glass}
          disableMotion={reduceMotion}
        />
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
              <DetachedLink {...navigation} item={item} />
            </AppBarDetached>
          ))}
          <div ref={slotRefs.end} data-slot="app-bar-end-slot" className="contents" />
          {apart.map((item) => (
            <AppBarDetached key={item.href} glass={glass} disableMotion={reduceMotion}>
              <DetachedLink {...navigation} item={item} />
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
