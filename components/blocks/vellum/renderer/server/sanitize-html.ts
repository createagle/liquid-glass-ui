import sanitizeHtml from "sanitize-html"

const SAFE_TAGS = [
  "a",
  "article",
  "blockquote",
  "br",
  "code",
  "col",
  "colgroup",
  "dd",
  "details",
  "div",
  "dl",
  "dt",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "img",
  "li",
  "mark",
  "ol",
  "p",
  "pre",
  "s",
  "span",
  "strong",
  "summary",
  "sub",
  "sup",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "u",
  "ul",
  // SVG labels may contain HTML inside foreignObject. Their descendants
  // pass through the same tag, URL and style allowlists as document HTML.
  "svg",
  "foreignObject",
  "switch",
  "g",
  "path",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "rect",
  "text",
  "tspan",
  "defs",
  "clipPath",
  "mask",
  "linearGradient",
  "radialGradient",
  "stop",
  "pattern",
  "use",
  "image",
  "title",
  "desc",
  "marker",
  "symbol",
]

const URL_ATTRIBUTES = new Set([
  "href",
  "src",
  "xlink:href",
  "poster",
  "action",
  "formaction",
])

const SAFE_STYLE_PROPERTIES = new Set([
  "display",
  "align-items",
  "justify-content",
  "box-sizing",
  "overflow",
  "font-family",
  "padding",
  "padding-top",
  "margin-left",
  "border-radius",
  "border-left-color",
  "border-inline-start-color",
  "word-wrap",
  "aspect-ratio",
  "background-color",
  "color",
  "--vellum-text-color",
  "fill",
  "font-size",
  "font-style",
  "font-weight",
  "height",
  "line-height",
  "max-height",
  "max-width",
  "min-height",
  "min-width",
  "opacity",
  "stroke",
  "stroke-width",
  "text-align",
  "text-decoration",
  "vertical-align",
  "white-space",
  "width",
])

function isSafeUrl(tagName: string, attribute: string, value: string) {
  const compact = value.replace(/[\u0000-\u0020\u007f]/g, "")
  if (!compact) return true
  if (/^(javascript|vbscript|file):/i.test(compact)) return false

  if (/^data:/i.test(compact)) {
    const isImageLocation =
      (tagName.toLowerCase() === "img" && attribute === "src") ||
      (tagName.toLowerCase() === "image" &&
        (attribute === "href" || attribute === "xlink:href"))
    return (
      isImageLocation &&
      /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,/i.test(compact)
    )
  }

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1]?.toLowerCase()
  if (!scheme) return true
  if (scheme === "http" || scheme === "https") return true
  if (scheme === "blob" && attribute === "src") return true
  return attribute === "href" && (scheme === "mailto" || scheme === "tel")
}

function sanitizeStyle(value: string): string | null {
  const safe: string[] = []
  for (const declaration of value.split(";")) {
    const separator = declaration.indexOf(":")
    if (separator < 1) continue
    const property = declaration.slice(0, separator).trim().toLowerCase()
    const styleValue = declaration.slice(separator + 1).trim()
    if (
      (/^--cols-[dtm]$/.test(property) && /^[1-4]$/.test(styleValue)) ||
      (/^--(?:row|col)-gap$/.test(property) &&
        /^(?:\d|[1-5]\d|6[0-4])px$/.test(styleValue)) ||
      (/^--tpl-[dt]$/.test(property) &&
        /^(?:minmax\(0, \d+(?:\.\d+)?fr\)(?:\s+|$)){1,4}$/.test(styleValue))
    ) {
      safe.push(`${property}: ${styleValue}`)
      continue
    }
    if (!SAFE_STYLE_PROPERTIES.has(property) || !styleValue) continue
    if (
      /expression\s*\(|@import|behavior\s*:|-moz-binding/i.test(styleValue) ||
      (/url\s*\(/i.test(styleValue) &&
        !/url\s*\(\s*["']?#[-\w]+["']?\s*\)/i.test(styleValue))
    ) {
      continue
    }
    safe.push(`${property}: ${styleValue}`)
  }
  return safe.length > 0 ? safe.join("; ") : null
}

/** Server-side counterpart of the browser sanitizer used by the editor. */
export function sanitizeVellumHtmlServer(value: string): string {
  if (!value) return ""
  return sanitizeHtml(value, {
    allowedTags: SAFE_TAGS,
    allowedAttributes: false,
    allowProtocolRelative: true,
    allowedSchemes: ["http", "https", "mailto", "tel", "data", "blob"],
    enforceHtmlBoundary: true,
    parser: {
      lowerCaseTags: false,
      lowerCaseAttributeNames: false,
    },
    transformTags: {
      "*": (tagName, attributes) => {
        const next: Record<string, string> = {}
        for (const [rawName, rawValue] of Object.entries(attributes)) {
          const name = rawName.toLowerCase()
          if (
            name.startsWith("on") ||
            name === "srcdoc" ||
            name === "autofocus" ||
            name === "srcset"
          ) {
            continue
          }
          if (URL_ATTRIBUTES.has(name) && !isSafeUrl(tagName, name, rawValue)) {
            continue
          }
          if (name === "style") {
            const style = sanitizeStyle(rawValue)
            if (style) next[rawName] = style
            continue
          }
          next[rawName] = rawValue
        }
        if (tagName.toLowerCase() === "a" && next.target === "_blank") {
          next.rel = "noopener noreferrer"
        }
        return { tagName, attribs: next }
      },
    },
  })
}
