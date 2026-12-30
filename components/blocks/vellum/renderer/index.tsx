"use client"

import {
  LiquidGlassComponentConfig,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"
import { ChevronDown, Maximize2, Minimize2 } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { FilePreviewDialog } from "../extensions/file/file-preview-dialog"
import type { Attachment } from "../extensions/file/schema"

import {
  isDirectUrl,
  storageErrorMessage,
  type FileStorageAdapter,
  type StorageNodeType,
} from "../storage"
import { loadDiagramPayload } from "../resources"
import { sanitizeVellumHtml } from "../document/sanitize-html"
import { observeOnceInView } from "../media/observe-in-view"
import { cn } from "cn"

import "katex/dist/katex.min.css"
import "../styles.css"

import { useVellumMessages, type VellumMessages } from "../i18n"
import { useDocumentTheme } from "../use-document-theme"
import { mountBlockIcons } from "../extensions/content-blocks"
import { CHART_DEFAULT_HEIGHT, parseChartData } from "../extensions/chart/schema"
import { clampDiagramHeight } from "../extensions/diagram/diagram-sizing"
import {
  markFullscreenRoot,
  toggleDiagramFullscreen,
  type AttachFullscreen,
} from "../extensions/diagram/viewer/viewer-fullscreen"
import { normalizeEmbedAspectRatio } from "../extensions/embed/embed-sizing"
import { resolveEmbedUrl } from "../extensions/embed/providers"
import { renderMermaidSvg } from "../extensions/mermaid/render"

export interface VellumRendererProps {
  /**
   * 内容字符串：`VellumEditor.onChange` 输出的 ProseMirror JSON
   * （历史 HTML 同样可渲染）。
   */
  content?: string
  /** Server-rendered, sanitized HTML. Prefer this on reader-facing pages. */
  html?: string
  className?: string
  /** Uploads files and resolves durable image/attachment references at display time. */
  fileStorageAdapter?: FileStorageAdapter
  /** UI language of the editor; overrides the global `<LiquidGlassProvider locale>`. */
  locale?: LiquidGlassLocaleInput
  /** Overrides individual built-in strings; merged over the global `messages.vellum`. */
  messages?: Partial<VellumMessages>
  /**
   * Folds content taller than this (px number or CSS length such as `"20rem"`):
   * the rest fades out under a "Show more" button. Unset shows everything.
   */
  collapsedHeight?: number | string
  /** Controlled expanded state (with `collapsedHeight`). */
  expanded?: boolean
  /** Initial expanded state when uncontrolled. Defaults to `false`. */
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
}

/**
 * Mounts each bare `<pre><code>` block using the library's `ui/code-block`
 * component (Shiki lazy highlighting, Xcode light/dark themes, word wrap,
 * copy button, and fixed line-number gutter).
 */
async function mountCodeBlocks(root: HTMLElement): Promise<Array<() => void>> {
  const blocks = Array.from(root.querySelectorAll<HTMLElement>("pre")).filter(
    (pre) => !pre.parentElement?.closest("[data-code-wrapper]"),
  )
  if (blocks.length === 0) return []

  const [
    { createRoot },
    {
      CodeBlock,
      CodeBlockActions,
      CodeBlockContent,
      CodeBlockCopyButton,
      CodeBlockHeader,
      CodeBlockTitle,
      CodeBlockWrapButton,
    },
  ] = await Promise.all([
    import("react-dom/client"),
    import("@/components/ui/code-block"),
  ])

  const cleanups: Array<() => void> = []
  for (const pre of blocks) {
    if (pre.parentElement?.closest("[data-code-wrapper]")) continue
    const code = pre.querySelector("code")
    if (!code) continue

    const language =
      /language-([\w+-]+)/.exec(code.className)?.[1] ?? "plaintext"
    const text = code.textContent ?? ""

    const host = document.createElement("div")
    host.setAttribute("data-code-wrapper", "")
    host.className = "my-3"
    pre.parentNode?.replaceChild(host, pre)

    const reactRoot = createRoot(host)
    reactRoot.render(
      React.createElement(
        CodeBlock,
        { glass: false, surface: "over-glass" },
        React.createElement(
          CodeBlockHeader,
          null,
          React.createElement(
            CodeBlockTitle,
            { className: "font-mono font-normal text-muted-foreground" },
            language,
          ),
          React.createElement(
            CodeBlockActions,
            null,
            React.createElement(CodeBlockWrapButton, null),
            React.createElement(CodeBlockCopyButton, { value: text }),
          ),
        ),
        React.createElement(
          CodeBlockContent,
          {
            lineNumbers: true,
            language: language !== "plaintext" ? language : undefined,
          },
          text,
        ),
      ),
    )
    // Put the original block back, so running the effect again finds it.
    cleanups.push(() => {
      // Effects are cleaned up while React is rendering, when a root cannot be unmounted
      setTimeout(() => reactRoot.unmount(), 0)
      host.replaceWith(pre)
    })
  }
  return cleanups
}

/**
 * 插入 DOM 前暂存所有图片地址，避免 SSR 解析或水合时提前下载屏幕外的图片。
 * 存储 key 也不会被当成相对路径请求，进入视野后才换取签名链接。
 */
function deferImages(html: string) {
  return html.replace(/<img\s[^>]*>/gi, (tag) => {
    const src = /\sdata-storage-src="([^"]*)"/i.exec(tag)?.[1]
      ?? /\ssrc="([^"]*)"/i.exec(tag)?.[1]
    if (!src) return tag
    return tag
      .replace(/\s(?:src|data-storage-src|loading|decoding|referrerpolicy)="[^"]*"/gi, "")
      // 外链图片不发 Referer，避免被防盗链换成占位图（与 ImageDisplay 一致）。
      .replace(/^<img\s/i, `<img loading="lazy" decoding="async" data-image-loading data-image-src="${src}" referrerpolicy="no-referrer" `)
  })
}

