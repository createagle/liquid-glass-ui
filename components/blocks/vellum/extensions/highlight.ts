import BaseHighlight from "@tiptap/extension-highlight"
import { Color as BaseColor } from "@tiptap/extension-text-style"
import type { Attributes } from "@tiptap/core"

import { normalizeColor } from "../controls/color"

/**
 * Expose explicit text color via `--vellum-text-color` so an inner `<mark>`
 * highlight (whose contrast fallback protects readability when no text color
 * is set) yields to the user's chosen text color instead of overriding it.
 */
export const TextColor = BaseColor.extend({
  addGlobalAttributes() {
    const inherited = this.parent?.() ?? []
    return inherited.map((group) => {
      const colorAttr = group.attributes?.color
      if (!colorAttr) return group
      return {
        ...group,
        attributes: {
          ...group.attributes,
          color: {
            ...colorAttr,
            renderHTML: (attributes: Record<string, unknown>) => {
              const rendered = colorAttr.renderHTML?.(attributes) ?? {}
              const color =
                typeof attributes.color === "string"
                  ? attributes.color.trim()
                  : ""
              if (!rendered.style || !color) return rendered
              return {
                ...rendered,
                style: `${rendered.style}; --vellum-text-color: ${color}`,
              }
            },
          },
        },
      }
    })
  },
})

/** Keep a chosen background readable in both app themes. */
export const Highlight = BaseHighlight.extend({
  addAttributes() {
    const inherited: Attributes = this.parent?.() ?? {}
    return {
      ...inherited,
      color: {
        ...inherited.color,
        renderHTML: (attributes) => {
          const color = normalizeColor(attributes.color)
          if (!color) return {}
          const hex =
            color.length === 4
              ? color
                  .slice(1)
                  .split("")
                  .map((digit) => digit + digit)
                  .join("")
              : color.slice(1)
          const channels = [0, 2, 4].map((offset) => {
            const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
            return value <= 0.04045
              ? value / 12.92
              : ((value + 0.055) / 1.055) ** 2.4
          })
          const luminance =
            channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
          const contrast = luminance > 0.179 ? "#000000" : "#ffffff"
          return {
            "data-color": color,
            style: `background-color: ${color}; color: var(--vellum-text-color, ${contrast})`,
          }
        },
      },
    }
  },
})
