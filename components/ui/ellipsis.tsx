"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type TooltipContentProps,
} from "@/components/ui/tooltip"

export interface EllipsisMessages {
  /** Toggle shown at the end of the clamped text (`expandable`). */
  expand: string
  /** Toggle shown at the end of the expanded text (`expandable`). */
  collapse: string
}

const ELLIPSIS_MESSAGES: Record<LiquidGlassLocale, EllipsisMessages> = {
  en: { expand: "More", collapse: "Less" },
  "zh-CN": { expand: "展开", collapse: "收起" },
  "zh-TW": { expand: "展開", collapse: "收合" },
  ja: { expand: "もっと見る", collapse: "閉じる" },
  ko: { expand: "더보기", collapse: "접기" },
  es: { expand: "Ver más", collapse: "Ver menos" },
  fr: { expand: "Voir plus", collapse: "Voir moins" },
  de: { expand: "Mehr", collapse: "Weniger" },
  pt: { expand: "Ver mais", collapse: "Ver menos" },
  ru: { expand: "Ещё", collapse: "Свернуть" },
  it: { expand: "Altro", collapse: "Meno" },
  ar: { expand: "المزيد", collapse: "أقل" },
}

/* -------------------------------------------------------------------------- */
/*                     One ResizeObserver for every instance                  */
/* -------------------------------------------------------------------------- */

// Tables can hold hundreds of clamped cells: one observer instead of one each.
const watchers = new WeakMap<Element, () => void>()
let sharedObserver: ResizeObserver | null = null

function observeSize(element: Element, onResize: () => void) {
  if (typeof ResizeObserver === "undefined") return () => {}
  sharedObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) watchers.get(entry.target)?.()
  })
  watchers.set(element, onResize)
  sharedObserver.observe(element)
  return () => {
    watchers.delete(element)
    sharedObserver?.unobserve(element)
  }
}

/** Pixels of a CSS length on `element` (`max-height` resolves rem / em / px). */
function lengthOn(element: HTMLElement, value: number | string): number | null {
  if (typeof value === "number") return value
  const previous = element.style.maxHeight
  element.style.maxHeight = value
  const px = parseFloat(getComputedStyle(element).maxHeight)
  element.style.maxHeight = previous
  return Number.isFinite(px) ? px : null
}

function lineHeightOf(element: HTMLElement): number {
  const style = getComputedStyle(element)
  const lineHeight = parseFloat(style.lineHeight)
  if (Number.isFinite(lineHeight)) return lineHeight
  // `normal`: about 1.2 × the font size in every engine
  return (parseFloat(style.fontSize) || 16) * 1.2
}

/* -------------------------------------------------------------------------- */
/*                                  Ellipsis                                  */
/* -------------------------------------------------------------------------- */

export interface EllipsisProps
  extends Omit<useRender.ComponentProps<"span">, "children">,
    LiquidGlassTextProps<EllipsisMessages> {
  children?: React.ReactNode
  /**
   * Lines shown before the text is cut. `1` keeps it on one line.
   * @default 1
   */
  lines?: number
  /**
   * Height shown before the text is cut (px or any CSS length, e.g. `"4.5rem"`). Rounded
   * down to whole lines of the current line height so the cut still ends with "…".
   * Takes precedence over `lines`.
   */
  maxHeight?: number | string
  /**
   * Show a "More" / "Less" toggle at the end of the text instead of the tooltip.
   * @default false
   */
  expandable?: boolean
  /** Controlled expanded state (`expandable`). */
  expanded?: boolean
  /** Initial expanded state when uncontrolled (`expandable`). */
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /**
   * Content of the tooltip shown on hover (long press on touch screens) while the text is
   * cut. Defaults to `children`; `false` turns the tooltip off. Not used with `expandable`.
   */
  tooltip?: React.ReactNode | false
  /** Props for the tooltip popup (`side`, `align`, `className`, `glass`, ...). */
  tooltipProps?: Partial<TooltipContentProps>
  /** Called when the text starts or stops being cut. */
  onOverflowChange?: (overflowing: boolean) => void
  /**
   * Keep the cut text selectable with a mouse (on touch screens the long press opens the
   * tooltip instead). Pass `false` inside buttons, tabs and other controls, where dragging
   * over the label should not select it.
   * @default true
   */
  selectable?: boolean
}

/**
 * Cuts text at a number of lines or a height, ending with "…". While cut, hovering shows the
 * full text in a tooltip (long press on touch screens), or with `expandable` a "More" / "Less"
 * toggle sits at the end of the last line. Nothing is added while the text fits.
 */
