"use client"

import { generateJSON, type AnyExtension, type Editor, type JSONContent } from "@tiptap/core"
import { MarkdownManager } from "@tiptap/markdown"

import { createVellumExtensions } from "../extensions"
import { getVellumMessages } from "../i18n/messages"
import {
  getResourceSettings,
  readFileAsDataUrl,
  storeImageFile,
} from "../resources"
import { isDirectUrl, type FileStorageAdapter } from "../storage"
import { sanitizeVellumHtml } from "./sanitize-html"
import { parseVellumDocument } from "./storage"
import { readZipBlob } from "./zip"

export type VellumImportFormat = "json" | "markdown" | "html" | "zip"

export interface VellumImportOptions {
  /** Explicitly specify the input format instead of inferring from file name / content. */
  format?: VellumImportFormat
  /**
   * How images extracted from a `.zip` bundle are stored:
   * - `"auto"` (default): follows the editor's `resourceMode` & `fileStorageAdapter`
   *   (uploads when an adapter is available and mode is `"upload"`, otherwise inlines as Data URL).
   * - `"inline"`: always inline extracted images as base64 Data URLs.
   * - `"upload"`: upload extracted images via `fileStorageAdapter` (falls back to inline if no adapter).
   * @default "auto"
   */
  imageMode?: "auto" | "inline" | "upload"
  /** Optional editor instance used to inherit `fileStorageAdapter` and `resourceMode`. */
  editor?: Editor
  /** Overrides the storage adapter used when uploading images extracted from a `.zip`. */
  fileStorageAdapter?: FileStorageAdapter | null
  /** Optional hook to store/resolve each image extracted from a `.zip` bundle yourself. */
  resolveImage?: (file: File, relativePath: string) => Promise<string> | string
}

export interface VellumImportedDocument {
  format: VellumImportFormat
  /** Parsed ProseMirror JSON document ready for `loadVellumDocument(editor, doc)`. */
  content: JSONContent
  /** Original file name when imported from a `File`. */
  fileName?: string
}

export type PickVellumFileResult =
  | { status: "ok"; document: VellumImportedDocument }
  | { status: "cancelled" }
  | { status: "invalid" }

const ACCEPT_BY_FORMAT: Record<VellumImportFormat, string> = {
  json: "application/json,.json",
  markdown: "text/markdown,text/x-markdown,.md,.markdown",
  html: "text/html,.html,.htm",
  zip: "application/zip,application/x-zip-compressed,.zip",
}

const IMAGE_MIME_BY_EXT: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
}

let cachedImportExtensions: AnyExtension[] | null = null
let cachedMarkdownManager: MarkdownManager | null = null

function getImportExtensions(): AnyExtension[] {
  cachedImportExtensions ??= createVellumExtensions({
    getMessages: () => getVellumMessages(),
    getAdapter: () => null,
    interactive: false,
  })
  return cachedImportExtensions
}

function getImportMarkdownManager(): MarkdownManager {
  cachedMarkdownManager ??= new MarkdownManager({
    extensions: getImportExtensions(),
    markedOptions: { gfm: true, breaks: false },
  })
  return cachedMarkdownManager
}

/**
 * Parse a Markdown string into ProseMirror JSON (supports GFM tables, task
 * lists, `$...$` math, and fenced `mermaid` / `mindmap` / `excalidraw` /
 * `drawio` / `chart` blocks).
 */
export function importVellumMarkdown(markdown: string): JSONContent {
  if (!markdown.trim()) return { type: "doc", content: [] }
  const parsed = getImportMarkdownManager().parse(markdown)
  if (parsed && typeof parsed === "object" && parsed.type === "doc") {
    return parsed
  }
  return { type: "doc", content: [] }
}

/** Extract the readable body fragment from a standalone HTML document. */
function extractHtmlBody(html: string): string {
  if (typeof DOMParser === "undefined") return html
  if (!/<(?:!doctype|html|head|body)\b/i.test(html)) return html
  try {
    const parsed = new DOMParser().parseFromString(html, "text/html")
    const body = parsed.body
    if (!body) return html
    // Standalone exports from `downloadVellumHtml` wrap the body in a single `<main>`.
    if (
      body.children.length === 1 &&
      body.firstElementChild?.tagName.toLowerCase() === "main"
    ) {
      return body.firstElementChild.innerHTML
    }
    return body.innerHTML
  } catch {
    return html
  }
}

