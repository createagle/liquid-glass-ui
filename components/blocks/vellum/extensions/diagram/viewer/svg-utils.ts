/**
 * Ensure an exported SVG string carries a `viewBox` (derived from its
 * width/height attributes when missing) so CSS `max-width` scaling keeps the
 * aspect ratio instead of leaving a fixed-height empty canvas.
 */
export function normalizeSvgSize(svgString: string): string {
  if (!svgString) return ""

  try {
    const doc = new DOMParser().parseFromString(svgString, "image/svg+xml")
    const svg = doc.documentElement
    if (svg.nodeName.toLowerCase() !== "svg") return svgString

    if (!svg.getAttribute("viewBox")) {
      const width = Number.parseFloat(svg.getAttribute("width") ?? "")
      const height = Number.parseFloat(svg.getAttribute("height") ?? "")
      if (width > 0 && height > 0) {
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`)
      }
    }
    return new XMLSerializer().serializeToString(svg)
  } catch {
    return svgString
  }
}
