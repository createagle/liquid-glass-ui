"use client"

import * as React from "react"
import { cn } from "cn"
import {
  AlignLeftIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  LiquidGlassComponentConfig,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"

export interface DocsPageMessages {
  onThisPage: string
  noHeadings: string
  previousPage: string
  nextPage: string
  tocLabel: string
}

const DOCS_PAGE_MESSAGES: Record<LiquidGlassLocale, DocsPageMessages> = {
  en: {
    onThisPage: "On this page",
    noHeadings: "No headings",
    previousPage: "Previous",
    nextPage: "Next",
    tocLabel: "Table of contents",
  },
  "zh-CN": {
    onThisPage: "本页目录",
    noHeadings: "暂无目录",
    previousPage: "上一页",
    nextPage: "下一页",
    tocLabel: "页面目录",
  },
  "zh-TW": {
    onThisPage: "本頁目錄",
    noHeadings: "暫無目錄",
    previousPage: "上一頁",
    nextPage: "下一頁",
    tocLabel: "頁面目錄",
  },
  ja: {
    onThisPage: "このページの内容",
    noHeadings: "見出しはありません",
    previousPage: "前のページ",
    nextPage: "次のページ",
    tocLabel: "目次",
  },
  ko: {
    onThisPage: "이 페이지의 내용",
    noHeadings: "제목이 없습니다",
    previousPage: "이전",
    nextPage: "다음",
    tocLabel: "목차",
  },
  es: {
    onThisPage: "En esta página",
    noHeadings: "Sin encabezados",
    previousPage: "Anterior",
    nextPage: "Siguiente",
    tocLabel: "Tabla de contenidos",
  },
  fr: {
    onThisPage: "Sur cette page",
    noHeadings: "Aucun titre",
    previousPage: "Précédent",
    nextPage: "Suivant",
    tocLabel: "Sommaire",
  },
  de: {
    onThisPage: "Auf dieser Seite",
    noHeadings: "Keine Überschriften",
    previousPage: "Zurück",
    nextPage: "Weiter",
    tocLabel: "Inhaltsverzeichnis",
  },
  pt: {
    onThisPage: "Nesta página",
    noHeadings: "Sem títulos",
    previousPage: "Anterior",
    nextPage: "Próximo",
    tocLabel: "Índice",
  },
  ru: {
    onThisPage: "На этой странице",
    noHeadings: "Нет заголовков",
    previousPage: "Назад",
    nextPage: "Далее",
    tocLabel: "Содержание",
  },
  it: {
    onThisPage: "In questa pagina",
    noHeadings: "Nessuna intestazione",
    previousPage: "Precedente",
    nextPage: "Successivo",
    tocLabel: "Indice",
  },
  ar: {
    onThisPage: "في هذه الصفحة",
    noHeadings: "لا توجد عناوين",
    previousPage: "السابق",
    nextPage: "التالي",
    tocLabel: "جدول المحتويات",
  },
}

export interface DocsPageTOCItem {
  /** Heading label rendered in the table of contents. */
  title: React.ReactNode
  /** Hash target such as `#installation`. */
  url: string
  /** Heading level (typically 2, 3, or 4). */
  depth: number
  /** Optional step marker rendered on the left rail (matches Fumadocs `_step`). */
  step?: number | string
}

export type DocsPageTOCStyle = "default" | "clerk"

export interface DocsPageTOCItemInfo {
  id: string
  active: boolean
  fallback: boolean
  original: DocsPageTOCItem
}

export interface DocsPageNavLink {
  title: React.ReactNode
  description?: React.ReactNode
  url: string
}

export interface DocsPageTableOfContentOptions {
  /** Whether the desktop sidebar TOC is rendered. Defaults to `!full`. */
  enabled?: boolean
  /** Highlight only a single heading at a time instead of all visible headings. */
  single?: boolean
  /** Visual rail style: curved with moving thumb dot (`"default"`) or angled (`"clerk"`). */
  style?: DocsPageTOCStyle
  /** Show the moving dot thumb on the `"default"` curved rail. @default true */
  thumbBox?: boolean
  /** Custom title above the TOC list (defaults to localized `"On this page"`). */
  title?: React.ReactNode
  /** Optional content rendered above the TOC title. */
  header?: React.ReactNode
  /** Optional content rendered below the TOC list. */
  footer?: React.ReactNode
  /** Extra classes for the desktop sidebar TOC container. */
  className?: string
}

export interface DocsPageTableOfContentPopoverOptions {
  /** Whether the mobile collapsible TOC bar is rendered. Defaults to `toc.length > 0 || Boolean(header || footer)`. */
  enabled?: boolean
  /** Visual rail style inside the mobile dropdown. Inherits `tableOfContent.style` when omitted. */
  style?: DocsPageTOCStyle
  /** Show the moving dot thumb on the `"default"` curved rail. @default true */
  thumbBox?: boolean
  /** Custom label shown when open or when no heading is active. */
  title?: React.ReactNode
  /** Optional content rendered above the list inside the expanded panel. */
  header?: React.ReactNode
  /** Optional content rendered below the list inside the expanded panel. */
  footer?: React.ReactNode
  /** Extra classes for the mobile collapsible TOC container. */
  className?: string
}

export interface DocsPageFooterProps extends React.ComponentProps<"nav"> {
  previous?: DocsPageNavLink
  next?: DocsPageNavLink
  /** Custom link component (e.g. Next.js `Link`). @default "a" */
  linkComponent?: React.ElementType<
    React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
  >
}

export interface DocsPageProps
  extends Omit<React.ComponentProps<"div">, "title">,
    LiquidGlassTextProps<DocsPageMessages> {
  /** Table of contents entries extracted from page headings. */
  toc?: DocsPageTOCItem[]
  /** Expand the article to full width and hide the desktop TOC by default. @default false */
  full?: boolean
  /** Desktop sidebar table of contents options. */
  tableOfContent?: DocsPageTableOfContentOptions
  /** Mobile vertical collapsible table of contents options. */
  tableOfContentPopover?: DocsPageTableOfContentPopoverOptions
  /** Optional breadcrumb node rendered at the top of the article. */
  breadcrumb?: React.ReactNode
  /** Optional previous / next footer links rendered at the bottom of the article. */
  footer?:
    | {
        enabled?: boolean
        previous?: DocsPageNavLink
        next?: DocsPageNavLink
        linkComponent?: DocsPageFooterProps["linkComponent"]
        className?: string
      }
    | false
  /**
   * Custom scroll container for heading intersection tracking and smooth anchor
   * scrolling. Omit for standard window/document scrolling.
   */
  scrollContainer?: React.RefObject<HTMLElement | null> | HTMLElement | null
  /** Disable rail / popover transitions; overrides global `disableMotion`. */
  disableMotion?: boolean
  /** Extra classes applied to the main `<article>` element. */
  articleClassName?: string
  /**
   * Width of the DocsPage itself (not the viewport) at which it switches from
   * the mobile layout (stacked article + collapsible TOC bar) to the desktop
   * layout (article + sticky TOC column). A number is read as pixels; any CSS
   * length (`"60rem"`) also works. Measured with a container query, so a page
   * squeezed by a sidebar stays in the mobile layout until it has room.
   * @default 768
   */
  breakpoint?: number | string
}

/** Default `breakpoint` of `<DocsPage>` (its own width, in px). */
const DOCS_PAGE_DEFAULT_BREAKPOINT = 768

function toCssLength(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value
}

/**
 * Scoped container-query rules that swap the layout at `breakpoint`. Plain
 * (unlayered) CSS so it also overrides the standalone `md:` classes of
 * `DocsPageToc` / `DocsPageTocPopover` when they are rendered by `DocsPage`.
 */
function getDocsPageLayoutCss(id: string, breakpoint: number | string): string {
  const scope = `[data-docs-page="${id}"]`
  return [
    `${scope} [data-slot="docs-page-toc"]{display:none}`,
    `${scope} [data-slot="docs-page-toc-popover"]{display:block}`,
    `@container docs-page (min-width: ${toCssLength(breakpoint)}){`,
    `${scope}>[data-slot="docs-page-layout"]{flex-direction:row;align-items:flex-start;gap:2rem}`,
    `${scope} [data-slot="docs-page-toc"]{display:flex}`,
    `${scope} [data-slot="docs-page-toc-popover"]{display:none}`,
    `}`,
  ].join("")
}

/* -------------------------------------------------------------------------- */
/*  ScrollSpy Observer (Fumadocs-compatible IntersectionObserver engine)      */
/* -------------------------------------------------------------------------- */

const VISIBLE_RATIO = 0.9

function getItemId(url: string): string | null {
  if (url.startsWith("#")) return url.slice(1)
  return null
}

function resolveScrollElement(
  container:
    | React.RefObject<HTMLElement | null>
    | HTMLElement
    | null
    | undefined
): HTMLElement | null {
  if (!container) return null
  if (typeof HTMLElement !== "undefined" && container instanceof HTMLElement) {
    return container
  }
  return "current" in container ? container.current : null
}

type TOCListener = (items: DocsPageTOCItemInfo[]) => void

class DocsPageTOCObserver {
  items: DocsPageTOCItemInfo[] = []
  activeAnchor: string | undefined = undefined
  activeAnchors: string[] = []
  private readonly single: boolean
  private readonly getRoot: () => HTMLElement | null
  private observer: IntersectionObserver | null = null
  private visible = new Set<string>()
  private listeners = new Set<TOCListener>()
  private scrollRaf = 0

  constructor(
    toc: DocsPageTOCItem[],
    single: boolean,
    getRoot: () => HTMLElement | null
  ) {
    this.single = single
    this.getRoot = getRoot
    for (const item of toc) {
      const id = getItemId(item.url)
      if (id) {
        this.items.push({
          id,
          active: false,
          fallback: false,
          original: item,
        })
      }
    }
  }

  subscribe = (listener: () => void) => {
    const wrapped: TOCListener = () => listener()
    this.listeners.add(wrapped)
    return () => {
      this.listeners.delete(wrapped)
    }
  }

  listen(listener: TOCListener) {
    this.listeners.add(listener)
  }

  unlisten(listener: TOCListener) {
    this.listeners.delete(listener)
  }

  select(id: string) {
    this.activeAnchor = id
    this.update()
  }

  private getRootBounds(): { top: number; bottom: number } {
    const root = this.getRoot()
    if (root) {
      const rect = root.getBoundingClientRect()
      return { top: rect.top, bottom: rect.bottom }
    }
    return {
      top: 0,
      bottom: typeof window !== "undefined" ? window.innerHeight : 0,
    }
  }

  private handleScroll = () => {
    if (this.scrollRaf) return
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0
      if (this.visible.size === 0) {
        const above = this.findAbove(this.getRootBounds())
        if (above && above !== this.activeAnchor) {
          this.activeAnchor = above
          this.update()
        }
      }
    })
  }

  watch() {
    if (this.observer || typeof window === "undefined") return
    const root = this.getRoot()
    this.observer = new IntersectionObserver(this.callback, {
      root,
      threshold: VISIBLE_RATIO,
    })

    for (const item of this.items) {
      const el = document.getElementById(item.id)
      if (el) this.observer.observe(el)
    }

    const scrollTarget: EventTarget = root ?? window
    scrollTarget.addEventListener("scroll", this.handleScroll, { passive: true })

    // Set initial active heading so the rail and mobile trigger aren't blank on mount.
    const initial = this.findAbove(this.getRootBounds()) ?? this.items[0]?.id
    if (initial && this.activeAnchor === undefined) {
      this.activeAnchor = initial
      this.update()
    }
  }

  unwatch() {
    this.observer?.disconnect()
    this.observer = null
    this.visible.clear()
    if (this.scrollRaf) {
      cancelAnimationFrame(this.scrollRaf)
      this.scrollRaf = 0
    }
    if (typeof window !== "undefined") {
      const root = this.getRoot()
      const scrollTarget: EventTarget = root ?? window
      scrollTarget.removeEventListener("scroll", this.handleScroll)
    }
  }

  private callback = (entries: IntersectionObserverEntry[]) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= VISIBLE_RATIO) {
        this.visible.add(entry.target.id)
      } else {
        this.visible.delete(entry.target.id)
      }
    }

    if (
      this.activeAnchor === undefined ||
      !this.visible.has(this.activeAnchor)
    ) {
      const rootBounds = entries[0]?.rootBounds ?? this.getRootBounds()
      this.activeAnchor =
        this.items.find((item) => this.visible.has(item.id))?.id ??
        this.findAbove(rootBounds)
    }
    this.update()
  }

  private findAbove(root: { top: number; bottom: number } | null | undefined) {
    if (!root) return undefined
    const center = (root.top + root.bottom) / 2
    let id: string | undefined
    for (const item of this.items) {
      const rect = document.getElementById(item.id)?.getBoundingClientRect()
      if (!rect || rect.height === 0) continue
      if (rect.top >= center) break
      id = item.id
    }
    return id
  }

  private update() {
    const activeAnchors: string[] = []
    this.items = this.items.map((item) => {
      const active =
        this.single || this.visible.size === 0
          ? item.id === this.activeAnchor
          : this.visible.has(item.id)
      const fallback = active && !this.visible.has(item.id)
      if (active) activeAnchors.push(item.id)
      return item.active === active && item.fallback === fallback
        ? item
        : { ...item, active, fallback }
    })
    this.activeAnchors = activeAnchors
    for (const listener of this.listeners) {
      listener(this.items)
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  Contexts & Hooks                                                          */
/* -------------------------------------------------------------------------- */

interface DocsPageContextValue {
  full: boolean
  scrollContainer?: React.RefObject<HTMLElement | null> | HTMLElement | null
}

const DocsPageContext = React.createContext<DocsPageContextValue | null>(null)
const TOCItemsContext = React.createContext<DocsPageTOCItem[]>([])
const TOCObserverContext = React.createContext<DocsPageTOCObserver | null>(null)
const TOCScrollContext =
  React.createContext<React.RefObject<HTMLDivElement | null> | null>(null)

function useDocsPage() {
  const ctx = React.useContext(DocsPageContext)
  if (!ctx) {
    throw new Error("useDocsPage must be used within a <DocsPage /> component.")
  }
  return ctx
}

function useDocsPageTOCItems() {
  return React.useContext(TOCItemsContext)
}

function useTOCObserver() {
  const observer = React.useContext(TOCObserverContext)
  if (!observer) {
    throw new Error(
      "TOC components must be used within <DocsPage /> or <DocsPageTOCProvider />."
    )
  }
  return observer
}

function useObserverValue<T>(get: (observer: DocsPageTOCObserver) => T): T {
  const observer = useTOCObserver()
  const getSnapshot = React.useCallback(() => get(observer), [get, observer])
  return React.useSyncExternalStore(
    observer.subscribe,
    getSnapshot,
    getSnapshot
  )
}

/** Returns the currently active heading ID. */
function useDocsPageActiveAnchor() {
  return useObserverValue((observer) => observer.activeAnchor)
}

/** Returns all currently visible / active heading IDs. */
function useDocsPageActiveAnchors() {
  return useObserverValue((observer) => observer.activeAnchors)
}

/** Returns all tracked TOC items with their active state. */
function useDocsPageTOCState() {
  return useObserverValue((observer) => observer.items)
}

export interface DocsPageTOCProviderProps {
  toc: DocsPageTOCItem[]
  single?: boolean
  scrollContainer?: React.RefObject<HTMLElement | null> | HTMLElement | null
  children: React.ReactNode
}

function DocsPageTOCProvider({
  toc,
  single = false,
  scrollContainer,
  children,
}: DocsPageTOCProviderProps) {
  const containerRef = React.useRef(scrollContainer)
  containerRef.current = scrollContainer

  const observer = React.useMemo(
    () =>
      new DocsPageTOCObserver(toc, single, () =>
        resolveScrollElement(containerRef.current)
      ),
    [toc, single]
  )

  React.useEffect(() => {
    observer.watch()
    return () => observer.unwatch()
  }, [observer])

  return (
    <TOCItemsContext.Provider value={toc}>
      <TOCObserverContext.Provider value={observer}>
        {children}
      </TOCObserverContext.Provider>
    </TOCItemsContext.Provider>
  )
}

/* -------------------------------------------------------------------------- */
/*  TOC Rail & Items (Fumadocs default curved rail + clerk angled rail)       */
/* -------------------------------------------------------------------------- */

const RAIL_BASE = 8

function getItemOffset(depth: number): number {
  if (depth <= 2) return 20
  if (depth === 3) return 32
  return 44
}

function getLineOffset(depth: number, style: DocsPageTOCStyle): number {
  if (depth <= 2) return RAIL_BASE
  if (style === "clerk") {
    if (depth === 3) return 20
    return 32
  }
  if (depth === 3) return 16
  return 24
}

function scrollAnchorIntoContainer(
  container: HTMLDivElement,
  anchor: HTMLAnchorElement,
  reduceMotion: boolean
) {
  const targetTop =
    anchor.offsetTop - (container.clientHeight - anchor.clientHeight) / 2
  const clampedTop = Math.max(
    0,
    Math.min(targetTop, container.scrollHeight - container.clientHeight)
  )
  container.scrollTo({
    top: clampedTop,
    behavior: reduceMotion ? "instant" : "smooth",
  })
}

function DocsPageTocScrollArea({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const viewRef = React.useRef<HTMLDivElement>(null)
  return (
    <div
      ref={viewRef}
      data-slot="docs-page-toc-scroll-area"
      className={cn(
        "relative min-h-0 overflow-x-clip overflow-y-auto overscroll-contain py-3 text-[13.5px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "mask-[linear-gradient(to_bottom,transparent,white_16px,white_calc(100%-16px),transparent)]",
        className
      )}
      {...props}
    >
      <TOCScrollContext.Provider value={viewRef}>
        {children}
      </TOCScrollContext.Provider>
    </div>
  )
}

interface ThumbTrackPosition {
  x: number
  top: number
  bottom: number
  offset: number
}

function DocsPageTocThumbTrack({
  items,
  style,
  thumbBox,
}: {
  items: DocsPageTOCItem[]
  style: DocsPageTOCStyle
  thumbBox: boolean
}) {
  const observer = useTOCObserver()
  const reduceMotion = useLiquidReducedMotion()
  const showThumb = style === "default" && thumbBox

  const trackRef = React.useCallback(
    (track: HTMLDivElement | null) => {
      if (!track) return
      const container = track.parentElement
      const svg = track.querySelector("svg")
      const path = svg?.querySelector("path")
      if (!container || !svg || !path) return

      const steps = svg.getElementsByTagName("g")
      const thumb = showThumb
        ? track.querySelector<HTMLDivElement>("[data-slot=docs-page-toc-thumb]")
        : null
      const segment = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      )
      const positions = new Map<string, ThumbTrackPosition>()
      let previous: { start: number; end: number; isUp: boolean } | undefined

      const update = (infos: DocsPageTOCItemInfo[]) => {
        let start = -1
        let end = -1
        for (const [i, info] of infos.entries()) {
          if (!info.active || !positions.has(info.original.url)) continue
          if (start === -1) start = i
          end = i
        }
        if (start === -1) return
        const first = positions.get(infos[start].original.url)
        const last = positions.get(infos[end].original.url)
        if (!first || !last) return

        svg.style.clipPath = `polygon(0 ${first.top}px, 100% ${first.top}px, 100% ${last.bottom}px, 0 ${last.bottom}px)`

        if (!thumb) return
        const isUp =
          previous !== undefined &&
          (previous.start > start ||
            previous.end > end ||
            (previous.start === start &&
              previous.end === end &&
              previous.isUp))
        previous = { start, end, isUp }
        thumb.style.offsetDistance = `${isUp ? first.offset : last.offset + last.bottom - last.top}px`
        thumb.style.opacity =
          infos[isUp ? start : end].original.step === undefined ? "1" : "0"
      }

      const resizeObserver = new ResizeObserver(() => {
        if (container.clientHeight === 0) return
        const anchors = new Map<string, HTMLAnchorElement>()
        for (const anchor of container.getElementsByTagName("a")) {
          const href = anchor.getAttribute("href")
          if (href) anchors.set(href, anchor)
        }

        let d = ""
        let width = 0
        let height = 0
        let length = 0
        let last: ThumbTrackPosition | undefined
        positions.clear()

        for (const item of items) {
          const anchor = anchors.get(item.url)
          if (!anchor) continue
          const styles = getComputedStyle(anchor)
          const x = getLineOffset(item.depth, style) + 0.5
          const top = anchor.offsetTop + parseFloat(styles.paddingTop)
          const bottom =
            anchor.offsetTop +
            anchor.clientHeight -
            parseFloat(styles.paddingBottom)

          if (last) {
            if (style === "clerk") {
              d += ` L ${last.x} ${last.bottom} ${x} ${top} L${x} ${bottom}`
            } else {
              const curve = `C ${last.x} ${top - 4} ${x} ${last.bottom + 4} ${x} ${top}`
              d += ` ${curve} L${x} ${bottom}`
              if (thumb) {
                segment.setAttribute(
                  "d",
                  `M${last.x} ${last.bottom} ${curve}`
                )
                length += segment.getTotalLength()
              }
            }
          } else {
            d += `M${x} ${top} L${x} ${bottom}`
          }

          last = { x, top, bottom, offset: length }
          positions.set(item.url, last)
          length += bottom - top
          width = Math.max(width, x + 8)
          height = Math.max(height, bottom)
        }

        let step = 0
        for (const item of items) {
          if (item.step === undefined) continue
          const position = positions.get(item.url)
          const g = steps[step++]
          if (position && g) {
            g.setAttribute(
              "transform",
              `translate(${position.x}, ${(position.top + position.bottom) / 2})`
            )
          }
        }

        path.setAttribute("d", d)
        track.style.width = `${width}px`
        track.style.height = `${height}px`
        if (thumb) {
          thumb.style.offsetPath = `path("${d}")`
        }
        update(observer.items)
      })

      resizeObserver.observe(container)
      observer.listen(update)
      return () => {
        resizeObserver.disconnect()
        observer.unlisten(update)
      }
    },
    [items, observer, showThumb, style]
  )

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      data-slot="docs-page-toc-track"
      className="pointer-events-none absolute top-0 inset-s-0 origin-center rtl:-scale-x-100"
    >
      <svg
        className={cn(
          "absolute size-full [clip-path:polygon(0_0,100%_0,100%_0,0_0)]",
          !reduceMotion &&
            "transition-[clip-path] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        )}
      >
        <path
          className="stroke-(--liquid-blue)"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        {items.map((item) =>
          item.step !== undefined ? (
            <g key={item.url}>
              <circle r="8" className="fill-(--liquid-blue)" />
              <text
                textAnchor="middle"
                alignmentBaseline="central"
                dominantBaseline="middle"
                className="fill-white font-mono text-[11px] leading-none font-semibold rtl:-scale-x-100"
              >
                {item.step}
              </text>
            </g>
          ) : null
        )}
      </svg>
      {showThumb ? (
        <div
          data-slot="docs-page-toc-thumb"
          className={cn(
            "absolute left-0 size-1.5 rounded-full bg-(--liquid-blue) opacity-0",
            !reduceMotion &&
              "transition-[opacity,offset-distance] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          )}
        />
      ) : null}
    </div>
  )
}

function DocsPageTocAnchorItem({
  item,
  style,
  onClick,
  className,
  ...props
}: Omit<React.ComponentProps<"a">, "href" | "children"> & {
  item: DocsPageTOCItem
  style: DocsPageTOCStyle
}) {
  const items = useDocsPageTOCItems()
  const observer = useTOCObserver()
  const scrollAreaRef = React.useContext(TOCScrollContext)
  const pageCtx = React.useContext(DocsPageContext)
  const reduceMotion = useLiquidReducedMotion()
  const anchorRef = React.useRef<HTMLAnchorElement>(null)
  const isMountedRef = React.useRef(false)

  const id = getItemId(item.url)
  const active = useObserverValue(
    (obs) => id !== null && obs.activeAnchors.includes(id)
  )

  React.useEffect(() => {
    if (id === null) return
    const syncScroll = () => {
      const anchor = anchorRef.current
      const container = scrollAreaRef?.current
      if (observer.activeAnchor === id && anchor && container) {
        scrollAnchorIntoContainer(
          container,
          anchor,
          reduceMotion || !isMountedRef.current
        )
      }
    }
    syncScroll()
    isMountedRef.current = true
    return observer.subscribe(syncScroll)
  }, [id, observer, reduceMotion, scrollAreaRef])

  const { isFirst, isLast, svg } = React.useMemo(() => {
    const index = items.indexOf(item)
    const first = index === 0
    const last = index === items.length - 1
    const l1 = getLineOffset(item.depth, style)
    const l0 = getLineOffset(items[index - 1]?.depth ?? item.depth, style)
    const l2 = getLineOffset(items[index + 1]?.depth ?? item.depth, style)

    const connectorD =
      style === "clerk"
        ? `M ${l0 + 0.5} 0 L ${l0 + 0.5} 0 ${l1 + 0.5} 12`
        : `M ${l0 + 0.5} 0 C ${l0 + 0.5} 8 ${l1 + 0.5} 4 ${l1 + 0.5} 12`

    return {
      isFirst: first,
      isLast: last,
      svg: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-1.5 inset-s-0 bottom-0 -z-1 h-[calc(100%+0.375rem)] rtl:-scale-x-100",
            l1 !== l2 && "bottom-1.5 h-full"
          )}
          style={{ width: Math.max(l0, l1) + 9 }}
        >
          {l0 !== l1 ? (
            <path
              d={connectorD}
              strokeWidth="1"
              fill="none"
              className="stroke-foreground/12"
            />
          ) : null}
          <line
            x1={l1 + 0.5}
            y1={l0 === l1 ? "6" : "12"}
            x2={l1 + 0.5}
            y2="100%"
            strokeWidth="1"
            className="stroke-foreground/12"
          />
          {item.step !== undefined ? (
            <g transform={`translate(${l1 + 0.5}, ${l1 === l2 ? "3" : "6"})`}>
              <circle
                cx="0"
                cy="50%"
                r="8"
                className="fill-muted"
              />
              <text
                x="0"
                y="50%"
                textAnchor="middle"
                alignmentBaseline="central"
                dominantBaseline="middle"
                className="fill-muted-foreground font-mono text-[11px] leading-none font-medium rtl:-scale-x-100"
              >
                {item.step}
              </text>
            </g>
          ) : null}
        </svg>
      ),
    }
  }, [items, item, style])

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || id === null) return

    observer.select(id)

    const scrollRoot = resolveScrollElement(pageCtx?.scrollContainer)
    const target = document.getElementById(id)
    if (scrollRoot && target) {
      event.preventDefault()
      const rootRect = scrollRoot.getBoundingClientRect()
      const targetRect = target.getBoundingClientRect()
      const nextTop = scrollRoot.scrollTop + (targetRect.top - rootRect.top) - 16
      scrollRoot.scrollTo({
        top: Math.max(0, nextTop),
        behavior: reduceMotion ? "instant" : "smooth",
      })
    }
  }

  return (
    <a
      ref={anchorRef}
      href={item.url}
      data-slot="docs-page-toc-item"
      data-active={active ? "true" : "false"}
      onClick={handleClick}
      className={cn(
        "relative block scroll-m-4 rounded-[6px] py-1.5 pe-1.5 text-[14px] leading-[1.45] wrap-anywhere text-muted-foreground outline-none transition-colors duration-150 md:text-[13px]",
        "hover:text-foreground focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
        "data-[active=true]:font-medium data-[active=true]:text-(--liquid-blue)",
        isFirst && "pt-0",
        isLast && "pb-0",
        className
      )}
      style={{
        paddingInlineStart: getItemOffset(item.depth),
      }}
      {...props}
    >
      {svg}
      {item.title}
    </a>
  )
}

