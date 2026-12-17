import type { Editor } from "@tiptap/core"
import type { Node as ProseMirrorNode } from "@tiptap/pm/model"

import {
  isDirectUrl,
  storageErrorMessage,
  VellumStorageError,
  type FileStorageAdapter,
  type StorageNodeType,
} from "./storage"

/**
 * 图片与图表节点的整份资源存在哪里：
 * - `inline`：资源直接写在节点里（图片为 data URL；图表为 `data` + `svg`），文档自包含；
 * - `upload`：整份资源作为一个文件交给 `FileStorageAdapter.upload`，节点只存返回的 key，
 *   显示和编辑时经 `resolve` 取回。
 */
export type ResourceMode = "inline" | "upload"

/** 支持在内嵌与上传之间切换的节点。 */
export const RESOURCE_NODE_NAMES = new Set(["image", "excalidraw", "drawio", "mindMap"])
export const DIAGRAM_NODE_NAMES = new Set(["excalidraw", "drawio", "mindMap"])

/** 阅读页能显示的内嵌图片格式（与 sanitize-html 的 data: 白名单一致，不含可执行脚本的 SVG）。 */
export const INLINE_IMAGE_TYPE = /^image\/(png|jpeg|gif|webp|avif)$/i

/** 图片格式不能内嵌（见 INLINE_IMAGE_TYPE）；界面据此显示本地化提示。 */
export class InlineImageUnsupportedError extends Error {
  constructor(type: string) {
    super(`Image type "${type || "unknown"}" cannot be embedded`)
    this.name = "InlineImageUnsupportedError"
  }
}

/** 错误转成 toast 描述：已知错误用本地化文案，适配器的 `VellumStorageError` 原样显示，其余不加描述。 */
export function describeResourceError(
  error: unknown,
  messages: { imageInlineUnsupported: string },
) {
  if (error instanceof InlineImageUnsupportedError) return messages.imageInlineUnsupported
  return storageErrorMessage(error)
}

export interface DiagramPayload {
  type: string
  data: string
  svg: string
}

/** 编辑器级设置由 ResourceStorage 扩展携带，任何拿得到 editor 的地方都能读到。 */
export interface ResourceSettings {
  adapter: FileStorageAdapter | null
  /** 新建节点的默认方式；没有适配器时恒为 `inline`。 */
  mode: ResourceMode
}

export function effectiveResourceMode(
  adapter: FileStorageAdapter | null | undefined,
  mode: ResourceMode | undefined,
): ResourceMode {
  return adapter ? (mode ?? "upload") : "inline"
}

export function getResourceSettings(editor: Editor): ResourceSettings {
  const extension = editor.extensionManager.extensions.find(
    (item) => item.name === "resourceStorage",
  )
  const options = extension?.options as
    | { getAdapter?: () => FileStorageAdapter | null | undefined; getMode?: () => ResourceMode | undefined }
    | undefined
  const adapter = options?.getAdapter?.() ?? null
  return { adapter, mode: effectiveResourceMode(adapter, options?.getMode?.()) }
}

/* -------------------------------- 文件读写 -------------------------------- */

export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
}

async function dataUrlToFile(dataUrl: string, baseName: string) {
  const blob = await (await fetch(dataUrl)).blob()
  const type = blob.type || "application/octet-stream"
  return new File([blob], `${baseName}.${EXTENSIONS[type] ?? "bin"}`, { type })
}

async function uploadFile(
  adapter: FileStorageAdapter,
  file: File,
  nodeType: StorageNodeType,
  signal?: AbortSignal,
) {
  const rejected = adapter.validate?.(file, { nodeType })
  if (rejected) throw new VellumStorageError(rejected)
  return (await adapter.upload(file, { nodeType, signal })).value
}

async function fetchStored(
  adapter: FileStorageAdapter,
  value: string,
  nodeType: StorageNodeType,
  signal?: AbortSignal,
) {
  const url = isDirectUrl(value) ? value : await adapter.resolve(value, { nodeType, signal })
  try {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.blob()
  } catch (error) {
    // 存储没开跨域读取时，退回调用方的服务端代理。
    if (signal?.aborted || !adapter.fetchRemote || !/^https?:/i.test(url)) throw error
    return adapter.fetchRemote(url, {
      nodeType,
      signal: signal ?? new AbortController().signal,
    })
  }
}

/* ---------------------------------- 图片 ---------------------------------- */

/** 本地图片按 `mode` 存成 data URL 或上传，返回写进节点的 `src`。 */
export async function storeImageFile(
  file: File,
  mode: ResourceMode,
  adapter: FileStorageAdapter | null | undefined,
  signal?: AbortSignal,
) {
  if (mode === "upload" && adapter) return uploadFile(adapter, file, "image", signal)
  if (!INLINE_IMAGE_TYPE.test(file.type)) throw new InlineImageUnsupportedError(file.type)
  return readFileAsDataUrl(file)
}