/**
 * 图片进入视野才恢复 src 或解析签名链接；卸载或切换正文后停止观察并忽略过期结果。
 */
function loadImagesWhenVisible(
  root: HTMLElement,
  adapter: FileStorageAdapter | undefined,
  failedLabel: string,
) {
  const controller = new AbortController()
  const cleanups: Array<() => void> = []
  root.querySelectorAll<HTMLImageElement>("img[data-image-src]").forEach((img) => {
    const src = img.getAttribute("data-image-src") ?? ""
    if (!src) return
    const done = () => img.removeAttribute("data-image-loading")
    /** 换不到地址时把图片换成一行说明：无权限等原因由适配器的 `VellumStorageError` 给出。 */
    const fail = (error?: unknown) => {
      img.setAttribute("data-storage-image", "error")
      done()
      const notice = document.createElement("span")
      notice.setAttribute("role", "status")
      notice.setAttribute("data-storage-image-error", "")
      notice.textContent = storageErrorMessage(error) ?? failedLabel
      const width = Number(img.getAttribute("width"))
      if (width > 0) notice.style.width = `${width}px`
      img.style.display = "none"
      img.after(notice)
      cleanups.push(() => {
        notice.remove()
        img.style.removeProperty("display")
      })
    }
    img.addEventListener("load", done, { once: true })
    img.addEventListener("error", done, { once: true })
    cleanups.push(() => {
      img.removeEventListener("load", done)
      img.removeEventListener("error", done)
    })
    // Strict Mode 或 effect 重跑时，已经有地址的图片无需再次解析。
    if (img.getAttribute("src")) {
      if (img.complete) done()
      return
    }
    cleanups.push(observeOnceInView(img, () => {
      if (controller.signal.aborted || !root.contains(img)) return
      if (isDirectUrl(src)) {
        img.src = src
        return
      }
      if (!adapter) {
        fail()
        return
      }
      img.setAttribute("data-storage-image", "resolving")
      void adapter.resolve(src, { nodeType: "image", signal: controller.signal }).then(
        (url) => {
          if (controller.signal.aborted || !root.contains(img)) return
          img.src = url
          img.removeAttribute("data-storage-image")
        },
        (error: unknown) => {
          if (controller.signal.aborted || !root.contains(img)) return
          fail(error)
        },
      )
    }))
  })
  return () => {
    controller.abort()
    cleanups.forEach((cleanup) => cleanup())
  }
}

