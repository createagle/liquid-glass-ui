"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "cn"

import { useIsMobileLayout } from "@/hooks/use-mobile"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
} from "@/components/ui/liquid-surface"

import { BAR_KEEP, BAR_SHADOW, reserveCss } from "./shared"

export const PLACEMENTS = ["center", "center-start", "center-end", "end"] as const

export type AppBarAccessoryPlacement = (typeof PLACEMENTS)[number]

/** What an `AppBar` offers to the accessories of the page. */
export interface AppBarHost {
  /** Where they go in the top bar of desktop, and in the tab bar of phones. */
  slots: Record<"desktop" | "mobile", Record<AppBarAccessoryPlacement, HTMLElement>>
  glass: boolean
  disableMotion: boolean
  /** Tells the bar that it has an accessory; returns the way to take it back. */
  attach: (placement: AppBarAccessoryPlacement) => () => void
}

// The bar usually lives in the layout and the accessory in one page, with no common parent to
// hold a context, so they meet here.
let hosts: AppBarHost[] = []
const listeners = new Set<() => void>()

export function registerAppBarHost(host: AppBarHost) {
  hosts = [...hosts, host]
  listeners.forEach((listener) => listener())
  return () => {
    hosts = hosts.filter((other) => other !== host)
    listeners.forEach((listener) => listener())
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getHost = () => hosts[hosts.length - 1] ?? null
const getServerHost = () => null

/** Whether a media query matches; without one, always. */
function useMedia(query: string | undefined) {
  return React.useSyncExternalStore(
    React.useCallback(
      (onChange: () => void) => {
        if (!query) return () => {}
        const media = window.matchMedia(query)
        media.addEventListener("change", onChange)
        return () => media.removeEventListener("change", onChange)
      },
      [query]
    ),
    () => !query || window.matchMedia(query).matches,
    () => false
  )
}

const ARRIVING =
  "transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"

/**
 * One of the pieces of glass that the row is made of. `fade` is an opacity that follows the bar: it
 * is put on each part of the piece, as glass inside of something translucent has nothing to refract.
 */
function Piece({
  glass,
  disableMotion,
  fade,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  glass: boolean
  disableMotion: boolean
  fade?: string
}) {
  return (
    <div
      className={cn(
        "pointer-events-auto isolate rounded-full text-foreground",
        !fade && ARRIVING,
        disableMotion && "transition-none",
        className
      )}
      {...liquidOpaqueSurfaceProps(!glass)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={!glass}>
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 rounded-[inherit]",
            BAR_SHADOW,
            fade
          )}
        />
        <LiquidSurfaceBackdrop size="menu" radius="auto" className={fade} />
        <OverGlass enabled opaque={!glass}>
          {children}
        </OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

/**
 * A round button at the end of the row: a detached item, or the page's button. With `splits` it is
 * only there while the bar is minimized, and comes out of its tab in the open bar.
 */
export function AppBarDetached({
  splits,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Piece>, "fade"> & { splits?: boolean }) {
  return (
    <Piece
      data-slot="app-bar-detached"
      // The glass is complete by the time the bar has drawn back from under it
      fade={splits ? "opacity-[calc(var(--app-bar-fold)*12)]" : undefined}
      className={cn(
        "relative shrink-0",
        splits && "end-[calc((1-var(--app-bar-fold))*var(--app-bar-from))]",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "relative flex size-full items-center justify-center *:min-w-0 **:data-[slot=app-bar-tab-label]:sr-only",
          splits &&
            "bottom-[calc((1-var(--app-bar-fold))*7px)] opacity-[calc(var(--app-bar-fold)*4)]"
        )}
      >
        {children}
      </div>
    </Piece>
  )
}

/** The same button among the `actions` of the desktop bar, on the glass they share. */
export function AppBarInlineButton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="app-bar-detached"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full *:min-w-0 **:data-[slot=app-bar-tab-label]:sr-only",
        className
      )}
      {...props}
    />
  )
}

/** The one piece of glass that `center-start` and `center-end` are on once they have met. */
export function AppBarJoint(props: { glass: boolean; disableMotion: boolean }) {
  return (
    <Piece
      aria-hidden="true"
      data-slot="app-bar-joint"
      fade="opacity-(--app-bar-joined)"
      className="pointer-events-none absolute h-[50px]"
      {...props}
    >
      <span className="absolute inset-y-3.5 start-1/2 w-px bg-foreground/15 opacity-(--app-bar-joined)" />
    </Piece>
  )
}

export interface AppBarAccessoryProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  /**
   * `center`: above the phone tab bar and below the desktop bar, and between the two ends of either
   * once minimized. `center-start` and `center-end`: the same as two pieces, one at each side, which
   * join into one in the middle (not together with a `center` one). `end`: a round button that is there at all times, beside the tab bar or among the
   * `actions` of the desktop bar; usually an `<AppBarTab>`.
   * @default "center"
   */
  placement?: AppBarAccessoryPlacement
  /**
   * Shown in the middle once the bar is minimized, e.g. the title of the article. The children then
   * become a round button of their own at the end, of which their first 38px (their icon) remain.
   * Without a title they keep the middle to themselves. Only for `center`.
   */
  title?: React.ReactNode
  /** Only in the desktop bar or only on the phone tab bar. Both by default. */
  show?: "desktop" | "mobile"
  /**
   * Only while this media query matches, e.g. `(width < 64rem)` for what a wider page shows in a
   * column of its own.
   */
  media?: string
  /**
   * Desktop: makes room for it in a row of its own below the bar. With `false` it lies over the top
   * of the page instead, whose first line keeps clear of it, e.g. a heading beside it. The end of a
   * page on phones always has room for it.
   * @default true
   */
  reserveSpace?: boolean
}

