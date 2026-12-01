/**
 * Fullscreen support for diagram previews (mind map / excalidraw / drawio).
 *
 * The fullscreen root is the whole diagram block element (marked with
 * `data-diagram-fullscreen-root`); styles.css stretches the inner
 * `data-diagram-viewport` container to fill it while fullscreen. The mind
 * map's own ResizeObserver (mindmap-viewer.ts) re-fits its content on the
 * resulting size change; pannable SVGs are flex-centered and adapt for free.
 */

/** Enter/exit fullscreen on a diagram block element. */
export function toggleDiagramFullscreen(root: HTMLElement) {
  if (document.fullscreenElement === root) {
    void document.exitFullscreen()
  } else {
    void root.requestFullscreen()
  }
}

/* Inline lucide maximize-2 / minimize-2, for the non-React renderer path. */
const ICON_SVG_OPEN =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
const MAXIMIZE_ICON = `${ICON_SVG_OPEN}<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>`
const MINIMIZE_ICON = `${ICON_SVG_OPEN}<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>`

export interface FullscreenLabels {
  enter: string
  exit: string
}

/**
 * Vanilla-DOM fullscreen toggle button for the static content renderer,
 * where diagram blocks are plain HTML with no React tree behind them.
 * Appends the button to `root`, keeps its icon/label in sync with the
 * fullscreen state, and returns a cleanup function.
 */
export function attachFullscreenButton(
  root: HTMLElement,
  labels: FullscreenLabels,
): () => void {
  root.setAttribute("data-diagram-fullscreen-root", "")
  root.classList.add("group/diagramview", "relative")

  const button = document.createElement("button")
  button.type = "button"
  button.className =
    "absolute top-2 right-2 z-10 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border bg-background/80 text-muted-foreground opacity-0 shadow-xs backdrop-blur-sm transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover/diagramview:opacity-100"

  const sync = () => {
    const active = document.fullscreenElement === root
    button.innerHTML = active ? MINIMIZE_ICON : MAXIMIZE_ICON
    const label = active ? labels.exit : labels.enter
    button.setAttribute("aria-label", label)
    button.title = label
  }
  sync()

  button.addEventListener("click", () => toggleDiagramFullscreen(root))
  document.addEventListener("fullscreenchange", sync)
  root.appendChild(button)

  return () => {
    document.removeEventListener("fullscreenchange", sync)
    button.remove()
  }
}
