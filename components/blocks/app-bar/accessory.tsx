"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "cn"

import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
} from "@/components/ui/liquid-surface"

import { BAR_SHADOW, useDesktopEntries } from "./shared"

export type AppBarAccessoryPlacement = "center" | "end"

/** What a phone tab bar offers to the accessories of the page. */
export interface AppBarHost {
  slots: Record<AppBarAccessoryPlacement, HTMLElement>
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
        !fade &&
          "transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0",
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

export interface AppBarAccessoryProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  /**
   * `center`: above the tab bar, and between its two ends once minimized. `end`: a round button of
   * its own beside the tab bar at all times, usually an `<AppBarTab>`.
   * @default "center"
   */
  placement?: AppBarAccessoryPlacement
  /**
   * Shown in the middle once the bar is minimized, e.g. the title of the article. The children then
   * become a round button of their own at the end, of which their first 38px (their icon) remain.
   * Without a title they keep the middle to themselves. Only for `center`.
   */
  title?: React.ReactNode
}

/**
 * A page's own control on the phone tab bar, like the "Now Playing" bar of iOS Music. Render it
 * anywhere in the page: it floats above the tab bar, and scrolling down minimizes the tab bar to the
 * icon of the current page with the accessory beside it. Gone with the page that renders it. A page
 * can have one at each `placement`.
 *
 * Inside it, `group-data-minimized/app-bar:` styles the minimized state, and `--app-bar-minimized`
 * runs from 0 to 1 along with the animation.
 */
export function AppBarAccessory({
  placement = "center",
  title,
  className,
  children,
  ...props
}: AppBarAccessoryProps) {
  const host = React.useSyncExternalStore(subscribe, getHost, getServerHost)
  const attach = host?.attach
  // Before the paint, so a page that follows another with an accessory finds the bar as it was
  React.useLayoutEffect(() => attach?.(placement), [attach, placement])
  const desktopEntries = useDesktopEntries()

  if (!host) return null
  const { glass, disableMotion } = host

  if (placement === "end") {
    return createPortal(
      <LiquidGlassConfig glass={glass} disableMotion={disableMotion || undefined}>
        <AppBarDetached
          key={desktopEntries}
          glass={glass}
          disableMotion={disableMotion}
          className={className}
          {...props}
        >
          {children}
        </AppBarDetached>
      </LiquidGlassConfig>,
      host.slots.end
    )
  }

  const split = title != null

  return createPortal(
    <LiquidGlassConfig glass={glass} disableMotion={disableMotion || undefined}>
      {/* Remounted on the way to desktop, which closes whatever was opened from it */}
      <div key={desktopEntries} className="contents not-last:hidden">
        {split ? (
          <Piece
            data-slot="app-bar-accessory-title"
            glass={glass}
            disableMotion={disableMotion}
            fade="opacity-[calc((var(--app-bar-drop)-0.18)*8)]"
            className="pointer-events-none absolute flex h-[50px] items-center justify-center px-4 text-[14px] font-semibold group-data-minimized/app-bar:pointer-events-auto"
          >
            <span className="truncate opacity-[calc((var(--app-bar-drop)-0.65)*4)]">{title}</span>
          </Piece>
        ) : null}
        <Piece
          data-slot="app-bar-accessory"
          data-splits={split ? "" : undefined}
          glass={glass}
          disableMotion={disableMotion}
          className={cn(
            "absolute flex h-[50px] items-center p-1.5 text-[14px]",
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
    </LiquidGlassConfig>,
    host.slots.center
  )
}
