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

/**
 * Registers a diagram block of the static content renderer for a fullscreen
 * button; returns the cleanup. The renderer draws the button itself (a glass
 * `Button` portaled into the block, see `DiagramFullscreenButton`), so it keeps
 * the page's glass settings.
 */
export type AttachFullscreen = (root: HTMLElement) => () => void

/** Marks `root` as a fullscreen target, with the hover group its button reveals on. */
export function markFullscreenRoot(root: HTMLElement) {
  root.setAttribute("data-diagram-fullscreen-root", "")
  root.classList.add("group/diagramview", "relative")
}