/**
 * The imperative counterpart of ImageDisplay's `preview` mode for the
 * renderer's raw <img>s: wrap each content image with a centered view chip
 * (revealed on hover or keyboard focus) and open the shared fullscreen
 * lightbox on click. Reads the src at click time, so it composes with
 * loadImagesWhenVisible() filling srcs in asynchronously.
 */
function enhanceImagePreviews(root: HTMLElement, viewLabel: string) {
  root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
    if (img.dataset.previewEnhanced === "yes") return
    // Diagram blocks manage their own viewers/fullscreen.
    if (img.closest("[data-content-type]")) return
    img.dataset.previewEnhanced = "yes"

    const wrapper = document.createElement("span")
    wrapper.className = "group/image-preview relative inline-block max-w-full"
    img.parentNode?.insertBefore(wrapper, img)
    wrapper.appendChild(img)
    img.classList.add("cursor-zoom-in")

    const open = () => {
      const src = img.getAttribute("src")
      if (src) {
        void import("../media/fullscreen").then(
          ({ openImageFullscreen }) => openImageFullscreen(src, img.alt),
        )
      }
    }
    img.addEventListener("click", open)

    const button = document.createElement("button")
    button.type = "button"
    button.setAttribute("aria-label", viewLabel)
    button.title = viewLabel
    button.className =
      "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-zoom-in rounded-full bg-black/55 p-2 text-white opacity-0 transition-opacity group-hover/image-preview:opacity-100 focus-visible:opacity-100"
    button.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>'
    button.addEventListener("click", open)
    wrapper.appendChild(button)
  })
}

async function renderMath(root: HTMLElement) {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-content-type="math"]:not([data-math-rendered="yes"])',
    ),
  )
  if (nodes.length === 0) return
  const { default: katex } = await import("katex")

  nodes.forEach((el) => {
    const latex = el.getAttribute("data-latex") ?? el.textContent ?? ""
    if (!latex) return
    el.innerHTML = katex.renderToString(latex, {
      displayMode: el.getAttribute("data-display") === "true",
      throwOnError: false,
    })
    el.dataset.mathRendered = "yes"
  })
}

/**
 * Mounts each saved mind map as a live, read-only instance (expand/collapse,
 * note hover/click, pan/zoom) built from the source JSON embedded in
 * `data-source`. Returns cleanup functions so the caller can tear them down.
 */
async function mountMindMapViewers(
  root: HTMLElement,
  attachFullscreen: AttachFullscreen,
): Promise<Array<() => void>> {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>('[data-content-type="mindMap"]'),
  )
  if (nodes.length === 0) return []

  const { mountMindMapViewer } =
    await import("../extensions/diagram/mind-map/mindmap-viewer")

  const cleanups: Array<() => void> = []
  for (const node of nodes) {
    if (node.dataset.mindMapMounted === "yes") continue
    const source = node.getAttribute("data-source") ?? ""
    if (!source) continue

    // Must already be attached before mounting — simple-mind-map throws if
    // its container measures 0x0, which a detached element always does.
    const container = document.createElement("div")
    container.className = "w-full overflow-hidden rounded-lg"
    container.setAttribute("data-diagram-viewport", "")
    container.style.height = `${clampDiagramHeight(node.getAttribute("data-height"))}px`
    node.dataset.mindMapMounted = "yes"
    node.replaceChildren(container)

    const destroy = await mountMindMapViewer(container, source)
    if (!destroy) continue
    cleanups.push(destroy)
    cleanups.push(attachFullscreen(node))
  }
  return cleanups
}

/**
 * 上传模式的图表在 HTML 里只有 `data-storage-src`：经适配器取回整份内容，写回
 * `data-source` 与 SVG 缓存，之后与内嵌图表走同一套挂载流程。
 */
