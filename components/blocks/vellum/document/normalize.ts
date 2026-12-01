/**
 * Tiptap 文档判空归一：只有空段落的文档视为空串，用于脏值比对和保存
 * （空串表示清空）。不依赖编辑器运行时，列表页等轻量场景也能引用。
 */
export function normalizeDoc(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ""
  try {
    const doc = JSON.parse(trimmed) as {
      content?: { type?: string; content?: unknown[] }[]
    }
    const nodes = Array.isArray(doc.content) ? doc.content : []
    return nodes.every((node) => node.type === "paragraph" && !node.content?.length)
      ? ""
      : trimmed
  } catch {
    return trimmed
  }
}
