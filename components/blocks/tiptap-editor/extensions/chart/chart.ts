import { mergeAttributes, Node } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"

import type { TiptapEditorMessages } from "../../i18n"
import { clampDiagramHeight } from "../diagram/diagram-sizing"
import { ChartView } from "./chart-view"
import {
  CHART_DEFAULT_HEIGHT,
  DEFAULT_CHART_DATA,
  serializeChartData,
  type ChartData,
} from "./schema"

export interface ChartNodeOptions {
  HTMLAttributes: Record<string, unknown>
  getMessages: () => TiptapEditorMessages
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    chart: {
      insertChart: (data?: ChartData) => ReturnType
    }
  }
}

export const ChartNode = Node.create<ChartNodeOptions>({
  name: "chart",
  group: "block",
  atom: true,
  marks: "",
  draggable: true,
  allowGapCursor: true,
  priority: 150,

  addOptions() {
    return {
      HTMLAttributes: {},
      getMessages: () => {
        throw new Error("ChartNode: getMessages option is required")
      },
    }
  },

  addAttributes() {
    return {
      data: {
        default: serializeChartData(DEFAULT_CHART_DATA),
        parseHTML: (element) =>
          element.getAttribute("data-chart-data") ??
          serializeChartData(DEFAULT_CHART_DATA),
        renderHTML: (attributes) => ({
          "data-chart-data": String(
            attributes.data ?? serializeChartData(DEFAULT_CHART_DATA),
          ),
        }),
      },
      height: {
        default: CHART_DEFAULT_HEIGHT,
        parseHTML: (element) =>
          clampDiagramHeight(
            element.getAttribute("data-height") ?? CHART_DEFAULT_HEIGHT,
          ),
        renderHTML: (attributes) => ({
          "data-height": String(
            clampDiagramHeight(attributes.height ?? CHART_DEFAULT_HEIGHT),
          ),
        }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-content-type="chart"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-content-type": "chart",
      }),
    ]
  },

  addCommands() {
    return {
      insertChart:
        (data) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: {
              data: serializeChartData(data ?? DEFAULT_CHART_DATA),
              height: CHART_DEFAULT_HEIGHT,
            },
          }),
    }
  },

  markdownTokenName: "code",

  parseMarkdown(token, helpers) {
    if (token.lang !== "chart") {
      return null as never
    }
    return helpers.createNode(this.name, {
      data: token.text ?? serializeChartData(DEFAULT_CHART_DATA),
      height: CHART_DEFAULT_HEIGHT,
    })
  },

  renderMarkdown(node) {
    const data =
      (node.attrs?.data as string) ?? serializeChartData(DEFAULT_CHART_DATA)
    return `\`\`\`chart\n${data}\n\`\`\``
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartView, {
      attrs: () => ({ contentEditable: "false" }),
    })
  },
})