async function hydrateStoredDiagrams(
  root: HTMLElement,
  adapter: FileStorageAdapter | undefined,
  failedLabel: string,
) {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-content-type="excalidraw"][data-storage-src], [data-content-type="drawio"][data-storage-src], [data-content-type="mindMap"][data-storage-src]',
    ),
  ).filter((node) => node.dataset.diagramHydrated !== "yes")
  await Promise.all(
    nodes.map(async (node) => {
      node.dataset.diagramHydrated = "yes"
      const key = node.getAttribute("data-storage-src") ?? ""
      const nodeType = node.getAttribute("data-content-type") as StorageNodeType
      try {
        if (!adapter) throw new Error("Missing storage adapter")
        const payload = await loadDiagramPayload(adapter, key, nodeType)
        node.setAttribute("data-source", payload.data)
        node.innerHTML =
          nodeType === "mindMap" ? "" : sanitizeVellumHtml(payload.svg)
      } catch (error) {
        const message = document.createElement("p")
        message.setAttribute("role", "status")
        message.className = "px-4 py-8 text-center text-sm text-muted-foreground"
        message.textContent = storageErrorMessage(error) ?? failedLabel
        node.replaceChildren(message)
      }
    }),
  )
}

/**
 * Replaces each saved drawio/excalidraw diagram's plain embedded SVG with a
 * pannable/zoomable viewport (see pannable-svg.ts) — these are frozen SVG
 * snapshots (no live library instance like the mind map gets), so panning
 * is bolted on here instead. Theme adaptation comes from styles.css
 * (color-scheme forcing for drawio, invert filter for excalidraw).
 */
async function mountPannableSvgs(
  root: HTMLElement,
  attachFullscreen: AttachFullscreen,
): Promise<Array<() => void>> {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>(
      '[data-content-type="excalidraw"], [data-content-type="drawio"]',
    ),
  ).filter(
    (node) =>
      node.dataset.diagramMounted !== "yes" && node.querySelector("svg"),
  )
  if (nodes.length === 0) return []

  const { mountPannableSvg } =
    await import("../extensions/diagram/viewer/pannable-svg")

  const cleanups: Array<() => void> = []
  for (const node of nodes) {
    const svg = node.querySelector("svg")?.outerHTML ?? ""
    if (!svg) continue
    node.dataset.diagramMounted = "yes"
    const container = document.createElement("div")
    container.className =
      "w-full touch-none cursor-grab overflow-hidden rounded-lg active:cursor-grabbing"
    container.setAttribute("data-diagram-viewport", "")
    container.style.height = `${clampDiagramHeight(node.getAttribute("data-height"))}px`
    node.replaceChildren(container)
    cleanups.push(mountPannableSvg(container, svg))
    cleanups.push(attachFullscreen(node))
  }
  return cleanups
}

/**
 * Builds each saved embed block's iframe from its stored src. Persisted
 * HTML carries only data attributes — never a live frame — and an iframe is
 * created only for srcs the provider registry still recognizes: documents
 * can be imported from local files, so stored data is as untrusted as a
 * paste (see extensions/embed/providers.ts).
 */
async function mountChartBlocks(
  root: HTMLElement,
  attachFullscreen: AttachFullscreen,
): Promise<Array<() => void>> {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>('[data-content-type="chart"]'),
  ).filter((node) => node.dataset.chartMounted !== "yes")
  if (nodes.length === 0) return []

  const [{ createRoot }, { ChartCanvas }] = await Promise.all([
    import("react-dom/client"),
    import("../extensions/chart/chart-canvas"),
  ])

  const cleanups: Array<() => void> = []
  for (const node of nodes) {
    node.dataset.chartMounted = "yes"
    node.classList.add(
      "relative",
      "my-3",
      "rounded-(--vellum-radius)",
      "bg-(--vellum-well)",
      "shadow-[var(--vellum-hairline)]",
    )
    const data = parseChartData(node.getAttribute("data-chart-data"))
    const height = clampDiagramHeight(
      node.getAttribute("data-height") ?? CHART_DEFAULT_HEIGHT,
    )
    const mountPoint = document.createElement("div")
    mountPoint.setAttribute("data-diagram-viewport", "")
    node.replaceChildren(mountPoint)

    const reactRoot = createRoot(mountPoint)
    reactRoot.render(React.createElement(ChartCanvas, { data, height }))
    cleanups.push(() => {
      setTimeout(() => reactRoot.unmount(), 0)
    })
    cleanups.push(attachFullscreen(node))
  }
  return cleanups
}

