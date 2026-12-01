"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  LiquidGlassConfig,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  buildLensMaps,
  clamp,
  CONVEX,
  createSpringLoop,
  LensFilter,
  lerp,
  spring,
  supportsRefraction,
  type LensMaps,
  type LensScale,
} from "@/components/ui/liquid-lens"
import {
  LiquidSurfaceBackdrop,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"

type TabValue = TabsPrimitive.Tab.Value

interface TabsContextValue {
  orientation: "horizontal" | "vertical"
  activeValue: TabValue | undefined
  selectValue: (value: TabValue) => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  ...props
}: TabsPrimitive.Root.Props) {
  const isControlled = value !== undefined
  const [uncontrolledValue, setUncontrolledValue] = React.useState<
    TabValue | undefined
  >(defaultValue)
  const activeValue = isControlled ? value : uncontrolledValue

  const handleValueChange: NonNullable<
    TabsPrimitive.Root.Props["onValueChange"]
  > = React.useCallback(
    (nextValue, eventDetails) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue, eventDetails)
    },
    [isControlled, onValueChange]
  )

  const selectValue = React.useCallback(
    (nextValue: TabValue) => {
      if (nextValue === activeValue) return
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue, {
        reason: "none",
        event: new Event("change"),
        cancel: () => {},
        allowPropagation: () => {},
        isCanceled: false,
        isPropagationAllowed: false,
        trigger: undefined,
      } as Parameters<NonNullable<TabsPrimitive.Root.Props["onValueChange"]>>[1])
    },
    [activeValue, isControlled, onValueChange]
  )

  const ctx = React.useMemo<TabsContextValue>(
    () => ({
      orientation: orientation ?? "horizontal",
      activeValue,
      selectValue,
    }),
    [orientation, activeValue, selectValue]
  )

  return (
    <TabsContext.Provider value={ctx}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-orientation={orientation}
        orientation={orientation}
        {...(activeValue !== undefined ? { value: activeValue } : {})}
        onValueChange={handleValueChange}
        className={cn(
          "group/tabs flex gap-3 data-horizontal:flex-col",
          className
        )}
        {...props}
      />
    </TabsContext.Provider>
  )
}

