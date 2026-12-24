import * as React from "react"
import { cn } from "cn"

export const BAR_SHADOW =
  "shadow-[0_12px_34px_-8px_rgba(0,0,0,0.14),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-0.5px_0_rgba(255,255,255,0.55)] dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.52),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]"

/**
 * Everything that changes with `--app-bar-scrolled` shares one timing and only
 * touches `opacity` / `translate`: no layout per frame, and the browser can run
 * it off the main thread.
 */
const BAR_TIMING =
  "duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"

export const BAR_FADE = cn("opacity-(--app-bar-scrolled) transition-opacity", BAR_TIMING)

/** Content moves in from the capsule's round ends. */
export const BAR_INSET_START = cn(
  "translate-x-[calc(var(--app-bar-scrolled)*var(--app-bar-shift))] transition-[translate] [--app-bar-shift:20px] rtl:[--app-bar-shift:-20px]",
  BAR_TIMING
)
export const BAR_INSET_END = cn(
  "translate-x-[calc(var(--app-bar-scrolled)*var(--app-bar-shift))] transition-[translate] [--app-bar-shift:-10px] rtl:[--app-bar-shift:10px]",
  BAR_TIMING
)

/**
 * When the page bounces at its end, iOS takes a sticky bar to be above the screen and lets go of
 * everything painted on it: for a moment there is only an empty capsule. What reaches down into the
 * screen is kept, so each part of the bar has an invisible tail, longer than the bounce goes.
 */
export const BAR_KEEP =
  "supports-[-webkit-touch-callout:none]:after:pointer-events-none supports-[-webkit-touch-callout:none]:after:absolute supports-[-webkit-touch-callout:none]:after:start-0 supports-[-webkit-touch-callout:none]:after:top-full supports-[-webkit-touch-callout:none]:after:h-[min(320px,40dvh)] supports-[-webkit-touch-callout:none]:after:w-px"

/**
 * The room of an accessory at rest: at the end of the page on phones, below the bar on desktop.
 * `mark` selects what the accessory leaves in the page (it is in the HTML of the server already).
 */
export const reserveCss = (mark: string) => `
@media (max-width:767.98px){:root:has(${mark}:not([data-show=desktop])){--app-bar-accessory:60px}}
@media (min-width:768px){:root:has(${mark}:not([data-show=mobile])) [data-slot=app-bar]{padding-bottom:calc(0.75rem + 58px)}}`

/**
 * Counts how often the window has grown out of the phone layout. CSS hides the
 * tab bar then, but not a drawer or menu opened from it: those are portaled to
 * `<body>` and would stay open without their trigger.
 */
export function useDesktopEntries() {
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