function mountEmbedFrames(
  root: HTMLElement,
  attachFullscreen: AttachFullscreen,
): Array<() => void> {
  const cleanups: Array<() => void> = []
  root
    .querySelectorAll<HTMLElement>('[data-content-type="embed"]')
    .forEach((node) => {
      if (node.dataset.embedMounted === "yes") return
      node.dataset.embedMounted = "yes"

      const resolved = resolveEmbedUrl(node.getAttribute("data-src") ?? "")
      if (!resolved) return

      const container = document.createElement("div")
      container.setAttribute("data-diagram-viewport", "")
      container.className = "w-full overflow-hidden rounded-lg"
      const aspectRatio = normalizeEmbedAspectRatio(
        node.getAttribute("data-aspect-ratio"),
      )
      if (aspectRatio) {
        container.style.aspectRatio = aspectRatio
      } else {
        container.style.height = `${clampDiagramHeight(node.getAttribute("data-height"))}px`
      }

      const iframe = document.createElement("iframe")
      // 长课时可能包含多个演示网页或播放器，接近可视区域时再加载。
      iframe.loading = "lazy"
      iframe.src = resolved.src
      iframe.title = resolved.provider.name
      iframe.allow = resolved.provider.allow
      if (resolved.provider.sandbox) {
        iframe.setAttribute("sandbox", resolved.provider.sandbox)
      }
      iframe.allowFullscreen = true
      iframe.referrerPolicy = "strict-origin-when-cross-origin"
      iframe.className = "size-full border-0"
      container.appendChild(iframe)
      node.replaceChildren(container)

      cleanups.push(attachFullscreen(node))
    })
  return cleanups
}

async function renderMermaid(root: HTMLElement, isDark: boolean) {
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>('[data-content-type="mermaid"]'),
  )
  if (nodes.length === 0) return

  for (const node of nodes) {
    // Keep the source so theme changes can re-render.
    const source = node.dataset.mermaidSource ?? node.textContent?.trim() ?? ""
    node.dataset.mermaidSource = source
    if (!source) continue

    try {
      const { svg } = await renderMermaidSvg(source, isDark)
      // Mermaid strict mode sanitizes generated SVG. The document sanitizer
      // intentionally removes style/foreignObject from untrusted stored HTML,
      // so running it again here would erase Mermaid styling and labels.
      node.innerHTML = svg
    } catch {
      // Leave the raw source visible on syntax errors.
      node.textContent = source
    }
  }
}

/**
 * Static renderer for saved editor content — no editor instance mounted.
 * Reader pages receive sanitized SSR HTML, then progressively add code
 * highlighting/copy controls, storage-image URLs, interactive diagrams and
 * Mermaid blocks. The editor playground can still lazily convert raw JSON.
 */