function DocsPageTocItemsList({
  style = "default",
  thumbBox = true,
  onItemClick,
  className,
}: {
  style?: DocsPageTOCStyle
  thumbBox?: boolean
  onItemClick?: () => void
  className?: string
}) {
  const items = useDocsPageTOCItems()
  const t = useLiquidGlassTranslation("docsPage", DOCS_PAGE_MESSAGES)

  return (
    <div
      data-slot="docs-page-toc-items"
      className={cn("relative flex flex-col", className)}
    >
      {items.length > 0 ? (
        <DocsPageTocThumbTrack
          items={items}
          style={style}
          thumbBox={thumbBox}
        />
      ) : (
        <div
          data-slot="docs-page-toc-empty"
          className="rounded-lg border border-border/60 px-3 py-2.5 text-[12.5px] text-muted-foreground"
        >
          {t.noHeadings}
        </div>
      )}
      {items.map((item) => (
        <DocsPageTocAnchorItem
          key={item.url}
          item={item}
          style={style}
          onClick={onItemClick}
        />
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Desktop Sidebar TOC & Mobile Collapsible TOC Bar                          */
/* -------------------------------------------------------------------------- */

function ProgressCircle({
  value,
  strokeWidth = 1.75,
  size = 18,
  min = 0,
  max = 1,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & {
  value: number
  strokeWidth?: number
  size?: number
  min?: number
  max?: number
}) {
  const reduceMotion = useLiquidReducedMotion()
  const normalized = Math.min(max, Math.max(min, value))
  const radius = size / 2 - strokeWidth
  const circumference = 2 * Math.PI * radius
  const progress = (normalized / max) * circumference

  return (
    <svg
      role="progressbar"
      viewBox={`0 0 ${size} ${size}`}
      aria-valuenow={Math.round(normalized * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ width: size, height: size, ...style }}
      className={cn("shrink-0", className)}
      {...props}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        className="stroke-current/20"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={circumference - progress}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className={cn(
          "transition-[stroke-dashoffset] duration-200 ease-out motion-reduce:transition-none",
          reduceMotion && "transition-none"
        )}
      />
    </svg>
  )
}

export type DocsPageTocProps = DocsPageTableOfContentOptions

/**
 * Desktop sidebar table of contents: sticky, borderless plain text with
 * internal scrolling (`min-h-0 flex-1 overflow-y-auto`), matching fumadocs-ui.
 */
function DocsPageToc({
  style = "default",
  thumbBox = true,
  title,
  header,
  footer,
  className,
}: DocsPageTocProps) {
  const items = useDocsPageTOCItems()
  const t = useLiquidGlassTranslation("docsPage", DOCS_PAGE_MESSAGES)

  if (items.length === 0 && !header && !footer) {
    return null
  }

  return (
    <aside
      aria-label={t.tocLabel}
      data-slot="docs-page-toc"
      className={cn(
        "sticky top-(--docs-toc-top,0px) hidden max-h-[calc(100dvh-var(--docs-toc-top,0px))] w-[248px] shrink-0 flex-col pe-2 pb-2 md:flex lg:w-[268px]",
        className
      )}
    >
      {header}
      <h3
        data-slot="docs-page-toc-title"
        className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-muted-foreground"
      >
        <AlignLeftIcon className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{title ?? t.onThisPage}</span>
      </h3>
      <DocsPageTocScrollArea className="ms-px flex-1">
        <DocsPageTocItemsList style={style} thumbBox={thumbBox} />
      </DocsPageTocScrollArea>
      {footer}
    </aside>
  )
}

export type DocsPageTocPopoverProps = DocsPageTableOfContentPopoverOptions

/**
 * Mobile table of contents (below `md`, or below `breakpoint` inside
 * `<DocsPage>`): sticky top bar that expands and
 * collapses vertically via `Collapsible`, with a circular reading progress
 * indicator and active heading label.
 */
function DocsPageTocPopover({
  style = "default",
  thumbBox = true,
  title,
  header,
  footer,
  className,
}: DocsPageTocPopoverProps) {
  const items = useDocsPageTOCItems()
  const stateItems = useDocsPageTOCState()
  const t = useLiquidGlassTranslation("docsPage", DOCS_PAGE_MESSAGES)
  const reduceMotion = useLiquidReducedMotion()
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }
    window.addEventListener("click", handleOutside)
    return () => window.removeEventListener("click", handleOutside)
  }, [open])

  const selectedIdx = stateItems.findIndex((item) => item.active)
  let lastActiveIdx = -1
  for (let i = stateItems.length - 1; i >= 0; i--) {
    if (stateItems[i].active) {
      lastActiveIdx = i
      break
    }
  }
  const progress =
    lastActiveIdx >= 0
      ? (lastActiveIdx + 1) / Math.max(1, stateItems.length)
      : 0
  const showActiveItem = selectedIdx !== -1 && !open
  const fallbackLabel = title ?? t.onThisPage

  if (items.length === 0 && !header && !footer) {
    return null
  }

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      data-slot="docs-page-toc-popover"
      // `--docs-toc-popover-top` lets the bar stick flush to the top while the
      // desktop TOC column keeps its own `--docs-toc-top` offset.
      className={cn(
        "sticky top-(--docs-toc-popover-top,var(--docs-toc-top,0px)) z-20 md:hidden",
        className
      )}
    >
      <div
        ref={containerRef}
        data-slot="docs-page-toc-popover-surface"
        data-open={open ? "true" : "false"}
        className={cn(
          "border-b border-border/70 bg-background/85 backdrop-blur-md transition-shadow duration-200",
          open && "shadow-md"
        )}
      >
        <CollapsibleTrigger
          data-slot="docs-page-toc-popover-trigger"
          aria-label={t.tocLabel}
          className={cn(
            "flex h-10 w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-start text-[14px] text-muted-foreground outline-none",
            "transition-colors duration-150 hover:text-foreground focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 focus-visible:ring-inset"
          )}
        >
          <ProgressCircle
            value={progress}
            className={cn(
              "transition-colors",
              (open || progress > 0) && "text-(--liquid-blue)"
            )}
          />
          <span className="grid min-w-0 flex-1 overflow-hidden *:col-start-1 *:row-start-1 *:my-auto">
            <span
              className={cn(
                "truncate font-medium",
                !reduceMotion &&
                  "transition-[opacity,translate,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                open && "text-foreground",
                showActiveItem &&
                  "pointer-events-none -translate-y-full opacity-0"
              )}
            >
              {fallbackLabel}
            </span>
            <span
              className={cn(
                "truncate font-medium text-foreground",
                !reduceMotion &&
                  "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                !showActiveItem &&
                  "pointer-events-none translate-y-full opacity-0"
              )}
            >
              {stateItems[selectedIdx]?.original.title}
            </span>
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-muted-foreground/80",
              !reduceMotion &&
                "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open && "rotate-180 text-foreground"
            )}
          />
        </CollapsibleTrigger>

        <CollapsibleContent
          data-slot="docs-page-toc-popover-content"
          className={cn(reduceMotion && "transition-none!")}
        >
          <div className="flex max-h-[50vh] flex-col border-t border-border/60 px-3 pb-2.5">
            {header}
            <DocsPageTocScrollArea className="ms-px flex-1">
              <DocsPageTocItemsList
                style={style}
                thumbBox={thumbBox}
                onItemClick={() => setOpen(false)}
              />
            </DocsPageTocScrollArea>
            {footer}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}

/* -------------------------------------------------------------------------- */
/*  Article Typography & Footer Slots                                         */
/* -------------------------------------------------------------------------- */

function DocsTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      data-slot="docs-title"
      className={cn(
        "m-0 font-heading text-[26px] leading-tight font-semibold tracking-[-0.02em] text-foreground md:text-[30px]",
        className
      )}
      {...props}
    />
  )
}

