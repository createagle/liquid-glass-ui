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
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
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
 * Archive sidebar: the library draws emoji per extension. Each icon is tagged
 * with a kind (`data-kind`) and drawn as a Lucide icon in an Apple system
 * color instead. Kinds follow open-file-viewer's six format groups.
 */
const FILE_KINDS: Record<string, readonly string[]> = {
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
const KIND_BY_EXTENSION = new Map(
  Object.entries(FILE_KINDS).flatMap(([kind, extensions]) =>
    extensions.map((extension) => [extension, kind] as const)
  )
)
function fileKind(name: string, isFolder: boolean) {
  if (isFolder) return "folder"
  const extension = name.includes(".")
    ? name.split(".").pop()!.toLowerCase()
    : ""
  return KIND_BY_EXTENSION.get(extension) ?? "file"
}

const FILE_PATH =
  '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>'
const KIND_ICONS: Record<string, { icon: string; color: string }> = {
  // lucide: folder
  folder: {
    icon: svgMask(
      '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'
    ),
    color: "#00c0e8",
  },
  // lucide: file-text
  document: {
    icon: svgMask(
      `${FILE_PATH}<path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>`
    ),
    color: "var(--liquid-blue, #0088ff)",
  },
  // lucide: image
  media: {
    icon: svgMask(
      '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'
    ),
    color: "#cb30e0",
  },
  // lucide: file-code
  code: {
    icon: svgMask(
      `${FILE_PATH}<path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>`
    ),
    color: "#6155f5",
  },
  // lucide: box
  engineering: {
    icon: svgMask(
      '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'
    ),
    color: "#ff8d28",
  },
  // lucide: archive
  archive: {
    icon: svgMask(
      '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>'
    ),
    color: "#a2845e",
  },
  // lucide: database
  data: {
    icon: svgMask(
      '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>'
    ),
    color: "#34c759",
  },
  // lucide: file
  file: { icon: svgMask(FILE_PATH), color: "#8e8e93" },
}
const ARCHIVE_ICON_CSS = Object.entries(KIND_ICONS)
  .map(
    ([kind, { icon, color }]) =>
      `[data-slot="file-preview"] .ofv-archive-item-icon[data-kind="${kind}"] { --fp-icon: ${icon}; color: ${color}; }`
  )
  .join("\n")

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
/* Collapsed archive sidebar: the hidden title is 0px wide but the header's
   8px gap remains, pushing the toggle 4px off center. */
[data-slot="file-preview"] .ofv-archive-layout.is-sidebar-collapsed .ofv-archive-header { gap: 0; }
[data-slot="file-preview"] .ofv-archive-item-icon[data-kind] {
  position: relative;
  height: 18px;
  font-size: 0;
}
[data-slot="file-preview"] .ofv-archive-item-icon[data-kind]::before {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: 17px;
  height: 17px;
  background-color: currentColor;
  mask: var(--fp-icon) center / contain no-repeat;
}
${ARCHIVE_ICON_CSS}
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

export default function Viewer({
  source,
  name,
  mimeType,
  onError,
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

    // Decorate what the library draws: the code view's buttons show icons only,
    // so give them their label as a tooltip; tag archive icons with a file kind;
    // bridge native tablists to our Tabs component.
    const observer = new MutationObserver((records) => {
      const relevant = records.some((record) => {
        const node = record.target
        const el = node instanceof HTMLElement ? node : node.parentElement
        return !el?.closest('[data-slot="file-preview-tabs-host"]')
      })
      if (!relevant) return

      host
        .querySelectorAll<HTMLButtonElement>(".ofv-code-action:not([title])")
        .forEach((button) => {
          button.title = button.textContent ?? ""
        })
      host
        .querySelectorAll<HTMLElement>(
          ".ofv-archive-item-icon:not([data-kind])"
        )
        .forEach((icon) => {
          const name = icon.parentElement?.title ?? ""
          // Folders end in "/" in archive listings, and get the 📁 emoji.
          const isFolder =
            name.endsWith("/") || icon.textContent === "\u{1F4C1}"
          icon.dataset.kind = fileKind(name, isFolder)
        })
      syncTabGroups()
    })
    observer.observe(host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "class"],
    })
    syncTabGroups()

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
      />
    )
  }

  return (
    <>
      <style href="liquid-glass-file-preview" precedence="default">
        {VIEWER_THEME_CSS}
      </style>
      <FilePreviewToolbar ctx={ctx} text={text} glass={glass} />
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
    </>
  )
}

/** Liquid Glass toolbar drawn from the viewer's state; joins `PreviewDialog`'s controls when inside one. */
function FilePreviewToolbar({
  ctx,
  text,
  glass,
}: {
  ctx: PreviewToolbarRenderContext | null
  text: FilePreviewMessages
  glass?: boolean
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
            ctx?.download()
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
