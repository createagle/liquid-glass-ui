import "server-only"
import { renderToHTMLString } from "@tiptap/static-renderer/pm/html-string"
import katex from "katex"

import { sanitizeTiptapHtmlServer } from "./sanitize-html"
import { createStaticTiptapExtensions } from "./static-extension-kit"

const extensions = createStaticTiptapExtensions()

function attr(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

/** 上传模式的图表只输出存储 key，阅读页在浏览器里经适配器取回内容。 */
function storageSrc(value: unknown): string {
  return value ? ` data-storage-src="${attr(value)}"` : ""
}

/** Convert canonical ProseMirror JSON (or legacy HTML) to safe SSR HTML. */
export function renderTiptapHtml(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ""
  if (!trimmed) return ""
  if (!trimmed.startsWith("{")) return sanitizeTiptapHtmlServer(trimmed)

  try {
    const renderedMath: string[] = []
    const html = renderToHTMLString({
      content: JSON.parse(trimmed),
      extensions,
      options: {
        nodeMapping: {
          math: ({ node }) => {
            const latex = String(node.attrs.latex ?? "")
            const display = Boolean(node.attrs.display)
            const rendered = katex.renderToString(latex, {
              displayMode: display,
              throwOnError: false,
              trust: false,
            })
            const index = renderedMath.push(
              `<span data-content-type="math" data-math-rendered="yes" data-latex="${attr(latex)}"${display ? ' data-display="true"' : ""}>${rendered}</span>`,
            )
            return `<span data-tiptap-math-token="${index - 1}"></span>`
          },
          excalidraw: ({ node }) =>
            `<div data-content-type="excalidraw" data-source="${attr(node.attrs.data)}"${storageSrc(node.attrs.src)} data-height="${attr(node.attrs.height)}">${sanitizeTiptapHtmlServer(String(node.attrs.svg ?? ""))}</div>`,
          drawio: ({ node }) =>
            `<div data-content-type="drawio" data-source="${attr(node.attrs.data)}"${storageSrc(node.attrs.src)} data-height="${attr(node.attrs.height)}">${sanitizeTiptapHtmlServer(String(node.attrs.svg ?? ""))}</div>`,
        },
      },
    })
    return sanitizeTiptapHtmlServer(html).replace(
      /<span data-tiptap-math-token="(\d+)"><\/span>/g,
      (_match, rawIndex: string) => renderedMath[Number(rawIndex)] ?? "",
    )
  } catch {
    return ""
  }
}
