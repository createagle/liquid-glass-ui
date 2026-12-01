import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import type { TiptapEditorMessages } from "../../i18n"
import { createCardView } from "./card-view"
import {
  CARD_BODY_CLASS,
  cardAccentClass,
  cardAccentStyle,
  cardCustomColor,
  normalizeBlockColor,
  normalizeCardVariant,
} from "./icon"

export interface CardOptions {
  /** Injected so node-view UI text follows the editor locale. */
  getMessages: () => TiptapEditorMessages
}

export interface InsertCardOptions {
  variant?: string
  color?: string
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    cardCommands: {
      insertCard: (options?: InsertCardOptions) => ReturnType
    }
  }
}

const CARD_BASE_CLASS =
  "flex flex-col rounded-[16px] border bg-(--tiptap-well) p-4 transition-colors duration-200 ease-apple"

/**
 * A generic card container. It imposes no structure — the user composes it
 * freely (drop in an inline icon, a heading, paragraphs, lists…). The only
 * stored attribute is an optional accent `variant` (a colored left border);
 * `neutral` is a plain card.
 */
export const Card = Node.create<CardOptions>({
  name: "card",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,
  draggable: true,
  allowGapCursor: true,

  addOptions() {
    return {
      getMessages: () => {
        throw new Error("Card: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      variant: {
        default: "neutral",
        parseHTML: (element) => element.getAttribute("data-variant"),
        renderHTML: () => ({}),
      },
      color: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-color") ?? "",
        renderHTML: () => ({}),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-content-type="card"]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const variant = normalizeCardVariant(node.attrs.variant)
    const color = cardCustomColor(node.attrs)
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "card",
        "data-variant": variant,
        ...(color ? { "data-color": color } : {}),
        class: `${CARD_BASE_CLASS} ${cardAccentClass(node.attrs)}`,
        ...(cardAccentStyle(node.attrs)
          ? { style: cardAccentStyle(node.attrs) }
          : {}),
      }),
      ["div", { "data-card-body": "", class: CARD_BODY_CLASS }, 0],
    ]
  },

  renderMarkdown(node, helpers) {
    return helpers.renderChildren(node.content ?? [], "\n\n")
  },

  addCommands() {
    return {
      insertCard:
        ({ variant = "neutral", color = "" } = {}) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { variant, color: normalizeBlockColor(color) },
            content: [{ type: "paragraph" }],
          }),
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(createCardView(this.options.getMessages))
  },
})
