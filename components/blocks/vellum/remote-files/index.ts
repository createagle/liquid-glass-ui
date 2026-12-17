import type { Editor } from "@tiptap/core"
import type { Mark, Node as ProseMirrorNode } from "@tiptap/pm/model"

import {
  INLINE_IMAGE_TYPE,
  InlineImageUnsupportedError,
  readFileAsDataUrl,
  type ResourceSettings,
} from "../resources"
import {
  VellumStorageError,
  type FileStorageAdapter,
  type StorageNodeType,
} from "../storage"

/** 带外链的节点类型：图片和附件的 src 可以换成本站存储的 key。 */
const REMOTE_NODE_TYPES = ["image", "file"] as const

/** image / file 是节点；link 是正文里指向文件的普通链接，保存后改成附件块。 */
export type RemoteFileKind = (typeof REMOTE_NODE_TYPES)[number] | "link"

export interface RemoteFile {
  url: string
  kind: RemoteFileKind
  /** 附件节点、链接文字自带的文件名；图片从链接推断。 */
  name: string
}

/** 普通链接只有路径以这些扩展名结尾时才当作文件，其余视为网页。 */
const FILE_LINK_EXTENSIONS = new Set([
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "csv", "txt", "md", "rtf",
  "key", "numbers", "pages", "epub",
  "zip", "rar", "7z", "tar", "gz", "tgz", "bz2", "xz", "dmg", "apk", "ipa", "exe", "msi",
  "png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "ico", "heic", "psd", "ai", "sketch", "fig",
  "mp3", "wav", "m4a", "aac", "flac", "ogg",
  "mp4", "mov", "webm", "avi", "mkv", "m4v",
  "json", "xml", "yaml", "yml", "sql", "ttf", "otf", "woff", "woff2",
])

/** 带扩展名的文字看作文件名。 */
const FILE_NAME = /\.[a-z0-9]{2,5}$/i

function isFileLink(value: string) {
  try {
    const extension = new URL(value).pathname.match(/\.([a-z0-9]+)$/i)?.[1]
    return !!extension && FILE_LINK_EXTENSIONS.has(extension.toLowerCase())
  } catch {
    return false
  }
}

/**
 * 同时处理的文件数，外链保存和本地文件上传共用。耗时主要在请求延迟，并发越高总时间越短；
 * 6 与浏览器对同一域名的 HTTP/1.1 连接上限一致。
 */
export const UPLOAD_CONCURRENCY = 6

/** 导入文档等整篇替换内容的操作之后派发，编辑器据此扫描全文外链。 */
export const REMOTE_FILES_SCAN_EVENT = "vellum:remote-files-scan"

export function requestRemoteFileScan(editor: Editor) {
  editor.view.dom.dispatchEvent(new CustomEvent(REMOTE_FILES_SCAN_EVENT))
}

/** http(s) 外链才算外部文件；本站地址和适配器声明的自有地址（如公开桶域名）已在存储里。 */
type IsOwnUrl = FileStorageAdapter["isOwnUrl"]

