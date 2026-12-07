"use client"

import * as React from "react"
import { cn } from "cn"

import {
  buildLensMaps,
  clamp,
  CONVEX,
  createSpringLoop,
  LensFilter,
  lerp,
  lensProfile,
  spring,
  type LensMaps,
  type LensScale,
} from "@/components/ui/liquid-lens"
import {
  useLiquidGl,
  useLiquidRenderer,
  type LiquidGlOptics,
} from "@/components/ui/liquid-gl"

interface ItemRect {
  x: number
  y: number
  width: number
  height: number
}

const REST_RATIO = 0.14
const PRESS_RATIO = 1.0
const STRETCH_MAX = 0.18
const STRETCH_SPEED = 2400
const SPECULAR_OPACITY = 0.52
const SPECULAR_SATURATION = 4.2
const COLOURED_RIM_OPACITY = 0.65

interface DragItem {
  el: HTMLElement
  value: string
  pos: number
  size: number
}

export interface LiquidIndicatorOptions {
  /** Prefix of the rendered `data-slot`s: `<slot>-indicator`, `<slot>-liquid-droplet`. */
  slot: string
  /**
   * Selector of the items inside the list; the selected one carries
   * `data-active`. The list must be their offset parent.
   */
  item: string
  /** Attribute of an item holding its value. */
  valueAttribute: string
  /** Value of the selected item; `null` / `undefined` with no `data-active` item hides the pill. */
  activeValue: unknown
  /** Called when the pill is dragged onto another item. */
  onSelect: (value: string, element: HTMLElement) => void
  /**
   * `move` selects every item the pill passes (tabs); `release` only the one it
   * is dropped on (links, where selecting means navigating).
   * @default "move"
   */
  selectOn?: "move" | "release"
  /** @default true */
  horizontal?: boolean
  /** Underline instead of a pill; never refracts or drags. */
  line?: boolean
  /** Animate at all. */
  motion: boolean
  /** Refracting droplet while pressing, dragging or gliding (glass lists only). */
  lens: boolean
  /** Dragging the pill moves the selection. */
  scrub: boolean
  /** How far the droplet swells past the pill, in px. */
  swell: { padX: number; padY: number }
  /** Repaints when the layout variant changes. */
  layoutKey?: unknown
  dispersion?: number
  refraction?: number
  curvature?: number
  /**
   * Draw the droplet with the WebGL2 renderer (every engine; the SVG lens
   * without WebGL2). `false` keeps the SVG lens.
   * @default true
   */
  webgl?: boolean
}

/**
 * The sliding selection pill shared by `Tabs` and `AppBar`: a resting capsule
 * that glides between items on springs and turns into a refracting liquid
 * droplet while pressed or dragged.
 *
 * Put `listRef` and `pointerHandlers` on the list (`relative isolate`), then
 * render `indicator` before the items and `droplet` after them; items sit at
 * `z-10`. The list must not be a Backdrop Root (no `backdrop-filter`, `filter`,
 * `mask` or opacity), or the droplet cannot sample what is behind it.
 */
