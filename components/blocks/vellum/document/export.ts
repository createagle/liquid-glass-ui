"use client"

import { generateHTML, type AnyExtension, type Editor, type JSONContent } from "@tiptap/core"
import { MarkdownManager } from "@tiptap/markdown"

import { createVellumExtensions } from "../extensions"
import { getVellumMessages } from "../i18n/messages"
import { getResourceSettings } from "../resources"
import { isDirectUrl, type FileStorageAdapter } from "../storage"
import { htmlToDoc, isDocJson } from "./doc"
import {
  renderNodeToImage,
  type VellumExportImageFormat,
  type VellumExportImageNodeType,
  type VellumExportTheme,
} from "./export-images"
import { sanitizeVellumHtml } from "./sanitize-html"
import { createZipBlob, type ZipEntry } from "./zip"

export type {
  VellumExportImageFormat,
  VellumExportImageNodeType,
  VellumExportTheme,
}

export type VellumExportSource = Editor | string | JSONContent
export type VellumExportAssetNodeType =
  | VellumExportImageNodeType
  | "image"
  | "file"

export interface VellumExportedAsset {
  /** Relative path inside the export bundle (e.g. `"assets/mindmap-1.png"`). */
  path: string
  /** File name without directory (e.g. `"mindmap-1.png"`). */
  fileName: string
  blob: Blob
  mimeType: string
  nodeType: VellumExportAssetNodeType
  alt: string
}

export interface VellumExportOptions {
  /**
   * Which diagram / chart nodes to rasterize into static images:
   * - `undefined` (default): HTML converts all 5 (`mindMap`, `excalidraw`, `drawio`, `chart`, `mermaid`);
   *   Markdown converts `mindMap`, `excalidraw`, `drawio`, `chart` and preserves `mermaid` code blocks.
   * - `true`: convert all 5 node types to images.
   * - `false`: keep original node output without image conversion.
   * - `VellumExportImageNodeType[]`: convert only the specified node types.
   */
  nodesToImage?: boolean | readonly VellumExportImageNodeType[]
  /**
   * Whether converted diagrams/charts, images, and file attachments are
   * exported as separate attachment files instead of inline base64/links:
   * - `false` (default): converted nodes are inlined as base64 Data URLs;
   *   `image` and `file` storage keys are resolved to display URLs.
   * - `true`: converted nodes, images, and `file` nodes are collected into
   *   `assets` and referenced via relative `./<assetsDir>/<fileName>` paths;
   *   `downloadVellumHtml` / `downloadVellumMarkdown` bundle everything into a
   *   local `.zip` archive automatically.
   * @default false
   */
  attachment?: boolean
  /** Subdirectory name for bundled files when `attachment: true`. @default "assets" */
  assetsDir?: string
  /** Output image format for converted nodes. @default "png" */
  imageFormat?: VellumExportImageFormat
  /** Pixel density multiplier when rasterizing PNGs. @default 2 */
  imageScale?: number
  /** Theme used while rendering nodes into images. @default "light" */
  theme?: VellumExportTheme
  /**
   * Background behind rasterized PNGs. Defaults to `#ffffff` (light) or `#18181b` (dark).
   * Pass `"transparent"` for transparent PNGs.
   */
  background?: string
  /** Storage adapter used to load diagrams stored in upload mode (`attrs.src`). */
  fileStorageAdapter?: FileStorageAdapter | null
  /**
   * Optional hook to override the final `src` of each converted image (for example,
   * upload `asset.blob` to object storage and return its public URL).
   */
  resolveImage?: (asset: VellumExportedAsset) => Promise<string> | string
}

export interface VellumExportHtmlOptions extends VellumExportOptions {
  /**
   * Wrap the exported HTML fragment in a self-contained `<!doctype html>` page.
   * Defaults to `false` for `exportVellumHtml` and `true` for `downloadVellumHtml`.
   */
  standalone?: boolean
  /** `<title>` text used when `standalone: true`. */
  title?: string
}

export interface VellumExportResult {
  content: string
  assets: VellumExportedAsset[]
}

const ALL_IMAGE_NODES: readonly VellumExportImageNodeType[] = [
  "mindMap",
  "excalidraw",
  "drawio",
  "chart",
  "mermaid",
]

const DEFAULT_MARKDOWN_IMAGE_NODES: readonly VellumExportImageNodeType[] = [
  "mindMap",
  "excalidraw",
  "drawio",
  "chart",
]

