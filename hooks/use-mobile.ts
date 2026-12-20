import * as React from "react"

const MOBILE_BREAKPOINT = 768
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

function getSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches
}

/**
 * Whether the viewport is below `md:` (`768px`).
 * Returns `null` during SSR and hydration so inline components whose desktop
 * and mobile DOM structures differ can render both (`md:hidden` / `max-md:hidden`)
 * without flashing desktop on phones. Post-hydration mounts read the breakpoint
 * synchronously on the first render.
 */
export function useIsMobileLayout(): boolean | null {
  return React.useSyncExternalStore(subscribe, getSnapshot, () => null)
}

export function useIsMobile(): boolean {
  return React.useSyncExternalStore(subscribe, getSnapshot, () => false)
}