function DocsDescription({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  if (children === undefined) return null
  return (
    <p
      data-slot="docs-description"
      className={cn(
        "m-0 text-[15px] leading-relaxed text-muted-foreground md:text-[16px]",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

function DocsBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="docs-body"
      className={cn(
        "min-w-0 flex-1 space-y-6 text-[15px] leading-7 md:text-[14px]",
        className
      )}
      {...props}
    />
  )
}

function DocsPageFooter({
  previous,
  next,
  linkComponent: Link = "a",
  className,
  ...props
}: DocsPageFooterProps) {
  const t = useLiquidGlassTranslation("docsPage", DOCS_PAGE_MESSAGES)

  if (!previous && !next) return null

  const cardClass = cn(
    "group flex flex-col gap-1 rounded-[14px] border border-border/70 p-4 text-start outline-none transition-colors duration-150",
    "hover:bg-black/[0.03] focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 dark:hover:bg-white/[0.04]"
  )

  return (
    <nav
      data-slot="docs-page-footer"
      className={cn(
        "mt-8 grid grid-cols-1 gap-3 border-t border-border/70 pt-6 sm:grid-cols-2",
        className
      )}
      {...props}
    >
      {previous ? (
        <Link href={previous.url} className={cardClass}>
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground">
            <ChevronLeftIcon className="size-3.5 rtl:rotate-180" />
            {t.previousPage}
          </span>
          <span className="font-medium text-foreground transition-colors group-hover:text-(--liquid-blue)">
            {previous.title}
          </span>
          {previous.description ? (
            <span className="line-clamp-1 text-[12.5px] text-muted-foreground">
              {previous.description}
            </span>
          ) : null}
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}

      {next ? (
        <Link href={next.url} className={cn(cardClass, "items-end text-end")}>
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground">
            {t.nextPage}
            <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
          </span>
          <span className="font-medium text-foreground transition-colors group-hover:text-(--liquid-blue)">
            {next.title}
          </span>
          {next.description ? (
            <span className="line-clamp-1 text-[12.5px] text-muted-foreground">
              {next.description}
            </span>
          ) : null}
        </Link>
      ) : null}
    </nav>
  )
}

/* -------------------------------------------------------------------------- */
/*  Root DocsPage Component                                                   */
/* -------------------------------------------------------------------------- */

function DocsPage({
  locale,
  messages,
  disableMotion,
  ...props
}: DocsPageProps) {
  return (
    <LiquidGlassComponentConfig
      component="docsPage"
      locale={locale}
      messages={messages}
      disableMotion={disableMotion}
    >
      <DocsPageRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function DocsPageRoot({
  toc = [],
  full = false,
  tableOfContent = {},
  tableOfContentPopover = {},
  breadcrumb,
  footer,
  scrollContainer,
  className,
  articleClassName,
  breakpoint = DOCS_PAGE_DEFAULT_BREAKPOINT,
  children,
  ...props
}: Omit<DocsPageProps, "locale" | "messages" | "disableMotion">) {
  const id = React.useId()
  const layoutCss = React.useMemo(
    () => getDocsPageLayoutCss(id, breakpoint),
    [id, breakpoint]
  )
  const {
    enabled: tocEnabled = !full,
    single = false,
    style: tocStyle = "default",
    thumbBox: tocThumbBox = true,
    ...tocRest
  } = tableOfContent

  const {
    enabled: tocPopoverEnabledProp,
    style: popoverStyle = tocStyle,
    thumbBox: popoverThumbBox = tocThumbBox,
    ...popoverRest
  } = tableOfContentPopover

  const tocPopoverEnabled =
    tocPopoverEnabledProp ??
    Boolean(toc.length > 0 || popoverRest.header || popoverRest.footer)

  const pageCtxValue = React.useMemo<DocsPageContextValue>(
    () => ({ full, scrollContainer }),
    [full, scrollContainer]
  )

  const footerEnabled =
    footer !== false &&
    footer !== undefined &&
    footer.enabled !== false &&
    Boolean(footer.previous || footer.next)

  return (
    <DocsPageContext.Provider value={pageCtxValue}>
      <DocsPageTOCProvider
        toc={tocEnabled || tocPopoverEnabled ? toc : []}
        single={single}
        scrollContainer={scrollContainer}
      >
        <div
          data-slot="docs-page"
          data-docs-page={id}
          data-full={full ? "true" : "false"}
          // Container for the `breakpoint` query (a container can't restyle
          // itself, so the flex layout lives on the inner wrapper).
          className={cn("@container/docs-page w-full min-w-0", className)}
          {...props}
        >
          <style>{layoutCss}</style>
          <div
            data-slot="docs-page-layout"
            className="flex w-full min-w-0 flex-col gap-4"
          >
            {tocPopoverEnabled ? (
              <DocsPageTocPopover
                style={popoverStyle}
                thumbBox={popoverThumbBox}
                {...popoverRest}
              />
            ) : null}

            <article
              data-slot="docs-page-article"
              data-full={full ? "true" : "false"}
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-4",
                !full && "max-w-[900px]",
                articleClassName
              )}
            >
              {breadcrumb}
              {children}
              {footerEnabled && footer ? (
                <DocsPageFooter
                  previous={footer.previous}
                  next={footer.next}
                  linkComponent={footer.linkComponent}
                  className={footer.className}
                />
              ) : null}
            </article>

            {tocEnabled ? (
              <DocsPageToc
                style={tocStyle}
                thumbBox={tocThumbBox}
                {...tocRest}
              />
            ) : null}
          </div>
        </div>
      </DocsPageTOCProvider>
    </DocsPageContext.Provider>
  )
}

export {
  DOCS_PAGE_DEFAULT_BREAKPOINT,
  DOCS_PAGE_MESSAGES,
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsPageFooter,
  DocsPageTOCProvider,
  DocsPageToc,
  DocsPageTocPopover,
  DocsTitle,
  useDocsPage,
  useDocsPageActiveAnchor,
  useDocsPageActiveAnchors,
  useDocsPageTOCItems,
  useDocsPageTOCState,
}
