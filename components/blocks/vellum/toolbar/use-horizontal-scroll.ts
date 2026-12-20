"use client"

import * as React from "react"

const DRAG_THRESHOLD_PX = 4

/**
 * Enhances a horizontally scrollable toolbar (`overflow-x-auto`) for desktop
 * mice and narrow/emulated mobile viewports without touching native touch or
 * trackpad scrolling:
 * - Vertical mouse wheel scrolls the row horizontally when it overflows.
 * - Left-button mouse drag scrolls the row horizontally and suppresses the
 *   trailing click so releasing a drag over a button does not activate it.
 */
export function useHorizontalScroll<T extends HTMLElement = HTMLDivElement>() {
  const [node, setNode] = React.useState<T | null>(null)
  const suppressClickRef = React.useRef(false)

  React.useEffect(() => {
    if (!node) return

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return
      if (node.scrollWidth <= node.clientWidth + 1) return
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return

      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? node.clientWidth
            : 1
      const delta = event.deltaY * unit
      const sign = getComputedStyle(node).direction === "rtl" ? -1 : 1
      const prev = node.scrollLeft
      node.scrollLeft += delta * sign
      if (node.scrollLeft !== prev) {
        event.preventDefault()
      }
    }

    let drag: {
      pointerId: number
      startX: number
      startScrollLeft: number
      moved: boolean
    } | null = null
    let clearTimer: number | null = null

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return
      const dx = event.clientX - drag.startX
      if (!drag.moved) {
        if (Math.abs(dx) < DRAG_THRESHOLD_PX) return
        drag.moved = true
        suppressClickRef.current = true
      }
      event.preventDefault()
      node.scrollLeft = drag.startScrollLeft - dx
    }

    const endDrag = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return
      const wasDragged = drag.moved
      drag = null
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", endDrag)
      window.removeEventListener("pointercancel", endDrag)
      if (wasDragged) {
        if (clearTimer !== null) window.clearTimeout(clearTimer)
        clearTimer = window.setTimeout(() => {
          suppressClickRef.current = false
          clearTimer = null
        }, 0)
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return
      if (node.scrollWidth <= node.clientWidth + 1) return
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startScrollLeft: node.scrollLeft,
        moved: false,
      }
      window.addEventListener("pointermove", onPointerMove)
      window.addEventListener("pointerup", endDrag)
      window.addEventListener("pointercancel", endDrag)
    }

    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClickRef.current) return
      suppressClickRef.current = false
      if (clearTimer !== null) {
        window.clearTimeout(clearTimer)
        clearTimer = null
      }
      event.preventDefault()
      event.stopPropagation()
    }

    node.addEventListener("wheel", onWheel, { passive: false })
    node.addEventListener("pointerdown", onPointerDown)
    node.addEventListener("click", onClickCapture, true)

    return () => {
      node.removeEventListener("wheel", onWheel)
      node.removeEventListener("pointerdown", onPointerDown)
      node.removeEventListener("click", onClickCapture, true)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", endDrag)
      window.removeEventListener("pointercancel", endDrag)
      if (clearTimer !== null) window.clearTimeout(clearTimer)
    }
  }, [node])

  return setNode
}
