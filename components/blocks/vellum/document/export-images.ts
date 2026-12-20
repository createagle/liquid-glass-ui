"use client"

import * as React from "react"
import { createRoot } from "react-dom/client"
import type { JSONContent } from "@tiptap/core"

import { loadDiagramPayload } from "../resources"
import type { FileStorageAdapter } from "../storage"
import {
  CHART_DEFAULT_HEIGHT,
  getSeriesColor,
  parseChartData,
  type ChartData,
} from "../extensions/chart/schema"
import { clampDiagramHeight } from "../extensions/diagram/diagram-sizing"
import {
  createFormulaContent,
  fixOuterFrameScrollOffset,
  loadMindMapViewerCore,
  parseMindMapData,
  themeConfigFromTokens,
  type MindMapInstance,
} from "../extensions/diagram/mind-map/mindmap-shared"
import { normalizeSvgSize } from "../extensions/diagram/viewer/svg-utils"
import { renderMermaidSvg } from "../extensions/mermaid/render"

export type VellumExportImageNodeType =
  | "mindMap"
  | "excalidraw"
  | "drawio"
  | "chart"
  | "mermaid"

export type VellumExportImageFormat = "png" | "svg"
export type VellumExportTheme = "light" | "dark" | "current"

export interface RenderNodeImageOptions {
  isDark: boolean
  format: VellumExportImageFormat
  scale: number
  background: string
  fileStorageAdapter?: FileStorageAdapter | null
}

export interface RenderedNodeImage {
  blob: Blob
  mimeType: string
  extension: "png" | "svg"
  alt: string
}

const MAX_CANVAS_EDGE = 4096
const DEFAULT_PADDING = 16

/** Fallback token values when exporting in a theme opposite the host document. */
const THEME_FALLBACK_TOKENS: Record<"light" | "dark", Record<string, string>> = {
  light: {
    "--background": "#ffffff",
    "--foreground": "#18181b",
    "--card": "#ffffff",
    "--card-foreground": "#18181b",
    "--popover": "#ffffff",
    "--popover-foreground": "#18181b",
    "--primary": "#007aff",
    "--primary-foreground": "#ffffff",
    "--secondary": "#f4f4f5",
    "--secondary-foreground": "#18181b",
    "--muted": "#f4f4f5",
    "--muted-foreground": "#71717a",
    "--accent": "#f4f4f5",
    "--accent-foreground": "#18181b",
    "--border": "#e4e4e7",
    "--input": "#e4e4e7",
    "--ring": "#007aff",
    "--liquid-blue": "#007aff",
    "--vellum-well": "#f4f4f5",
    "--ge-adaptive-bg": "#ffffff",
  },
  dark: {
    "--background": "#18181b",
    "--foreground": "#f4f4f5",
    "--card": "#1f1f23",
    "--card-foreground": "#f4f4f5",
    "--popover": "#1f1f23",
    "--popover-foreground": "#f4f4f5",
    "--primary": "#0a84ff",
    "--primary-foreground": "#ffffff",
    "--secondary": "#27272a",
    "--secondary-foreground": "#f4f4f5",
    "--muted": "#27272a",
    "--muted-foreground": "#a1a1aa",
    "--accent": "#27272a",
    "--accent-foreground": "#f4f4f5",
    "--border": "#3f3f46",
    "--input": "#3f3f46",
    "--ring": "#0a84ff",
    "--liquid-blue": "#0a84ff",
    "--vellum-well": "#27272a",
    "--ge-adaptive-bg": "#18181b",
  },
}

