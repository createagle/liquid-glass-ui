import { Extension, type Editor } from "@tiptap/core"

/** 可以插入、转换的块类型，工具栏、斜杠菜单与各处「转换为」菜单共用这些键。 */
export const VELLUM_BLOCK_TYPES = [
  "paragraph",
  "heading1",
  "heading2",
  "heading3",
  "heading4",
  "heading5",
  "heading6",
  "bulletList",
  "orderedList",
  "taskList",
  "blockquote",
  "codeBlock",
  "math",
  "table",
  "columns",
  "card",
  "toggle",
  "inlineIcon",
  "chart",
  "mermaid",
  "excalidraw",
  "mindMap",
  "drawio",
  "divider",
  "file",
  "image",
  "embed",
] as const

export type VellumBlockType = (typeof VELLUM_BLOCK_TYPES)[number]

/** 作用于文字的格式，以及段落、标题的对齐（`textAlign`，含垂直对齐）。 */
export const VELLUM_FORMATS = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "textColor",
  "backgroundColor",
  "textSize",
  "link",
  "textAlign",
] as const

export type VellumFormat = (typeof VELLUM_FORMATS)[number]

export interface VellumFeatures {
  /** 有没有不开放的块或格式。 */
  limited: boolean
  hasBlock: (key: string) => boolean
  hasFormat: (key: VellumFormat) => boolean
}

/** 不传表示全部开放；段落是文档的基础，始终开放。 */
export function createVellumFeatures(
  blocks?: readonly VellumBlockType[],
  formats?: readonly VellumFormat[],
): VellumFeatures {
  const blockSet = blocks && new Set<string>(["paragraph", ...blocks])
  const formatSet = formats && new Set<string>(formats)
  return {
    limited: !!blockSet || !!formatSet,
    hasBlock: (key) => !blockSet || blockSet.has(key),
    hasFormat: (key) => !formatSet || formatSet.has(key),
  }
}

const ALL_FEATURES = createVellumFeatures()

/** 不改 schema，只把开放范围挂在编辑器上，供工具栏与各菜单通过 getVellumFeatures 读取。 */
export const EditorFeatures = Extension.create<{ features: VellumFeatures }>({
  name: "editorFeatures",
  addOptions() {
    return { features: ALL_FEATURES }
  },
})

export function getVellumFeatures(editor: Editor): VellumFeatures {
  const extension = editor.extensionManager.extensions.find(
    (item) => item.name === "editorFeatures",
  )
  return (extension?.options as { features?: VellumFeatures } | undefined)?.features ?? ALL_FEATURES
}
