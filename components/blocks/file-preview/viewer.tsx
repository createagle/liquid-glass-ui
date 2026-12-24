"use client"

import "@open-file-viewer/core/style.css"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  createViewer,
  type PreviewCommand,
  type PreviewToolbarRenderContext,
} from "@open-file-viewer/core"
import {
  ArchiveIcon,
  BoxIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DatabaseIcon,
  DownloadIcon,
  FileCodeIcon,
  FileIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  Maximize2Icon,
  Minimize2Icon,
  PrinterIcon,
  RotateCcwIcon,
  RotateCwIcon,
  SearchIcon,
  XIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react"
import { cn } from "cn"

import {
  ChapterSplit,
  ChapterSplitContent,
  ChapterSplitList,
  useChapterSplit,
} from "@/components/blocks/chapter-split"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { useLiquidGlassLocale } from "@/components/ui/liquid-glass-provider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tree } from "@/components/ui/tree"

import {
  isSafePreviewSource,
  PreviewDialogContext,
  PreviewFallback,
  type FilePreviewProps,
} from "./file-preview"
import { useFilePreviewMessages, type FilePreviewMessages } from "./messages"
import { createFilePreviewPlugins } from "./plugins"

/**
 * Apple 27 palette for the viewer (text, borders, accents); its canvas is
 * transparent so the block's glass / opaque surface shows through. Selectors carry the block's `data-slot` so they win over
 * the library's own unlayered rules (the PDF canvas is a hard-coded gray). Its
 * built-in toolbar is replaced by ours, so its element is hidden.
 */
/** Lucide `wrap-text` / `copy` as CSS masks for the code view's own buttons. */
const svgMask = (paths: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`
  )}")`
const WRAP_ICON = svgMask(
  '<line x1="3" x2="21" y1="6" y2="6"/><path d="M3 12h15a3 3 0 1 1 0 6h-4"/><polyline points="16 16 14 18 16 20"/><line x1="3" x2="10" y1="18" y2="18"/>'
)
const COPY_ICON = svgMask(
  '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'
)

/**
 * Archive sidebar: the library lists archive files flat with emoji icons. We
 * bridge `.ofv-archive-tree` to our `<Tree>` component and classify each entry
 * into open-file-viewer's six format groups for Apple system-colored Lucide icons.
 */
type ArchiveFileKind =
  | "folder"
  | "document"
  | "media"
  | "code"
  | "engineering"
  | "archive"
  | "data"
  | "file"

const FILE_KINDS: Record<Exclude<ArchiveFileKind, "folder" | "file">, readonly string[]> = {
  // PDF / Office
  document: [
    "pdf",
    "doc",
    "docx",
    "docm",
    "dot",
    "dotx",
    "dotm",
    "rtf",
    "odt",
    "pages",
    "xls",
    "xlsx",
    "xlsm",
    "xlsb",
    "ods",
    "csv",
    "tsv",
    "numbers",
    "ppt",
    "pptx",
    "pptm",
    "odp",
    "key",
    "ofd",
    "epub",
    "xps",
  ],
  // Image / Media
  media: [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp",
    "avif",
    "jxl",
    "svg",
    "bmp",
    "ico",
    "heic",
    "heif",
    "tif",
    "tiff",
    "mp4",
    "mov",
    "mkv",
    "avi",
    "webm",
    "m3u8",
    "flv",
    "m2ts",
    "mp3",
    "wav",
    "flac",
    "aac",
    "ogg",
    "m4a",
    "mid",
    "midi",
  ],
  // Text / Code
  code: [
    "txt",
    "md",
    "markdown",
    "log",
    "json",
    "jsonc",
    "json5",
    "ipynb",
    "yaml",
    "yml",
    "toml",
    "ini",
    "proto",
    "hcl",
    "tex",
    "gv",
    "http",
    "js",
    "jsx",
    "mjs",
    "cjs",
    "ts",
    "tsx",
    "vue",
    "css",
    "scss",
    "html",
    "xml",
    "py",
    "go",
    "rs",
    "rb",
    "swift",
    "kt",
    "java",
    "c",
    "cpp",
    "h",
    "sh",
    "sql",
    "php",
  ],
  // Engineering: CAD, 3D, GIS, drawings
  engineering: [
    "dxf",
    "dwg",
    "dwf",
    "step",
    "stp",
    "ifc",
    "gds",
    "gdsii",
    "oas",
    "oasis",
    "gltf",
    "glb",
    "obj",
    "stl",
    "fbx",
    "dae",
    "3mf",
    "usdz",
    "geojson",
    "kml",
    "kmz",
    "gpx",
    "shp",
    "drawio",
    "excalidraw",
    "vsdx",
    "xmind",
  ],
  // Archive / Email
  archive: [
    "zip",
    "rar",
    "7z",
    "tar",
    "gz",
    "tgz",
    "bz2",
    "xz",
    "eml",
    "msg",
    "mbox",
  ],
  // Assets / Data
  data: [
    "ttf",
    "otf",
    "woff",
    "woff2",
    "psd",
    "ai",
    "eps",
    "sqlite",
    "db",
    "wasm",
    "parquet",
    "avro",
    "webarchive",
  ],
}
const KIND_BY_EXTENSION = new Map<string, ArchiveFileKind>(
  (
    Object.entries(FILE_KINDS) as [
      Exclude<ArchiveFileKind, "folder" | "file">,
      readonly string[],
    ][]
  ).flatMap(([kind, extensions]) =>
    extensions.map((extension) => [extension, kind] as const)
  )
)
function fileKind(name: string, isFolder: boolean): ArchiveFileKind {
  if (isFolder) return "folder"
  const extension = name.includes(".")
    ? name.split(".").pop()!.toLowerCase()
    : ""
  return KIND_BY_EXTENSION.get(extension) ?? "file"
}

const ARCHIVE_KIND_COLORS: Record<ArchiveFileKind, string> = {
  folder: "#00c0e8",
  document: "var(--liquid-blue, #0088ff)",
  media: "#cb30e0",
  code: "#6155f5",
  engineering: "#ff8d28",
  archive: "#a2845e",
  data: "#34c759",
  file: "#8e8e93",
}

function ArchiveNodeIcon({
  kind,
  expanded,
}: {
  kind: ArchiveFileKind
  expanded: boolean
}) {
  const style = { color: ARCHIVE_KIND_COLORS[kind] }
  switch (kind) {
    case "folder":
      return expanded ? (
        <FolderOpenIcon style={style} />
      ) : (
        <FolderIcon style={style} />
      )
    case "document":
      return <FileTextIcon style={style} />
    case "media":
      return <ImageIcon style={style} />
    case "code":
      return <FileCodeIcon style={style} />
    case "engineering":
      return <BoxIcon style={style} />
    case "archive":
      return <ArchiveIcon style={style} />
    case "data":
      return <DatabaseIcon style={style} />
    default:
      return <FileIcon style={style} />
  }
}

const VIEWER_THEME_CSS = `
[data-slot="file-preview"] .ofv-root {
  --ofv-accent: var(--liquid-blue, #0088ff);
  --ofv-accent-soft: color-mix(in srgb, var(--liquid-blue, #0088ff) 14%, transparent);
  --ofv-text: #1d1d1f;
  --ofv-text-muted: #6e6e73;
  --ofv-border: rgba(0, 0, 0, 0.1);
  --ofv-button-hover: rgba(0, 0, 0, 0.06);
  --ofv-highlight: color-mix(in srgb, #ffcc00 45%, transparent);
  border: 0;
  border-radius: 0;
  font-family: inherit;
}
[data-slot="file-preview"] .ofv-root.ofv-theme-dark {
  --ofv-text: #f5f5f7;
  --ofv-text-muted: #98989d;
  --ofv-border: rgba(255, 255, 255, 0.12);
  --ofv-button-hover: rgba(255, 255, 255, 0.1);
}
[data-slot="file-preview"] .ofv-toolbar { display: none !important; }
/* The block's surface (glass, opaque or the dialog) is the canvas: full-area
   panels become transparent, floating chips keep a solid fill. */
[data-slot="file-preview"] .ofv-root,
[data-slot="file-preview"] .ofv-root.ofv-theme-dark {
  --ofv-bg: transparent;
  --ofv-surface: transparent;
  --ofv-surface-muted: rgba(0, 0, 0, 0.04);
  --fp-chip: #ffffff;
  background: transparent;
}
[data-slot="file-preview"] .ofv-root.ofv-root.ofv-theme-dark {
  --ofv-surface-muted: rgba(255, 255, 255, 0.06);
  --fp-chip: #2c2c2e;
}
[data-slot="file-preview"] :is(.ofv-status-chip, .ofv-image-controls, .ofv-image-info, .ofv-media-info) {
  background: var(--fp-chip);
}
/* Canvas text (PDF) and source code are left-to-right in every language. */
[data-slot="file-preview"] .ofv-root canvas,
[data-slot="file-preview"] .ofv-code-body {
  direction: ltr;
  text-align: left;
}
/* Line numbers stay put while code scrolls sideways. The library means the
   gutter to be sticky, but its own \`.ofv-code-container pre\` rule (the gutter
   is a <pre>) resets it. The gutter stays transparent on glass, so the code is
   clipped where it passes under it (--fp-scroll-x follows scrollLeft). */
[data-slot="file-preview"] .ofv-code-container pre.ofv-code-gutter {
  position: sticky;
  left: 0;
  z-index: 3;
  background: transparent;
  box-shadow: none;
}
[data-slot="file-preview"] .ofv-code-body > pre:not(.ofv-code-gutter) {
  clip-path: inset(0 0 0 var(--fp-scroll-x, 0px));
}
/* The code view's own Download repeats the toolbar's (3rd button: Wrap, Copy, Download). */
[data-slot="file-preview"] .ofv-code-actions > button:nth-of-type(3) { display: none; }
/* One header row at every width: the library stacks the actions under the
   title below 640px, which wastes a row for two icon buttons. */
[data-slot="file-preview"] .ofv-code-header {
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  gap: 12px;
}
[data-slot="file-preview"] .ofv-code-title { flex: 1 1 auto; }
[data-slot="file-preview"] .ofv-code-title span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
[data-slot="file-preview"] .ofv-code-actions {
  flex: 0 0 auto;
  justify-content: flex-end;
}
[data-slot="file-preview"] .ofv-code-status {
  flex: 0 1 auto;
  text-align: right;
}
/* Wrap and Copy as icon buttons; the label stays the accessible name and the
   title (set in the effect below). */
[data-slot="file-preview"] .ofv-code-actions > button.ofv-code-action {
  position: relative;
  width: 30px;
  min-height: 30px;
  padding: 0;
  border-radius: 8px;
  font-size: 0;
}
[data-slot="file-preview"] .ofv-code-actions > button.ofv-code-action::before {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: 15px;
  height: 15px;
  background-color: currentColor;
  mask: var(--fp-icon) center / contain no-repeat;
}
[data-slot="file-preview"] .ofv-code-actions > button:nth-of-type(1) { --fp-icon: ${WRAP_ICON}; }
[data-slot="file-preview"] .ofv-code-actions > button:nth-of-type(2) { --fp-icon: ${COPY_ICON}; }
[data-slot="file-preview"] .ofv-root .ofv-code-action[aria-pressed="true"] {
  border-color: var(--ofv-accent);
  background: var(--ofv-accent-soft);
  color: var(--ofv-accent);
}
/* Native archive layout is replaced by our ChapterSplit + Tree via a portal. */
[data-slot="file-preview"] .ofv-archive:has(> [data-slot="file-preview-archive-host"]) {
  padding: 10px;
  background: transparent;
}
@media (min-width: 768px) {
  [data-slot="file-preview"] .ofv-archive:has(> [data-slot="file-preview-archive-host"]) {
    padding: 12px;
  }
}
[data-slot="file-preview"] .ofv-archive-layout[data-fp-archive-replaced] {
  display: none !important;
}
[data-slot="file-preview"] [data-slot="file-preview-archive-host"] {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}
[data-slot="file-preview"] [data-slot="file-preview-archive-host"] [data-slot="chapter-split-body"] {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
[data-slot="file-preview"] [data-slot="file-preview-archive-host"] .ofv-archive-main {
  height: 100%;
}
/* Native sheet / XMind tablists are bridged to our Tabs component via portals. */
[data-slot="file-preview"] :is(.ofv-tabs, .ofv-xmind-tabs)[data-fp-tabs-replaced] {
  display: none !important;
}
[data-slot="file-preview"] .ofv-tabs[data-fp-tabs-replaced] + .ofv-sheet > h3:first-child {
  display: none;
}
[data-slot="file-preview"] [data-slot="file-preview-tabs-host"][data-kind="sheet"] {
  min-width: 0;
  margin-bottom: 12px;
}
[data-slot="file-preview"] [data-slot="file-preview-tabs-host"][data-kind="xmind"] {
  flex: 1 1 auto;
  min-width: 0;
}
[data-slot="file-preview"] .ofv-root.ofv-theme-dark .ofv-sheet .ofv-table-scroll {
  --ofv-border: rgba(255, 255, 255, 0.12);
  --ofv-text-muted: #98989d;
  background: transparent;
  color: var(--ofv-text);
  color-scheme: dark;
}
[data-slot="file-preview"] .ofv-pdf-viewer,
[data-slot="file-preview"] .ofv-pdf { background: var(--ofv-bg); }
`

/** Follows the page's `.dark` class (class-based themes, not just the OS setting). */
function useDocumentTheme(): "light" | "dark" {
  const read = () =>
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
      ? "dark"
      : "light"
  const [theme, setTheme] = React.useState<"light" | "dark">(read)
  React.useEffect(() => {
    const observer = new MutationObserver(() => setTheme(read()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => observer.disconnect()
  }, [])
  return theme
}

function useViewerLocale(locale?: "zh-CN" | "en-US") {
  const providerLocale = useLiquidGlassLocale()
  return React.useMemo(() => {
    if (locale) return locale
    if (providerLocale === "zh-CN" || providerLocale === "zh-TW") return "zh-CN"
    return "en-US"
  }, [locale, providerLocale])
}

const PREVIEW_TIMEOUT_MS = 120_000

interface ViewerTabItem {
  value: string
  label: string
  title: string
  disabled: boolean
  button: HTMLButtonElement
}

interface ViewerTabGroup {
  id: string
  kind: "sheet" | "xmind"
  container: HTMLDivElement
  items: ViewerTabItem[]
  activeValue: string
}

function areTabGroupsEqual(a: ViewerTabGroup[], b: ViewerTabGroup[]) {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const ga = a[i]
    const gb = b[i]
    if (
      ga.id !== gb.id ||
      ga.kind !== gb.kind ||
      ga.container !== gb.container ||
      ga.activeValue !== gb.activeValue ||
      ga.items.length !== gb.items.length
    ) {
      return false
    }
    for (let j = 0; j < ga.items.length; j++) {
      const ia = ga.items[j]
      const ib = gb.items[j]
      if (
        ia.value !== ib.value ||
        ia.label !== ib.label ||
        ia.title !== ib.title ||
        ia.disabled !== ib.disabled ||
        ia.button !== ib.button
      ) {
        return false
      }
    }
  }
  return true
}

interface ArchiveTreeNode {
  id: string
  name: string
  path: string
  kind: ArchiveFileKind
  isFolder: boolean
  button?: HTMLButtonElement
  children?: ArchiveTreeNode[]
}

interface ViewerArchiveView {
  id: string
  container: HTMLDivElement
  mainPanel: HTMLElement
  nodes: ArchiveTreeNode[]
  nodeById: Map<string, ArchiveTreeNode>
  fileCount: number
  activeId: string | null
  ariaLabel?: string
}

function normalizeArchivePath(raw: string): string[] {
  const normalized = raw
    .replace(/\\/g, "/")
    .replace(/^(?:\.\/|\/)+/, "")
    .replace(/\/+/g, "/")
    .replace(/\/+$/, "")
  const parts = normalized
    .split("/")
    .filter((part) => part.length > 0 && part !== ".")
  return parts.length > 0 ? parts : [raw || "file"]
}

function buildArchiveTree(
  buttons: HTMLButtonElement[],
  paths: string[]
): {
  nodes: ArchiveTreeNode[]
  buttonToId: Map<HTMLButtonElement, string>
  nodeById: Map<string, ArchiveTreeNode>
} {
  const roots: ArchiveTreeNode[] = []
  const folders = new Map<string, ArchiveTreeNode>()
  const fileCounts = new Map<string, number>()
  const buttonToId = new Map<HTMLButtonElement, string>()
  const nodeById = new Map<string, ArchiveTreeNode>()

  for (let i = 0; i < buttons.length; i++) {
    const button = buttons[i]
    const rawPath = paths[i]
    const segments = normalizeArchivePath(rawPath)
    let siblings = roots

    for (let depth = 0; depth < segments.length - 1; depth++) {
      const dirKey = segments.slice(0, depth + 1).join("/")
      let folder = folders.get(dirKey)
      if (!folder) {
        folder = {
          id: `dir:${dirKey}`,
          name: segments[depth],
          path: dirKey,
          kind: "folder",
          isFolder: true,
          children: [],
        }
        folders.set(dirKey, folder)
        nodeById.set(folder.id, folder)
        siblings.push(folder)
      }
      siblings = folder.children!
    }

    const fileName = segments[segments.length - 1]
    const normalizedPath = segments.join("/")
    const count = (fileCounts.get(normalizedPath) ?? 0) + 1
    fileCounts.set(normalizedPath, count)
    const fileId =
      count === 1
        ? `file:${normalizedPath}`
        : `file:${normalizedPath}#${count}`

    const fileNode: ArchiveTreeNode = {
      id: fileId,
      name: fileName,
      path: rawPath || normalizedPath,
      kind: fileKind(fileName, false),
      isFolder: false,
      button,
    }
    siblings.push(fileNode)
    buttonToId.set(button, fileId)
    nodeById.set(fileId, fileNode)
  }

  const sortNodes = (nodes: ArchiveTreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1
      return a.name.localeCompare(b.name, undefined, {
        numeric: true,
        sensitivity: "base",
      })
    })
    for (const node of nodes) {
      if (node.children) sortNodes(node.children)
    }
  }
  sortNodes(roots)

  return { nodes: roots, buttonToId, nodeById }
}

function areArchiveViewsEqual(a: ViewerArchiveView[], b: ViewerArchiveView[]) {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const ga = a[i]
    const gb = b[i]
    if (
      ga.id !== gb.id ||
      ga.container !== gb.container ||
      ga.mainPanel !== gb.mainPanel ||
      ga.nodes !== gb.nodes ||
      ga.fileCount !== gb.fileCount ||
      ga.activeId !== gb.activeId ||
      ga.ariaLabel !== gb.ariaLabel
    ) {
      return false
    }
  }
  return true
}

