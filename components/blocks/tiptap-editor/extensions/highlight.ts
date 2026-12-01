import BaseHighlight from "@tiptap/extension-highlight"
import type { Attributes } from "@tiptap/core"

import { normalizeColor } from "../controls/color"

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
          return {
            "data-color": color,
            style: `background-color: ${color}; color: ${luminance > 0.179 ? "#000000" : "#ffffff"}`,
          }
        },
      },
    }
  },
})