/** Resolve `light-dark(a, b)` CSS functions (handling nested parentheses). */
function resolveLightDark(input: string, isDark: boolean): string {
  const token = "light-dark("
  let out = ""
  let i = 0

  while (i < input.length) {
    const start = input.indexOf(token, i)
    if (start < 0) {
      out += input.slice(i)
      break
    }
    out += input.slice(i, start)
    let depth = 1
    let comma = -1
    let j = start + token.length
    while (j < input.length && depth > 0) {
      const ch = input[j]
      if (ch === "(") depth += 1
      else if (ch === ")") depth -= 1
      else if (ch === "," && depth === 1 && comma < 0) comma = j
      j += 1
    }
    if (depth === 0 && comma > 0) {
      const lightVal = resolveLightDark(
        input.slice(start + token.length, comma).trim(),
        isDark,
      )
      const darkVal = resolveLightDark(
        input.slice(comma + 1, j - 1).trim(),
        isDark,
      )
      out += isDark ? darkVal : lightVal
      i = j
    } else {
      out += token
      i = start + token.length
    }
  }
  return out
}

function createThemeProbe(isDark: boolean): {
  el: HTMLDivElement
  cleanup: () => void
} {
  const hostIsDark = document.documentElement.classList.contains("dark")
  const el = document.createElement("div")
  el.style.cssText =
    "position:fixed;left:-99999px;top:0;pointer-events:none;visibility:hidden;"
  el.style.colorScheme = isDark ? "dark" : "light"
  if (isDark) el.classList.add("dark")
  // When exporting in the opposite theme from the host page, seed standard
  // theme tokens on the probe so `var(--...)` resolves to the requested theme.
  if (hostIsDark !== isDark) {
    const overrides = THEME_FALLBACK_TOKENS[isDark ? "dark" : "light"]
    for (const [key, val] of Object.entries(overrides)) {
      el.style.setProperty(key, val)
    }
  } else {
    el.style.setProperty("--ge-adaptive-bg", isDark ? "#18181b" : "#ffffff")
  }
  document.body.appendChild(el)
  return {
    el,
    cleanup: () => el.remove(),
  }
}