const FILE_PREFIX_BY_TYPE: Record<VellumExportImageNodeType, string> = {
  mindMap: "mindmap",
  excalidraw: "excalidraw",
  drawio: "drawio",
  chart: "chart",
  mermaid: "mermaid",
}

let cachedExportExtensions: AnyExtension[] | null = null
let cachedMarkdownManager: MarkdownManager | null = null

function getExportExtensions(): AnyExtension[] {
  cachedExportExtensions ??= createVellumExtensions({
    getMessages: () => getVellumMessages(),
    getAdapter: () => null,
    interactive: false,
  })
  return cachedExportExtensions
}

function getMarkdownManager(): MarkdownManager {
  cachedMarkdownManager ??= new MarkdownManager({
    extensions: getExportExtensions(),
    markedOptions: { gfm: true, breaks: false },
  })
  return cachedMarkdownManager
}

function isEditor(source: VellumExportSource): source is Editor {
  return (
    typeof source === "object" &&
    source !== null &&
    "getJSON" in source &&
    typeof (source as Editor).getJSON === "function"
  )
}

function normalizeSourceDoc(source: VellumExportSource): JSONContent {
  if (isEditor(source)) {
    return source.getJSON()
  }
  if (typeof source === "string") {
    const trimmed = source.trim()
    if (!trimmed) return { type: "doc", content: [] }
    const jsonStr = isDocJson(trimmed) ? trimmed : htmlToDoc(trimmed)
    try {
      return JSON.parse(jsonStr) as JSONContent
    } catch {
      return { type: "doc", content: [] }
    }
  }
  return source
}

function resolveNodeSet(
  option: VellumExportOptions["nodesToImage"],
  defaults: readonly VellumExportImageNodeType[],
): Set<VellumExportImageNodeType> {
  if (option === false) return new Set()
  if (option === true) return new Set(ALL_IMAGE_NODES)
  if (Array.isArray(option)) return new Set(option)
  return new Set(defaults)
}

function resolveIsDark(theme: VellumExportTheme | undefined): boolean {
  if (theme === "dark") return true
  if (theme === "current" && typeof document !== "undefined") {
    return document.documentElement.classList.contains("dark")
  }
  return false
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ""))
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read blob"))
    reader.readAsDataURL(blob)
  })
}

function sanitizeAssetsDir(dir: string | undefined): string {
  const cleaned = (dir ?? "assets")
    .replace(/\\/g, "/")
    .replace(/^\/+|\/+$/g, "")
  return cleaned || "assets"
}

interface TransformContext {
  targetNodes: Set<VellumExportImageNodeType>
  attachment: boolean
  assetsDir: string
  imageFormat: VellumExportImageFormat
  imageScale: number
  isDark: boolean
  background: string
  fileStorageAdapter: FileStorageAdapter | null
  resolveImage?: VellumExportOptions["resolveImage"]
  counters: Record<VellumExportImageNodeType | "image", number>
  usedAssetNames: Set<string>
  assets: VellumExportedAsset[]
  /** Maps temporary placeholder tokens to final image `src` values (preserves SVG data URLs / relative paths past HTML sanitization). */
  exportedSrcMap: Map<string, string>
  /** Maps `file` node relative attachment paths (`./assets/...`) to their download filename so HTML `<a href>` stays clickable. */
  exportedFileHrefMap: Map<string, string>
}

const IMAGE_EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
}

function sanitizeFileName(raw: string, fallback: string): string {
  const base = raw.split(/[\\/]/).pop()?.trim() || fallback
  const cleaned = base.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, "_")
  return cleaned || fallback
}

function allocateAssetFileName(
  desired: string,
  used: Set<string>,
): string {
  if (!used.has(desired)) {
    used.add(desired)
    return desired
  }
  const dot = desired.lastIndexOf(".")
  const stem = dot > 0 ? desired.slice(0, dot) : desired
  const ext = dot > 0 ? desired.slice(dot) : ""
  let idx = 2
  while (used.has(`${stem}-${idx}${ext}`)) idx += 1
  const unique = `${stem}-${idx}${ext}`
  used.add(unique)
  return unique
}