function Ellipsis({
  children,
  lines: linesProp = 1,
  maxHeight,
  expandable = false,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  tooltip,
  tooltipProps,
  onOverflowChange,
  selectable = true,
  locale,
  messages,
  className,
  style,
  render,
  ...props
}: EllipsisProps) {
  const t = useLiquidGlassTranslation("ellipsis", ELLIPSIS_MESSAGES, {
    locale,
    messages,
  })
  // Callback ref: the text element is re-created when the tooltip mounts around it
  const [textEl, setTextEl] = React.useState<HTMLSpanElement | null>(null)
  const textRef = React.useRef<HTMLSpanElement | null>(null)
  // Measuring reads the live element at once (state would still hold the removed one)
  const attachText = React.useCallback((element: HTMLSpanElement | null) => {
    textRef.current = element
    setTextEl(element)
  }, [])
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const [overflowing, setOverflowing] = React.useState(false)
  // `maxHeight` turned into whole lines once the line height is known
  const [heightLines, setHeightLines] = React.useState<number | null>(null)
  const [ownExpanded, setOwnExpanded] = React.useState(defaultExpanded)
  const expanded = expandable && (expandedProp ?? ownExpanded)

  const lines = Math.max(
    1,
    Math.floor(maxHeight !== undefined ? (heightLines ?? linesProp) : linesProp)
  )
  // One line without a toggle cuts at the character (no wrapping); otherwise at lines
  const singleLine = lines === 1 && !expandable && maxHeight === undefined
  const waitingForHeight = maxHeight !== undefined && heightLines === null

  const onOverflowChangeRef = React.useRef(onOverflowChange)
  onOverflowChangeRef.current = onOverflowChange

  const measure = React.useCallback(() => {
    const element = textRef.current
    if (!element?.isConnected) return
    if (maxHeight !== undefined) {
      const px = lengthOn(element, maxHeight)
      if (px !== null) {
        const next = Math.max(1, Math.floor(px / lineHeightOf(element) + 0.01))
        setHeightLines((current) => (current === next ? current : next))
      }
    }
    // Expanded text shows everything: keep the last answer so "Less" stays
    if (expanded) return
    // Measure without the toggle, or it could cause the overflow it reports
    const toggle = toggleRef.current
    if (toggle) toggle.style.display = "none"
    const next = singleLine
      ? element.scrollWidth > element.clientWidth + 0.5
      : element.scrollHeight > element.clientHeight + 0.5
    if (toggle) toggle.style.display = ""
    setOverflowing((current) => {
      if (current !== next) onOverflowChangeRef.current?.(next)
      return next
    })
  }, [expanded, maxHeight, singleLine])

  // Every render: the text or the styles may have changed
  React.useLayoutEffect(measure)

  React.useEffect(() => {
    const element = textEl
    if (!element) return
    const stop = observeSize(element, measure)
    // Web fonts change the text's width without resizing the box
    let alive = true
    document.fonts?.ready.then(() => {
      if (alive) measure()
    })
    return () => {
      alive = false
      stop()
    }
  }, [measure, textEl])

  const setExpanded = (next: boolean) => {
    if (expandedProp === undefined) setOwnExpanded(next)
    onExpandedChange?.(next)
  }

  const showToggle = expandable && (overflowing || expanded)
  const clampStyle: React.CSSProperties | undefined =
    expanded || singleLine
      ? undefined
      : waitingForHeight
        ? // Until the line height is known: cut at the height, without "…" yet
          { maxHeight, overflow: "hidden" }
        : { WebkitLineClamp: lines }

  const text = (
    <span
      ref={attachText}
      data-slot="ellipsis-text"
      className={cn(
        "min-w-0",
        // Exactly one display: `block` would override the line clamp's `-webkit-box`
        singleLine
          ? "block truncate"
          : expanded || waitingForHeight
            ? "block"
            : "overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical]",
        !singleLine && "[overflow-wrap:anywhere]",
        // The toggle floats to the end of the last line: a spacer as tall as the box
        // minus one line pushes it down there, and the text wraps around it
        showToggle &&
          "before:float-end before:h-[calc(100%-1lh)] before:content-['']"
      )}
      style={clampStyle}
    >
      {showToggle && (
        <button
          ref={toggleRef}
          type="button"
          data-slot="ellipsis-toggle"
          aria-expanded={expanded}
          onClick={(event) => {
            event.stopPropagation()
            setExpanded(!expanded)
          }}
          className="relative float-end clear-both ms-1.5 cursor-pointer rounded-sm font-medium text-(--liquid-blue) outline-none hover:underline focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40"
        >
          {expanded ? t.collapse : t.expand}
        </button>
      )}
      {children}
    </span>
  )

  const rootProps = mergeProps<"span">(
    {
      className: cn(
        "min-w-0",
        // The spacer needs a box whose height it can take a percentage of
        expandable ? "flex" : "block",
        className
      ),
      style,
    },
    props
  )

  const element = useRender({
    defaultTagName: "span",
    render,
    // A part using it as its root (e.g. `item-description`) keeps its own slot
    props: { "data-slot": "ellipsis", ...rootProps, children: text } as never,
  })

  // The tooltip only mounts while the text is cut: a long list or table of cells would
  // otherwise hold a tooltip root for every one of them
  if (expandable || tooltip === false || !overflowing) return element

  return (
    <Tooltip>
      <TooltipTrigger
        render={element}
        // Mouse users can still select and copy the text; touch keeps the long press
        className={selectable ? "pointer-fine:select-text" : undefined}
      />
      <TooltipContent
        {...tooltipProps}
        className={cn(
          "max-w-[min(24rem,calc(100vw-2rem))] whitespace-pre-wrap [overflow-wrap:anywhere]",
          tooltipProps?.className
        )}
      >
        {tooltip ?? children}
      </TooltipContent>
    </Tooltip>
  )
}

export { Ellipsis }
