"use client"

import * as React from "react"

import { mountPannableSvg } from "./pannable-svg"

/**
 * Fixed-height, draggable/zoomable viewport for a static diagram SVG (drawio,
 * excalidraw). Theme adaptation is handled in styles.css: drawio SVGs carry
 * light-dark() colors resolved by a forced color-scheme, excalidraw SVGs get
 * dark mode via an invert filter — so the backdrop stays the page background.
 * Height comes from the node's `height` attribute; the content is
 * flex-centered, so height changes need no remount.
 */
export function PannableSvgViewer({
  svg,
  height,
}: {
  svg: string
  height: number
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const container = containerRef.current
    if (!container || !svg) return
    return mountPannableSvg(container, svg)
  }, [svg])

  return (
    <div
      ref={containerRef}
      data-diagram-viewport=""
      style={{ height }}
      className="w-full touch-none cursor-grab overflow-hidden rounded-lg active:cursor-grabbing"
    />
  )
}