async function fetchAttachmentBlob(
  url: string,
  nodeType: "file" | "image",
  adapter: FileStorageAdapter | null,
): Promise<Blob | null> {
  try {
    const res = await fetch(url)
    if (res.ok) return await res.blob()
  } catch {
    // Fall through to adapter.fetchRemote for CORS-restricted external files.
  }
  if (adapter?.fetchRemote && /^https?:\/\//i.test(url)) {
    try {
      return await adapter.fetchRemote(url, {
        nodeType,
        signal: new AbortController().signal,
      })
    } catch {
      return null
    }
  }
  return null
}

async function transformNode(
  node: JSONContent,
  ctx: TransformContext,
): Promise<JSONContent> {
  const nodeType = node.type as VellumExportImageNodeType | undefined

  if (nodeType && ctx.targetNodes.has(nodeType)) {
    const rendered = await renderNodeToImage(node, {
      isDark: ctx.isDark,
      format: ctx.imageFormat,
      scale: ctx.imageScale,
      background: ctx.background,
      fileStorageAdapter: ctx.fileStorageAdapter,
    })

    if (rendered) {
      ctx.counters[nodeType] = (ctx.counters[nodeType] ?? 0) + 1
      const fileName = allocateAssetFileName(
        `${FILE_PREFIX_BY_TYPE[nodeType]}-${ctx.counters[nodeType]}.${rendered.extension}`,
        ctx.usedAssetNames,
      )
      const relPath = `${ctx.assetsDir}/${fileName}`
      const asset: VellumExportedAsset = {
        path: relPath,
        fileName,
        blob: rendered.blob,
        mimeType: rendered.mimeType,
        nodeType,
        alt: rendered.alt,
      }

      let finalSrc: string
      if (ctx.resolveImage) {
        finalSrc = await ctx.resolveImage(asset)
        if (ctx.attachment) {
          ctx.assets.push(asset)
        }
      } else if (ctx.attachment) {
        ctx.assets.push(asset)
        finalSrc = `./${relPath}`
      } else {
        finalSrc = await blobToDataUrl(rendered.blob)
      }

      // Use a stable token for HTML post-processing if needed, or direct src for Markdown.
      const token = `__vellum_export_img_${ctx.exportedSrcMap.size}__`
      ctx.exportedSrcMap.set(token, finalSrc)

      return {
        type: "image",
        attrs: {
          src: finalSrc,
          alt: rendered.alt,
          title: token,
        },
      }
    }
  }

  // Resolve `file` attachment nodes via `fileStorageAdapter.resolve`, and in
  // `"attachment"` mode also bundle the file bytes into `assets/`.
  if (node.type === "file" && typeof node.attrs?.src === "string" && node.attrs.src) {
    const rawSrc = node.attrs.src
    let resolvedUrl = rawSrc
    if (!isDirectUrl(rawSrc) && ctx.fileStorageAdapter) {
      try {
        resolvedUrl = await ctx.fileStorageAdapter.resolve(rawSrc, {
          nodeType: "file",
        })
      } catch {
        // Keep original src if resolution fails.
      }
    }

    if (ctx.attachment) {
      const blob = await fetchAttachmentBlob(
        resolvedUrl,
        "file",
        ctx.fileStorageAdapter,
      )
      if (blob) {
        const displayName =
          typeof node.attrs.name === "string" && node.attrs.name.trim()
            ? node.attrs.name.trim()
            : sanitizeFileName(rawSrc, "attachment")
        const fileName = allocateAssetFileName(
          sanitizeFileName(displayName, "attachment"),
          ctx.usedAssetNames,
        )
        const relPath = `${ctx.assetsDir}/${fileName}`
        const mimeType =
          (typeof node.attrs.mimeType === "string" && node.attrs.mimeType) ||
          blob.type ||
          "application/octet-stream"
        const asset: VellumExportedAsset = {
          path: relPath,
          fileName,
          blob,
          mimeType,
          nodeType: "file",
          alt: displayName,
        }
        ctx.assets.push(asset)
        const relativeHref = `./${relPath}`
        ctx.exportedFileHrefMap.set(relativeHref, fileName)
        return {
          ...node,
          attrs: {
            ...node.attrs,
            src: relativeHref,
            name: displayName,
            mimeType,
            size: blob.size || Number(node.attrs.size) || 0,
          },
        }
      }
    }

    if (resolvedUrl !== rawSrc) {
      return {
        ...node,
        attrs: { ...node.attrs, src: resolvedUrl },
      }
    }
  }

  // Resolve regular `image` nodes; when `attachment: true`, also bundle their
  // bytes into `assets/` so exported ZIP archives stay self-contained offline.
  if (node.type === "image" && typeof node.attrs?.src === "string" && node.attrs.src) {
    const rawSrc = node.attrs.src
    let resolvedUrl = rawSrc
    if (!isDirectUrl(rawSrc) && ctx.fileStorageAdapter) {
      try {
        resolvedUrl = await ctx.fileStorageAdapter.resolve(rawSrc, {
          nodeType: "image",
        })
      } catch {
        // Keep original attr if resolution fails.
      }
    }

    if (ctx.attachment) {
      const blob = await fetchAttachmentBlob(
        resolvedUrl,
        "image",
        ctx.fileStorageAdapter,
      )
      if (blob) {
        ctx.counters.image += 1
        const ext = IMAGE_EXT_BY_MIME[blob.type.toLowerCase()] ?? "png"
        const rawFromUrl = /^data:/i.test(rawSrc)
          ? `image-${ctx.counters.image}.${ext}`
          : sanitizeFileName(
              rawSrc.split(/[?#]/)[0],
              `image-${ctx.counters.image}.${ext}`,
            )
        const withExt = rawFromUrl.includes(".")
          ? rawFromUrl
          : `${rawFromUrl}.${ext}`
        const fileName = allocateAssetFileName(withExt, ctx.usedAssetNames)
        const relPath = `${ctx.assetsDir}/${fileName}`
        const alt =
          typeof node.attrs.alt === "string" ? node.attrs.alt : fileName
        const asset: VellumExportedAsset = {
          path: relPath,
          fileName,
          blob,
          mimeType: blob.type || `image/${ext}`,
          nodeType: "image",
          alt,
        }
        const finalSrc = ctx.resolveImage
          ? await ctx.resolveImage(asset)
          : `./${relPath}`
        ctx.assets.push(asset)
        const token = `__vellum_export_img_${ctx.exportedSrcMap.size}__`
        ctx.exportedSrcMap.set(token, finalSrc)
        return {
          ...node,
          attrs: {
            ...node.attrs,
            src: finalSrc,
            title: token,
          },
        }
      }
    }

    if (resolvedUrl !== rawSrc) {
      return {
        ...node,
        attrs: { ...node.attrs, src: resolvedUrl },
      }
    }
  }

  if (!Array.isArray(node.content)) return { ...node }
  const nextContent: JSONContent[] = []
  for (const child of node.content) {
    nextContent.push(await transformNode(child, ctx))
  }
  return { ...node, content: nextContent }
}

async function prepareExportDoc(
  source: VellumExportSource,
  options: VellumExportOptions,
  defaultNodes: readonly VellumExportImageNodeType[],
) {
  const doc = normalizeSourceDoc(source)
  const isDark = resolveIsDark(options.theme)
  const adapter =
    options.fileStorageAdapter !== undefined
      ? options.fileStorageAdapter
      : isEditor(source)
        ? getResourceSettings(source).adapter
        : null

  const ctx: TransformContext = {
    targetNodes: resolveNodeSet(options.nodesToImage, defaultNodes),
    attachment: Boolean(options.attachment),
    assetsDir: sanitizeAssetsDir(options.assetsDir),
    imageFormat: options.imageFormat ?? "png",
    imageScale: options.imageScale ?? 2,
    isDark,
    background: options.background ?? (isDark ? "#18181b" : "#ffffff"),
    fileStorageAdapter: adapter,
    resolveImage: options.resolveImage,
    counters: {
      mindMap: 0,
      excalidraw: 0,
      drawio: 0,
      chart: 0,
      mermaid: 0,
      image: 0,
    },
    usedAssetNames: new Set(),
    assets: [],
    exportedSrcMap: new Map(),
    exportedFileHrefMap: new Map(),
  }

  const transformed = await transformNode(doc, ctx)
  return { transformed, ctx }
}

function finalizeExportedHtml(
  rawHtml: string,
  exportedSrcMap: Map<string, string>,
  exportedFileHrefMap: Map<string, string>,
): string {
  const sanitized = sanitizeVellumHtml(rawHtml)
  if (typeof document === "undefined") return sanitized

  const template = document.createElement("template")
  template.innerHTML = sanitized

  template.content.querySelectorAll("img").forEach((img) => {
    const titleToken = img.getAttribute("title")
    if (titleToken && exportedSrcMap.has(titleToken)) {
      const finalSrc = exportedSrcMap.get(titleToken)!
      img.setAttribute("src", finalSrc)
      img.removeAttribute("data-storage-src")
      img.removeAttribute("title")
      return
    }
    // Promote `data-storage-src` on normal images whose URLs are directly usable
    // (StorageImage emits `data-storage-src` when `deferLoading: true`).
    const deferred = img.getAttribute("data-storage-src")
    if (deferred && !img.getAttribute("src") && isDirectUrl(deferred)) {
      img.setAttribute("src", deferred)
      img.removeAttribute("data-storage-src")
    }
  })

  template.content
    .querySelectorAll<HTMLElement>('[data-content-type="file"]')
    .forEach((box) => {
      const fileSrc = box.getAttribute("data-file-src")
      if (!fileSrc) return
      const anchor = box.querySelector("a")
      if (!anchor) return
      if (exportedFileHrefMap.has(fileSrc)) {
        anchor.setAttribute("href", fileSrc)
        anchor.setAttribute("download", exportedFileHrefMap.get(fileSrc)!)
      }
    })

  return template.innerHTML
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function wrapStandaloneHtml(
  bodyHtml: string,
  title: string,
  isDark: boolean,
): string {
  const bg = isDark ? "#111113" : "#ffffff"
  const fg = isDark ? "#f4f4f5" : "#18181b"
  const muted = isDark ? "#a1a1aa" : "#71717a"
  const border = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"
  const surface = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.035)"

  return `<!doctype html>
<html lang="en"${isDark ? ' class="dark"' : ""}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtmlText(title)}</title>
<style>
:root { color-scheme: ${isDark ? "dark" : "light"}; }
body {
  margin: 0;
  padding: 2rem 1.25rem;
  background: ${bg};
  color: ${fg};
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  line-height: 1.7;
}
main { max-width: 780px; margin: 0 auto; }
img { max-width: 100%; height: auto; border-radius: 10px; }
pre { overflow-x: auto; padding: 1rem; border-radius: 10px; background: ${surface}; border: 1px solid ${border}; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.9em; }
blockquote { margin: 1rem 0; padding: 0.25rem 1rem; border-inline-start: 3px solid ${border}; color: ${muted}; }
table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
th, td { border: 1px solid ${border}; padding: 0.5rem 0.75rem; text-align: start; }
hr { border: 0; border-top: 1px solid ${border}; margin: 1.5rem 0; }
</style>
</head>
<body>
<main>${bodyHtml}</main>
</body>
</html>`
}

function stripExportTitleTokens(node: JSONContent): JSONContent {
  if (
    node.type === "image" &&
    typeof node.attrs?.title === "string" &&
    node.attrs.title.startsWith("__vellum_export_img_")
  ) {
    const restAttrs = { ...node.attrs }
    delete restAttrs.title
    return { ...node, attrs: restAttrs }
  }
  if (!Array.isArray(node.content)) return node
  return {
    ...node,
    content: node.content.map(stripExportTitleTokens),
  }
}

/**
 * Export a Vellum document (or live `Editor`) to portable HTML, rasterizing
 * unsupported diagram / chart nodes (`mindMap`, `excalidraw`, `drawio`, `chart`,
 * `mermaid`) into base64 inline images or separate attachment assets.
 */
export async function exportVellumHtml(
  source: VellumExportSource,
  options: VellumExportHtmlOptions = {},
): Promise<VellumExportResult> {
  const { transformed, ctx } = await prepareExportDoc(
    source,
    options,
    ALL_IMAGE_NODES,
  )
  const rawHtml = generateHTML(transformed, getExportExtensions())
  const bodyHtml = finalizeExportedHtml(
    rawHtml,
    ctx.exportedSrcMap,
    ctx.exportedFileHrefMap,
  )
  const content = options.standalone
    ? wrapStandaloneHtml(
        bodyHtml,
        options.title ?? "Vellum Document",
        ctx.isDark,
      )
    : bodyHtml

  return {
    content,
    assets: ctx.assets,
  }
}

/**
 * Export a Vellum document (or live `Editor`) to portable Markdown. By default,
 * `mindMap`, `excalidraw`, `drawio`, and `chart` nodes are converted to images
 * while `mermaid` stays as fenced code (`nodesToImage: true` also converts `mermaid`).
 */
export async function exportVellumMarkdown(
  source: VellumExportSource,
  options: VellumExportOptions = {},
): Promise<VellumExportResult> {
  const { transformed, ctx } = await prepareExportDoc(
    source,
    options,
    DEFAULT_MARKDOWN_IMAGE_NODES,
  )
  const cleaned = stripExportTitleTokens(transformed)
  const serializer =
    isEditor(source) && source.markdown ? source.markdown : getMarkdownManager()
  const content = serializer.serialize(cleaned).trim()

  return {
    content,
    assets: ctx.assets,
  }
}

/* -------------------------------------------------------------------------- */
/* Local file download helpers                                                */
/* -------------------------------------------------------------------------- */

type SaveFilePickerOptions = {
  suggestedName?: string
  types?: Array<{
    description: string
    accept: Record<string, string[]>
  }>
}

type WritableFileHandle = {
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>
    close: () => Promise<void>
  }>
}

type WindowWithSaveFilePicker = Window & {
  showSaveFilePicker?: (
    options?: SaveFilePickerOptions,
  ) => Promise<WritableFileHandle>
}

async function saveBlobLocally(
  blob: Blob,
  fullFileName: string,
  description: string,
  mime: string,
  ext: `.${string}`,
): Promise<void> {
  const showSaveFilePicker = (window as WindowWithSaveFilePicker)
    .showSaveFilePicker
  if (showSaveFilePicker) {
    try {
      const handle = await showSaveFilePicker({
        suggestedName: fullFileName,
        types: [{ description, accept: { [mime]: [ext] } }],
      })
      const writable = await handle.createWritable()
      await writable.write(blob)
      await writable.close()
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return
      }
      throw error
    }
  }

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = fullFileName
  anchor.click()
  URL.revokeObjectURL(url)
}

