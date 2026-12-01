import { mergeAttributes, Node } from "@tiptap/core"

import type { TiptapEditorMessages } from "../../i18n"
import {
  cardAccentClass,
  cardAccentStyle,
  cardCustomColor,
  normalizeBlockColor,
  normalizeCardVariant,
} from "./icon"

export interface ToggleOptions {
  getMessages: () => TiptapEditorMessages
}

export interface InsertToggleOptions {
  title?: string
  open?: boolean
  variant?: string
  color?: string
}

export const TOGGLE_OPEN_EVENT = "tiptap:toggle-open"

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    toggleCommands: {
      insertToggle: (options?: InsertToggleOptions) => ReturnType
      convertCardToToggle: (pos: number) => ReturnType
    }
  }
}

/** Shared schema: reader HTML uses native details without editor dependencies. */
export const ToggleNode = Node.create<ToggleOptions>({
  name: "toggle",
  group: "block",
  content: "toggleTitle toggleBody",
  defining: true,
  isolating: true,
  draggable: true,
  allowGapCursor: true,

  addOptions() {
    return {
      getMessages: () => {
        throw new Error("Toggle: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      open: {
        default: false,
        parseHTML: (element) => element.hasAttribute("open"),
        renderHTML: () => ({}),
      },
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
    return [{ tag: 'details[data-content-type="toggle"]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const color = cardCustomColor(node.attrs)
    return [
      "details",
      mergeAttributes(HTMLAttributes, {
        "data-content-type": "toggle",
        "data-variant": normalizeCardVariant(node.attrs.variant),
        ...(color ? { "data-color": color } : {}),
        ...(node.attrs.open === true ? { open: "" } : {}),
        class: `tiptap-toggle rounded-[16px] border bg-(--tiptap-well) ${cardAccentClass(node.attrs)}`,
        ...(cardAccentStyle(node.attrs)
          ? { style: cardAccentStyle(node.attrs) }
          : {}),
      }),
      0,
    ]
  },

  renderMarkdown(node, helpers) {
    return helpers.renderChildren(node.content ?? [], "\n\n")
  },

  addCommands() {
    return {
      insertToggle:
        (options = {}) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: {
              open: options.open === true,
              variant: normalizeCardVariant(options.variant),
              color: normalizeBlockColor(options.color),
            },
            content: [
              {
                type: "toggleTitle",
                content: [
                  {
                    type: "text",
                    text: options.title || this.options.getMessages().toggleTitle,
                  },
                ],
              },
              { type: "toggleBody", content: [{ type: "paragraph" }] },
            ],
          }),
      convertCardToToggle:
        (pos) =>
        ({ tr, dispatch }) => {
          const card = tr.doc.nodeAt(pos)
          if (card?.type.name !== "card") return false
          const heading =
            card.firstChild?.type.name === "heading" ? card.firstChild : null
          const body = heading ? card.content.cut(heading.nodeSize) : card.content
          const toggle = this.type.create(
            {
              ...card.attrs,
              open: false,
            },
            [
              this.editor.schema.nodes.toggleTitle.create(
                null,
                heading?.content.size
                  ? heading.content
                  : this.editor.schema.text(
                      this.options.getMessages().toggleTitle,
                    ),
              ),
              this.editor.schema.nodes.toggleBody.create(
                null,
                body.size ? body : this.editor.schema.nodes.paragraph.create(),
              ),
            ],
          )
          if (dispatch) tr.replaceWith(pos, pos + card.nodeSize, toggle)
          return true
        },
    }
  },
})

/** A real textblock so existing inline icons and formatting commands work. */
export const ToggleTitle = Node.create({
  name: "toggleTitle",
  content: "inline*",
  defining: true,
  selectable: false,

  parseHTML() {
    return [{ tag: "summary" }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "summary",
      mergeAttributes(HTMLAttributes, {
        "data-toggle-title": "",
        class: "tiptap-toggle-summary",
      }),
      0,
    ]
  },

  renderMarkdown(node, helpers) {
    return helpers.renderChildren(node.content ?? [])
  },

  addKeyboardShortcuts() {
    return {
      Enter: () => {
        const { $from } = this.editor.state.selection
        if ($from.parent.type.name !== this.name) return false
        const dom = this.editor.view.nodeDOM($from.before($from.depth - 1))
        if (dom instanceof HTMLElement) {
          const root = dom.matches('[data-content-type="toggle"]')
            ? dom
            : dom.querySelector('[data-content-type="toggle"]')
          root?.dispatchEvent(new Event(TOGGLE_OPEN_EVENT))
        }
        return this.editor.commands.setTextSelection($from.after() + 2)
      },
    }
  },
})

export const ToggleBody = Node.create({
  name: "toggleBody",
  content: "block+",
  defining: true,
  selectable: false,

  parseHTML() {
    return [{ tag: 'div[data-toggle-body]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-toggle-body": "",
        class: "tiptap-toggle-body",
      }),
      0,
    ]
  },

  renderMarkdown(node, helpers) {
    return helpers.renderChildren(node.content ?? [], "\n\n")
  },
})