const tabsListVariants = cva(
  [
    // `isolate` keeps the pill / label / droplet z-layers inside the list so they
    // never paint over the host page's sticky headers or popovers; `shrink-0`
    // prevents sibling vertical tab panels from squishing the tab list during transitions
    "group/tabs-list relative isolate inline-flex w-fit shrink-0 items-center justify-center select-none",
    "group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col group-data-vertical/tabs:items-stretch",
  ].join(" "),
  {
    variants: {
      variant: {
        // Apple 27 Segmented Control (`glass={false}`): exact same geometry, padding,
        // radius, shadow and typography as `glass`, differing only in its opaque solid surface
        default: [
          "rounded-full p-1 text-neutral-800/75 dark:text-white/75",
          "bg-white dark:bg-[#1c1c1e]",
          "shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-0.5px_0_rgba(255,255,255,0.5)]",
          "dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.48),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]",
          "group-data-horizontal/tabs:min-h-12 md:group-data-horizontal/tabs:min-h-10",
          "group-data-vertical/tabs:rounded-[24px] group-data-vertical/tabs:p-1.5",
        ].join(" "),

        // Floating Apple Liquid Glass Capsule Bar (`<TabsList glass>`; glass fill/blur lives on
        // a sibling backdrop layer so TabsList does not create a Backdrop Root that traps
        // LiquidLens refraction)
        glass: [
          "rounded-full p-1 text-neutral-800/75 dark:text-white/75",
          "shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-0.5px_0_rgba(255,255,255,0.5)]",
          "dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.48),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]",
          "group-data-horizontal/tabs:min-h-12 md:group-data-horizontal/tabs:min-h-10",
          "group-data-vertical/tabs:rounded-[24px] group-data-vertical/tabs:p-1.5",
        ].join(" "),

        // Apple iOS 27 Floating Tab Bar (62px stacked icon+label) <-> iPad/macOS 27 (44px inline)
        "tab-bar": [
          "rounded-full p-1.5 text-neutral-800/75 dark:text-white/75",
          "shadow-[0_12px_34px_-8px_rgba(0,0,0,0.14),0_2px_8px_-2px_rgba(0,0,0,0.06),0_0_0_0.5px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-0.5px_0_rgba(255,255,255,0.55)]",
          "dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.52),0_0_0_0.5px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.08)]",
          "group-data-horizontal/tabs:h-[62px] md:p-1 md:group-data-horizontal/tabs:h-11",
          // Solid bar when `glass={false}` (the glass fill lives on the sibling backdrop)
          "not-data-glass:bg-white dark:not-data-glass:bg-[#1c1c1e]",
        ].join(" "),

        // Minimal borderless underline tabs
        line: [
          "gap-1 rounded-none border-b border-border/70 bg-transparent p-0 text-muted-foreground",
          "group-data-horizontal/tabs:h-10 md:group-data-horizontal/tabs:h-9",
          "group-data-vertical/tabs:border-r group-data-vertical/tabs:border-b-0",
        ].join(" "),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

type TabsListLayout = NonNullable<
  VariantProps<typeof tabsListVariants>["variant"]
>

export interface TabsListProps extends TabsPrimitive.List.Props {
  /**
   * Layout: `default` (Apple 27 Segmented Control), `tab-bar` (iOS 27
   * floating Tab Bar) or `line` (minimal underline).
   * @default "default"
   */
  variant?: Exclude<TabsListLayout, "glass">
  /**
   * Liquid Glass material. On `default` it renders the floating Liquid Glass
   * capsule tabs (`glass={false}`: the opaque Segmented Control); on `tab-bar`
   * a glass bar (`glass={false}`: an opaque bar); ignored on `line`. The
   * active indicator is the same either way.
   * @default true
   */
  glass?: boolean
  /**
   * Disables interactive drag-scrubbing and liquid lens refraction.
   */
  disableMotion?: boolean
  /**
   * Chromatic prism dispersion intensity on the floating liquid glass droplet
   * while pressing, dragging, or gliding across tabs (default `0.18`).
   */
  dispersion?: number
  /**
   * Optical Snell refraction intensity multiplier for the floating liquid glass droplet (default `1`).
   */
  refraction?: number
  /**
   * Spherical dome curvature across the droplet window (`0..1`, default `0.18`).
   */
  curvature?: number
}

interface TabRect {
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

function getSwellPad(
  variant: TabsListLayout,
  isMobile: boolean
): { padX: number; padY: number } {
  if (variant === "tab-bar") {
    return isMobile ? { padX: 12, padY: 12 } : { padX: 12, padY: 10 }
  }
  return { padX: 11, padY: 9 }
}

function TabsList(props: React.ComponentProps<typeof TabsListImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
      disableMotion={props.disableMotion}
    >
      <TabsListImpl {...props} />
    </LiquidGlassConfig>
  )
}

function TabsListImpl({
  className,
  variant = "default",
  glass: glassProp,
  disableMotion: disableMotionProp,
  dispersion = 0.18,
  refraction = 1,
  curvature = 0.18,
  children,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: TabsListProps) {
  const ctx = React.useContext(TabsContext)
  const isMobile = useIsMobile()
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)
  const isMotionEnabled = !reduceMotion

  const publicVariant = variant ?? "default"
  const glass = useInheritedGlass(glassProp)
  // Internal layout: glass segmented tabs use the floating capsule layout
  const resolvedVariant: TabsListLayout =
    publicVariant === "default" && glass ? "glass" : publicVariant
  const isHorizontal = (ctx?.orientation ?? "horizontal") === "horizontal"
  const isLine = resolvedVariant === "line"
  const isGlassSurface =
    resolvedVariant === "glass" || (resolvedVariant === "tab-bar" && glass)
  const useLensDroplet = isMotionEnabled && !isLine && isGlassSurface
  const canScrub = isMotionEnabled && !isLine
  const filterId = `apple-tabs-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`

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

  const dragRef = React.useRef<{
    pointerId: number
    isHorizontal: boolean
    startClient: number
    startThumb: number
    thumbSize: number
    minPos: number
    maxPos: number
    moved: boolean
    pressedActive: boolean
    triggers: {
      el: HTMLElement
      value: string
      pos: number
      size: number
    }[]
  } | null>(null)

  const engine = React.useRef({
    x: spring(320, 30),
    y: spring(320, 30),
    w: spring(320, 30),
    h: spring(320, 30),
    press: spring(600, 38),
    stretch: spring(420, 36),
  }).current

  const swellPad = getSwellPad(resolvedVariant, isMobile)
  const expandedMapW = mapSize ? mapSize.w + swellPad.padX * 2 : 0
  const expandedMapH = mapSize ? mapSize.h + swellPad.padY * 2 : 0
  const intensity =
    refraction > 4 ? refraction / 24 : Math.max(0.1, refraction)
  const minDim =
    expandedMapW > 0 && expandedMapH > 0
      ? Math.min(expandedMapW, expandedMapH)
      : 48
  const peak = 0.68 * minDim * intensity

  const metricsRef = React.useRef({
    isMotionEnabled,
    useLensDroplet,
    isHorizontal,
    isLine,
    peak,
    padX: swellPad.padX,
    padY: swellPad.padY,
  })
  metricsRef.current = {
    isMotionEnabled,
    useLensDroplet,
    isHorizontal,
    isLine,
    peak,
    padX: swellPad.padX,
    padY: swellPad.padY,
  }

  const paint = React.useCallback(() => {
    const m = metricsRef.current
    const { x, y, w, h, press, stretch } = engine

    if (m.isLine) {
      const lineEl = lineIndicatorRef.current
      if (lineEl) {
        if (m.isHorizontal) {
          lineEl.style.translate = `${x.value}px 0px`
          lineEl.style.width = `${w.value}px`
        } else {
          lineEl.style.translate = `0px ${y.value}px`
          lineEl.style.height = `${h.value}px`
        }
      }
      return
    }

    if (!m.useLensDroplet) {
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
    const speed = m.isHorizontal ? Math.abs(x.velocity) : Math.abs(y.velocity)
    stretch.target = m.isMotionEnabled
      ? Math.min(speed / STRETCH_SPEED, STRETCH_MAX)
      : 0
    const s = m.isMotionEnabled ? clamp(stretch.value, 0, 0.22) : 0
    const stretchSX = m.isHorizontal ? 1 + s : 1 - s * 0.42
    const stretchSY = m.isHorizontal ? 1 - s * 0.42 : 1 + s

    const expW = w.value + m.padX * 2
    const expH = h.value + m.padY * 2
    const restScaleX = w.value / Math.max(1, expW)
    const restScaleY = h.value / Math.max(1, expH)

    const indicator = indicatorRef.current
    if (indicator) {
      const indScaleX = m.isMotionEnabled
        ? lerp(1, expW / Math.max(1, w.value), press.value) * stretchSX
        : 1
      const indScaleY = m.isMotionEnabled
        ? lerp(1, expH / Math.max(1, h.value), press.value) * stretchSY
        : 1
      indicator.style.translate = `${x.value}px ${y.value}px`
      indicator.style.width = `${w.value}px`
      indicator.style.height = `${h.value}px`
      indicator.style.scale = `${indScaleX} ${indScaleY}`
      // Keep the solid resting pill clearly visible while gliding on direct click (p01 <= 0.42),
      // and dissolve smoothly into the crystal refraction droplet when holding/dragging (p01 -> 1).
      const indicatorFade = clamp((p01 - 0.42) / 0.48, 0, 1)
      indicator.style.opacity = m.isMotionEnabled ? `${1 - indicatorFade}` : "1"
    }

    const droplet = dropletRef.current
    if (droplet) {
      const swellScaleX = m.isMotionEnabled
        ? lerp(restScaleX, 1, press.value)
        : restScaleX
      const swellScaleY = m.isMotionEnabled
        ? lerp(restScaleY, 1, press.value)
        : restScaleY
      droplet.style.translate = `${x.value - m.padX}px ${y.value - m.padY}px`
      droplet.style.width = `${expW}px`
      droplet.style.height = `${expH}px`
      droplet.style.scale = `${swellScaleX * stretchSX} ${swellScaleY * stretchSY}`
      const dropOpacity = m.isMotionEnabled ? clamp(p01 * 1.35, 0, 1) : 0
      droplet.style.opacity = `${dropOpacity}`
      droplet.style.visibility =
        p01 < 0.005 && press.target === 0 ? "hidden" : "visible"
      const fillPct = (clamp(p01, 0, 1) * 100).toFixed(2)
      droplet.style.backgroundColor = `color-mix(in srgb, var(--tabs-droplet-fill) ${fillPct}%, transparent)`
    }

    if (m.isMotionEnabled) {
      scaleRef.current?.set(m.peak * lerp(REST_RATIO, PRESS_RATIO, p01))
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
    loop.reduced = !isMotionEnabled
    paintRef.current()
  }, [
    isMotionEnabled,
    useLensDroplet,
    isHorizontal,
    isLine,
    peak,
    swellPad.padX,
    swellPad.padY,
    loop,
  ])

  const mapRadius = expandedMapH > 0 ? expandedMapH / 2 : 24

  React.useEffect(() => {
    if (
      !useLensDroplet ||
      expandedMapW <= 0 ||
      expandedMapH <= 0 ||
      !supportsRefraction()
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
    useLensDroplet,
    mapRadius,
  ])

  const triggerGlide = React.useCallback(() => {
    if (!metricsRef.current.useLensDroplet) return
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
        '[data-slot="tabs-trigger"][data-active]'
      )
      if (!activeEl) return

      const next: TabRect = {
        x: activeEl.offsetLeft,
        y: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
      }
      if (next.width === 0 || next.height === 0) return

      const nextValue = activeEl.getAttribute("data-tab-value") ?? null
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

      if (instant || !initializedRef.current || !metricsRef.current.isMotionEnabled) {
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

        if (movedSignificantly && !metricsRef.current.isLine) {
          triggerGlide()
        }
      }

      setHasRect(true)
    },
    [engine, loop, triggerGlide]
  )

  React.useLayoutEffect(() => {
    if (!isDragging) {
      measureActive(!initializedRef.current)
    }
  }, [ctx?.activeValue, isDragging, measureActive])

  React.useLayoutEffect(() => {
    if (hasRect) {
      paintRef.current()
    }
  }, [hasRect, resolvedVariant, isMobile])

  React.useEffect(() => {
    const container = listRef.current
    if (!container) return

    const ro = new ResizeObserver(() => {
      if (dragRef.current?.moved) return
      const activeEl = container.querySelector<HTMLElement>(
        '[data-slot="tabs-trigger"][data-active]'
      )
      const currentVal = activeEl?.getAttribute("data-tab-value") ?? null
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

    return () => {
      ro.disconnect()
      mo.disconnect()
      cancelAnimationFrame(remeasureRafRef.current)
      loop.stop()
      if (glideTimerRef.current) clearTimeout(glideTimerRef.current)
    }
  }, [engine, loop, measureActive])

  const handlePointerDown: NonNullable<
    TabsPrimitive.List.Props["onPointerDown"]
  > = (e) => {
    onPointerDown?.(e)
    if (!canScrub || e.button !== 0) return

    const container = listRef.current
    if (!container) return

    const targetEl = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-slot="tabs-trigger"]'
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
        '[data-slot="tabs-trigger"]:not([disabled]):not([data-disabled])'
      )
    )
    if (triggerEls.length < 2) return

    const triggers = triggerEls.map((el) => ({
      el,
      value: el.getAttribute("data-tab-value") ?? "",
      pos: isHorizontal ? el.offsetLeft : el.offsetTop,
      size: isHorizontal ? el.offsetWidth : el.offsetHeight,
    }))

    const activeEl = container.querySelector<HTMLElement>(
      '[data-slot="tabs-trigger"][data-active]'
    )
    const anchorEl = activeEl ?? targetEl
    if (!anchorEl) return

    const first = triggers[0]
    const last = triggers[triggers.length - 1]
    const thumbSize = isHorizontal ? anchorEl.offsetWidth : anchorEl.offsetHeight
    const pressedActive = Boolean(activeEl && targetEl === activeEl)

    if (pressedActive && useLensDroplet) {
      if (glideTimerRef.current) {
        clearTimeout(glideTimerRef.current)
        glideTimerRef.current = null
      }
      loop.settle(engine.press, 1)
    }

    dragRef.current = {
      pointerId: e.pointerId,
      isHorizontal,
      startClient: isHorizontal ? e.clientX : e.clientY,
      startThumb: isHorizontal ? anchorEl.offsetLeft : anchorEl.offsetTop,
      thumbSize,
      minPos: first.pos,
      maxPos: last.pos + last.size - thumbSize,
      moved: false,
      pressedActive,
      triggers,
    }
  }

  const handlePointerMove: NonNullable<
    TabsPrimitive.List.Props["onPointerMove"]
  > = (e) => {
    onPointerMove?.(e)
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return

    const delta =
      (drag.isHorizontal ? e.clientX : e.clientY) - drag.startClient
    if (!drag.moved && Math.abs(delta) > 4) {
      drag.moved = true
      setIsDragging(true)
      if (glideTimerRef.current) {
        clearTimeout(glideTimerRef.current)
        glideTimerRef.current = null
      }
      if (useLensDroplet) {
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

    if (drag.isHorizontal) {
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

    if (hovered.value && hovered.value !== String(ctx?.activeValue ?? "")) {
      ctx?.selectValue(hovered.value)
    }
  }

  const finishDrag = (pointerId: number) => {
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
      requestAnimationFrame(() => measureActive(false))
      loop.settle(engine.press, 0)
    } else if (pressedActive && !glideTimerRef.current) {
      loop.settle(engine.press, 0)
    }
  }

  const handlePointerUp: NonNullable<TabsPrimitive.List.Props["onPointerUp"]> =
    (e) => {
      onPointerUp?.(e)
      finishDrag(e.pointerId)
    }

  const handlePointerCancel: NonNullable<
    TabsPrimitive.List.Props["onPointerCancel"]
  > = (e) => {
    onPointerCancel?.(e)
    finishDrag(e.pointerId)
  }

  const pillRadiusClass = "rounded-full"

  // Unified Apple iOS 27 / macOS 27 resting selection pill (from official Sketch
  // `Tab Bars / Selection`: Light `rgba(120,120,128,0.16)`, Dark `rgba(120,120,128,0.32)`),
  // consistent across `default`, `glass` and `tab-bar` and unaffected by global glass tint.
  const restingThumbClass =
    "bg-[rgba(120,120,128,0.16)] dark:bg-[rgba(120,120,128,0.32)]"

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      data-variant={resolvedVariant}
      data-glass={isGlassSurface ? "true" : undefined}
      data-dragging={isDragging ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={cn(
        tabsListVariants({ variant: resolvedVariant }),
        canScrub && (isHorizontal ? "touch-pan-y" : "touch-pan-x"),
        className
      )}
      {...props}
    >
      {/* Control-height sibling glass backdrop so background edges survive for the droplet to refract */}
      {isGlassSurface ? (
        <LiquidSurfaceBackdrop
          size="small"
          data-slot="tabs-glass-backdrop"
          className="z-0"
        />
      ) : null}

      {/* Resting active pill at z-0 behind tab labels */}
      {hasRect && !isLine ? (
        <span
          ref={indicatorRef}
          aria-hidden="true"
          data-slot="tabs-indicator"
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-0 will-change-transform",
            pillRadiusClass,
            restingThumbClass
          )}
        />
      ) : null}

      {/* Minimal underline indicator for variant="line" */}
      {hasRect && isLine ? (
        <span
          ref={lineIndicatorRef}
          aria-hidden="true"
          data-slot="tabs-line-indicator"
          className={cn(
            "pointer-events-none absolute z-10 rounded-full bg-(--apple-blue) will-change-transform",
            isHorizontal
              ? "bottom-0 left-0 h-[2px]"
              : "top-0 right-0 w-[2px]"
          )}
        />
      ) : null}

      {children}

      {useLensDroplet && maps && expandedMapW > 0 && expandedMapH > 0 ? (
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

      {/* Scheme A: Pre-expanded CONVEX Crystal Droplet above icons/labels (z-20, glass mode only) */}
      {useLensDroplet && hasRect ? (
        <span
          ref={dropletRef}
          aria-hidden="true"
          data-slot="tabs-liquid-droplet"
          className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform [--tabs-droplet-fill:rgba(255,255,255,0.16)] dark:[--tabs-droplet-fill:rgba(255,255,255,0.10)]"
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
        />
      ) : null}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  value,
  ...props
}: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      data-tab-value={String(value ?? "")}
      value={value}
      className={cn(
        [
          "relative z-10 inline-flex flex-1 cursor-pointer items-center justify-center font-medium whitespace-nowrap outline-none select-none",
          "transition-colors duration-200 ease-out",
          "focus-visible:ring-3 focus-visible:ring-(--apple-blue)/40",
          "disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0",

          // Vertical orientation defaults
          "group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start",

          // Variant: default (Opaque Segmented Control — identical geometry & typography to glass)
          "group-data-[variant=default]/tabs-list:min-h-10 group-data-[variant=default]/tabs-list:gap-1.5 group-data-[variant=default]/tabs-list:rounded-full group-data-[variant=default]/tabs-list:px-4 group-data-[variant=default]/tabs-list:text-[15px] md:group-data-[variant=default]/tabs-list:min-h-8 md:group-data-[variant=default]/tabs-list:px-3.5 md:group-data-[variant=default]/tabs-list:text-[13.5px]",
          "group-data-[variant=default]/tabs-list:text-neutral-700 group-data-[variant=default]/tabs-list:hover:text-neutral-950 group-data-[variant=default]/tabs-list:data-active:font-semibold group-data-[variant=default]/tabs-list:data-active:text-neutral-950 dark:group-data-[variant=default]/tabs-list:text-white/75 dark:group-data-[variant=default]/tabs-list:hover:text-white dark:group-data-[variant=default]/tabs-list:data-active:text-white",
          "group-data-[variant=default]/tabs-list:[&_svg:not([class*='size-'])]:size-4",

          // Variant: glass (Floating Liquid Glass Capsule Tabs)
          "group-data-[variant=glass]/tabs-list:min-h-10 group-data-[variant=glass]/tabs-list:gap-1.5 group-data-[variant=glass]/tabs-list:rounded-full group-data-[variant=glass]/tabs-list:px-4 group-data-[variant=glass]/tabs-list:text-[15px] md:group-data-[variant=glass]/tabs-list:min-h-8 md:group-data-[variant=glass]/tabs-list:px-3.5 md:group-data-[variant=glass]/tabs-list:text-[13.5px]",
          "group-data-[variant=glass]/tabs-list:text-neutral-700 group-data-[variant=glass]/tabs-list:hover:text-neutral-950 group-data-[variant=glass]/tabs-list:data-active:font-semibold group-data-[variant=glass]/tabs-list:data-active:text-neutral-950 dark:group-data-[variant=glass]/tabs-list:text-white/75 dark:group-data-[variant=glass]/tabs-list:hover:text-white dark:group-data-[variant=glass]/tabs-list:data-active:text-white",
          "group-data-[variant=glass]/tabs-list:[&_svg:not([class*='size-'])]:size-4",

          // Variant: tab-bar (iOS 27 stacked icon+label <-> macOS/iPad 27 inline pill)
          "group-data-[variant=tab-bar]/tabs-list:h-full group-data-[variant=tab-bar]/tabs-list:min-w-[64px] group-data-[variant=tab-bar]/tabs-list:flex-col group-data-[variant=tab-bar]/tabs-list:gap-0.5 group-data-[variant=tab-bar]/tabs-list:rounded-full group-data-[variant=tab-bar]/tabs-list:px-3 group-data-[variant=tab-bar]/tabs-list:text-[11px] group-data-[variant=tab-bar]/tabs-list:leading-tight",
          "md:group-data-[variant=tab-bar]/tabs-list:min-w-0 md:group-data-[variant=tab-bar]/tabs-list:flex-row md:group-data-[variant=tab-bar]/tabs-list:gap-2 md:group-data-[variant=tab-bar]/tabs-list:px-4 md:group-data-[variant=tab-bar]/tabs-list:text-[13.5px]",
          "group-data-[variant=tab-bar]/tabs-list:text-neutral-600 group-data-[variant=tab-bar]/tabs-list:hover:text-neutral-950 group-data-[variant=tab-bar]/tabs-list:data-active:font-semibold group-data-[variant=tab-bar]/tabs-list:data-active:text-neutral-950 dark:group-data-[variant=tab-bar]/tabs-list:text-white/70 dark:group-data-[variant=tab-bar]/tabs-list:hover:text-white dark:group-data-[variant=tab-bar]/tabs-list:data-active:text-white",
          "group-data-[variant=tab-bar]/tabs-list:[&_svg:not([class*='size-'])]:size-5 md:group-data-[variant=tab-bar]/tabs-list:[&_svg:not([class*='size-'])]:size-4",

          // Variant: line (Minimal underline)
          "group-data-[variant=line]/tabs-list:h-full group-data-[variant=line]/tabs-list:gap-1.5 group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:px-3 group-data-[variant=line]/tabs-list:text-[15px] md:group-data-[variant=line]/tabs-list:text-[13.5px]",
          "group-data-[variant=line]/tabs-list:text-muted-foreground group-data-[variant=line]/tabs-list:hover:text-foreground group-data-[variant=line]/tabs-list:data-active:font-semibold group-data-[variant=line]/tabs-list:data-active:text-(--apple-blue)",
          "group-data-[variant=line]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
        ].join(" "),
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 text-sm outline-none data-[hidden]:hidden",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
