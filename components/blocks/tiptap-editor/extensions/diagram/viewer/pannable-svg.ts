const MIN_SCALE = 0.3
const MAX_SCALE = 4
/** Breathing room between the fitted diagram and the viewport's edges. */
const FIT_PADDING = 24

/**
 * Wires up drag-to-pan + wheel-to-zoom on a static SVG string, mounted into a
 * fixed-size container — the "diagram in a pannable viewport" treatment
 * simple-mind-map gets for free from its own canvas, built by hand here since
 * drawio/excalidraw diagrams are frozen SVG snapshots with no live library
 * instance behind them.
 *
 * Returns a cleanup function.
 */
export function mountPannableSvg(
  container: HTMLElement,
  svg: string,
): () => void {
  const content = document.createElement("div")
  // Anchor for the theme-adaptation rules in styles.css — they must hit the
  // diagram SVG only, not e.g. the lucide icons in the hover edit buttons,
  // which share the same [data-content-type] ancestor.
  content.setAttribute("data-diagram-svg", "")
  content.className =
    "flex h-full w-full items-center justify-center p-4 [&_svg]:h-auto [&_svg]:max-w-none"
  content.style.transformOrigin = "center center"
  content.innerHTML = svg
  container.appendChild(content)

  let x = 0
  let y = 0
  let scale = 1
  // Fitting an oversized diagram can land below the wheel floor; the floor
  // follows it down so zooming out never snaps the view *up* to MIN_SCALE.
  let minScale = MIN_SCALE
  const applyTransform = () => {
    content.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
  }

  // Scale the diagram down (never up) so the whole box is visible on first
  // paint — the initial-fit treatment the mind map viewer gets from
  // fitViewerContent(), reimplemented for a static SVG. The content div is
  // flex-centered with transform-origin at its center, so setting the scale
  // and zeroing the pan is all a centered fit takes.
  const fitToContainer = () => {
    const svgEl = content.querySelector("svg")
    if (!svgEl || !container.clientWidth || !container.clientHeight) return
    // The measured box includes the current transform — divide it out so
    // the target scale is absolute, not relative to a previous fit.
    const rect = svgEl.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const availWidth = Math.max(container.clientWidth - FIT_PADDING * 2, 50)
    const availHeight = Math.max(container.clientHeight - FIT_PADDING * 2, 50)
    scale = Math.min(
      1,
      (availWidth * scale) / rect.width,
      (availHeight * scale) / rect.height,
    )
    minScale = Math.min(MIN_SCALE, scale)
    x = 0
    y = 0
    applyTransform()
  }
  fitToContainer()

  // Refit when the viewport changes size (height drag, fullscreen toggle,
  // window resize) — same behavior as the mind map viewer's ResizeObserver.
  // The size comparison skips the observer's initial fire-on-observe, and
  // also lets a container that mounted at zero size (hidden tab) get its
  // first real fit once it becomes measurable.
  const lastSize = {
    width: container.clientWidth,
    height: container.clientHeight,
  }
  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = container
    if (
      Math.abs(clientWidth - lastSize.width) < 1 &&
      Math.abs(clientHeight - lastSize.height) < 1
    ) {
      return
    }
    lastSize.width = clientWidth
    lastSize.height = clientHeight
    fitToContainer()
  })
  resizeObserver.observe(container)

  let dragging: {
    startX: number
    startY: number
    originX: number
    originY: number
  } | null = null

  const onPointerDown = (e: PointerEvent) => {
    dragging = { startX: e.clientX, startY: e.clientY, originX: x, originY: y }
    container.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return
    x = dragging.originX + (e.clientX - dragging.startX)
    y = dragging.originY + (e.clientY - dragging.startY)
    applyTransform()
  }
  const onPointerUp = () => {
    dragging = null
  }
  // Not passive: needs to preventDefault to stop the page from scrolling
  // while the pointer is over the diagram.
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    scale = Math.min(MAX_SCALE, Math.max(minScale, scale - e.deltaY * 0.001))
    applyTransform()
  }

  container.addEventListener("pointerdown", onPointerDown)
  container.addEventListener("pointermove", onPointerMove)
  container.addEventListener("pointerup", onPointerUp)
  container.addEventListener("pointerleave", onPointerUp)
  container.addEventListener("wheel", onWheel, { passive: false })

  return () => {
    resizeObserver.disconnect()
    container.removeEventListener("pointerdown", onPointerDown)
    container.removeEventListener("pointermove", onPointerMove)
    container.removeEventListener("pointerup", onPointerUp)
    container.removeEventListener("pointerleave", onPointerUp)
    container.removeEventListener("wheel", onWheel)
    content.remove()
  }
}