export default function Viewer({
  source,
  name,
  mimeType,
  onError,
  onDownload,
  excludePlugins,
  cadAssets,
  plugins: pluginsProp,
  viewerLocale,
  messages,
  glass,
}: FilePreviewProps) {
  const text = useFilePreviewMessages(messages)
  // The viewer's own texts (code view), from the same locale source as ours.
  const viewerMessages = {
    textPlainLanguage: text.codePlainText,
    textLineCount: text.codeLineCount,
    textWrap: text.codeWrap,
    textCopy: text.codeCopy,
    textCopied: text.codeCopied,
    textCopyFailed: text.codeCopyFailed,
    textLargeFileNotice: text.codeTruncated,
    textHighlightSkipped: text.codeHighlightSkipped,
  }
  const viewerMessagesKey = JSON.stringify(viewerMessages)
  const theme = useDocumentTheme()
  const locale = useViewerLocale(viewerLocale)
  const hostRef = React.useRef<HTMLDivElement>(null)
  const [ctx, setCtx] = React.useState<PreviewToolbarRenderContext | null>(null)
  const [tabGroups, setTabGroups] = React.useState<ViewerTabGroup[]>([])
  const [archiveViews, setArchiveViews] = React.useState<ViewerArchiveView[]>(
    []
  )
  const [failure, setFailure] = React.useState<string | null>(null)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const latest = React.useRef({ onError, text })
  latest.current = { onError, text }

  // Plugins are rebuilt only when their configuration really changes: a new
  // array would make the effect below destroy the viewer and reload the file.
  const excludeKey = (excludePlugins ?? []).join(",")
  const cadKey = cadAssets
    ? `${cadAssets.wasmBaseUrl}\0${cadAssets.workerModuleUrl}`
    : ""
  const plugins = React.useMemo(
    () =>
      pluginsProp ??
      createFilePreviewPlugins({
        exclude: excludePlugins,
        cadAssets,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pluginsProp, excludeKey, cadKey]
  )

  const validSource =
    isSafePreviewSource(source) ||
    (() => {
      try {
        return ["http:", "https:", "blob:"].includes(
          new URL(source, window.location.href).protocol
        )
      } catch {
        return false
      }
    })()

  React.useEffect(() => {
    const host = hostRef.current
    if (!host) return
    if (!validSource) {
      setFailure(latest.current.text.requestFailed)
      latest.current.onError?.(new Error(latest.current.text.requestFailed))
      return
    }
    setFailure(null)
    let disposed = false
    const fail = (error: Error) => {
      clearTimeout(timerRef.current)
      if (disposed) return
      setFailure(error.message || latest.current.text.failed)
      latest.current.onError?.(error)
    }
    timerRef.current = setTimeout(
      () => fail(new Error(latest.current.text.timeout)),
      PREVIEW_TIMEOUT_MS
    )
    // An empty element: the library keeps calling `render` with fresh state
    // (file, zoom, supported commands), which our React toolbar draws above.
    const placeholder = document.createElement("span")
    const viewer = createViewer({
      container: host,
      file: source,
      fileName: name,
      mimeType,
      width: "100%",
      height: "100%",
      fit: "contain",
      plugins,
      fallback: "download",
      locale,
      messages: JSON.parse(viewerMessagesKey),
      theme,
      toolbar: {
        render(next) {
          queueMicrotask(() => {
            if (!disposed) setCtx(next)
          })
          return placeholder
        },
      },
      onLoad: () => clearTimeout(timerRef.current),
      onError: (error) => fail(error),
      onUnsupported: () => fail(new Error(latest.current.text.unsupported)),
    })
    // Scroll events don't bubble: listen in the capture phase for the code body.
    const onScroll = (event: Event) => {
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.classList.contains("ofv-code-body")
      ) {
        target.style.setProperty("--fp-scroll-x", `${target.scrollLeft}px`)
      }
    }
    host.addEventListener("scroll", onScroll, { capture: true, passive: true })

    // Bridge native sheet / XMind tablists (`.ofv-tabs`, `.ofv-xmind-tabs`) to
    // our React `<Tabs>` via sibling portal hosts, keeping the native buttons
    // intact (hidden) so clicking them drives open-file-viewer's own handlers.
    const trackedTablists = new Map<
      HTMLElement,
      { id: string; container: HTMLDivElement; kind: "sheet" | "xmind" }
    >()
    let nextTabGroupId = 0

    const syncTabGroups = () => {
      if (disposed) return
      const found = new Set(
        host.querySelectorAll<HTMLElement>(".ofv-tabs, .ofv-xmind-tabs")
      )

      for (const [tablist, entry] of trackedTablists) {
        if (!found.has(tablist) || !tablist.isConnected) {
          entry.container.remove()
          trackedTablists.delete(tablist)
        }
      }

      const nextGroups: ViewerTabGroup[] = []
      for (const tablist of found) {
        const buttons = Array.from(
          tablist.querySelectorAll<HTMLButtonElement>('button[role="tab"]')
        )
        if (buttons.length === 0) {
          const stale = trackedTablists.get(tablist)
          if (stale) {
            stale.container.remove()
            delete tablist.dataset.fpTabsReplaced
            tablist.removeAttribute("aria-hidden")
            trackedTablists.delete(tablist)
          }
          continue
        }

        let entry = trackedTablists.get(tablist)
        if (!entry) {
          const kind = tablist.classList.contains("ofv-xmind-tabs")
            ? "xmind"
            : "sheet"
          const container = document.createElement("div")
          container.dataset.slot = "file-preview-tabs-host"
          container.dataset.kind = kind
          tablist.before(container)
          tablist.dataset.fpTabsReplaced = "true"
          tablist.setAttribute("aria-hidden", "true")
          entry = { id: `fp-tabs-${++nextTabGroupId}`, container, kind }
          trackedTablists.set(tablist, entry)
        } else if (entry.container.parentElement !== tablist.parentElement) {
          tablist.before(entry.container)
        }

        const items: ViewerTabItem[] = buttons.map((button, index) => ({
          value: String(index),
          label: button.textContent?.trim() || String(index + 1),
          title: button.title || button.textContent?.trim() || "",
          disabled: button.disabled,
          button,
        }))
        const activeIndex = buttons.findIndex(
          (button) =>
            button.getAttribute("aria-selected") === "true" ||
            button.classList.contains("is-active")
        )
        nextGroups.push({
          id: entry.id,
          kind: entry.kind,
          container: entry.container,
          items,
          activeValue: String(activeIndex >= 0 ? activeIndex : 0),
        })
      }

      setTabGroups((prev) =>
        areTabGroupsEqual(prev, nextGroups) ? prev : nextGroups
      )
    }

    // Bridge native archive layouts (`.ofv-archive-layout`) to our React
    // `<ChapterSplit>` + `<Tree>` via sibling portal hosts: the native layout
    // stays hidden (driving extraction when a leaf button is clicked), while
    // `.ofv-archive-main` is mounted into `<ChapterSplitContent>`.
    const trackedArchives = new Map<
      HTMLElement,
      {
        id: string
        container: HTMLDivElement
        mainPanel: HTMLElement
        buttons: HTMLButtonElement[]
        paths: string[]
        nodes: ArchiveTreeNode[]
        buttonToId: Map<HTMLButtonElement, string>
        nodeById: Map<string, ArchiveTreeNode>
      }
    >()
    let nextArchiveId = 0

    const restoreArchive = (
      layout: HTMLElement,
      entry: {
        container: HTMLDivElement
        mainPanel: HTMLElement
      }
    ) => {
      if (layout.isConnected && entry.mainPanel.parentElement !== layout) {
        layout.append(entry.mainPanel)
      }
      entry.container.remove()
      delete layout.dataset.fpArchiveReplaced
      layout.removeAttribute("aria-hidden")
    }

    const syncArchiveViews = () => {
      if (disposed) return
      const found = new Set(
        host.querySelectorAll<HTMLElement>(".ofv-archive-layout")
      )

      for (const [layout, entry] of trackedArchives) {
        if (!found.has(layout) || !layout.isConnected) {
          restoreArchive(layout, entry)
          trackedArchives.delete(layout)
        }
      }

      const nextViews: ViewerArchiveView[] = []
      for (const layout of found) {
        const nativeTree = layout.querySelector<HTMLElement>(".ofv-archive-tree")
        const buttons = nativeTree
          ? Array.from(
              nativeTree.querySelectorAll<HTMLButtonElement>(
                "button.ofv-archive-item"
              )
            )
          : []
        if (buttons.length === 0) {
          const stale = trackedArchives.get(layout)
          if (stale) {
            restoreArchive(layout, stale)
            trackedArchives.delete(layout)
          }
          continue
        }

        const paths = buttons.map(
          (button) =>
            button.title ||
            button.querySelector(".ofv-archive-item-name")?.textContent?.trim() ||
            ""
        )

        let entry = trackedArchives.get(layout)
        if (!entry) {
          const mainPanel = layout.querySelector<HTMLElement>(".ofv-archive-main")
          if (!mainPanel) continue
          const container = document.createElement("div")
          container.dataset.slot = "file-preview-archive-host"
          layout.before(container)
          layout.dataset.fpArchiveReplaced = "true"
          layout.setAttribute("aria-hidden", "true")
          const built = buildArchiveTree(buttons, paths)
          entry = {
            id: `fp-archive-${++nextArchiveId}`,
            container,
            mainPanel,
            buttons,
            paths,
            nodes: built.nodes,
            buttonToId: built.buttonToId,
            nodeById: built.nodeById,
          }
          trackedArchives.set(layout, entry)
        } else {
          if (entry.container.parentElement !== layout.parentElement) {
            layout.before(entry.container)
          }
          const unchanged =
            entry.buttons.length === buttons.length &&
            entry.buttons.every(
              (button, index) =>
                button === buttons[index] && entry!.paths[index] === paths[index]
            )
          if (!unchanged) {
            const built = buildArchiveTree(buttons, paths)
            entry.buttons = buttons
            entry.paths = paths
            entry.nodes = built.nodes
            entry.buttonToId = built.buttonToId
            entry.nodeById = built.nodeById
          }
        }

        const activeButton = buttons.find(
          (button) =>
            button.getAttribute("aria-current") === "true" ||
            button.classList.contains("is-active")
        )
        const activeId = activeButton
          ? (entry.buttonToId.get(activeButton) ?? null)
          : null

        nextViews.push({
          id: entry.id,
          container: entry.container,
          mainPanel: entry.mainPanel,
          nodes: entry.nodes,
          nodeById: entry.nodeById,
          fileCount: buttons.length,
          activeId,
          ariaLabel: name || undefined,
        })
      }

      setArchiveViews((prev) =>
        areArchiveViewsEqual(prev, nextViews) ? prev : nextViews
      )
    }

    // Decorate what the library draws: the code view's buttons show icons only,
    // so give them their label as a tooltip; bridge native tablists and archive
    // layouts to our Tabs and ChapterSplit + Tree components.
    const observer = new MutationObserver((records) => {
      const relevant = records.some((record) => {
        const node = record.target
        const el = node instanceof HTMLElement ? node : node.parentElement
        if (!el) return true
        if (el.closest('[data-slot="file-preview-tabs-host"]')) return false
        if (el.closest(".ofv-archive-main")) return true
        if (el.closest('[data-slot="file-preview-archive-host"]')) return false
        return true
      })
      if (!relevant) return

      host
        .querySelectorAll<HTMLButtonElement>(".ofv-code-action:not([title])")
        .forEach((button) => {
          button.title = button.textContent ?? ""
        })
      syncTabGroups()
      syncArchiveViews()
    })
    observer.observe(host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-current", "class"],
    })
    syncTabGroups()
    syncArchiveViews()

    return () => {
      disposed = true
      host.removeEventListener("scroll", onScroll, { capture: true })
      observer.disconnect()
      for (const [tablist, entry] of trackedTablists) {
        entry.container.remove()
        delete tablist.dataset.fpTabsReplaced
        tablist.removeAttribute("aria-hidden")
      }
      trackedTablists.clear()
      setTabGroups([])
      for (const [layout, entry] of trackedArchives) {
        restoreArchive(layout, entry)
      }
      trackedArchives.clear()
      setArchiveViews([])
      clearTimeout(timerRef.current)
      viewer.destroy()
      setCtx(null)
    }
  }, [
    source,
    name,
    mimeType,
    plugins,
    locale,
    viewerMessagesKey,
    theme,
    validSource,
  ])

  if (failure) {
    return (
      <PreviewFallback
        source={source}
        name={name}
        reason={failure}
        messages={messages}
        onDownload={onDownload}
      />
    )
  }

  return (
    <>
      <style href="liquid-glass-file-preview" precedence="default">
        {VIEWER_THEME_CSS}
      </style>
      <FilePreviewToolbar
        ctx={ctx}
        text={text}
        glass={glass}
        onDownload={onDownload}
      />
      <div ref={hostRef} className="min-h-0 flex-1" />
      {tabGroups.map((group) =>
        group.container.isConnected
          ? createPortal(
              <div className="max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <Tabs
                  value={group.activeValue}
                  onValueChange={(value) => {
                    if (value === null || value === undefined) return
                    const nextValue = String(value)
                    const item = group.items.find(
                      (entry) => entry.value === nextValue
                    )
                    if (!item || group.activeValue === nextValue) return
                    setTabGroups((prev) =>
                      prev.map((entry) =>
                        entry.id === group.id
                          ? { ...entry, activeValue: nextValue }
                          : entry
                      )
                    )
                    item.button.click()
                  }}
                >
                  <TabsList
                    glass={glass}
                    variant="line"
                    className={cn(
                      "min-w-full justify-start",
                      group.kind === "xmind" && "border-b-0"
                    )}
                  >
                    {group.items.map((item) => (
                      <TabsTrigger
                        key={item.value}
                        value={item.value}
                        title={item.title}
                        disabled={item.disabled}
                        className="flex-none"
                      >
                        {item.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              </div>,
              group.container,
              group.id
            )
          : null
      )}
      {archiveViews.map((group) =>
        group.container.isConnected
          ? createPortal(
              <ArchiveSplitView
                group={group}
                archiveName={name}
                glass={glass}
                onSelectFile={(id, button) => {
                  if (group.activeId === id) return
                  setArchiveViews((prev) =>
                    prev.map((entry) =>
                      entry.id === group.id
                        ? { ...entry, activeId: id }
                        : entry
                    )
                  )
                  button.click()
                }}
              />,
              group.container,
              group.id
            )
          : null
      )}
    </>
  )
}

function ArchiveMainMount({ mainPanel }: { mainPanel: HTMLElement }) {
  const slotRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const slot = slotRef.current
    if (!slot) return
    if (mainPanel.parentElement !== slot) {
      slot.append(mainPanel)
    }
  }, [mainPanel])
  return (
    <div
      ref={slotRef}
      data-slot="file-preview-archive-main-slot"
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col"
    />
  )
}

function ArchiveTreeList({
  group,
  glass,
  onSelectFile,
}: {
  group: ViewerArchiveView
  glass?: boolean
  onSelectFile: (id: string, button: HTMLButtonElement) => void
}) {
  const { showContent } = useChapterSplit()
  return (
    <Tree<ArchiveTreeNode>
      data={group.nodes}
      glass={glass}
      selectedId={group.activeId}
      showSelectedCheck={false}
      getSelectable={(node) => !node.isFolder}
      renderIcon={(node, { expanded }) => (
        <ArchiveNodeIcon kind={node.kind} expanded={expanded} />
      )}
      renderLabel={(node) => (
        <span className="block truncate" title={node.path}>
          {node.name}
        </span>
      )}
      onSelect={(id, node) => {
        if (!node.button) return
        onSelectFile(id, node.button)
        showContent()
      }}
      aria-label={group.ariaLabel}
    />
  )
}

function ArchiveSplitView({
  group,
  archiveName,
  glass,
  onSelectFile,
}: {
  group: ViewerArchiveView
  archiveName: string
  glass?: boolean
  onSelectFile: (id: string, button: HTMLButtonElement) => void
}) {
  const activeNode = group.activeId ? group.nodeById.get(group.activeId) : null
  return (
    <ChapterSplit
      defaultView="list"
      defaultSize={30}
      minSize={18}
      maxSize={55}
      glass={glass}
      className="h-full min-h-0 w-full"
    >
      <ChapterSplitList
        title={
          archiveName ? (
            <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
              <span className="truncate">{archiveName}</span>
              <span
                dir="ltr"
                className="shrink-0 text-[13px] font-normal text-muted-foreground tabular-nums md:text-[12px]"
              >
                ({group.fileCount})
              </span>
            </span>
          ) : undefined
        }
      >
        <ArchiveTreeList
          group={group}
          glass={glass}
          onSelectFile={onSelectFile}
        />
      </ChapterSplitList>
      <ChapterSplitContent
        title={activeNode?.name ?? archiveName}
        scrollKey={group.activeId}
        className="min-h-0"
      >
        <ArchiveMainMount mainPanel={group.mainPanel} />
      </ChapterSplitContent>
    </ChapterSplit>
  )
}

/** Liquid Glass toolbar drawn from the viewer's state; joins `PreviewDialog`'s controls when inside one. */
function FilePreviewToolbar({
  ctx,
  text,
  glass,
  onDownload,
}: {
  ctx: PreviewToolbarRenderContext | null
  text: FilePreviewMessages
  glass?: boolean
  onDownload?: () => void
}) {
  const dialog = React.useContext(PreviewDialogContext)
  const [query, setQuery] = React.useState("")
  const [matches, setMatches] = React.useState<number | null>(null)
  const ctxRef = React.useRef(ctx)
  ctxRef.current = ctx

  // Tell PreviewDialog the toolbar (with its close button) is up.
  const shown = ctx !== null
  React.useEffect(() => {
    if (!dialog || !shown) return
    dialog.setToolbar(true)
    return () => dialog.setToolbar(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, dialog?.setToolbar])

  // New file: clear the search box.
  const fileKey = ctx?.file ? `${ctx.index}:${ctx.file.name}` : ""
  React.useEffect(() => {
    setQuery("")
    setMatches(null)
  }, [fileKey])

  React.useEffect(() => {
    const current = ctxRef.current
    if (!current) return
    const keyword = query.trim()
    const timer = setTimeout(() => {
      if (!keyword) {
        current.clearSearch()
        setMatches(null)
      } else {
        setMatches(current.search(keyword))
      }
    }, 200)
    return () => clearTimeout(timer)
  }, [query])

  const can = (command: PreviewCommand) => Boolean(ctx?.canCommand(command))
  const zoomable = can("zoom-in") || can("zoom-out") || can("zoom-reset")
  const rotatable = can("rotate-left") || can("rotate-right")
  const iconButton = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    disabled = false,
    pressed?: boolean
  ) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={!ctx || disabled}
      onClick={onClick}
    >
      {icon}
    </Button>
  )

  return (
    <div
      role="toolbar"
      aria-label={text.toolbar}
      data-slot="file-preview-toolbar"
      // Phones: the actions scroll sideways, maximize / close stay pinned at the
      // end and search takes its own row. iPad / Mac: everything on one row.
      className="flex shrink-0 flex-wrap items-center gap-2 border-b border-black/[0.06] px-2.5 py-2 md:flex-nowrap md:gap-2.5 md:px-3 dark:border-white/[0.08]"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto [scrollbar-width:none] md:gap-2.5 [&::-webkit-scrollbar]:hidden">
        {ctx && ctx.length > 1 ? (
          <ButtonGroup glass={glass}>
            {iconButton(
              text.previous,
              <ChevronLeftIcon className="rtl:rotate-180" />,
              () => void ctx.previous(),
              !ctx.canPrevious
            )}
            <span className="flex min-w-12 items-center justify-center px-1 text-[13px] text-muted-foreground tabular-nums md:text-[12px]">
              {ctx.index + 1} / {ctx.length}
            </span>
            {iconButton(
              text.next,
              <ChevronRightIcon className="rtl:rotate-180" />,
              () => void ctx.next(),
              !ctx.canNext
            )}
          </ButtonGroup>
        ) : null}

        {zoomable ? (
          <ButtonGroup glass={glass}>
            {iconButton(
              text.zoomOut,
              <ZoomOutIcon />,
              () => ctx?.command("zoom-out"),
              !can("zoom-out")
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              title={text.zoomReset}
              aria-label={text.zoomReset}
              disabled={!can("zoom-reset")}
              onClick={() => ctx?.command("zoom-reset")}
              className="min-w-14 px-2 tabular-nums"
            >
              {ctx?.zoomLabel ?? "100%"}
            </Button>
            {iconButton(
              text.zoomIn,
              <ZoomInIcon />,
              () => ctx?.command("zoom-in"),
              !can("zoom-in")
            )}
          </ButtonGroup>
        ) : null}

        {rotatable ? (
          <ButtonGroup glass={glass}>
            {iconButton(
              text.rotateLeft,
              <RotateCcwIcon />,
              () => ctx?.command("rotate-left"),
              !can("rotate-left")
            )}
            {iconButton(
              text.rotateRight,
              <RotateCwIcon />,
              () => ctx?.command("rotate-right"),
              !can("rotate-right")
            )}
          </ButtonGroup>
        ) : null}

        <div className="min-w-2 flex-1" />

        <ButtonGroup glass={glass}>
          {iconButton(text.downloadFile, <DownloadIcon />, () =>
            onDownload ? onDownload() : ctx?.download()
          )}
          {iconButton(text.print, <PrinterIcon />, () => ctx?.print())}
        </ButtonGroup>
      </div>

      <InputGroup
        glass={glass}
        size="sm"
        className="order-last basis-full md:order-none md:w-52 md:basis-auto md:shrink-0"
      >
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          enterKeyHint="search"
          placeholder={text.search}
          aria-label={text.search}
          value={query}
          disabled={!ctx}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            // Enter re-runs the search (e.g. after the page finished rendering more text).
            if (
              event.key === "Enter" &&
              !event.nativeEvent.isComposing &&
              query.trim()
            ) {
              setMatches(ctx?.search(query.trim()) ?? null)
            }
          }}
        />
        {matches !== null ? (
          <InputGroupAddon align="inline-end">
            <InputGroupText className="text-[12px] tabular-nums">
              {text.matches(matches)}
            </InputGroupText>
          </InputGroupAddon>
        ) : null}
      </InputGroup>

      {dialog ? (
        <ButtonGroup glass={glass} className="shrink-0">
          {iconButton(
            dialog.maximized ? text.restore : text.maximize,
            dialog.maximized ? <Minimize2Icon /> : <Maximize2Icon />,
            dialog.toggleMaximized,
            false,
            dialog.maximized
          )}
          {iconButton(text.close, <XIcon />, dialog.close)}
        </ButtonGroup>
      ) : null}
    </div>
  )
}