/**
 * Sanitize and parse an HTML string (fragment or full `<!doctype html>` page)
 * into ProseMirror JSON.
 */
export function importVellumHtml(html: string): JSONContent {
  const fragment = extractHtmlBody(html).trim()
  if (!fragment || typeof document === "undefined") {
    return { type: "doc", content: [] }
  }
  const clean = sanitizeVellumHtml(fragment)
  return generateJSON(clean, getImportExtensions()) as JSONContent
}

function parseJsonDoc(raw: string): JSONContent | null {
  const vellum = parseVellumDocument(raw)
  if (vellum) return vellum.content
  try {
    const parsed = JSON.parse(raw) as unknown
    if (
      parsed &&
      typeof parsed === "object" &&
      (parsed as { type?: unknown }).type === "doc"
    ) {
      return parsed as JSONContent
    }
    return null
  } catch {
    return null
  }
}

function inferFormatFromName(fileName: string | undefined): VellumImportFormat | null {
  if (!fileName) return null
  const lower = fileName.toLowerCase()
  if (lower.endsWith(".zip")) return "zip"
  if (lower.endsWith(".json")) return "json"
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "markdown"
  if (lower.endsWith(".html") || lower.endsWith(".htm")) return "html"
  return null
}

function isZipSignature(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06)
  )
}

function inferFormatFromText(text: string): VellumImportFormat {
  const trimmed = text.trimStart()
  if (trimmed.startsWith("{")) return "json"
  if (/^<(?:!doctype|html|head|body|main|article|section|div|p|h[1-6]|ul|ol|table)\b/i.test(trimmed)) {
    return "html"
  }
  return "markdown"
}

