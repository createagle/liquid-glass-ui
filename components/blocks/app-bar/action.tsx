"use client"

import * as React from "react"
import { cn } from "cn"

import { useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"

/** What a page says about the end of the minimized bar: by `href` of a link, or `name` of an action. */
type Choices = Readonly<Record<string, boolean>>
type Bar = "desktop" | "mobile"

// Like the accessories: the bar is in the layout and the page somewhere below it, so they meet here
const NONE: readonly { choices: Choices; show?: Bar }[] = []
let pages = NONE
const listeners = new Set<() => void>()

function setPages(next: typeof pages) {
  pages = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export interface AppBarActionsOptions {
  /** Only for the desktop bar or only for the phone tab bar. Both by default. */
  show?: Bar
}

/**
 * Lets a page choose what is at the end of the bar once it is minimized, for as long as the page is
 * there. `true` puts something there and `false` leaves it out: a link by its `href`, one of the
 * `actions` by the `name` of its `<AppBarAction>`. What a page does not mention stays as the `AppBar`
 * has it.
 *
 * ```tsx
 * useAppBarActions({ "/pricing": true, share: false })
 * ```
 */
export function useAppBarActions(choices: Choices, { show }: AppBarActionsOptions = {}) {
  // By content: it is usually written in place, and a new object on every render
  const content = JSON.stringify(choices)
  // Before the paint, so a page that follows another finds the bar as it wants it
  React.useLayoutEffect(() => {
    const page = { choices: JSON.parse(content) as Choices, show }
    setPages([...pages, page])
    return () => setPages(pages.filter((other) => other !== page))
  }, [content, show])
}

export type Kept = (name: string | undefined, byDefault: boolean) => boolean

/**
 * Whether something is at the end of the minimized bar: as the page says, or else `byDefault`. The
 * function is another one whenever a page has something else to say.
 */
export function useKept(bar: Bar): Kept {
  const current = React.useSyncExternalStore(
    subscribe,
    () => pages,
    () => NONE
  )
  return React.useCallback(
    (name, byDefault) => {
      if (name === undefined) return byDefault
      const page = current.findLast(
        ({ choices, show }) => (!show || show === bar) && Object.hasOwn(choices, name)
      )
      return page ? page.choices[name] : byDefault
    },
    [bar, current]
  )
}

export interface AppBarActionProps extends React.ComponentProps<"div"> {
  /** `open`: gone once the bar is minimized. `minimized`: only there from then on. Both by default. */
  show?: "open" | "minimized"
  /** Lets a page decide whether it is there once the bar is minimized, see `useAppBarActions`. */
  name?: string
}

/**
 * Wraps one of the desktop bar's `actions` to say when it is there. What is not wrapped always is:
 * once the bar is minimized, on the piece of glass at its end.
 *
 * ```tsx
 * actions={
 *   <>
 *     <AppBarAction show="open"><SearchField /></AppBarAction>
 *     <AppBarAction show="minimized"><SearchButton /></AppBarAction>
 *     <AppBarAction name="theme"><ThemeToggle /></AppBarAction>
 *   </>
 * }
 * ```
 */
export function AppBarAction({ show, name, ...props }: AppBarActionProps) {
  const kept = useKept("desktop")
  return (
    <AppBarPart
      open={show !== "minimized"}
      minimized={kept(name, show !== "open")}
      {...props}
    />
  )
}

/** Something at the end of the desktop bar that comes and goes. */
export function AppBarPart({
  open,
  minimized,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { open: boolean; minimized: boolean }) {
  const reduceMotion = useLiquidReducedMotion()
  const contentRef = React.useRef<HTMLDivElement>(null)

  // Its own width, for the room it takes up to grow and shrink with the bar (see `APP_BAR_CSS`)
  React.useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return
    const measure = () =>
      content.parentElement?.style.setProperty("--app-bar-action", `${content.offsetWidth}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      data-slot="app-bar-action"
      data-in-open={open ? "" : undefined}
      data-in-minimized={minimized ? "" : undefined}
      className={cn(
        // Away, it has no width but still its content, which reaches back into the bar: past the end
        // it would let the page scroll sideways
        "flex shrink-0 justify-end",
        // Clipped with some room for focus rings
        !(open && minimized) && "[clip-path:inset(-6px)]",
        // Out of reach while it is away, but only once it is
        "[transition:visibility_650ms,--app-bar-in-minimized_300ms_ease] motion-reduce:[transition:none]",
        !open && "invisible",
        minimized
          ? "group-data-minimized/app-bar:visible"
          : "group-data-minimized/app-bar:invisible",
        reduceMotion && "[transition:none]",
        className
      )}
      {...props}
    >
      <div ref={contentRef} className="flex w-max shrink-0 items-center gap-2">
        {children}
      </div>
    </div>
  )
}
