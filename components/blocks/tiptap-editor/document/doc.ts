import { generateHTML, generateJSON, type AnyExtension } from "@tiptap/core"

import { createTiptapExtensions } from "../extensions"
import { getTiptapEditorMessages } from "../i18n/messages"
import { sanitizeTiptapHtml } from "./sanitize-html"

/**
 * Tiptap 内容统一以 ProseMirror JSON 字符串存储（历史数据可能仍是 HTML，
 * 以 "<" 开头即可分辨）。这里提供两种表示间的确定性互转：展示层需要
 * HTML（TiptapContentRenderer 注入 + 渐进增强），其余场景一律直接使用 JSON。
 *
 * 互转依赖 DOMSerializer/DOMParser，只能在浏览器里执行；SSR 阶段返回
 * 空串，由客户端 effect 补齐。
 */

let staticExtensions: AnyExtension[] | null = null
function getStaticExtensions(): AnyExtension[] {
  // schema 与编辑器共享（extension-kit），文案/adapter 与序列化无关，给稳定桩即可。
  staticExtensions ??= createTiptapExtensions({
    getMessages: () => getTiptapEditorMessages(),
    getAdapter: () => null,
    interactive: false,
  })
  return staticExtensions
}

/** 值是否为 ProseMirror JSON 字符串（否则视作历史 HTML）。 */
export const isDocJson = (value: string): boolean =>
  value.trimStart().startsWith("{")

/** JSON 文档字符串 → 安全展示 HTML；历史 HTML 同样先清洗。 */
export function docToHtml(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ""
  if (typeof document === "undefined") return ""
  if (!isDocJson(trimmed)) return sanitizeTiptapHtml(value)
  try {
    return sanitizeTiptapHtml(
      generateHTML(JSON.parse(trimmed), getStaticExtensions()),
    )
  } catch {
    return ""
  }
}

/** HTML → JSON 文档字符串；解析失败时原样返回，避免丢内容。 */
export function htmlToDoc(html: string): string {
  if (!html.trim()) return ""
  if (typeof document === "undefined") return html
  try {
    return JSON.stringify(
      generateJSON(sanitizeTiptapHtml(html), getStaticExtensions()),
    )
  } catch {
    return html
  }
}
