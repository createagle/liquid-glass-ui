"use client"

import * as React from "react"

import { mountMindMapViewer } from "./mindmap-viewer"

/**
 * Live, read-only mind map used wherever a saved diagram is displayed
 * outside the editing dialog — a fixed-height viewport (so a large map
 * doesn't shrink to illegibility) with the library's own pan/zoom, node
 * expand/collapse, and note hover/click all still working, instead of a
 * frozen SVG snapshot. The height comes from the node's `height` attribute;
 * mountMindMapViewer's own ResizeObserver re-fits when it changes, so height
 * updates must not remount (which would reset expand/collapse state).
 */
export function MindMapNodeViewer({
  data,
  height,
}: {
  data: string
  height: number
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    let cleanup: (() => void) | null = null

    void mountMindMapViewer(container, data).then((destroy) => {
      if (cancelled) {
        destroy?.()
        return
      }
      cleanup = destroy
    })

    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [data])

  return (
    <div
      ref={containerRef}
      data-diagram-viewport=""
      style={{ height }}
      className="w-full overflow-hidden rounded-lg [&_.smm-mind-map-container]:cursor-grab [&_.smm-mind-map-container]:active:cursor-grabbing"
    />
  )
}