export function imageResourceMode(src: unknown): ResourceMode | null {
  if (typeof src !== "string" || !src) return null
  if (/^data:/i.test(src)) return "inline"
  return isDirectUrl(src) ? null : "upload"
}

/* ---------------------------------- 图表 ---------------------------------- */

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`
}

/** 把整个图表（源数据 + SVG 缓存）作为一个 JSON 文件上传，返回存储 key。 */
export async function uploadDiagramPayload(
  adapter: FileStorageAdapter,
  payload: DiagramPayload,
  signal?: AbortSignal,
) {
  const nodeType = payload.type as StorageNodeType
  const file = new File([JSON.stringify(payload)], `${payload.type}-${newId()}.json`, {
    type: "application/json",
  })
  const key = await uploadFile(adapter, file, nodeType, signal)
  payloadCache.set(key, Promise.resolve(payload))
  return key
}

/** 同一 key 在编辑器与阅读页里只取一次。 */
const payloadCache = new Map<string, Promise<DiagramPayload>>()

export function loadDiagramPayload(
  adapter: FileStorageAdapter,
  key: string,
  nodeType: StorageNodeType,
): Promise<DiagramPayload> {
  let pending = payloadCache.get(key)
  if (!pending) {
    pending = fetchStored(adapter, key, nodeType)
      .then((blob) => blob.text())
      .then((text) => {
        const value = JSON.parse(text) as Partial<DiagramPayload>
        if (typeof value?.data !== "string")
          throw new Error("Invalid diagram payload")
        return {
          type: String(value.type ?? nodeType),
          data: value.data,
          svg: typeof value.svg === "string" ? value.svg : "",
        }
      })
    // 失败不缓存，下次挂载可以重试。
    pending.catch(() => payloadCache.delete(key))
    payloadCache.set(key, pending)
  }
  return pending
}

export function diagramResourceMode(node: ProseMirrorNode): ResourceMode | null {
  if (node.attrs.src) return "upload"
  return node.attrs.data || node.attrs.svg ? "inline" : null
}

/* ---------------------------------- 切换 ---------------------------------- */

export function nodeResourceMode(node: ProseMirrorNode): ResourceMode | null {
  if (!RESOURCE_NODE_NAMES.has(node.type.name)) return null
  return node.type.name === "image"
    ? imageResourceMode(node.attrs.src)
    : diagramResourceMode(node)
}

async function convertedAttrs(
  node: ProseMirrorNode,
  mode: ResourceMode,
  adapter: FileStorageAdapter,
): Promise<Record<string, unknown>> {
  const name = node.type.name
  if (name === "image") {
    const src = String(node.attrs.src ?? "")
    if (mode === "upload") {
      return { src: await uploadFile(adapter, await dataUrlToFile(src, "image"), "image") }
    }
    const blob = await fetchStored(adapter, src, "image")
    if (!INLINE_IMAGE_TYPE.test(blob.type)) throw new InlineImageUnsupportedError(blob.type)
    return { src: await readFileAsDataUrl(blob) }
  }
  if (mode === "upload") {
    const key = await uploadDiagramPayload(adapter, {
      type: name,
      data: String(node.attrs.data ?? ""),
      svg: String(node.attrs.svg ?? ""),
    })
    return { src: key, data: "", svg: "" }
  }
  const payload = await loadDiagramPayload(
    adapter,
    String(node.attrs.src),
    name as StorageNodeType,
  )
  return { src: null, data: payload.data, svg: payload.svg }
}

/**
 * 把 `pos` 处节点的整份资源在内嵌与上传之间转换。异步完成后按节点实例重新定位：
 * 转换期间节点被改动或删除就放弃，避免覆盖用户的新修改。旧的存储文件不删除（撤销还能用到）。
 */
export async function convertNodeResource(
  editor: Editor,
  pos: number,
  mode: ResourceMode,
) {
  const { adapter } = getResourceSettings(editor)
  const node = editor.state.doc.nodeAt(pos)
  if (!adapter || !node || nodeResourceMode(node) === mode || nodeResourceMode(node) === null)
    return false

  const attrs = await convertedAttrs(node, mode, adapter)
  if (editor.isDestroyed) return false
  let target = -1
  editor.state.doc.descendants((candidate, candidatePos) => {
    if (target >= 0) return false
    if (candidate === node) target = candidatePos
    return true
  })
  if (target < 0) return false
  editor.view.dispatch(
    editor.state.tr.setNodeMarkup(target, undefined, { ...node.attrs, ...attrs }),
  )
  return true
}
