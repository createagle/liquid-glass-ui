import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import type { TiptapEditorMessages } from "../../i18n"
import {
  ICON_DEFAULT_SIZE,
  normalizeIconColor,
  normalizeIconName,
  normalizeIconSize,
} from "../content-blocks/icon"
import { createInlineIconView } from "./inline-icon-view"

export interface InlineIconOptions {
  /** Injected so node-view UI text follows the editor locale. */
  getMessages: () => TiptapEditorMessages
}

export interface InsertInlineIconOptions {
  name?: string
  size?: number
  color?: string
  backgroundColor?: string
}

/** Padding/radius around the icon when a background chip color is set,
 *  proportional to size so small and large icons both look right. Exported
 *  so the node view can render an identical live preview while editing. */
export function chipMetrics(size: number): { padding: number; radius: number } {
  const padding = Math.max(2, Math.round(size * 0.18))
  const radius = Math.max(4, Math.round((size + padding * 2) * 0.22))
  return { padding, radius }
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    inlineIconCommands: {
      insertInlineIcon: (options?: InsertInlineIconOptions) => ReturnType
    }
  }
}

/**
 * A standalone inline icon: any Iconify icon dropped into a line of text, with
 * adjustable size and color. Like the card icon, only the validated *name*,
 * size and color are persisted — the SVG is rendered live in the editor
 * (<DynamicIcon>) and inlined from Iconify at read time (enhance-icons.ts),
 * so stored markup never carries arbitrary SVG.
 */
export const InlineIcon = Node.create<InlineIconOptions>({
  name: "inlineIcon",
  inline: true,
  group: "inline",
  atom: true,
  marks: "",
  draggable: true,

  addOptions() {
    return {
      getMessages: () => {
        throw new Error("InlineIcon: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      name: {
        default: "lucide:star",
        parseHTML: (element) => element.getAttribute("data-block-icon"),
        renderHTML: () => ({}),
      },
      size: {
        default: ICON_DEFAULT_SIZE,
        parseHTML: (element) => element.getAttribute("data-icon-size"),
        renderHTML: () => ({}),
      },
      color: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-icon-color"),
        renderHTML: () => ({}),
      },
      backgroundColor: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-icon-bg"),
        renderHTML: () => ({}),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-content-type="inline-icon"]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const name = normalizeIconName(node.attrs.name)
    const size = normalizeIconSize(node.attrs.size)
    const color = normalizeIconColor(node.attrs.color)
    const backgroundColor = normalizeIconColor(node.attrs.backgroundColor)
    const { padding, radius } = chipMetrics(size)

    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "inline-icon",
        "data-block-icon": name,
        "data-icon-size": String(size),
        "data-icon-color": color,
        ...(backgroundColor ? { "data-icon-bg": backgroundColor } : {}),
        class: "inline-flex",
        style: [
          `width:${size}px`,
          `height:${size}px`,
          color ? `color:${color}` : "",
          backgroundColor
            ? `background-color:${backgroundColor};padding:${padding}px;border-radius:${radius}px`
            : "",
        ]
          .filter(Boolean)
          .join(";"),
      }),
    ]
  },

  renderText() {
    return ""
  },

  addCommands() {
    return {
      insertInlineIcon:
        ({
          name = "lucide:star",
          size = ICON_DEFAULT_SIZE,
          color = "",
          backgroundColor = "",
        } = {}) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { name, size, color, backgroundColor },
          }),
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(
      createInlineIconView(this.options.getMessages),
      { as: "span" },
    )
  },
})