export function VellumRenderer({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof VellumRendererRoot> & LiquidGlassTextProps<VellumMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="vellum"
      locale={locale}
      messages={messages}
    >
      <VellumRendererRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function VellumRendererRoot({
  content,
  html: serverHtml,
  className,
  fileStorageAdapter: storageAdapter,
  messages: messagesProp,
  collapsedHeight,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
}: VellumRendererProps) {
  const [previewFile, setPreviewFile] = React.useState<Attachment | null>(null)
  // State, not a ref: the effects below mount blocks into the article, and must
  // run once it exists instead of running twice and tearing down the first pass.
  const [rootNode, setRootNode] = React.useState<HTMLElement | null>(null)
  const theme = useDocumentTheme()
  const reduceMotion = useLiquidReducedMotion()
  const messages = useVellumMessages(messagesProp)
  const messagesRef = React.useRef(messages)
  const adapterRef = React.useRef(storageAdapter)

  // Reader pages pass pre-rendered HTML and paint real content during SSR.
  // `content` remains as a compatibility path for the editor playground and
  // is isolated in a lazy chunk so the reader bundle never pulls the editor
  // schema, node views, Excalidraw or lowlight just to display an article.
  const [fallbackHtml, setFallbackHtml] = React.useState("")
  React.useEffect(() => {
    if (serverHtml !== undefined) return
    let cancelled = false
    void import("../document/doc").then(({ docToHtml }) => {
      if (!cancelled) setFallbackHtml(docToHtml(content ?? ""))
    })
    return () => {
      cancelled = true
    }
  }, [content, serverHtml])
  const html = React.useMemo(
    () => deferImages(serverHtml ?? fallbackHtml),
    [serverHtml, fallbackHtml],
  )

  React.useEffect(() => {
    messagesRef.current = messages
    adapterRef.current = storageAdapter
  })

  React.useEffect(() => {
    const root = rootNode
    if (!root) return

    let cancelled = false
    let codeCleanups: Array<() => void> = []
    void mountCodeBlocks(root).then((cleanups) => {
      if (cancelled) {
        cleanups.forEach((fn) => fn())
        return
      }
      codeCleanups = cleanups
    })
    void renderMath(root)
    root
      .querySelectorAll<HTMLLIElement>('li[data-type="taskItem"]')
      .forEach((item) => {
        let label = item.querySelector<HTMLLabelElement>(":scope > label")
        if (!label) {
          label = document.createElement("label")
          item.insertBefore(label, item.firstChild)
        }
        const checkbox = document.createElement("input")
        checkbox.type = "checkbox"
        checkbox.checked = item.dataset.checked === "true"
        checkbox.disabled = true
        checkbox.setAttribute(
          "aria-label",
          item.textContent?.trim() || messagesRef.current.taskList,
        )
        label.replaceChildren(checkbox)
      })
    mountBlockIcons(root)
    const cleanupImages = loadImagesWhenVisible(
      root,
      adapterRef.current,
      messagesRef.current.imageLoadFailed,
    )
    enhanceImagePreviews(root, messagesRef.current.diagramFullscreen)
    return () => {
      cancelled = true
      codeCleanups.forEach((fn) => fn())
      cleanupImages()
    }
  }, [rootNode, html])

  React.useEffect(() => {
    const root = rootNode
    if (!root) return
    void renderMermaid(root, theme === "dark")
  }, [rootNode, html, theme])

  // Track diagram cleanups in a ref so the teardown callback always has
  // access to them — even when the effect re-runs before the async
  // mountMindMapViewers / mountPannableSvgs promises resolve (the original
  // closure-based `let cleanups = []` would still be empty at that point,
  // silently leaking every mind-map instance and its svg.js renderer).
  const diagramCleanupsRef = React.useRef<Array<() => void>>([])

  // Diagram blocks that get a fullscreen button: drawn below as a glass
  // `Button` portaled into each block, so it follows the page's glass settings
  const [fullscreenRoots, setFullscreenRoots] = React.useState<HTMLElement[]>([])
  const attachFullscreen = React.useCallback<AttachFullscreen>((node) => {
    markFullscreenRoot(node)
    setFullscreenRoots((roots) => (roots.includes(node) ? roots : [...roots, node]))
    return () => setFullscreenRoots((roots) => roots.filter((r) => r !== node))
  }, [])

  // Separate from the effect above: mind maps re-theme themselves via CSS
  // custom properties (see mindmap-shared.ts) and drawio/excalidraw SVGs are
  // frozen-color snapshots that never re-theme at all, so remounting either
  // one on every theme toggle would just reset the reader's pan/zoom/expand
  // state for nothing.
  React.useEffect(() => {
    const root = rootNode
    if (!root) return

    // Tear down any diagram instances from the previous render first.
    diagramCleanupsRef.current.forEach((fn) => fn())
    diagramCleanupsRef.current = []

    let cancelled = false

    // Embeds mount synchronously — into the ref right away, so the teardown
    // callback below already covers them while the async mounts are pending.
    diagramCleanupsRef.current = mountEmbedFrames(root, attachFullscreen)

    void hydrateStoredDiagrams(
      root,
      adapterRef.current,
      messagesRef.current.diagramLoadFailed,
    )
      .then(() =>
        cancelled
          ? null
          : Promise.allSettled([
              mountMindMapViewers(root, attachFullscreen),
              mountPannableSvgs(root, attachFullscreen),
              mountChartBlocks(root, attachFullscreen),
            ]),
      )
      .then((results) => {
        if (!results) return
        const [mindMapResult, svgResult, chartResult] = results
        const mindMapCleanups =
          mindMapResult.status === "fulfilled" ? mindMapResult.value : []
        const svgCleanups =
          svgResult.status === "fulfilled" ? svgResult.value : []
        const chartCleanups =
          chartResult.status === "fulfilled" ? chartResult.value : []
        if (cancelled) {
          // Effect re-ran or component unmounted while we were mounting —
          // destroy the freshly-created instances immediately so they don't
          // leak either.
          ;[...mindMapCleanups, ...svgCleanups, ...chartCleanups].forEach((fn) => fn())
          return
        }
        diagramCleanupsRef.current = [
          ...diagramCleanupsRef.current,
          ...mindMapCleanups,
          ...svgCleanups,
          ...chartCleanups,
        ]
    })

    return () => {
      cancelled = true
      diagramCleanupsRef.current.forEach((fn) => fn())
      diagramCleanupsRef.current = []
    }
  }, [rootNode, html, attachFullscreen])

  const collapse = useCollapse({
    article: rootNode,
    height: collapsedHeight,
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
  })
  const contentId = React.useId()

  const article = (
    <article
      ref={setRootNode}
      id={contentId}
      // Marks the content as read-only for the shared stylesheet rules.
      contentEditable={false}
      suppressContentEditableWarning
      className="vellum-content"
      onClick={(event) => {
        const target = event.target as HTMLElement
        const node = target.closest<HTMLElement>('[data-content-type="file"]')
        if (!node) return
        event.preventDefault()
        setPreviewFile({
          src: node.getAttribute("data-file-src") ?? "",
          name: node.getAttribute("data-file-name") ?? "",
          mimeType: node.getAttribute("data-file-mimetype") ?? "",
          size: Number(node.getAttribute("data-file-size")) || 0,
        })
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )

  return (
    <div
      data-slot="vellum"
      data-reduce-motion={reduceMotion ? "" : undefined}
      className={cn("vellum-renderer text-foreground", className)}
    >
      {collapse.enabled ? (
        <>
          <div
            ref={collapse.setViewport}
            data-slot="vellum-collapse"
            data-collapsed={collapse.folded ? "" : undefined}
            // `clip`, not `hidden`: a hidden box would cut the sticky glass canvases
            className="overflow-clip"
            style={
              collapse.collapsed
                ? {
                    maxHeight: collapsedHeight,
                    ...(collapse.folded && {
                      maskImage: FOLD_MASK,
                      WebkitMaskImage: FOLD_MASK,
                    }),
                  }
                : undefined
            }
            onFocus={collapse.onFocus}
          >
            {article}
          </div>
          {collapse.overflowing && (
            <div className="flex justify-center px-4 pb-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                glass={false}
                aria-expanded={!collapse.collapsed}
                aria-controls={contentId}
                onClick={collapse.toggle}
                className="text-(--liquid-blue) md:text-(--liquid-blue)"
              >
                {collapse.collapsed ? messages.readMore : messages.readLess}
                <ChevronDown
                  className={cn(
                    "transition-transform",
                    !collapse.collapsed && "rotate-180"
                  )}
                />
              </Button>
            </div>
          )}
        </>
      ) : (
        article
      )}
      <FilePreviewDialog
        file={previewFile}
        adapter={storageAdapter}
        messages={messages}
        onClose={() => setPreviewFile(null)}
      />
      {fullscreenRoots.map((node) =>
        createPortal(
          <DiagramFullscreenButton
            root={node}
            enterLabel={messages.diagramFullscreen}
            exitLabel={messages.diagramExitFullscreen}
          />,
          node,
          fullscreenKey(node),
        ),
      )}
    </div>
  )
}

/** Fades the last stretch of folded content into the button below it. */
const FOLD_MASK = "linear-gradient(to bottom, #000 calc(100% - 4rem), transparent)"

/** A CSS length in px, resolved against `element` (rem / em / vh…). */
function lengthOn(element: HTMLElement, value: number | string) {
  if (typeof value === "number") return value
  const previous = element.style.maxHeight
  element.style.maxHeight = value
  const px = parseFloat(getComputedStyle(element).maxHeight)
  element.style.maxHeight = previous
  return Number.isFinite(px) ? px : null
}

/**
 * Height folding for the reading view. The content is measured on the
 * `<article>` itself (not the clipped box), so diagrams, images and code
 * blocks that load later still update whether it overflows.
 */
function useCollapse({
  article,
  height,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
}: {
  article: HTMLElement | null
  height: number | string | undefined
  expanded: boolean | undefined
  defaultExpanded: boolean
  onExpandedChange: ((expanded: boolean) => void) | undefined
}) {
  const enabled = height !== undefined
  const [ownExpanded, setOwnExpanded] = React.useState(defaultExpanded)
  const expanded = expandedProp ?? ownExpanded
  const [overflowing, setOverflowing] = React.useState(false)
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const setViewport = React.useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node
  }, [])

  const measure = React.useCallback(() => {
    const viewport = viewportRef.current
    if (!enabled || !article || !viewport) return
    const limit = lengthOn(viewport, height)
    if (limit === null) return
    const next = article.offsetHeight > limit + 1
    setOverflowing((current) => (current === next ? current : next))
  }, [article, enabled, height])

  React.useLayoutEffect(measure)

  React.useEffect(() => {
    if (!enabled || !article) return
    const observer = new ResizeObserver(measure)
    observer.observe(article)
    return () => observer.disconnect()
  }, [article, enabled, measure])

  const setExpanded = (next: boolean) => {
    if (expandedProp === undefined) setOwnExpanded(next)
    onExpandedChange?.(next)
  }

  const collapsed = enabled && !expanded

  return {
    enabled,
    overflowing,
    collapsed,
    /** Cut and faded: collapsed and actually taller than the limit */
    folded: collapsed && overflowing,
    setViewport,
    toggle: () => {
      const next = !expanded
      setExpanded(next)
      // Folding back from far down the article would leave the reader in
      // whatever follows it: bring the top of the content back into view
      if (!next) {
        const viewport = viewportRef.current
        if (viewport && viewport.getBoundingClientRect().top < 0) {
          viewport.scrollIntoView({ block: "start" })
        }
      }
    },
    /** Tabbing to a link in the hidden part unfolds it, or focus would be invisible */
    onFocus: (event: React.FocusEvent<HTMLDivElement>) => {
      if (!collapsed || !overflowing) return
      const box = event.currentTarget.getBoundingClientRect()
      const target = (event.target as HTMLElement).getBoundingClientRect()
      if (target.bottom > box.bottom) setExpanded(true)
    },
  }
}

const fullscreenKeys = new WeakMap<HTMLElement, string>()
let nextFullscreenKey = 0
/** A stable portal key per diagram block. */
function fullscreenKey(node: HTMLElement) {
  let key = fullscreenKeys.get(node)
  if (!key) fullscreenKeys.set(node, (key = `fullscreen-${nextFullscreenKey++}`))
  return key
}

/** The fullscreen toggle in the corner of a diagram block, shown on hover. */
function DiagramFullscreenButton({
  root,
  enterLabel,
  exitLabel,
}: {
  root: HTMLElement
  enterLabel: string
  exitLabel: string
}) {
  const active = React.useSyncExternalStore(
    (onChange) => {
      document.addEventListener("fullscreenchange", onChange)
      return () => document.removeEventListener("fullscreenchange", onChange)
    },
    () => document.fullscreenElement === root,
    () => false,
  )
  const label = active ? exitLabel : enterLabel
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-xs"
      aria-label={label}
      title={label}
      onClick={() => toggleDiagramFullscreen(root)}
      className="absolute end-2 top-2 z-10 opacity-0 transition-opacity group-hover/diagramview:opacity-100 focus-visible:opacity-100"
    >
      {active ? <Minimize2 /> : <Maximize2 />}
    </Button>
  )
}