export function useLiquidIndicator({
  slot,
  item,
  valueAttribute,
  activeValue,
  onSelect,
  selectOn = "move",
  horizontal = true,
  line = false,
  motion,
  lens,
  scrub,
  swell,
  layoutKey,
  dispersion = 0.18,
  refraction = 1,
  curvature = 0.18,
  webgl = true,
}: LiquidIndicatorOptions) {
  const filterId = `liquid-${slot}-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`

  const listRef = React.useRef<HTMLDivElement | null>(null)
  const indicatorRef = React.useRef<HTMLSpanElement | null>(null)
  const lineIndicatorRef = React.useRef<HTMLSpanElement | null>(null)
  const dropletRef = React.useRef<HTMLSpanElement | null>(null)
  const scaleRef = React.useRef<LensScale | null>(null)
  const initializedRef = React.useRef(false)
  const lastActiveValueRef = React.useRef<string | null>(null)
  const glideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const remeasureRafRef = React.useRef<number>(0)

  const [hasRect, setHasRect] = React.useState(false)
  const [mapSize, setMapSize] = React.useState<{ w: number; h: number } | null>(
    null
  )
  const [maps, setMaps] = React.useState<LensMaps | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)

  // WebGL2 droplet in every engine; lists not ported yet keep the SVG lens
  const renderer = useLiquidRenderer(webgl)
  const useGl = lens && renderer === "webgl"
  const [dropletNode, setDropletNode] = React.useState<HTMLSpanElement | null>(
    null
  )
  const [dropletCanvas, setDropletCanvas] =
    React.useState<HTMLCanvasElement | null>(null)
  const setDroplet = React.useCallback((node: HTMLSpanElement | null) => {
    dropletRef.current = node
    setDropletNode(node)
  }, [])

  const dragRef = React.useRef<{
    pointerId: number
    horizontal: boolean
    startClient: number
    startThumb: number
    thumbSize: number
    minPos: number
    maxPos: number
    moved: boolean
    pressedActive: boolean
    triggers: DragItem[]
    hovered?: DragItem
  } | null>(null)

  const engine = React.useRef({
    x: spring(320, 30),
    y: spring(320, 30),
    w: spring(320, 30),
    h: spring(320, 30),
    press: spring(600, 38),
    stretch: spring(420, 36),
  }).current

  const expandedMapW = mapSize ? mapSize.w + swell.padX * 2 : 0
  const expandedMapH = mapSize ? mapSize.h + swell.padY * 2 : 0
  const intensity =
    refraction > 4 ? refraction / 24 : Math.max(0.1, refraction)
  const minDim =
    expandedMapW > 0 && expandedMapH > 0
      ? Math.min(expandedMapW, expandedMapH)
      : 48
  const peak = 0.68 * minDim * intensity

  const metricsRef = React.useRef({
    motion,
    lens,
    horizontal,
    line,
    peak,
    padX: swell.padX,
    padY: swell.padY,
    activeValue,
  })
  metricsRef.current = {
    motion,
    lens,
    horizontal,
    line,
    peak,
    padX: swell.padX,
    padY: swell.padY,
    activeValue,
  }

  const paint = React.useCallback(() => {
    const m = metricsRef.current
    const { x, y, w, h, press, stretch } = engine

    if (m.line) {
      const lineEl = lineIndicatorRef.current
      if (lineEl) {
        if (m.horizontal) {
          lineEl.style.translate = `${x.value}px 0px`
          lineEl.style.width = `${w.value}px`
        } else {
          lineEl.style.translate = `0px ${y.value}px`
          lineEl.style.height = `${h.value}px`
        }
      }
      return
    }

    if (!m.lens) {
      const indicator = indicatorRef.current
      if (indicator) {
        indicator.style.translate = `${x.value}px ${y.value}px`
        indicator.style.width = `${w.value}px`
        indicator.style.height = `${h.value}px`
        indicator.style.scale = "1"
        indicator.style.opacity = "1"
      }
      return
    }

    const p01 = clamp(press.value, 0, 1.35)
    const speed = m.horizontal ? Math.abs(x.velocity) : Math.abs(y.velocity)
    stretch.target = m.motion
      ? Math.min(speed / STRETCH_SPEED, STRETCH_MAX)
      : 0
    const s = m.motion ? clamp(stretch.value, 0, 0.22) : 0
    const stretchSX = m.horizontal ? 1 + s : 1 - s * 0.42
    const stretchSY = m.horizontal ? 1 - s * 0.42 : 1 + s

    const expW = w.value + m.padX * 2
    const expH = h.value + m.padY * 2
    const restScaleX = w.value / Math.max(1, expW)
    const restScaleY = h.value / Math.max(1, expH)

    const indicator = indicatorRef.current
    if (indicator) {
      const indScaleX = m.motion
        ? lerp(1, expW / Math.max(1, w.value), press.value) * stretchSX
        : 1
      const indScaleY = m.motion
        ? lerp(1, expH / Math.max(1, h.value), press.value) * stretchSY
        : 1
      indicator.style.translate = `${x.value}px ${y.value}px`
      indicator.style.width = `${w.value}px`
      indicator.style.height = `${h.value}px`
      indicator.style.scale = `${indScaleX} ${indScaleY}`
      // Keep the solid resting pill clearly visible while gliding on direct click (p01 <= 0.42),
      // and dissolve smoothly into the crystal refraction droplet when holding/dragging (p01 -> 1).
      const indicatorFade = clamp((p01 - 0.42) / 0.48, 0, 1)
      indicator.style.opacity = m.motion ? `${1 - indicatorFade}` : "1"
    }

    const droplet = dropletRef.current
    if (droplet) {
      const swellScaleX = m.motion
        ? lerp(restScaleX, 1, press.value)
        : restScaleX
      const swellScaleY = m.motion
        ? lerp(restScaleY, 1, press.value)
        : restScaleY
      droplet.style.translate = `${x.value - m.padX}px ${y.value - m.padY}px`
      droplet.style.width = `${expW}px`
      droplet.style.height = `${expH}px`
      droplet.style.scale = `${swellScaleX * stretchSX} ${swellScaleY * stretchSY}`
      const dropOpacity = m.motion ? clamp(p01 * 1.35, 0, 1) : 0
      droplet.style.opacity = `${dropOpacity}`
      droplet.style.visibility =
        p01 < 0.005 && press.target === 0 ? "hidden" : "visible"
      const fillPct = (clamp(p01, 0, 1) * 100).toFixed(2)
      droplet.style.backgroundColor = `color-mix(in srgb, var(--liquid-droplet-fill) ${fillPct}%, transparent)`
    }

    if (m.motion) {
      scaleRef.current?.set(m.peak * lerp(REST_RATIO, PRESS_RATIO, p01))
    }

    const glView = glViewRef.current
    const glOptics = glOpticsRef.current
    if (glView && glOptics && droplet && m.motion) {
      if (p01 < 0.005 && press.target === 0) {
        glView.setLive(false)
      } else {
        glView.setLive(true)
        glView.setOptics({
          ...glOptics,
          peak: m.peak * lerp(REST_RATIO, PRESS_RATIO, p01),
        })
        glView.render()
      }
    }
  }, [engine])

  const paintRef = React.useRef(paint)
  paintRef.current = paint
  const loopRef = React.useRef<ReturnType<typeof createSpringLoop> | null>(null)
  loopRef.current ??= createSpringLoop(
    [engine.x, engine.y, engine.w, engine.h, engine.press, engine.stretch],
    () => paintRef.current()
  )
  const loop = loopRef.current

  React.useEffect(() => {
    loop.reduced = !motion
    paintRef.current()
  }, [
    motion,
    lens,
    horizontal,
    line,
    peak,
    swell.padX,
    swell.padY,
    loop,
  ])

  const mapRadius = expandedMapH > 0 ? expandedMapH / 2 : 24

  const glOptics = React.useMemo<LiquidGlOptics | null>(() => {
    if (!useGl || expandedMapW <= 0 || expandedMapH <= 0) return null
    const dim = Math.min(expandedMapW, expandedMapH)
    return {
      radius: mapRadius,
      bezel: 0.48 * (dim / 2),
      profile: lensProfile(CONVEX),
      curvature,
      peak: peak * REST_RATIO,
      blur: 0,
      rimFocus: 0,
      specularOpacity: SPECULAR_OPACITY,
      specularSaturation: SPECULAR_SATURATION,
      colouredRimOpacity: COLOURED_RIM_OPACITY,
      dispersion,
      saturation: 1,
      lightAngle: 0,
    }
  }, [curvature, dispersion, expandedMapH, expandedMapW, mapRadius, peak, useGl])
  const glOpticsRef = React.useRef(glOptics)
  glOpticsRef.current = glOptics
  const { view: glViewRef } = useLiquidGl(dropletCanvas, dropletNode, glOptics, {
    enabled: useGl,
    manual: true,
  })

  React.useEffect(() => {
    if (
      !lens ||
      expandedMapW <= 0 ||
      expandedMapH <= 0 ||
      renderer !== "svg"
    ) {
      setMaps(null)
      return
    }
    const dim = Math.min(expandedMapW, expandedMapH)
    const r = Math.min(mapRadius, expandedMapW / 2, expandedMapH / 2)
    setMaps(
      buildLensMaps({
        width: expandedMapW,
        height: expandedMapH,
        radius: r,
        bezel: 0.48 * (dim / 2),
        surface: CONVEX,
        curvature,
        lightAngle: 0,
        dpr: Math.min(window.devicePixelRatio || 1, 3),
      })
    )
  }, [
    curvature,
    expandedMapH,
    expandedMapW,
    lens,
    mapRadius,
    renderer,
  ])

  const triggerGlide = React.useCallback(() => {
    if (!metricsRef.current.lens) return
    // Subtle mid-flight liquid glass swell while keeping the sliding pill visibly gliding across
    loop.settle(engine.press, 0.42)
    if (glideTimerRef.current) clearTimeout(glideTimerRef.current)
    glideTimerRef.current = setTimeout(() => {
      glideTimerRef.current = null
      if (!dragRef.current?.moved && !dragRef.current?.pressedActive) {
        loop.settle(engine.press, 0)
      }
    }, 170)
  }, [engine, loop])

  const measureActive = React.useCallback(
    (instant = false) => {
      const container = listRef.current
      if (!container) return
      const activeEl = container.querySelector<HTMLElement>(
        `${item}[data-active]`
      )
      if (!activeEl) {
        // Nothing is selected: hide the pill, and let it reappear in place
        if (metricsRef.current.activeValue == null && initializedRef.current) {
          initializedRef.current = false
          setHasRect(false)
        }
        return
      }

      const next: ItemRect = {
        x: activeEl.offsetLeft,
        y: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
      }
      if (next.width === 0 || next.height === 0) return

      const nextValue = activeEl.getAttribute(valueAttribute) ?? null
      const prevX = engine.x.target
      const prevY = engine.y.target
      const movedSignificantly =
        Math.abs(next.x - prevX) > 2 || Math.abs(next.y - prevY) > 2

      lastActiveValueRef.current = nextValue

      setMapSize((prev) =>
        prev && prev.w === next.width && prev.h === next.height
          ? prev
          : { w: next.width, h: next.height }
      )

      if (instant || !initializedRef.current || !metricsRef.current.motion) {
        engine.x.value = engine.x.target = next.x
        engine.y.value = engine.y.target = next.y
        engine.w.value = engine.w.target = next.width
        engine.h.value = engine.h.target = next.height
        engine.x.velocity = 0
        engine.y.velocity = 0
        engine.w.velocity = 0
        engine.h.velocity = 0
        initializedRef.current = true
        paintRef.current()
      } else {
        loop.settle(engine.x, next.x)
        loop.settle(engine.y, next.y)
        loop.settle(engine.w, next.width)
        loop.settle(engine.h, next.height)

        if (movedSignificantly && !metricsRef.current.line) {
          triggerGlide()
        }
      }

      setHasRect(true)
    },
    [engine, item, loop, triggerGlide, valueAttribute]
  )

  React.useLayoutEffect(() => {
    if (!isDragging) {
      measureActive(!initializedRef.current)
    }
  }, [activeValue, isDragging, measureActive])

  React.useLayoutEffect(() => {
    if (hasRect) {
      paintRef.current()
    }
  }, [hasRect, layoutKey])

  React.useEffect(() => {
    const container = listRef.current
    if (!container) return

    const ro = new ResizeObserver(() => {
      if (dragRef.current?.moved) return
      const activeEl = container.querySelector<HTMLElement>(
        `${item}[data-active]`
      )
      const currentVal = activeEl?.getAttribute(valueAttribute) ?? null
      const tabChanged = currentVal !== lastActiveValueRef.current
      const isInFlight =
        Math.abs(engine.x.value - engine.x.target) > 0.5 ||
        Math.abs(engine.y.value - engine.y.target) > 0.5 ||
        Math.abs(engine.w.value - engine.w.target) > 0.5 ||
        Math.abs(engine.h.value - engine.h.target) > 0.5
      measureActive(!tabChanged && !isInFlight)
    })
    ro.observe(container)

    const mo = new MutationObserver(() => {
      if (!dragRef.current?.moved) {
        measureActive(false)
        // Re-measure on the next frame once sibling TabPanels finish hiding/showing
        cancelAnimationFrame(remeasureRafRef.current)
        remeasureRafRef.current = requestAnimationFrame(() => {
          if (!dragRef.current?.moved) {
            measureActive(false)
          }
        })
      }
    })
    mo.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-active"],
    })

    // Switching between ltr and rtl moves the items without resizing the list
    const dirObserver = new MutationObserver(() => measureActive(true))
    const dirOptions = { attributes: true, attributeFilter: ["dir"] }
    dirObserver.observe(document.documentElement, dirOptions)
    const dirRoot = container.closest("[dir]")
    if (dirRoot) dirObserver.observe(dirRoot, dirOptions)

    return () => {
      ro.disconnect()
      mo.disconnect()
      dirObserver.disconnect()
      cancelAnimationFrame(remeasureRafRef.current)
      loop.stop()
      if (glideTimerRef.current) clearTimeout(glideTimerRef.current)
    }
  }, [engine, item, loop, measureActive, valueAttribute])

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!scrub || e.button !== 0) return

    const container = listRef.current
    if (!container) return

    const targetEl = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      item
    )
    if (
      targetEl &&
      (targetEl.hasAttribute("disabled") ||
        targetEl.hasAttribute("data-disabled"))
    ) {
      return
    }

    const triggerEls = Array.from(
      container.querySelectorAll<HTMLElement>(
        `${item}:not([disabled]):not([data-disabled])`
      )
    )
    if (triggerEls.length < 2) return

    // By position, not DOM order: right-to-left rows run the other way
    const triggers = triggerEls
      .map((el) => ({
        el,
        value: el.getAttribute(valueAttribute) ?? "",
        pos: horizontal ? el.offsetLeft : el.offsetTop,
        size: horizontal ? el.offsetWidth : el.offsetHeight,
      }))
      .sort((a, b) => a.pos - b.pos)

    const activeEl = container.querySelector<HTMLElement>(
      `${item}[data-active]`
    )
    const anchorEl = activeEl ?? targetEl
    if (!anchorEl) return

    const first = triggers[0]
    const last = triggers[triggers.length - 1]
    const thumbSize = horizontal ? anchorEl.offsetWidth : anchorEl.offsetHeight
    const pressedActive = Boolean(activeEl && targetEl === activeEl)

    if (pressedActive && lens) {
      if (glideTimerRef.current) {
        clearTimeout(glideTimerRef.current)
        glideTimerRef.current = null
      }
      loop.settle(engine.press, 1)
    }

    dragRef.current = {
      pointerId: e.pointerId,
      horizontal,
      startClient: horizontal ? e.clientX : e.clientY,
      startThumb: horizontal ? anchorEl.offsetLeft : anchorEl.offsetTop,
      thumbSize,
      minPos: first.pos,
      maxPos: last.pos + last.size - thumbSize,
      moved: false,
      pressedActive,
      triggers,
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return

    const delta =
      (drag.horizontal ? e.clientX : e.clientY) - drag.startClient
    if (!drag.moved && Math.abs(delta) > 4) {
      drag.moved = true
      setIsDragging(true)
      if (glideTimerRef.current) {
        clearTimeout(glideTimerRef.current)
        glideTimerRef.current = null
      }
      if (lens) {
        loop.settle(engine.press, 1)
      }
      listRef.current?.setPointerCapture?.(e.pointerId)
    }

    if (!drag.moved) return

    const clampedPos = Math.max(
      drag.minPos - 6,
      Math.min(drag.maxPos + 6, drag.startThumb + delta)
    )
    const dropletCenter = clampedPos + drag.thumbSize / 2

    let hovered = drag.triggers[0]
    let bestDist = Infinity
    for (const t of drag.triggers) {
      const center = t.pos + t.size / 2
      const dist = Math.abs(dropletCenter - center)
      if (dist < bestDist) {
        bestDist = dist
        hovered = t
      }
    }

    if (drag.horizontal) {
      loop.settle(engine.x, clampedPos)
      loop.settle(engine.w, hovered.size)
      setMapSize((prev) =>
        prev && prev.w === hovered.size
          ? prev
          : prev
            ? { w: hovered.size, h: prev.h }
            : null
      )
    } else {
      loop.settle(engine.y, clampedPos)
      loop.settle(engine.h, hovered.size)
      setMapSize((prev) =>
        prev && prev.h === hovered.size
          ? prev
          : prev
            ? { w: prev.w, h: hovered.size }
            : null
      )
    }

    drag.hovered = hovered
    if (
      selectOn === "move" &&
      hovered.value &&
      hovered.value !== String(activeValue ?? "")
    ) {
      onSelect(hovered.value, hovered.el)
    }
  }

  const finishDrag = (pointerId: number, commit: boolean) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== pointerId) return

    const wasDragged = drag.moved
    const pressedActive = drag.pressedActive
    dragRef.current = null
    setIsDragging(false)

    if (wasDragged) {
      try {
        listRef.current?.releasePointerCapture?.(pointerId)
      } catch {
        // Ignore if capture was already released
      }
      const target = drag.hovered
      if (
        commit &&
        selectOn === "release" &&
        target?.value &&
        target.value !== String(activeValue ?? "")
      ) {
        onSelect(target.value, target.el)
      }
      requestAnimationFrame(() => measureActive(false))
      loop.settle(engine.press, 0)
    } else if (pressedActive && !glideTimerRef.current) {
      loop.settle(engine.press, 0)
    }
  }

  return {
    listRef,
    isDragging,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: React.PointerEvent<HTMLElement>) =>
        finishDrag(e.pointerId, true),
      onPointerCancel: (e: React.PointerEvent<HTMLElement>) =>
        finishDrag(e.pointerId, false),
    },
    indicator: !hasRect ? null : line ? (
      // Minimal underline
      <span
        ref={lineIndicatorRef}
        aria-hidden="true"
        data-slot={`${slot}-line-indicator`}
        className={cn(
          "pointer-events-none absolute z-10 rounded-full bg-(--liquid-blue) will-change-transform",
          horizontal ? "bottom-0 left-0 h-[2px]" : "top-0 end-0 w-[2px]"
        )}
      />
    ) : (
      // Unified Apple iOS 27 / macOS 27 resting selection pill at z-0 behind the labels
      // (from official Sketch `Tab Bars / Selection`: Light `rgba(120,120,128,0.16)`,
      // Dark `rgba(120,120,128,0.32)`), unaffected by the global glass tint.
      <span
        ref={indicatorRef}
        aria-hidden="true"
        data-slot={`${slot}-indicator`}
        className="pointer-events-none absolute top-0 left-0 z-0 rounded-full bg-[rgba(120,120,128,0.16)] will-change-transform dark:bg-[rgba(120,120,128,0.32)]"
      />
    ),
    droplet: (
      <>
        {lens && maps && expandedMapW > 0 && expandedMapH > 0 ? (
          <LensFilter
            id={filterId}
            maps={maps}
            width={expandedMapW}
            height={expandedMapH}
            scale={peak * REST_RATIO}
            blur={0}
            specularOpacity={SPECULAR_OPACITY}
            specularSaturation={SPECULAR_SATURATION}
            colouredRimOpacity={COLOURED_RIM_OPACITY}
            dispersion={dispersion}
            scaleRef={scaleRef}
          />
        ) : null}

        {/* Pre-expanded CONVEX crystal droplet above icons / labels (z-20, glass only) */}
        {lens && hasRect ? (
          <span
            ref={setDroplet}
            aria-hidden="true"
            data-slot={`${slot}-liquid-droplet`}
            className="pointer-events-none absolute top-0 left-0 z-20 overflow-hidden will-change-transform [--liquid-droplet-fill:rgba(255,255,255,0.16)] dark:[--liquid-droplet-fill:rgba(255,255,255,0.10)]"
            style={{
              borderRadius: "9999px",
              opacity: 0,
              visibility: "hidden",
              boxShadow:
                "0 10px 28px -4px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.12), inset 0 1px 1.5px rgba(255,255,255,0.55), inset 0 -1px 1.5px rgba(255,255,255,0.28)",
              ...(maps
                ? {
                    backdropFilter: `url(#${filterId})`,
                    WebkitBackdropFilter: `url(#${filterId})`,
                  }
                : null),
            }}
          >
            {useGl ? (
              <>
                {/* WebGL2 droplet: the bent page, then the fill and rim above it */}
                <canvas
                  ref={setDropletCanvas}
                  data-liquid-gl=""
                  className="absolute inset-0 size-full rounded-[inherit]"
                />
                <span
                  data-liquid-gl=""
                  className="absolute inset-0 rounded-[inherit] [background:inherit] [box-shadow:inherit]"
                />
              </>
            ) : null}
          </span>
        ) : null}
      </>
    ),
  }
}
