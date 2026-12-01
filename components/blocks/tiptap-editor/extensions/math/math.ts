import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import type { TiptapEditorMessages } from "../../i18n"
import { createMathView } from "./math-view"

export interface MathOptions {
  HTMLAttributes: Record<string, unknown>
  /** Injected so node-view UI text follows the editor locale. */
  getMessages: () => TiptapEditorMessages
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    mathCommands: {
      insertMath: (props: { latex: string; display?: boolean }) => ReturnType
    }
  }
}

/**
 * Inline LaTeX node rendered with KaTeX. `display: true` renders in KaTeX
 * display mode ($$…$$). Round-trips through markdown as $…$ / $$…$$.
 */
export const Math = Node.create<MathOptions>({
  name: "math",
  inline: true,
  group: "inline",
  atom: true,
  marks: "",

  addOptions() {
    return {
      HTMLAttributes: {},
      getMessages: () => {
        throw new Error("Math: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      latex: {
        default: "",
        parseHTML: (element) =>
          element.getAttribute("data-latex") ?? element.textContent ?? "",
        renderHTML: (attributes) => ({ "data-latex": attributes.latex }),
      },
      display: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-display") === "true",
        renderHTML: (attributes) =>
          attributes.display ? { "data-display": "true" } : {},
      },
    }
  },

  addCommands() {
    return {
      insertMath:
        ({ latex, display = false }) =>
        ({ commands }) => {
          if (!latex.trim()) return false
          return commands.insertContent({
            type: this.name,
            attrs: { latex, display },
          })
        },
    }
  },

  parseHTML() {
    return [{ tag: `span[data-content-type="${this.name}"]` }]
  },

  renderHTML({ node, HTMLAttributes }) {
    // The raw LaTeX stays as text content so the static renderer (and any
    // consumer without KaTeX) still shows something meaningful.
    return [
      "span",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-content-type": this.name,
      }),
      node.attrs.latex as string,
    ]
  },

  renderText({ node }) {
    return (node.attrs.latex as string) ?? ""
  },

  // $…$ and $$…$$ markdown round-trip.
  markdownTokenName: "math",

  markdownTokenizer: {
    name: "math",
    level: "inline",
    start: (src: string) => src.indexOf("$"),
    tokenize: (src: string) => {
      const display = /^\$\$([^$]+?)\$\$/.exec(src)
      if (display) {
        return {
          type: "math",
          raw: display[0],
          text: display[1].trim(),
          display: true,
        }
      }
      // No spaces directly inside the delimiters, per common md-math rules.
      const inline = /^\$([^$\n]+?)\$(?!\d)/.exec(src)
      if (inline && inline[1].trim()) {
        return {
          type: "math",
          raw: inline[0],
          text: inline[1].trim(),
          display: false,
        }
      }
      return undefined
    },
  },

  parseMarkdown(token, helpers) {
    return helpers.createNode("math", {
      latex: token.text ?? "",
      display: !!token.display,
    })
  },

  renderMarkdown(node) {
    const latex = (node.attrs?.latex as string) ?? ""
    return node.attrs?.display ? `$$${latex}$$` : `$${latex}$`
  },

  addNodeView() {
    return ReactNodeViewRenderer(createMathView(this.options.getMessages))
  },
})
