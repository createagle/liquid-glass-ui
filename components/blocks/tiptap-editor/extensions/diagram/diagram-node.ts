import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"
import type { LucideIcon } from "lucide-react"


import type { TiptapEditorMessages } from "../../i18n"
import { sanitizeTiptapHtml } from "../../document/sanitize-html"
import { DIAGRAM_DEFAULT_HEIGHT, clampDiagramHeight } from "./diagram-sizing"
import {
  createDiagramView,
  type DiagramEditDialogComponent,
} from "./diagram-view"

export { clampDiagramHeight } from "./diagram-sizing"

export interface DiagramNodeOptions {
  HTMLAttributes: Record<string, unknown>
  /** Injected so node-view UI text follows the editor locale. */
  getMessages: () => TiptapEditorMessages
}

export interface DiagramNodeConfig {
  /** Node type name, e.g. "excalidraw". */
  name: string
  /** Markdown fence language for round-trip, e.g. ```excalidraw. */
  markdownLang: string
  /** Whether the node stores an SVG render cache in document JSON. */
  cacheSvg?: boolean
  /** Icon shown in the empty-state placeholder. */
  icon: LucideIcon
  /** Dialog used to edit the diagram source. */
  dialog: DiagramEditDialogComponent
  /** Localized display name of the block. */
  getTitle: (m: TiptapEditorMessages) => string
}

/**
 * Shared diagram block. `data` is the authoritative source (JSON/XML the
 * specific editor understands); `svg` is an optional render cache for diagram
 * types that cannot cheaply render a read-only instance from source. In
 * upload mode both stay empty and `src` holds the stored payload's key.
 */
export function createDiagramNode(config: DiagramNodeConfig) {
  const cacheSvg = config.cacheSvg ?? true

  return Node.create<DiagramNodeOptions>({
    name: config.name,
    group: "block",
    atom: true,
    marks: "",
    draggable: true,
    allowGapCursor: true,
    // Before codeBlock so our markdown handler gets first pick of fenced
    // code tokens (returning null falls through).
    priority: 150,

    addOptions() {
      return {
        HTMLAttributes: {},
        getMessages: () => {
          throw new Error(`${config.name}: getMessages option is required`)
        },
      }
    },

    addAttributes() {
      return {
        data: {
          default: "",
          parseHTML: (element) => element.getAttribute("data-source") ?? "",
          renderHTML: () => ({}),
        },
        svg: {
          default: "",
          parseHTML: (element) =>
            cacheSvg ? (element.querySelector("svg")?.outerHTML ?? "") : "",
          renderHTML: () => ({}),
        },
        /**
         * 上传模式下整份图表（`{ type, data, svg }` JSON 文件）的存储 key；
         * 有值时 `data` / `svg` 为空，显示与编辑经适配器取回。内嵌模式为 null。
         */
        src: {
          default: null,
          parseHTML: (element) => element.getAttribute("data-storage-src"),
          renderHTML: (attributes) =>
            attributes.src ? { "data-storage-src": String(attributes.src) } : {},
        },
        height: {
          default: DIAGRAM_DEFAULT_HEIGHT,
          parseHTML: (element) =>
            clampDiagramHeight(element.getAttribute("data-height")),
          renderHTML: (attributes) => ({
            "data-height": String(clampDiagramHeight(attributes.height)),
          }),
        },
      }
    },

    parseHTML() {
      return [{ tag: `div[data-content-type="${config.name}"]` }]
    },

    renderHTML({ node, HTMLAttributes }) {
      const attrs = mergeAttributes(
        this.options.HTMLAttributes,
        HTMLAttributes,
        {
          "data-content-type": config.name,
          "data-source": (node.attrs.data as string) ?? "",
        },
      )

      // Embed cached SVGs as real children for diagram types that still need
      // static snapshots in display HTML.
      if (typeof document !== "undefined") {
        const dom = document.createElement("div")
        for (const [key, value] of Object.entries(attrs)) {
          if (value != null) dom.setAttribute(key, String(value))
        }
        dom.innerHTML = cacheSvg
          ? sanitizeTiptapHtml((node.attrs.svg as string) ?? "")
          : ""
        return { dom }
      }
      return ["div", attrs]
    },

    renderText({ node }) {
      return (node.attrs.data as string) ?? ""
    },

    markdownTokenName: "code",

    parseMarkdown(token, helpers) {
      if (token.lang !== config.markdownLang) {
        // Not ours — fall through to the next fence handler.
        return null as never
      }
      return helpers.createNode(config.name, {
        data: token.text ?? "",
        svg: "",
      })
    },

    renderMarkdown(node) {
      const data = (node.attrs?.data as string) ?? ""
      return `\`\`\`${config.markdownLang}\n${data}\n\`\`\``
    },

    addNodeView() {
      return ReactNodeViewRenderer(
        createDiagramView(config, this.options.getMessages),
        { attrs: () => ({ contentEditable: "false" }) },
      )
    },
  })
}
