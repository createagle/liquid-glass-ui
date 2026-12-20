const BLOCKED_ELEMENTS =
  "script,style,iframe,object,embed,link,meta,base,form,input,button,textarea,select,option"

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

function isSafeUrl(element: Element, attribute: string, value: string) {
  const compact = value.replace(/[\u0000-\u0020\u007f]/g, "")
  if (!compact) return true
  if (/^(javascript|vbscript|file):/i.test(compact)) return false

  if (/^data:/i.test(compact)) {
    const isImageLocation =
      (element.tagName.toLowerCase() === "img" && attribute === "src") ||
      (element.tagName.toLowerCase() === "image" &&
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

function sanitizeStyle(element: HTMLElement | SVGElement) {
  const original = element.getAttribute("style")
  if (!original) return

  const safe: string[] = []
  for (const declaration of original.split(";")) {
    const separator = declaration.indexOf(":")
    if (separator < 1) continue
    const property = declaration.slice(0, separator).trim().toLowerCase()
    const value = declaration.slice(separator + 1).trim()
    if (
      (/^--cols-[dtm]$/.test(property) && /^[1-4]$/.test(value)) ||
      (/^--(?:row|col)-gap$/.test(property) &&
        /^(?:\d|[1-5]\d|6[0-4])px$/.test(value)) ||
      (/^--tpl-[dt]$/.test(property) &&
        /^(?:minmax\(0, \d+(?:\.\d+)?fr\)(?:\s+|$)){1,4}$/.test(value))
    ) {
      safe.push(`${property}: ${value}`)
      continue
    }
    if (!SAFE_STYLE_PROPERTIES.has(property) || !value) continue
    if (
      /expression\s*\(|@import|behavior\s*:|-moz-binding/i.test(value) ||
      (/url\s*\(/i.test(value) &&
        !/url\s*\(\s*["']?#[-\w]+["']?\s*\)/i.test(value))
    ) {
      continue
    }
    safe.push(`${property}: ${value}`)
  }

  if (safe.length > 0) element.setAttribute("style", safe.join("; "))
  else element.removeAttribute("style")
}

/**
 * Browser-side defense for both legacy HTML and HTML/SVG generated from
 * stored document attributes. Tiptap JSON remains the canonical write
 * format; this sanitizer protects historical/imported content at render time.
 */
export function sanitizeVellumHtml(value: string): string {
  if (!value || typeof document === "undefined") return ""

  const template = document.createElement("template")
  template.innerHTML = value
  template.content.querySelectorAll(BLOCKED_ELEMENTS).forEach((node) => {
    node.remove()
  })

  template.content.querySelectorAll("*").forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase()
      if (
        name.startsWith("on") ||
        name === "srcdoc" ||
        name === "autofocus" ||
        name === "srcset" ||
        (URL_ATTRIBUTES.has(name) && !isSafeUrl(element, name, attribute.value))
      ) {
        element.removeAttribute(attribute.name)
      }
    }

    if (element instanceof HTMLElement || element instanceof SVGElement) {
      sanitizeStyle(element)
    }
    if (
      element.tagName.toLowerCase() === "a" &&
      element.getAttribute("target") === "_blank"
    ) {
      element.setAttribute("rel", "noopener noreferrer")
    }
  })

  return template.innerHTML
}