function resolveZipRelativePath(baseDir: string, ref: string): string {
  const cleanRef = decodeURIComponent(ref.split(/[?#]/)[0]).replace(/\\/g, "/")
  const parts = (baseDir ? `${baseDir}/${cleanRef}` : cleanRef).split("/")
  const stack: string[] = []
  for (const part of parts) {
    if (!part || part === ".") continue
    if (part === "..") stack.pop()
    else stack.push(part)
  }
  return stack.join("/")
}

const FILE_MIME_BY_EXT: Record<string, string> = {
  ...IMAGE_MIME_BY_EXT,
  pdf: "application/pdf",
  txt: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  json: "application/json",
  xml: "application/xml",
  html: "text/html",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  zip: "application/zip",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  mp4: "video/mp4",
  webm: "video/webm",
}

function inferMimeByExt(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? ""
  return FILE_MIME_BY_EXT[ext] ?? "application/octet-stream"
}

function pickPrimaryZipDocument(
  files: Map<string, Uint8Array>,
): { path: string; format: "json" | "markdown" | "html" } | null {
  const rank = (format: "json" | "markdown" | "html") =>
    format === "json" ? 0 : format === "markdown" ? 1 : 2
  const candidates: Array<{
    path: string
    format: "json" | "markdown" | "html"
    depth: number
  }> = []

  for (const path of files.keys()) {
    const format = inferFormatFromName(path)
    if (format === "json" || format === "markdown" || format === "html") {
      candidates.push({
        path,
        format,
        depth: path.split("/").length - 1,
      })
    }
  }

  candidates.sort((a, b) => a.depth - b.depth || rank(a.format) - rank(b.format))
  return candidates[0] ?? null
}

async function storeExtractedFileAttachment(
  resolvedPath: string,
  rawBytes: Uint8Array,
  preferredName: string | undefined,
  preferredMime: string | undefined,
  adapter: FileStorageAdapter | null,
): Promise<{ src: string; name: string; mimeType: string; size: number }> {
  const name = preferredName?.trim() || resolvedPath.split("/").pop() || "attachment"
  const mimeType = preferredMime?.trim() || inferMimeByExt(resolvedPath)
  const copy = new Uint8Array(rawBytes.byteLength)
  copy.set(rawBytes)
  const file = new File([copy], name, { type: mimeType })

  if (adapter) {
    try {
      const rejected = adapter.validate?.(file, { nodeType: "file" })
      if (!rejected) {
        const uploaded = await adapter.upload(file, { nodeType: "file" })
        return { src: uploaded.value, name, mimeType, size: file.size }
      }
    } catch {
      // Fall back to a local blob URL if upload fails.
    }
  }
  return {
    src: URL.createObjectURL(file),
    name,
    mimeType,
    size: file.size,
  }
}

async function resolveZipAssetsInDoc(
  node: JSONContent,
  baseDir: string,
  files: Map<string, Uint8Array>,
  cache: Map<string, string>,
  fileCache: Map<
    string,
    { src: string; name: string; mimeType: string; size: number }
  >,
  options: {
    imageMode: "auto" | "inline" | "upload"
    adapter: FileStorageAdapter | null
    editorResourceMode: "inline" | "upload"
    resolveImage?: VellumImportOptions["resolveImage"]
  },
): Promise<JSONContent> {
  // 1. Restore `file` nodes referencing bundled attachments inside the ZIP.
  if (
    node.type === "file" &&
    typeof node.attrs?.src === "string" &&
    node.attrs.src &&
    !isDirectUrl(node.attrs.src)
  ) {
    const resolvedPath = resolveZipRelativePath(baseDir, node.attrs.src)
    const rawBytes = files.get(resolvedPath)
    if (rawBytes) {
      let stored = fileCache.get(resolvedPath)
      if (!stored) {
        stored = await storeExtractedFileAttachment(
          resolvedPath,
          rawBytes,
          typeof node.attrs.name === "string" ? node.attrs.name : undefined,
          typeof node.attrs.mimeType === "string" ? node.attrs.mimeType : undefined,
          options.adapter,
        )
        fileCache.set(resolvedPath, stored)
      }
      return {
        ...node,
        attrs: {
          ...node.attrs,
          src: stored.src,
          name: stored.name,
          mimeType: stored.mimeType,
          size: stored.size,
        },
      }
    }
  }

  // 2. Restore standalone Markdown file links `[name](./assets/doc.pdf)` into `file` nodes.
  if (
    node.type === "paragraph" &&
    Array.isArray(node.content) &&
    node.content.length === 1 &&
    node.content[0].type === "text" &&
    Array.isArray(node.content[0].marks)
  ) {
    const linkMark = node.content[0].marks.find((m) => m.type === "link")
    const href = typeof linkMark?.attrs?.href === "string" ? linkMark.attrs.href : ""
    if (href && !isDirectUrl(href)) {
      const resolvedPath = resolveZipRelativePath(baseDir, href)
      const rawBytes = files.get(resolvedPath)
      if (rawBytes) {
        let stored = fileCache.get(resolvedPath)
        if (!stored) {
          stored = await storeExtractedFileAttachment(
            resolvedPath,
            rawBytes,
            node.content[0].text,
            undefined,
            options.adapter,
          )
          fileCache.set(resolvedPath, stored)
        }
        return {
          type: "file",
          attrs: stored,
        }
      }
    }
  }

  // 3. Restore `image` nodes referencing bundled images inside the ZIP.
  if (
    node.type === "image" &&
    typeof node.attrs?.src === "string" &&
    node.attrs.src &&
    !isDirectUrl(node.attrs.src)
  ) {
    const resolvedPath = resolveZipRelativePath(baseDir, node.attrs.src)
    const rawBytes = files.get(resolvedPath)
    if (rawBytes) {
      let replacement = cache.get(resolvedPath)
      if (!replacement) {
        const mime = inferMimeByExt(resolvedPath)
        const fileName = resolvedPath.split("/").pop() || "image.png"
        const copy = new Uint8Array(rawBytes.byteLength)
        copy.set(rawBytes)
        const file = new File([copy], fileName, { type: mime })

        if (options.resolveImage) {
          replacement = await options.resolveImage(file, resolvedPath)
        } else {
          const wantUpload =
            options.imageMode === "upload" ||
            (options.imageMode === "auto" &&
              options.editorResourceMode === "upload")
          if (wantUpload && options.adapter) {
            try {
              replacement = await storeImageFile(file, "upload", options.adapter)
            } catch {
              replacement = await readFileAsDataUrl(file)
            }
          } else {
            replacement = await readFileAsDataUrl(file)
          }
        }
        cache.set(resolvedPath, replacement)
      }
      return {
        ...node,
        attrs: { ...node.attrs, src: replacement },
      }
    }
  }

  if (!Array.isArray(node.content)) return node
  const nextContent: JSONContent[] = []
  for (const child of node.content) {
    nextContent.push(
      await resolveZipAssetsInDoc(
        child,
        baseDir,
        files,
        cache,
        fileCache,
        options,
      ),
    )
  }
  return { ...node, content: nextContent }
}

/**
 * Import a local `.json`, `.md`, `.html`, or `.zip` bundle (such as one
 * created by `downloadVellumHtml` / `downloadVellumMarkdown` with
 * `attachment: true`) into a ProseMirror `JSONContent` document.
 * Returns `null` when the file cannot be recognized or parsed.
 */
export async function importVellumFile(
  file: File | Blob,
  options: VellumImportOptions & { fileName?: string } = {},
): Promise<VellumImportedDocument | null> {
  const fileName =
    options.fileName ?? (file instanceof File ? file.name : undefined)
  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)

  let format: VellumImportFormat | null =
    options.format ?? inferFormatFromName(fileName)
  if (!format && isZipSignature(bytes)) {
    format = "zip"
  }

  if (format === "zip") {
    try {
      const files = await readZipBlob(bytes)
      const primary = pickPrimaryZipDocument(files)
      if (!primary) return null
      const primaryBytes = files.get(primary.path)
      if (!primaryBytes) return null
      const text = new TextDecoder().decode(primaryBytes)

      let content: JSONContent | null = null
      if (primary.format === "json") content = parseJsonDoc(text)
      else if (primary.format === "markdown") content = importVellumMarkdown(text)
      else content = importVellumHtml(text)
      if (!content) return null

      const lastSlash = primary.path.lastIndexOf("/")
      const baseDir = lastSlash >= 0 ? primary.path.slice(0, lastSlash) : ""
      const editorSettings = options.editor
        ? getResourceSettings(options.editor)
        : null
      const adapter =
        options.fileStorageAdapter !== undefined
          ? options.fileStorageAdapter
          : (editorSettings?.adapter ?? null)
      const editorResourceMode = editorSettings?.mode ?? "inline"

      const resolved = await resolveZipAssetsInDoc(
        content,
        baseDir,
        files,
        new Map(),
        new Map(),
        {
          imageMode: options.imageMode ?? "auto",
          adapter,
          editorResourceMode,
          resolveImage: options.resolveImage,
        },
      )

      return { format: "zip", content: resolved, fileName }
    } catch {
      return null
    }
  }

  const text = new TextDecoder().decode(bytes)
  const resolvedFormat = format ?? inferFormatFromText(text)

  if (resolvedFormat === "json") {
    const content = parseJsonDoc(text)
    return content ? { format: "json", content, fileName } : null
  }
  if (resolvedFormat === "html") {
    return { format: "html", content: importVellumHtml(text), fileName }
  }
  return { format: "markdown", content: importVellumMarkdown(text), fileName }
}

/**
 * Open the browser file picker to import a `.json`, `.md`, `.html`, or `.zip`
 * Vellum document. Pass `accept` to restrict allowed formats.
 */
export function pickVellumFile(
  options: VellumImportOptions & {
    accept?: readonly VellumImportFormat[]
  } = {},
): Promise<PickVellumFileResult> {
  const formats: readonly VellumImportFormat[] =
    options.accept && options.accept.length > 0
      ? options.accept
      : ["json", "markdown", "html", "zip"]

  return new Promise((resolve) => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = formats.map((f) => ACCEPT_BY_FORMAT[f]).join(",")

    input.addEventListener("cancel", () => resolve({ status: "cancelled" }))
    input.addEventListener("change", () => {
      const selected = input.files?.[0]
      if (!selected) {
        resolve({ status: "cancelled" })
        return
      }
      importVellumFile(selected, options)
        .then((document) => {
          if (!document) resolve({ status: "invalid" })
          else resolve({ status: "ok", document })
        })
        .catch(() => resolve({ status: "invalid" }))
    })
    input.click()
  })
}
