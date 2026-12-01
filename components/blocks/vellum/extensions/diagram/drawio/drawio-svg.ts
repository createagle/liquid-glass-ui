/**
 * Drop the mxGraph source copy draw.io embeds in exported SVGs. The editable
 * XML (images inline as data URIs) is stored separately in the node's `data`
 * attr and the stored SVG is never re-imported into draw.io, so this
 * `content` attribute is a redundant second copy. Removing it does not
 * affect display.
 */
export function stripDrawioSvgSource(svg: string): string {
  return svg.replace(
    /(<svg\b[^>]*?)\s+content="[^"]*"([^>]*>)/i,
    (_whole, before: string, after: string) => `${before}${after}`,
  )
}