function isRemoteUrl(
  value: unknown,
  isOwnUrl: IsOwnUrl,
  nodeType: StorageNodeType,
): value is string {
  if (typeof value !== "string" || !/^https?:\/\//i.test(value)) return false
  try {
    const url = new URL(value)
    if (url.origin === window.location.origin) return false
    if (isOwnUrl?.(url, { nodeType })) return false
    return true
  } catch {
    return false
  }
}

/** 链接最后一段作文件名，没有时用域名。 */
export function fileNameFromUrl(value: string) {
  try {
    const url = new URL(value)
    const last = url.pathname.split("/").filter(Boolean).pop()
    return (last && decodeURIComponent(last)) || url.hostname
  } catch {
    return value
  }
}

function isRemoteNode(node: ProseMirrorNode) {
  return (REMOTE_NODE_TYPES as readonly string[]).includes(node.type.name)
}

/** 按文档顺序列出外链文件（图片、附件和指向文件的链接），同一链接只列一次。 */
export function collectRemoteFiles(doc: ProseMirrorNode, isOwnUrl?: IsOwnUrl) {
  const files = new Map<string, RemoteFile>()
  doc.descendants((node) => {
    if (isRemoteNode(node)) {
      const src: unknown = node.attrs.src
      const kind = node.type.name as RemoteFileKind
      if (!isRemoteUrl(src, isOwnUrl, kind as StorageNodeType) || files.has(src)) return
      const name = kind === "file" && node.attrs.name ? String(node.attrs.name) : fileNameFromUrl(src)
      files.set(src, { url: src, kind, name })
      return
    }
    if (!node.isText) return
    for (const mark of node.marks) {
      const href: unknown = mark.type.name === "link" ? mark.attrs.href : null
      if (!isRemoteUrl(href, isOwnUrl, "file") || files.has(href) || !isFileLink(href)) continue
      const text = node.text?.trim() ?? ""
      files.set(href, { url: href, kind: "link", name: FILE_NAME.test(text) ? text : fileNameFromUrl(href) })
    }
  })
  return [...files.values()]
}

/**
 * 把文档里所有引用该链接的地方换成上传后的文件：图片、附件改 src；
 * 指向文件的链接改成附件块——整段只有这个链接时替换该段，否则去掉链接、在所在顶层块后插入附件。
 */
export function replaceRemoteFile(
  editor: Editor,
  url: string,
  attrs: { src: string; name: string; mimeType: string; size: number },
) {
  if (editor.isDestroyed) return
  const { tr, doc, schema } = editor.state
  const links = new Map<number, { text: string; marks: { from: number; to: number; mark: Mark }[] }>()
  doc.descendants((node, pos) => {
    if (isRemoteNode(node)) {
      if (node.attrs.src !== url) return
      tr.setNodeMarkup(
        pos,
        undefined,
        node.type.name === "file"
          ? { ...node.attrs, ...attrs, name: node.attrs.name || attrs.name }
          : { ...node.attrs, src: attrs.src },
      )
      return
    }
    if (!node.isText) return
    const mark = node.marks.find((item) => item.type.name === "link" && item.attrs.href === url)
    if (!mark) return
    const blockPos = doc.resolve(pos).before()
    const entry = links.get(blockPos) ?? { text: "", marks: [] }
    entry.text += node.text ?? ""
    entry.marks.push({ from: pos, to: pos + node.nodeSize, mark })
    links.set(blockPos, entry)
  })

  const fileType = schema.nodes.file
  for (const [blockPos, entry] of fileType ? links : []) {
    const block = doc.nodeAt(blockPos)!
    const $block = doc.resolve(blockPos)
    // 链接文字本身像文件名（带扩展名）时沿用，否则用下载得到的文件名。
    const text = entry.text.trim()
    const fileNode = fileType.create({ ...attrs, name: FILE_NAME.test(text) ? text : attrs.name })
    if ($block.depth === 0 && block.textContent.trim() === text) {
      tr.replaceWith(tr.mapping.map(blockPos), tr.mapping.map(blockPos + block.nodeSize), fileNode)
      continue
    }
    for (const { from, to, mark } of entry.marks)
      tr.removeMark(tr.mapping.map(from), tr.mapping.map(to), mark)
    const after = $block.depth === 0 ? blockPos + block.nodeSize : $block.after(1)
    tr.insert(tr.mapping.map(after), fileNode)
  }
  if (tr.docChanged) editor.view.dispatch(tr)
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/avif": "avif",
}

/** 外链保存后落到哪种节点：图片仍是图片，附件与指向文件的链接都成为附件。 */
export function remoteNodeType(file: RemoteFile): StorageNodeType {
  return file.kind === "image" ? "image" : "file"
}

/** 浏览器直接下载：不带 Cookie 和 Referer，对方没有给跨域头时抛错。 */
async function downloadInBrowser(url: string, signal: AbortSignal) {
  const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.blob()
}

/**
 * 下载外链文件：先在浏览器里直接下；对方不允许跨域读取时（没有 CORS 头，
 * 或像微信公众号图片那样带 Origin 就不给跨域头），交给适配器的 `fetchRemote`（通常是调用方自己的服务端代理）。
 * 没有 `fetchRemote` 时抛出浏览器的错误，该文件保留原链接。
 */
export async function downloadRemoteFile(
  file: RemoteFile,
  adapter: FileStorageAdapter,
  signal: AbortSignal,
) {
  const blob = await downloadInBrowser(file.url, signal).catch((error: unknown) => {
    if (signal.aborted || !adapter.fetchRemote) throw error
    return adapter.fetchRemote(file.url, { nodeType: remoteNodeType(file), signal })
  })
  const type = blob.type || "application/octet-stream"
  const extension = EXTENSIONS[type]
  const name = extension && !FILE_NAME.test(file.name)
    ? `${file.name}.${extension}`
    : file.name
  return new File([blob], name.slice(-255), { type })
}

/* ------------------------------ 本地文件 ------------------------------ */

/**
 * 本地文件：粘贴、拖入的文件先用 blob 地址插入显示；Safari 粘贴备忘录等富文本时图片也是 blob 地址，
 * 网页、文档里还可能带 data: 图片。blob 地址刷新后就失效：图片按编辑器的资源方式内嵌成 data URL
 * 或上传换成 key，附件总是上传；内嵌模式下已有的 data: 图片原样保留。不用确认。
 */
const LOCAL_URL = /^(blob:|data:)/i

/** 自己创建的 blob 地址记下原始 File，上传时保留文件名。 */
const localFiles = new Map<string, File>()

export function createLocalFileUrl(file: File) {
  const url = URL.createObjectURL(file)
  localFiles.set(url, file)
  return url
}

interface LocalFile {
  src: string
  name: string
  nodeType: StorageNodeType
}

function collectLocalFiles(doc: ProseMirrorNode, inlineImages: boolean) {
  const files = new Map<string, LocalFile>()
  doc.descendants((node) => {
    const src: unknown = node.attrs.src
    if (!isRemoteNode(node) || typeof src !== "string" || !LOCAL_URL.test(src) || files.has(src))
      return
    const nodeType = node.type.name as StorageNodeType
    if (nodeType === "image" && inlineImages && /^data:/i.test(src)) return
    files.set(src, {
      src,
      nodeType,
      name: nodeType === "file" ? String(node.attrs.name ?? "") : "",
    })
  })
  return [...files.values()]
}

async function readLocalFile(src: string, name: string) {
  const known = localFiles.get(src)
  if (known) return known
  const blob = await (await fetch(src)).blob()
  const type = blob.type || "application/octet-stream"
  return new File([blob], name || `image.${EXTENSIONS[type] ?? "bin"}`, { type })
}

/** 上传失败时从文档里移除，免得留下刷新后失效的 blob 地址。 */
function removeLocalFile(editor: Editor, src: string) {
  if (editor.isDestroyed) return
  const { tr, doc } = editor.state
  const ranges: { from: number; to: number }[] = []
  doc.descendants((node, pos) => {
    if (isRemoteNode(node) && node.attrs.src === src)
      ranges.push({ from: pos, to: pos + node.nodeSize })
  })
  for (const { from, to } of ranges.reverse()) tr.delete(from, to)
  if (tr.docChanged) editor.view.dispatch(tr)
}


/**
 * 把文档里的本地文件换成持久的值：图片按 `settings.mode` 内嵌或上传，附件需要适配器才能上传。
 * `pending` 由调用方按编辑器实例保存，避免重复处理同一地址。
 */
export async function storeLocalFiles(
  editor: Editor,
  { adapter, mode }: ResourceSettings,
  pending: Set<string>,
  onError: (error: unknown) => void,
) {
  const inlineImages = mode === "inline" || !adapter
  const queue = collectLocalFiles(editor.state.doc, inlineImages).filter(
    (file) => !pending.has(file.src) && (adapter || file.nodeType === "image"),
  )
  for (const file of queue) pending.add(file.src)
  await Promise.all(
    Array.from({ length: Math.min(UPLOAD_CONCURRENCY, queue.length) }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        try {
          const file = await readLocalFile(item.src, item.name)
          let src: string
          if (item.nodeType === "image" && inlineImages) {
            if (!INLINE_IMAGE_TYPE.test(file.type)) throw new InlineImageUnsupportedError(file.type)
            src = await readFileAsDataUrl(file)
          } else {
            const context = { nodeType: item.nodeType }
            const rejected = adapter!.validate?.(file, context)
            if (rejected) throw new VellumStorageError(rejected)
            src = (await adapter!.upload(file, context)).value
          }
          replaceRemoteFile(editor, item.src, {
            src,
            name: file.name,
            mimeType: file.type,
            size: file.size,
          })
        } catch (error) {
          removeLocalFile(editor, item.src)
          onError(error)
        } finally {
          pending.delete(item.src)
        }
      }
    }),
  )
}