/**
 * A page's own control on the `AppBar`, like the "Now Playing" bar of iOS Music. Render it anywhere
 * in the page: it floats above the phone tab bar and below the desktop bar, and scrolling down
 * minimizes the bar to the current page with the accessory beside it. Gone with the page that
 * renders it. A page can have one at each `placement`.
 *
 * Inside it, `group-data-minimized/app-bar:` styles the minimized state, and `--app-bar-minimized`
 * runs from 0 to 1 along with the animation.
 */
export function AppBarAccessory({
  placement = "center",
  title,
  show,
  media,
  reserveSpace = true,
  className,
  children,
  ...props
}: AppBarAccessoryProps) {
  const host = React.useSyncExternalStore(subscribe, getHost, getServerHost)
  const mobile = useIsMobileLayout()
  const matches = useMedia(media)
  const shown = mobile !== null && matches && (!show || (show === "mobile") === mobile)
  const attach = host?.attach
  // Before the paint, so a page that follows another with an accessory finds the bar as it was
  React.useLayoutEffect(
    () => (shown ? attach?.(placement) : undefined),
    [attach, placement, shown]
  )

  // In the page from the server on, so that its room is there on the first paint (see `APP_BAR_CSS`)
  const mediaId = media?.replace(/[^\w-]+/g, "-")
  const room = reserveSpace ? show : "mobile"
  const mark =
    placement === "end" || (!reserveSpace && show === "desktop") ? null : (
      <>
        {media ? (
          <style href={`liquid-glass-app-bar${mediaId}`} precedence="default">
            {`@media ${media}{${reserveCss(`[data-slot=app-bar-accessory-mark][data-media="${mediaId}"]`)}}`}
          </style>
        ) : null}
        <span
          hidden
          data-slot="app-bar-accessory-mark"
          data-show={room}
          data-media={mediaId}
        />
      </>
    )
  if (!host || !shown) return mark
  const { glass, disableMotion } = host

  let accessory: React.ReactNode
  if (placement !== "end") {
    const half = placement === "center" ? undefined : placement === "center-start" ? "start" : "end"
    const split = title != null && !half
    // A sticky bar loses what is painted on it when iOS bounces, a fixed one does not
    const keep = !mobile && BAR_KEEP
    accessory = (
      <div className="contents not-last:hidden">
        {split ? (
          <Piece
            data-slot="app-bar-accessory-title"
            glass={glass}
            disableMotion={disableMotion}
            fade="opacity-[calc((var(--app-bar-drop)-0.18)*8)]"
            className={cn(
              "pointer-events-none absolute flex h-[50px] items-center justify-center px-4 text-[14px] font-semibold group-data-minimized/app-bar:pointer-events-auto",
              keep
            )}
          >
            <span className="truncate opacity-[calc((var(--app-bar-drop)-0.65)*4)]">{title}</span>
          </Piece>
        ) : null}
        <Piece
          data-slot="app-bar-accessory"
          data-splits={split ? "" : undefined}
          data-half={half}
          glass={glass}
          disableMotion={disableMotion}
          fade={half && "opacity-[calc(1-var(--app-bar-joined))]"}
          className={cn(
            "absolute flex h-[50px] items-center p-1.5 text-[14px]",
            half && ARRIVING,
            keep,
            className
          )}
          {...props}
        >
          {split ? (
            <div
              data-slot="app-bar-accessory-control"
              className="flex size-full min-w-0 items-center overflow-clip rounded-full [--app-bar-end:right] *:min-w-0 *:flex-1 rtl:[--app-bar-end:left]"
            >
              {children}
            </div>
          ) : (
            children
          )}
        </Piece>
      </div>
    )
  } else if (mobile) {
    accessory = (
      <AppBarDetached
        glass={glass}
        disableMotion={disableMotion}
        className={className}
        {...props}
      >
        {children}
      </AppBarDetached>
    )
  } else {
    accessory = (
      <OverGlass enabled opaque={!glass}>
        <AppBarInlineButton className={className} {...props}>
          {children}
        </AppBarInlineButton>
      </OverGlass>
    )
  }

  // The other bar is another container, and there everything starts anew: whatever was opened from
  // the accessory closes, instead of staying behind without its trigger
  return (
    <>
      {mark}
      {createPortal(
        <LiquidGlassConfig glass={glass} disableMotion={disableMotion || undefined}>
          {accessory}
        </LiquidGlassConfig>,
        host.slots[mobile ? "mobile" : "desktop"][placement]
      )}
    </>
  )
}
