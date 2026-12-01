import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import type { TiptapEditorMessages } from "../../i18n"
import { createMermaidView } from "./mermaid-view"

export interface MermaidOptions {
  HTMLAttributes: Record<string, unknown>
  /** Injected so node-view UI text follows the editor locale. */
  getMessages: () => TiptapEditorMessages
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    mermaidCommands: {
      setMermaid: (props: { code: string }) => ReturnType
      updateMermaid: (props: { code: string }) => ReturnType
    }
  }
}

export const DEFAULT_MERMAID_CODE = "flowchart TD\n  A[Start] --> B[End]"

/**
 * Notion-style mermaid block. Mirrors the reference block-editor's dedicated
 * node approach: the code is kept in an attribute so NodeView#updateAttributes
 * can persist an edit as a single, explicit document transaction. Older
 * exported documents may still carry the source as text content, so rendering
 * keeps that as a read fallback until the next edit migrates the node.
 */
export const Mermaid = Node.create<MermaidOptions>({
  name: "mermaid",
  group: "block",
  // Retain the former text content shape so exported documents created before
  // `code` became an attribute remain loadable.
  content: "text*",
  marks: "",
  atom: true,
  draggable: true,
  allowGapCursor: true,
  // Registered before codeBlock so our markdown handler gets first pick of
  // fenced code tokens (returning null falls through to codeBlock).
  priority: 150,

  addOptions() {
    return {
      HTMLAttributes: {},
      getMessages: () => {
        throw new Error("Mermaid: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      code: {
        default: "",
        parseHTML: (element) => element.textContent ?? "",
        // Mermaid source belongs in the element text content, never as an
        // HTML attribute where quotes/newlines are fragile.
        renderHTML: () => ({}),
      },
      "data-content-type": {
        default: this.name,
      },
    }
  },

  addCommands() {
    return {
      setMermaid:
        ({ code }) =>
        ({ commands }) => {
          if (!code) return false

          return commands.insertContent({
            type: this.name,
            attrs: { code },
          })
        },
      updateMermaid:
        ({ code }) =>
        ({ commands }) => {
          if (!code) return false
          return commands.updateAttributes(this.name, { code })
        },
    }
  },

  parseHTML() {
    return [{ tag: `div[data-content-type="${this.name}"]` }]
  },

  renderText({ node }) {
    return (node.attrs.code as string) || node.textContent || ""
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes),
      (node.attrs.code as string) || node.textContent || "",
    ]
  },

  // ```mermaid fences round-trip through markdown copy/paste.
  markdownTokenName: "code",

  parseMarkdown(token, helpers) {
    if (token.lang !== "mermaid") {
      // Not ours — let the codeBlock handler take it.
      return null as never
    }
    return helpers.createNode("mermaid", { code: token.text ?? "" })
  },

  renderMarkdown(node) {
    const code =
      (node.attrs?.code as string) ||
      node.content?.map((child) => child.text ?? "").join("") ||
      ""
    return `\`\`\`mermaid\n${code}\n\`\`\``
  },

  addNodeView() {
    return ReactNodeViewRenderer(createMermaidView(this.options.getMessages), {
      attrs: () => ({ contentEditable: "false" }),
    })
  },
})
