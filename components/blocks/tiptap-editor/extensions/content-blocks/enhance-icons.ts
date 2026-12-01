import { loadIcon } from "@iconify/react"

import {
  ICON_DEFAULT_SIZE,
  normalizeIconColor,
  normalizeIconName,
  normalizeIconSize,
} from "./icon"

/**
 * Static-renderer counterpart of the editor's <DynamicIcon>: fills every icon
 * placeholder (`[data-block-icon]`, emitted by Card.renderHTML and the inline
 * Icon node) with an SVG fetched — and cached — from the Iconify API.
 *
 * Optional `data-icon-size` (px) and `data-icon-color` refine inline icons;
 * cards omit both and fall back to the default size / inherited chip color.
 *
 * Persisted content carries only the validated icon *name*, size and color;
 * the SVG body always comes from Iconify for that name, never from the stored
 * document, so this can't inject arbitrary markup.
 */
export function mountBlockIcons(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>("[data-block-icon]").forEach((el) => {
    if (el.dataset.iconMounted === "yes") return
    const name = normalizeIconName(el.getAttribute("data-block-icon"))
    if (!name) return
    el.dataset.iconMounted = "yes"

    const size = el.hasAttribute("data-icon-size")
      ? normalizeIconSize(el.getAttribute("data-icon-size"))
      : ICON_DEFAULT_SIZE
    const color = normalizeIconColor(el.getAttribute("data-icon-color"))

    void loadIcon(name)
      .then(({ left = 0, top = 0, width = 16, height = 16, body }) => {
        const svg = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "svg",
        )
        svg.setAttribute("xmlns", "http://www.w3.org/2000/svg")
        svg.setAttribute("viewBox", `${left} ${top} ${width} ${height}`)
        svg.setAttribute("width", String(size))
        svg.setAttribute("height", String(size))
        svg.setAttribute("aria-hidden", "true")
        // Assigning to style.color parses a single color via the CSSOM; an
        // invalid value is ignored, never expanded into other properties.
        if (color) svg.style.color = color
        svg.innerHTML = body
        el.replaceChildren(svg)
      })
      .catch(() => {
        // Leave the empty placeholder in place; allow a later pass to retry.
        el.dataset.iconMounted = ""
      })
  })
}
