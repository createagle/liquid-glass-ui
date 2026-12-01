/**
 * Preview-viewport height shared by all diagram blocks (mind map /
 * excalidraw / drawio). Kept free of Tiptap imports so the static content
 * renderer can use it without pulling ProseMirror into its bundle.
 */

/** Default preview viewport height — matches the previous fixed h-96. */
export const DIAGRAM_DEFAULT_HEIGHT = 384
export const DIAGRAM_MIN_HEIGHT = 160
export const DIAGRAM_MAX_HEIGHT = 1200

/** Coerce a stored/dragged height into a sane pixel value. */
export function clampDiagramHeight(value: unknown): number {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return DIAGRAM_DEFAULT_HEIGHT
  return Math.min(
    DIAGRAM_MAX_HEIGHT,
    Math.max(DIAGRAM_MIN_HEIGHT, Math.round(n)),
  )
}