let colorCanvasCtx: CanvasRenderingContext2D | null = null
function toStandardColor(raw: string, probe: HTMLElement): string {
  const trimmed = raw.trim()
  if (
    !trimmed ||
    trimmed === "none" ||
    trimmed === "transparent" ||
    trimmed === "currentColor" ||
    /^#([0-9a-f]{3,8})$/i.test(trimmed) ||
    /^rgba?\(/i.test(trimmed)
  ) {
    return trimmed
  }
  // Convert modern CSS color spaces (`oklch`, `lab`, `color-mix`, etc.) into
  // sRGB via DOM computed style + 1x1 canvas fallback so standalone SVG images
  // render identically in every engine.
  probe.style.color = ""
  probe.style.color = trimmed
  const computed = getComputedStyle(probe).color
  if (/^rgba?\(/i.test(computed)) return computed

  if (!colorCanvasCtx) {
    const c = document.createElement("canvas")
    c.width = 1
    c.height = 1
    colorCanvasCtx = c.getContext("2d", { willReadFrequently: true })
  }
  if (!colorCanvasCtx) return trimmed
  colorCanvasCtx.clearRect(0, 0, 1, 1)
  colorCanvasCtx.fillStyle = "rgba(0,0,0,0)"
  colorCanvasCtx.fillStyle = computed || trimmed
  colorCanvasCtx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = colorCanvasCtx.getImageData(0, 0, 1, 1).data
  if (a === 0) return trimmed
  return a === 255
    ? `rgb(${r}, ${g}, ${b})`
    : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`
}

/** Resolve all `var(--token[, fallback])` references inside a CSS/SVG string. */
function resolveCssVars(
  input: string,
  probe: HTMLElement,
  isDark: boolean,
  depth = 0,
): string {
  if (depth > 4) return input
  const withLightDark = resolveLightDark(input, isDark)
  if (!withLightDark.includes("var(")) return withLightDark

  const style = getComputedStyle(probe)
  const fallbacks = THEME_FALLBACK_TOKENS[isDark ? "dark" : "light"]
  const token = "var("
  let out = ""
  let i = 0

  while (i < withLightDark.length) {
    const start = withLightDark.indexOf(token, i)
    if (start < 0) {
      out += withLightDark.slice(i)
      break
    }
    out += withLightDark.slice(i, start)
    let paren = 1
    let comma = -1
    let j = start + token.length
    while (j < withLightDark.length && paren > 0) {
      const ch = withLightDark[j]
      if (ch === "(") paren += 1
      else if (ch === ")") paren -= 1
      else if (ch === "," && paren === 1 && comma < 0) comma = j
      j += 1
    }
    if (paren === 0) {
      const name = (
        comma > 0
          ? withLightDark.slice(start + token.length, comma)
          : withLightDark.slice(start + token.length, j - 1)
      ).trim()
      const fallback =
        comma > 0 ? withLightDark.slice(comma + 1, j - 1).trim() : ""
      let resolved = style.getPropertyValue(name).trim()
      if (!resolved && name in fallbacks) resolved = fallbacks[name]
      if (!resolved) resolved = fallback
      if (resolved.includes("var(") || resolved.includes("light-dark(")) {
        resolved = resolveCssVars(resolved, probe, isDark, depth + 1)
      }
      if (
        /^(?:oklch|oklab|lab|lch|color-mix|hsl|color)\(/i.test(resolved)
      ) {
        resolved = toStandardColor(resolved, probe)
      }
      out += resolved || fallback
      i = j
    } else {
      out += token
      i = start + token.length
    }
  }
  return out
}

function resolveSvgMarkup(svgString: string, isDark: boolean): string {
  const normalized = normalizeSvgSize(svgString)
  if (!normalized) return ""
  const { el: probe, cleanup } = createThemeProbe(isDark)
  try {
    const resolved = resolveCssVars(normalized, probe, isDark)
    const doc = new DOMParser().parseFromString(resolved, "image/svg+xml")
    const svg = doc.documentElement
    if (svg.nodeName.toLowerCase() !== "svg") return resolved
    if (!svg.getAttribute("xmlns")) {
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg")
    }
    if (!svg.getAttribute("xmlns:xlink")) {
      svg.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink")
    }
    return new XMLSerializer().serializeToString(svg)
  } catch {
    return normalized
  } finally {
    cleanup()
  }
}

function getSvgDimensions(svgString: string): { width: number; height: number } {
  try {
    const doc = new DOMParser().parseFromString(svgString, "image/svg+xml")
    const svg = doc.documentElement
    const vb = svg.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number)
    if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      return { width: vb[2], height: vb[3] }
    }
    const w = Number.parseFloat(svg.getAttribute("width") ?? "")
    const h = Number.parseFloat(svg.getAttribute("height") ?? "")
    if (w > 0 && h > 0) return { width: w, height: h }
  } catch {
    // fall through
  }
  return { width: 800, height: 450 }
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ""
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function loadSvgImage(svgString: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = "async"
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err)
    // Use a UTF-8 base64 data URL instead of a blob URL so SVGs containing
    // `<foreignObject>` (mindmap formulas, Mermaid HTML labels) do not taint
    // the canvas in Chromium.
    img.src = `data:image/svg+xml;base64,${utf8ToBase64(svgString)}`
  })
}

async function svgToImageBlob(
  rawSvg: string,
  options: {
    isDark: boolean
    format: VellumExportImageFormat
    scale: number
    background: string
    alt: string
    excalidrawDarkFilter?: boolean
  },
): Promise<RenderedNodeImage | null> {
  const resolvedSvg = resolveSvgMarkup(rawSvg, options.isDark)
  if (!resolvedSvg) return null

  if (options.format === "svg") {
    return {
      blob: new Blob([resolvedSvg], { type: "image/svg+xml;charset=utf-8" }),
      mimeType: "image/svg+xml",
      extension: "svg",
      alt: options.alt,
    }
  }

  const { width, height } = getSvgDimensions(resolvedSvg)
  const pad = options.background === "transparent" ? 0 : DEFAULT_PADDING
  const totalW = width + pad * 2
  const totalH = height + pad * 2
  const clampedScale = Math.min(
    Math.max(1, options.scale),
    MAX_CANVAS_EDGE / Math.max(totalW, totalH, 1),
  )

  try {
    const img = await loadSvgImage(resolvedSvg)
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(totalW * clampedScale))
    canvas.height = Math.max(1, Math.round(totalH * clampedScale))
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas 2D unavailable")

    ctx.scale(clampedScale, clampedScale)
    if (options.background && options.background !== "transparent") {
      ctx.fillStyle = options.background
      ctx.fillRect(0, 0, totalW, totalH)
    }
    if (options.excalidrawDarkFilter) {
      ctx.filter = "invert(93%) hue-rotate(180deg)"
    }
    ctx.drawImage(img, pad, pad, width, height)
    ctx.filter = "none"

    const blob = await new Promise<Blob | null>((resolve) => {
      try {
        canvas.toBlob(resolve, "image/png")
      } catch {
        resolve(null)
      }
    })
    if (blob) {
      return {
        blob,
        mimeType: "image/png",
        extension: "png",
        alt: options.alt,
      }
    }
  } catch {
    // Fall back to SVG if canvas rasterization fails (e.g. Safari foreignObject taint).
  }

  return {
    blob: new Blob([resolvedSvg], { type: "image/svg+xml;charset=utf-8" }),
    mimeType: "image/svg+xml",
    extension: "svg",
    alt: options.alt,
  }
}

/* -------------------------------------------------------------------------- */
/* Mind map offscreen SVG export                                              */
/* -------------------------------------------------------------------------- */

let mindMapExportPluginLoaded = false

async function svgFromMindMapExport(result: unknown): Promise<string> {
  if (!result) return ""
  if (result instanceof Blob) return result.text()
  if (typeof result !== "string") return ""
  if (result.trim().startsWith("<svg")) return result
  if (result.startsWith("blob:")) {
    try {
      const text = await (await fetch(result)).text()
      URL.revokeObjectURL(result)
      return text
    } catch {
      return ""
    }
  }
  if (result.startsWith("data:")) {
    const comma = result.indexOf(",")
    const meta = result.slice(0, comma)
    const payload = result.slice(comma + 1)
    if (meta.includes("base64")) {
      const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0))
      return new TextDecoder().decode(bytes)
    }
    return decodeURIComponent(payload)
  }
  return result
}

async function renderMindMapToSvg(
  data: string,
  isDark: boolean,
): Promise<string> {
  const parsed = parseMindMapData(data, "Mind Map")
  if (!parsed) return ""

  const [MindMap, ExportPlugin] = await Promise.all([
    loadMindMapViewerCore(),
    import("simple-mind-map/src/plugins/Export.js"),
  ])
  if (!mindMapExportPluginLoaded) {
    const ctor = MindMap as unknown as { usePlugin: (plugin: unknown) => void }
    ctor.usePlugin(ExportPlugin.default)
    mindMapExportPluginLoaded = true
  }

  const host = document.createElement("div")
  host.style.cssText =
    "position:fixed;left:-99999px;top:0;width:1000px;height:600px;pointer-events:none;opacity:0;overflow:hidden;"
  if (isDark) host.classList.add("dark")
  const hostIsDark = document.documentElement.classList.contains("dark")
  if (hostIsDark !== isDark) {
    const overrides = THEME_FALLBACK_TOKENS[isDark ? "dark" : "light"]
    for (const [k, v] of Object.entries(overrides)) {
      host.style.setProperty(k, v)
    }
  }
  document.body.appendChild(host)

  let instance: MindMapInstance | null = null
  try {
    instance = new MindMap({
      el: host,
      data: parsed.root,
      layout: parsed.layout,
      readonly: true,
      themeConfig: themeConfigFromTokens(),
      customCreateNodeContent: undefined,
      addCustomContentToNode: () => ({
        create: createFormulaContent,
      }),
    })
    fixOuterFrameScrollOffset(instance)

    await new Promise<void>((resolve) => {
      let settled = false
      const done = () => {
        if (settled) return
        settled = true
        resolve()
      }
      instance?.on("node_tree_render_end", done)
      window.setTimeout(done, 450)
    })

    instance.resize()
    const patchable = instance as unknown as {
      elRect: { left: number; top: number }
    }
    const origRect = patchable.elRect
    const rectJson =
      typeof (origRect as DOMRect).toJSON === "function"
        ? ((origRect as DOMRect).toJSON() as Record<string, number>)
        : { ...origRect }
    patchable.elRect = {
      ...rectJson,
      left: origRect.left + window.scrollX,
      top: origRect.top + window.scrollY,
    }
    let exported: unknown
    try {
      exported = await instance.export("svg", false, "")
    } finally {
      patchable.elRect = origRect
    }
    return normalizeSvgSize(await svgFromMindMapExport(exported))
  } finally {
    try {
      instance?.destroy()
    } catch {
      // ignore teardown errors
    }
    host.remove()
  }
}

/* -------------------------------------------------------------------------- */
/* Chart offscreen rendering                                                  */
/* -------------------------------------------------------------------------- */

const INLINE_SVG_PROPS = [
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-dasharray",
  "stroke-opacity",
  "opacity",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
  "dominant-baseline",
] as const

function inlineSvgComputedStyles(
  liveRoot: SVGSVGElement,
  cloneRoot: SVGSVGElement,
  probe: HTMLElement,
) {
  const liveNodes = [liveRoot, ...Array.from(liveRoot.querySelectorAll("*"))]
  const cloneNodes = [cloneRoot, ...Array.from(cloneRoot.querySelectorAll("*"))]

  for (let i = 0; i < liveNodes.length && i < cloneNodes.length; i++) {
    const live = liveNodes[i]
    const clone = cloneNodes[i]
    const cs = getComputedStyle(live)
    for (const prop of INLINE_SVG_PROPS) {
      const val = cs.getPropertyValue(prop)
      if (!val) continue
      if (prop === "fill" || prop === "stroke") {
        // Preserve `url(#gradient)` references used by AreaChart.
        const rawAttr = live.getAttribute(prop)
        if (rawAttr?.startsWith("url(")) {
          clone.setAttribute(prop, rawAttr)
          continue
        }
        clone.setAttribute(prop, toStandardColor(val, probe))
      } else {
        clone.setAttribute(prop, val)
      }
    }
    if (live.tagName.toLowerCase() === "stop") {
      const stopColor = cs.getPropertyValue("stop-color")
      if (stopColor) {
        clone.setAttribute("stop-color", toStandardColor(stopColor, probe))
      }
    }
  }
}

