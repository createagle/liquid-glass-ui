import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import type { TiptapEditorMessages } from "../../i18n"
import { clampDiagramHeight } from "../diagram/diagram-sizing"
import { normalizeEmbedAspectRatio } from "./embed-sizing"
import { createEmbedView } from "./embed-view"
import { resolveEmbedUrl } from "./providers"

export interface EmbedOptions {
  HTMLAttributes: Record<string, unknown>
  /** Injected so node-view UI text follows the editor locale. */
  getMessages: () => TiptapEditorMessages
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    embedCommands: {
      setEmbed: (props: {
        src: string
        provider: string
        height?: number
        aspectRatio?: string
      }) => ReturnType
    }
  }
}

/**
 * Generic third-party embed block (bilibili / YouTube / Figma / web pages). The node
 * stores only the canonical embed URL plus the provider name; the iframe is
 * rebuilt from the provider registry at render time — persisted markup never
 * carries a live frame, and unrecognized srcs render an error placeholder
 * instead of an iframe (see providers.ts for the trust model).
 */
export const Embed = Node.create<EmbedOptions>({
  name: "embed",
  group: "block",
  atom: true,
  marks: "",
  draggable: true,
  allowGapCursor: true,

  addOptions() {
    return {
      HTMLAttributes: {},
      getMessages: () => {
        throw new Error("Embed: getMessages option is required")
      },
    }
  },

  addAttributes() {
    // Attribute-level parseHTML must return null (not "") when the data
    // attribute is absent: tiptap merges `{ ...getAttrs, ...parseHTML }`
    // per attribute and skips only null/undefined, so an empty string here
    // would clobber the attrs the iframe parse rule's getAttrs resolved.
    return {
      src: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-src"),
        renderHTML: () => ({}),
      },
      provider: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-provider"),
        renderHTML: () => ({}),
      },
      height: {
        default: null,
        parseHTML: (element) => {
          const raw = element.getAttribute("data-height")
          return raw === null ? null : clampDiagramHeight(raw)
        },
        renderHTML: () => ({}),
      },
      aspectRatio: {
        default: null,
        parseHTML: (element) =>
          normalizeEmbedAspectRatio(element.getAttribute("data-aspect-ratio")),
        renderHTML: () => ({}),
      },
    }
  },

  addCommands() {
    return {
      setEmbed:
        ({ src, provider, height, aspectRatio }) =>
        ({ commands }) => {
          if (!src || !provider) return false
          return commands.insertContent({
            type: this.name,
            attrs: {
              src,
              provider,
              ...(height ? { height } : {}),
              ...(normalizeEmbedAspectRatio(aspectRatio)
                ? {
                    aspectRatio: normalizeEmbedAspectRatio(aspectRatio),
                  }
                : {}),
            },
          })
        },
    }
  },

  parseHTML() {
    return [
      { tag: `div[data-content-type="${this.name}"]` },
      // Pasting a platform's embed snippet straight into the document works
      // too: the iframe is kept only when a platform provider recognizes (and
      // re-canonicalizes) its src — any other iframe, including arbitrary
      // pages the generic web provider would accept, is dropped by returning
      // false, so foreign markup can't smuggle a frame in.
      {
        tag: "iframe[src]",
        getAttrs: (element) => {
          const resolved = resolveEmbedUrl(element.getAttribute("src") ?? "")
          if (!resolved || resolved.provider.generic) return false
          return {
            src: resolved.src,
            provider: resolved.provider.name,
            height: resolved.provider.defaultHeight,
            aspectRatio: resolved.provider.defaultAspectRatio,
          }
        },
      },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-content-type": this.name,
        "data-provider": (node.attrs.provider as string) ?? "",
        "data-src": (node.attrs.src as string) ?? "",
        "data-height": String(clampDiagramHeight(node.attrs.height)),
        ...(normalizeEmbedAspectRatio(node.attrs.aspectRatio)
          ? {
              "data-aspect-ratio": normalizeEmbedAspectRatio(
                node.attrs.aspectRatio,
              ),
            }
          : {}),
      }),
    ]
  },

  renderText({ node }) {
    return (node.attrs.src as string) ?? ""
  },

  // A bare URL is the most portable markdown form; platforms and GFM
  // renderers autolink or unfurl it themselves. No parseMarkdown: pasted
  // URLs stay plain links until deliberately embedded.
  renderMarkdown(node) {
    return (node.attrs?.src as string) ?? ""
  },

  addNodeView() {
    return ReactNodeViewRenderer(createEmbedView(this.options.getMessages), {
      attrs: () => ({ contentEditable: "false" }),
    })
  },
})