async function bundleAsZip(
  entryFileName: string,
  content: string,
  assets: readonly VellumExportedAsset[],
): Promise<Blob> {
  const entries: ZipEntry[] = [{ path: entryFileName, data: content }]
  for (const asset of assets) {
    const buffer = await asset.blob.arrayBuffer()
    entries.push({ path: asset.path, data: new Uint8Array(buffer) })
  }
  return createZipBlob(entries)
}

function stripExtension(fileName: string, ext: string): string {
  return fileName.toLowerCase().endsWith(ext)
    ? fileName.slice(0, -ext.length)
    : fileName
}

/**
 * Export and download the document as HTML. When `attachment: true` produces
 * bundled assets, packages `<fileName>.html` and `assets/*` into a single
 * `<fileName>.zip` archive.
 */
export async function downloadVellumHtml(
  source: VellumExportSource,
  fileName = "vellum-document",
  options: VellumExportHtmlOptions = {},
): Promise<VellumExportResult> {
  const baseName = stripExtension(fileName, ".html")
  const result = await exportVellumHtml(source, {
    standalone: true,
    title: baseName,
    ...options,
  })

  if (options.attachment && result.assets.length > 0) {
    const zip = await bundleAsZip(
      `${baseName}.html`,
      result.content,
      result.assets,
    )
    await saveBlobLocally(
      zip,
      `${baseName}.zip`,
      "ZIP archive",
      "application/zip",
      ".zip",
    )
  } else {
    const blob = new Blob([result.content], {
      type: "text/html;charset=utf-8",
    })
    await saveBlobLocally(
      blob,
      `${baseName}.html`,
      "HTML document",
      "text/html",
      ".html",
    )
  }

  return result
}

/**
 * Export and download the document as Markdown. When `attachment: true`
 * produces bundled assets, packages `<fileName>.md` and `assets/*` into a
 * single `<fileName>.zip` archive.
 */
export async function downloadVellumMarkdown(
  source: VellumExportSource,
  fileName = "vellum-document",
  options: VellumExportOptions = {},
): Promise<VellumExportResult> {
  const baseName = stripExtension(fileName, ".md")
  const result = await exportVellumMarkdown(source, options)

  if (options.attachment && result.assets.length > 0) {
    const zip = await bundleAsZip(
      `${baseName}.md`,
      result.content,
      result.assets,
    )
    await saveBlobLocally(
      zip,
      `${baseName}.zip`,
      "ZIP archive",
      "application/zip",
      ".zip",
    )
  } else {
    const blob = new Blob([result.content], {
      type: "text/markdown;charset=utf-8",
    })
    await saveBlobLocally(
      blob,
      `${baseName}.md`,
      "Markdown document",
      "text/markdown",
      ".md",
    )
  }

  return result
}
