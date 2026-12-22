import * as React from "react"

export const BAR_SHADOW =
  "shadow-[0_12px_34px_-8px_rgba(0,0,0,0.14),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-0.5px_0_rgba(255,255,255,0.55)] dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.52),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]"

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
