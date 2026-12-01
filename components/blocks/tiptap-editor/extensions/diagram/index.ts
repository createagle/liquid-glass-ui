import { Network, PenTool, Workflow } from "lucide-react"

import { createDiagramNode } from "./diagram-node"
import { DrawioDialog } from "./drawio/drawio-dialog"
import { ExcalidrawDialog } from "./excalidraw-dialog"
import { MindMapDialog } from "./mind-map/mindmap-dialog"

export type { DiagramEditDialogProps } from "./diagram-view"

/** Freehand whiteboard (Excalidraw scene JSON + SVG cache). */
export const ExcalidrawNode = createDiagramNode({
  name: "excalidraw",
  markdownLang: "excalidraw",
  icon: PenTool,
  dialog: ExcalidrawDialog,
  getTitle: (m) => m.excalidraw,
})

/** Mind map (simple-mind-map source JSON, rendered as a live read-only instance). */
export const MindMapNode = createDiagramNode({
  name: "mindMap",
  markdownLang: "mindmap",
  cacheSvg: false,
  icon: Network,
  dialog: MindMapDialog,
  getTitle: (m) => m.mindMap,
})

/** diagrams.net / draw.io diagram (XML source + SVG cache). */
export const DrawioNode = createDiagramNode({
  name: "drawio",
  markdownLang: "drawio",
  icon: Workflow,
  dialog: DrawioDialog,
  getTitle: (m) => m.drawio,
})