async function renderChartToImage(
  chartData: ChartData,
  height: number,
  options: RenderNodeImageOptions,
): Promise<RenderedNodeImage | null> {
  const { ChartCanvas } = await import("../extensions/chart/chart-canvas")

  const host = document.createElement("div")
  host.style.cssText =
    "position:fixed;left:-99999px;top:0;width:720px;pointer-events:none;opacity:0;"
  if (options.isDark) host.classList.add("dark")
  const hostIsDark = document.documentElement.classList.contains("dark")
  if (hostIsDark !== options.isDark) {
    const overrides = THEME_FALLBACK_TOKENS[options.isDark ? "dark" : "light"]
    for (const [k, v] of Object.entries(overrides)) {
      host.style.setProperty(k, v)
    }
  }
  document.body.appendChild(host)

  const root = createRoot(host)
  try {
    root.render(
      React.createElement(ChartCanvas, {
        data: chartData,
        height,
        showHeader: false,
        animated: false,
      }),
    )

    // Wait for Recharts ResponsiveContainer to measure and render its SVG.
    let liveSvg: SVGSVGElement | null = null
    for (let attempt = 0; attempt < 40; attempt++) {
      await new Promise((r) => requestAnimationFrame(r))
      const candidate = host.querySelector<SVGSVGElement>("svg.recharts-surface")
      if (candidate) {
        const rect = candidate.getBoundingClientRect()
        if (rect.width > 10 && rect.height > 10) {
          liveSvg = candidate
          break
        }
      }
    }
    if (!liveSvg) return null

    const rect = liveSvg.getBoundingClientRect()
    const svgW = Math.ceil(rect.width)
    const svgH = Math.ceil(rect.height)
    const clone = liveSvg.cloneNode(true) as SVGSVGElement
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg")
    clone.setAttribute("width", String(svgW))
    clone.setAttribute("height", String(svgH))
    clone.setAttribute("viewBox", `0 0 ${svgW} ${svgH}`)

    const { el: probe, cleanup: cleanupProbe } = createThemeProbe(options.isDark)
    try {
      inlineSvgComputedStyles(liveSvg, clone, probe)
    } finally {
      cleanupProbe()
    }

    const svgString = new XMLSerializer().serializeToString(clone)
    const alt = chartData.title || "Chart"

    if (options.format === "svg") {
      return svgToImageBlob(svgString, {
        ...options,
        alt,
      })
    }

    // Compose title, description, chart SVG, and legend onto a crisp PNG.
    const img = await loadSvgImage(svgString)
    const pad = options.background === "transparent" ? 8 : 20
    const hasTitle = Boolean(chartData.title)
    const hasDesc = Boolean(chartData.description)
    const headerH =
      (hasTitle ? 24 : 0) + (hasDesc ? 18 : 0) + (hasTitle || hasDesc ? 12 : 0)

    const isSingle = chartData.type === "pie" || chartData.type === "radial"
    const legendItems =
      chartData.showLegend === false
        ? []
        : isSingle
          ? chartData.rows.map((row, idx) => ({
              label: row.label || `#${idx + 1}`,
              color: getSeriesColor(idx),
            }))
          : chartData.series.map((s, idx) => ({
              label: s.label,
              color: getSeriesColor(idx, s.color),
            }))
    const legendH = legendItems.length > 0 ? 28 : 0

    const totalW = svgW + pad * 2
    const totalH = headerH + svgH + legendH + pad * 2
    const clampedScale = Math.min(
      Math.max(1, options.scale),
      MAX_CANVAS_EDGE / Math.max(totalW, totalH, 1),
    )

    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(totalW * clampedScale))
    canvas.height = Math.max(1, Math.round(totalH * clampedScale))
    const ctx = canvas.getContext("2d")
    if (!ctx) return null

    const fg = options.isDark ? "#f4f4f5" : "#18181b"
    const muted = options.isDark ? "#a1a1aa" : "#71717a"
    const fontSans =
      getComputedStyle(document.body).fontFamily ||
      "-apple-system, BlinkMacSystemFont, sans-serif"

    ctx.scale(clampedScale, clampedScale)
    if (options.background && options.background !== "transparent") {
      ctx.fillStyle = options.background
      ctx.fillRect(0, 0, totalW, totalH)
    }

    let y = pad
    if (hasTitle && chartData.title) {
      ctx.fillStyle = fg
      ctx.font = `600 15px ${fontSans}`
      ctx.textBaseline = "top"
      ctx.fillText(chartData.title, pad, y)
      y += 22
    }
    if (hasDesc && chartData.description) {
      ctx.fillStyle = muted
      ctx.font = `400 13px ${fontSans}`
      ctx.textBaseline = "top"
      ctx.fillText(chartData.description, pad, y)
      y += 18
    }
    if (hasTitle || hasDesc) y += 12

    ctx.drawImage(img, pad, y, svgW, svgH)
    y += svgH

    if (legendItems.length > 0) {
      ctx.font = `400 12px ${fontSans}`
      ctx.textBaseline = "middle"
      const dotSize = 8
      const itemGap = 16
      const widths = legendItems.map(
        (item) => dotSize + 6 + ctx.measureText(item.label).width,
      )
      const totalLegendW =
        widths.reduce((sum, w) => sum + w, 0) +
        Math.max(0, legendItems.length - 1) * itemGap
      let lx = Math.max(pad, (totalW - totalLegendW) / 2)
      const ly = y + legendH / 2

      const { el: probe, cleanup: cleanupProbe } = createThemeProbe(
        options.isDark,
      )
      try {
        for (let i = 0; i < legendItems.length; i++) {
          const item = legendItems[i]
          ctx.fillStyle = toStandardColor(
            resolveCssVars(item.color, probe, options.isDark),
            probe,
          )
          ctx.beginPath()
          ctx.roundRect(lx, ly - dotSize / 2, dotSize, dotSize, 2)
          ctx.fill()
          ctx.fillStyle = muted
          ctx.fillText(item.label, lx + dotSize + 6, ly)
          lx += widths[i] + itemGap
        }
      } finally {
        cleanupProbe()
      }
    }

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    )
    if (!blob) return null
    return {
      blob,
      mimeType: "image/png",
      extension: "png",
      alt,
    }
  } finally {
    root.unmount()
    host.remove()
  }
}

/* -------------------------------------------------------------------------- */
/* Public node rasterizer                                                     */
/* -------------------------------------------------------------------------- */

export async function renderNodeToImage(
  node: JSONContent,
  options: RenderNodeImageOptions,
): Promise<RenderedNodeImage | null> {
  if (typeof document === "undefined") return null

  const type = node.type as VellumExportImageNodeType | undefined
  const attrs = (node.attrs ?? {}) as Record<string, unknown>

  if (type === "excalidraw" || type === "drawio") {
    let svg = typeof attrs.svg === "string" ? attrs.svg : ""
    const src = typeof attrs.src === "string" ? attrs.src : null
    if (!svg && src && options.fileStorageAdapter) {
      try {
        const payload = await loadDiagramPayload(
          options.fileStorageAdapter,
          src,
          type,
        )
        svg = payload.svg ?? ""
      } catch {
        return null
      }
    }
    if (!svg) return null
    return svgToImageBlob(svg, {
      ...options,
      alt: type === "excalidraw" ? "Excalidraw" : "draw.io",
      excalidrawDarkFilter: type === "excalidraw" && options.isDark,
    })
  }

  if (type === "mindMap") {
    let data = typeof attrs.data === "string" ? attrs.data : ""
    const src = typeof attrs.src === "string" ? attrs.src : null
    if (!data && src && options.fileStorageAdapter) {
      try {
        const payload = await loadDiagramPayload(
          options.fileStorageAdapter,
          src,
          "mindMap",
        )
        data = payload.data ?? ""
      } catch {
        return null
      }
    }
    if (!data) return null
    const svg = await renderMindMapToSvg(data, options.isDark)
    if (!svg) return null
    return svgToImageBlob(svg, {
      ...options,
      alt: "Mind Map",
    })
  }

  if (type === "mermaid") {
    const code =
      (typeof attrs.code === "string" && attrs.code) ||
      node.content?.map((c) => c.text ?? "").join("") ||
      ""
    if (!code.trim()) return null
    try {
      const rendered = await renderMermaidSvg(code, options.isDark)
      if (!rendered?.svg) return null
      return svgToImageBlob(rendered.svg, {
        ...options,
        alt: "Mermaid Diagram",
      })
    } catch {
      return null
    }
  }

  if (type === "chart") {
    const chartData = parseChartData(attrs.data)
    const height = clampDiagramHeight(attrs.height ?? CHART_DEFAULT_HEIGHT)
    return renderChartToImage(chartData, height, options)
  }

  return null
}
