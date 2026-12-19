"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "cn"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import {
  DrawerPagesContext,
  type DrawerPageEntry,
  type DrawerPageHandle,
  type DrawerPagesContextValue,
} from "@/hooks/use-drawer-page"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import {
  LiquidGlassComponentConfig,
  LiquidGlassConfig,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
  useLiquidGlassPortalProps,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

export interface DrawerMessages {
  /** Leads from a menu or popover opened inside the drawer to the page before it. */
  back: string
}

const DRAWER_MESSAGES: Record<LiquidGlassLocale, DrawerMessages> = {
  en: { back: "Back" },
  "zh-CN": { back: "返回" },
  "zh-TW": { back: "返回" },
  ja: { back: "戻る" },
  ko: { back: "뒤로" },
  es: { back: "Atrás" },
  fr: { back: "Retour" },
  de: { back: "Zurück" },
  pt: { back: "Voltar" },
  ru: { back: "Назад" },
  it: { back: "Indietro" },
  ar: { back: "رجوع" },
}

type DrawerContextProps = {
  closeDrawer: () => void
  hasSnapPoints: boolean
  modal: DrawerPrimitive.Root.Props["modal"]
  /** Open pages (menus and popovers shown inside the drawer), first to last. */
  pagesRef: React.RefObject<Map<string, DrawerPageEntry>>
  resetEpoch: number
  showSwipeHandle: boolean
  swipeDirection: NonNullable<DrawerPrimitive.Root.Props["swipeDirection"]>
}

interface DrawerResizeController {
  enabled: boolean
  onHandlePointerDown: (event: React.PointerEvent<HTMLElement>) => void
  onHeaderPointerDown: (event: React.PointerEvent<HTMLElement>) => void
}

const DrawerResizeContext = React.createContext<DrawerResizeController | null>(
  null
)

const DrawerContext = React.createContext<DrawerContextProps | null>(null)

function useDrawer() {
  const context = React.useContext(DrawerContext)

  if (!context) {
    throw new Error("useDrawer must be used within a Drawer.")
  }

  return context
}

type DrawerRootProps = DrawerPrimitive.Root.Props & {
  showSwipeHandle?: boolean
}

function Drawer({
  locale,
  messages,
  ...props
}: DrawerRootProps & LiquidGlassTextProps<DrawerMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="drawer"
      locale={locale}
      messages={messages}
    >
      <DrawerRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function DrawerRoot({
  actionsRef,
  modal = true,
  showSwipeHandle = true,
  snapPoints,
  swipeDirection = "down",
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: DrawerRootProps) {
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0
  const pagesRef = React.useRef(new Map<string, DrawerPageEntry>())
  const internalActionsRef =
    React.useRef<DrawerPrimitive.Root.Actions | null>(null)
  const [resetEpoch, setResetEpoch] = React.useState(0)

  const mergedActionsRef = React.useMemo<
    React.RefObject<DrawerPrimitive.Root.Actions | null>
  >(
    () => ({
      get current() {
        return internalActionsRef.current
      },
      set current(value) {
        internalActionsRef.current = value
        if (actionsRef && "current" in actionsRef) {
          actionsRef.current = value
        }
      },
    }),
    [actionsRef]
  )

  const closeDrawer = React.useCallback(() => {
    internalActionsRef.current?.close()
  }, [])

  const contextValue = React.useMemo(
    () => ({
      closeDrawer,
      hasSnapPoints,
      modal,
      pagesRef,
      resetEpoch,
      showSwipeHandle,
      swipeDirection,
    }),
    [
      closeDrawer,
      hasSnapPoints,
      modal,
      resetEpoch,
      showSwipeHandle,
      swipeDirection,
    ]
  )

  const handleOpenChange: NonNullable<DrawerRootProps["onOpenChange"]> = (
    open,
    eventDetails
  ) => {
    const page = Array.from(pagesRef.current.values()).at(-1)
    if (
      !open &&
      page &&
      (eventDetails.reason === "escape-key" ||
        eventDetails.reason === "close-watcher")
    ) {
      // Escape and the Android back gesture leave the current page first
      eventDetails.cancel()
      if (eventDetails.isCanceled) {
        page.back()
        return
      }
    }
    onOpenChange?.(open, eventDetails)
  }

  return (
    <DrawerContext.Provider value={contextValue}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        actionsRef={mergedActionsRef}
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={swipeDirection}
        onOpenChange={handleOpenChange}
        onOpenChangeComplete={(open) => {
          // Once off screen, so the drawer does not change pages while it leaves
          if (!open) {
            for (const page of Array.from(pagesRef.current.values()).reverse()) {
              page.close()
            }
            setResetEpoch((epoch) => epoch + 1)
          }
          onOpenChangeComplete?.(open)
        }}
        {...props}
      />
    </DrawerContext.Provider>
  )
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({ ...props }: DrawerPrimitive.Portal.Props) {
  const portalProps = useLiquidGlassPortalProps()
  return <DrawerPrimitive.Portal {...portalProps} data-slot="drawer-portal" {...props} />
}

function DrawerClose({ ...props }: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  const reduceMotion = useLiquidReducedMotion()
  return (
    <DrawerPrimitive.Backdrop
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-0 z-50 min-h-dvh bg-black/[0.03] opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] select-none data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-snap-points:[--drawer-overlay-min-opacity:0.5] data-starting-style:opacity-0 data-swiping:duration-0 dark:bg-black/12 supports-[-webkit-touch-callout:none]:absolute",
        // As long as the popup's own fade
        reduceMotion && "duration-200 data-ending-style:duration-200",
        className
      )}
      {...props}
    />
  )
}

function DrawerSwipeHandle({
  className,
  onPointerDown,
  ...props
}: React.ComponentProps<"div">) {
  const resize = React.useContext(DrawerResizeContext)
  return (
    <div
      data-slot="drawer-swipe-handle"
      data-base-ui-swipe-ignore={resize?.enabled ? "y" : undefined}
      aria-hidden="true"
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (!event.defaultPrevented) {
          resize?.onHandlePointerDown(event)
        }
      }}
      className={cn(
        "relative z-10 flex shrink-0 cursor-grab transition-opacity duration-200 group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100",
        "group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-4 group-data-[swipe-axis=x]/drawer-popup:items-center",
        "group-data-[swipe-axis=y]/drawer-popup:h-4 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center",
        "group-data-[swipe-direction=down]/drawer-popup:items-end group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start group-data-[swipe-direction=right]/drawer-popup:justify-end group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start",
        resize?.enabled &&
          "touch-none before:absolute before:inset-x-0 before:-top-2 before:-bottom-2.5 before:content-['']",
        "after:block after:shrink-0 after:rounded-full after:bg-black/20 dark:after:bg-white/25",
        "group-data-[swipe-axis=x]/drawer-popup:after:h-10 group-data-[swipe-axis=x]/drawer-popup:after:w-[5px]",
        "group-data-[swipe-axis=y]/drawer-popup:after:h-[5px] group-data-[swipe-axis=y]/drawer-popup:after:w-9",
        "active:cursor-grabbing",
        className
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Height Lock & Manual Resize (bottom drawers without explicit snapPoints)   */
/* -------------------------------------------------------------------------- */

const DRAWER_MAX_HEIGHT_RATIO = 0.9
const DRAWER_OVERSHOOT_PAD = 48
const DRAWER_MIN_RESIZE_HEIGHT = 140
const DRAWER_RESIZE_SLOP = 4
const DRAWER_FLICK_UP_VELOCITY = -0.5
const DRAWER_FLICK_DOWN_VELOCITY = 0.6
const DRAWER_SETTLE_DURATION = 320
const DRAWER_DOUBLE_TAP_MS = 320
const DRAWER_DOUBLE_TAP_SLOP = 20
const DRAWER_INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, label, [role="button"], [role="menuitem"], [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

/** Evaluates `cubic-bezier(0.32, 0.72, 0, 1)` (iOS sheet spring-out curve). */
function easeDrawerSheet(t: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  const p1x = 0.32
  const p1y = 0.72
  const p2x = 0
  const p2y = 1
  const cx = 3 * p1x
  const bx = 3 * (p2x - p1x) - cx
  const ax = 1 - cx - bx
  const cy = 3 * p1y
  const by = 3 * (p2y - p1y) - cy
  const ay = 1 - cy - by

  let u = t
  for (let i = 0; i < 6; i++) {
    const x = ((ax * u + bx) * u + cx) * u - t
    if (Math.abs(x) < 1e-5) break
    const dx = (3 * ax * u + 2 * bx) * u + cx
    if (Math.abs(dx) < 1e-6) break
    u = Math.min(1, Math.max(0, u - x / dx))
  }
  return ((ay * u + by) * u + cy) * u
}

function getDrawerMaxHeight(popup: HTMLElement): number {
  const viewportHeight =
    popup.parentElement?.clientHeight || window.innerHeight
  return Math.round(viewportHeight * DRAWER_MAX_HEIGHT_RATIO)
}

function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (!ref) continue
      if (typeof ref === "function") ref(value)
      else (ref as React.MutableRefObject<T | null>).current = value
    }
  }
}

interface ResizeStage {
  maxHeight: number
  stageHeight: number
  minHeight: number
  handleHeight: number
}

interface ActiveDrag {
  pointerId: number
  target: HTMLElement
  isHandle: boolean
  startX: number
  startY: number
  startHeight: number
  started: boolean
  stage: ResizeStage | null
  visualHeight: number
  samples: Array<{ y: number; t: number }>
}

/**
 * Locks a bottom drawer to its measured first-screen height so page pushes or
 * filtering never shift the sheet vertically, while allowing the user to drag
 * the handle or header to resize freely (pure `translateY` during drag/settle
 * so the glass refraction texture is never rebuilt per frame).
 */
function useDrawerHeightResize({
  enabled,
  popupNode,
  popupRef,
  contentRef,
  overlayRef,
  reduceMotion,
  resetEpoch,
  onDismiss,
}: {
  enabled: boolean
  popupNode: HTMLDivElement | null
  popupRef: React.RefObject<HTMLDivElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
  overlayRef: React.RefObject<HTMLDivElement | null>
  reduceMotion: boolean
  resetEpoch: number
  onDismiss: () => void
}) {
  const [lockedHeight, setLockedHeight] = React.useState<number | null>(null)
  const initialHeightRef = React.useRef<number | null>(null)
  const lockedHeightRef = React.useRef<number | null>(null)
  const liveHeightRef = React.useRef<number | null>(null)
  const stageRef = React.useRef<ResizeStage | null>(null)
  const animFrameRef = React.useRef<number>(0)
  const dragRef = React.useRef<ActiveDrag | null>(null)
  const lastHandleTapRef = React.useRef<{
    t: number
    x: number
    y: number
  } | null>(null)
  const onDismissRef = React.useRef(onDismiss)
  const reduceMotionRef = React.useRef(reduceMotion)
  React.useEffect(() => {
    onDismissRef.current = onDismiss
    reduceMotionRef.current = reduceMotion
  })

  const cancelAnimation = React.useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = 0
    }
  }, [])

  const applyVisualHeight = React.useCallback(
    (visualHeight: number, stage: ResizeStage, updateOverlay: boolean) => {
      const popup = popupRef.current
      const content = contentRef.current
      if (!popup || !content) return
      liveHeightRef.current = visualHeight
      const offset = stage.stageHeight - visualHeight
      popup.style.setProperty("--drawer-resize-y", `${offset}px`)
      const contentVisibleHeight = Math.max(
        0,
        Math.max(stage.minHeight, visualHeight) - stage.handleHeight
      )
      content.style.flex = "none"
      content.style.height = `${contentVisibleHeight}px`

      if (updateOverlay) {
        const overlay = overlayRef.current
        if (overlay) {
          if (visualHeight < stage.minHeight) {
            const progress = Math.min(
              1,
              Math.max(
                0,
                (stage.minHeight - visualHeight) / Math.max(stage.minHeight, 1)
              )
            )
            overlay.setAttribute("data-swiping", "")
            overlay.style.setProperty("--drawer-swipe-progress", `${progress}`)
          } else {
            overlay.style.setProperty("--drawer-swipe-progress", "0")
          }
        }
      }
    },
    [contentRef, overlayRef, popupRef]
  )

  const enterStage = React.useCallback(
    (currentVisualHeight: number): ResizeStage | null => {
      const popup = popupRef.current
      const content = contentRef.current
      if (!popup || !content) return null
      if (stageRef.current) return stageRef.current

      const maxHeight = getDrawerMaxHeight(popup)
      const initial = initialHeightRef.current ?? Math.round(popup.offsetHeight)
      const minHeight = Math.min(initial, DRAWER_MIN_RESIZE_HEIGHT)
      const handleHeight = Math.max(0, popup.offsetHeight - content.offsetHeight)
      const stageHeight = maxHeight + DRAWER_OVERSHOOT_PAD
      const stage: ResizeStage = {
        maxHeight,
        stageHeight,
        minHeight,
        handleHeight,
      }
      stageRef.current = stage

      popup.setAttribute("data-resizing", "")
      popup.style.setProperty("--drawer-content-max-height", "none")
      popup.style.setProperty("--drawer-locked-height", `${stageHeight}px`)
      applyVisualHeight(currentVisualHeight, stage, false)
      return stage
    },
    [applyVisualHeight, contentRef, popupRef]
  )

  const commitHeight = React.useCallback(
    (targetHeight: number) => {
      cancelAnimation()
      const popup = popupRef.current
      const content = contentRef.current
      const overlay = overlayRef.current
      const rounded = Math.max(1, Math.round(targetHeight))

      if (overlay) {
        overlay.removeAttribute("data-swiping")
        overlay.style.removeProperty("--drawer-swipe-progress")
      }

      lockedHeightRef.current = rounded
      liveHeightRef.current = null
      stageRef.current = null

      if (popup && content) {
        popup.setAttribute("data-resizing", "")
        popup.style.removeProperty("--drawer-content-max-height")
        popup.style.setProperty("--drawer-locked-height", `${rounded}px`)
        popup.style.removeProperty("--drawer-resize-y")
        content.style.height = ""
        content.style.flex = ""
        void popup.offsetHeight
        popup.removeAttribute("data-resizing")
      }
      setLockedHeight(rounded)
    },
    [cancelAnimation, contentRef, overlayRef, popupRef]
  )

  const animateToHeight = React.useCallback(
    (targetHeight: number) => {
      cancelAnimation()
      const popup = popupRef.current
      if (!popup) return
      const roundedTarget = Math.max(1, Math.round(targetHeight))
      const fromHeight =
        liveHeightRef.current ??
        lockedHeightRef.current ??
        Math.round(popup.offsetHeight)

      if (
        reduceMotionRef.current ||
        Math.abs(roundedTarget - fromHeight) < 1
      ) {
        commitHeight(roundedTarget)
        return
      }

      const stage = enterStage(fromHeight)
      if (!stage) {
        commitHeight(roundedTarget)
        return
      }

      const overlay = overlayRef.current
      const startProgress = overlay
        ? Number.parseFloat(
            overlay.style.getPropertyValue("--drawer-swipe-progress") || "0"
          ) || 0
        : 0

      const startTime = performance.now()
      const step = (now: number) => {
        const progress = Math.min(
          1,
          (now - startTime) / DRAWER_SETTLE_DURATION
        )
        const eased = easeDrawerSheet(progress)
        const nextHeight = fromHeight + (roundedTarget - fromHeight) * eased
        applyVisualHeight(nextHeight, stage, false)
        if (overlay && startProgress > 0) {
          overlay.style.setProperty(
            "--drawer-swipe-progress",
            `${startProgress * (1 - eased)}`
          )
        }
        if (progress < 1) {
          animFrameRef.current = requestAnimationFrame(step)
        } else {
          animFrameRef.current = 0
          commitHeight(roundedTarget)
        }
      }
      animFrameRef.current = requestAnimationFrame(step)
    },
    [
      applyVisualHeight,
      cancelAnimation,
      commitHeight,
      enterStage,
      overlayRef,
      popupRef,
    ]
  )

  const dismissFromStage = React.useCallback(
    (visualHeight: number, stage: ResizeStage) => {
      cancelAnimation()
      const popup = popupRef.current
      const overlay = overlayRef.current
      stageRef.current = null
      liveHeightRef.current = null

      if (popup) {
        // Align staging box with `90dvh` (`maxHeight`) before re-enabling
        // transitions so Base UI's ending animation glides out from the exact
        // current visual position with zero jump.
        popup.setAttribute("data-resizing", "")
        popup.style.removeProperty("--drawer-content-max-height")
        popup.style.setProperty("--drawer-locked-height", `${stage.maxHeight}px`)
        popup.style.setProperty(
          "--drawer-resize-y",
          `${Math.max(0, stage.maxHeight - visualHeight)}px`
        )
        popup.setAttribute("data-swipe-dismiss", "")
        void popup.offsetHeight
        popup.removeAttribute("data-resizing")
      }
      if (overlay) {
        overlay.removeAttribute("data-swiping")
        overlay.setAttribute("data-swipe-dismiss", "")
      }
      onDismissRef.current()
    },
    [cancelAnimation, overlayRef, popupRef]
  )

  // Measure and lock the first-screen height once when the bottom drawer opens.
  React.useLayoutEffect(() => {
    const popup = popupNode
    const content = contentRef.current
    if (!enabled || !popup) {
      cancelAnimation()
      initialHeightRef.current = null
      lockedHeightRef.current = null
      liveHeightRef.current = null
      stageRef.current = null
      setLockedHeight(null)
      if (popup) {
        popup.removeAttribute("data-resizing")
        popup.style.removeProperty("--drawer-content-max-height")
        popup.style.removeProperty("--drawer-locked-height")
        popup.style.removeProperty("--drawer-resize-y")
      }
      if (content) {
        content.style.height = ""
        content.style.flex = ""
      }
      return
    }

    const lockInitial = () => {
      if (initialHeightRef.current !== null) return true
      if (popup.hidden) return false
      const measured = Math.round(popup.offsetHeight)
      if (measured <= 0) return false
      const maxH = getDrawerMaxHeight(popup)
      const clamped = maxH > 0 ? Math.min(measured, maxH) : measured
      initialHeightRef.current = clamped
      lockedHeightRef.current = clamped
      popup.style.setProperty("--drawer-locked-height", `${clamped}px`)
      setLockedHeight(clamped)
      return true
    }

    let observer: ResizeObserver | null = null
    if (!lockInitial() && typeof ResizeObserver === "function") {
      observer = new ResizeObserver(() => {
        if (lockInitial()) {
          observer?.disconnect()
          observer = null
        }
      })
      observer.observe(popup)
    }

    return () => {
      observer?.disconnect()
      cancelAnimation()
      dragRef.current = null
      initialHeightRef.current = null
      lockedHeightRef.current = null
      liveHeightRef.current = null
      stageRef.current = null
      setLockedHeight(null)
      popup.removeAttribute("data-resizing")
      popup.style.removeProperty("--drawer-content-max-height")
      popup.style.removeProperty("--drawer-locked-height")
      popup.style.removeProperty("--drawer-resize-y")
      if (content) {
        content.style.height = ""
        content.style.flex = ""
      }
    }
  }, [cancelAnimation, contentRef, enabled, popupNode, resetEpoch])

  const startResizePointer = React.useCallback(
    (event: React.PointerEvent<HTMLElement>, isHandle: boolean) => {
      if (!enabled) return
      if (event.button !== 0 && event.pointerType === "mouse") return
      const popup = popupRef.current
      if (
        !popup ||
        popup.hasAttribute("data-nested-drawer-open") ||
        popup.hasAttribute("data-ending-style")
      ) {
        return
      }
      if (
        !isHandle &&
        event.target instanceof Element &&
        event.target.closest(DRAWER_INTERACTIVE_SELECTOR)
      ) {
        return
      }

      // Interrupt any running settle animation and pick up from its live height.
      cancelAnimation()
      const currentHeight =
        liveHeightRef.current ??
        lockedHeightRef.current ??
        Math.round(popup.offsetHeight)
      if (currentHeight <= 0) return
      if (initialHeightRef.current === null) {
        const maxH = getDrawerMaxHeight(popup)
        initialHeightRef.current =
          maxH > 0 ? Math.min(currentHeight, maxH) : currentHeight
      }

      const target = event.currentTarget
      const drag: ActiveDrag = {
        pointerId: event.pointerId,
        target,
        isHandle,
        startX: event.clientX,
        startY: event.clientY,
        startHeight: currentHeight,
        started: false,
        stage: stageRef.current,
        visualHeight: currentHeight,
        samples: [{ y: event.clientY, t: event.timeStamp }],
      }
      dragRef.current = drag

      const onMove = (moveEvent: PointerEvent) => {
        const active = dragRef.current
        if (!active || moveEvent.pointerId !== active.pointerId) return
        const deltaY = moveEvent.clientY - active.startY
        const deltaX = moveEvent.clientX - active.startX

        if (!active.started) {
          if (Math.abs(deltaY) < DRAWER_RESIZE_SLOP) return
          if (!active.isHandle && Math.abs(deltaX) > Math.abs(deltaY)) {
            cleanup()
            return
          }
          active.started = true
          active.stage = enterStage(active.startHeight)
          if (!active.stage) {
            cleanup()
            return
          }
          try {
            active.target.setPointerCapture(active.pointerId)
          } catch {
            // Pointer capture can fail on synthetic events; window listeners still track.
          }
        }

        const stage = active.stage
        if (!stage) return
        if (moveEvent.cancelable) moveEvent.preventDefault()

        const rawHeight = active.startHeight - deltaY
        let visualHeight: number
        if (rawHeight > stage.maxHeight) {
          const overshoot = rawHeight - stage.maxHeight
          visualHeight =
            stage.maxHeight +
            Math.min(DRAWER_OVERSHOOT_PAD - 4, Math.sqrt(overshoot) * 2.5)
        } else if (rawHeight < 0) {
          visualHeight = 0
        } else {
          visualHeight = rawHeight
        }

        active.visualHeight = visualHeight
        active.samples.push({ y: moveEvent.clientY, t: moveEvent.timeStamp })
        const cutoff = moveEvent.timeStamp - 90
        while (active.samples.length > 2 && active.samples[0].t < cutoff) {
          active.samples.shift()
        }
        applyVisualHeight(visualHeight, stage, true)
      }

      const cleanup = () => {
        window.removeEventListener("pointermove", onMove)
        window.removeEventListener("pointerup", onEnd)
        window.removeEventListener("pointercancel", onEnd)
        const active = dragRef.current
        if (active) {
          try {
            if (active.target.hasPointerCapture(active.pointerId)) {
              active.target.releasePointerCapture(active.pointerId)
            }
          } catch {
            // Ignore
          }
        }
        dragRef.current = null
      }

      const onEnd = (endEvent: PointerEvent) => {
        const active = dragRef.current
        if (!active || endEvent.pointerId !== active.pointerId) return
        cleanup()

        if (!active.started) {
          // Double-tap / double-click on the handle toggles between initial height and 90dvh.
          if (active.isHandle && endEvent.type === "pointerup") {
            const now = performance.now()
            const prev = lastHandleTapRef.current
            if (
              prev &&
              now - prev.t <= DRAWER_DOUBLE_TAP_MS &&
              Math.hypot(endEvent.clientX - prev.x, endEvent.clientY - prev.y) <=
                DRAWER_DOUBLE_TAP_SLOP
            ) {
              lastHandleTapRef.current = null
              const popupEl = popupRef.current
              if (popupEl && initialHeightRef.current !== null) {
                const maxH = getDrawerMaxHeight(popupEl)
                const initH = Math.min(initialHeightRef.current, maxH)
                if (maxH - initH > 16) {
                  const next =
                    maxH - active.startHeight <= 16 ? initH : maxH
                  animateToHeight(next)
                }
              }
            } else {
              lastHandleTapRef.current = {
                t: now,
                x: endEvent.clientX,
                y: endEvent.clientY,
              }
            }
          } else if (stageRef.current) {
            // Interrupted a settle animation without dragging: finish settling cleanly.
            commitHeight(active.startHeight)
          }
          return
        }

        lastHandleTapRef.current = null
        const stage = active.stage
        if (!stage) return

        const deltaY = endEvent.clientY - active.startY
        const first = active.samples[0]
        const last = active.samples[active.samples.length - 1]
        const dt = last && first ? last.t - first.t : 0
        const velocityY = dt > 0 ? (last.y - first.y) / dt : 0
        const canceled = endEvent.type === "pointercancel"

        const shouldDismiss =
          !canceled &&
          (active.visualHeight < stage.minHeight - 28 ||
            active.visualHeight < stage.minHeight * 0.78 ||
            (velocityY > DRAWER_FLICK_DOWN_VELOCITY && deltaY > 48))

        if (shouldDismiss) {
          dismissFromStage(active.visualHeight, stage)
          return
        }

        if (
          !canceled &&
          velocityY < DRAWER_FLICK_UP_VELOCITY &&
          deltaY < -24
        ) {
          animateToHeight(stage.maxHeight)
          return
        }

        if (active.visualHeight > stage.maxHeight) {
          animateToHeight(stage.maxHeight)
          return
        }

        if (active.visualHeight < stage.minHeight) {
          animateToHeight(stage.minHeight)
          return
        }

        commitHeight(active.visualHeight)
      }

      window.addEventListener("pointermove", onMove, { passive: false })
      window.addEventListener("pointerup", onEnd)
      window.addEventListener("pointercancel", onEnd)
    },
    [
      animateToHeight,
      applyVisualHeight,
      cancelAnimation,
      commitHeight,
      dismissFromStage,
      enabled,
      enterStage,
      popupRef,
    ]
  )

  const controller = React.useMemo<DrawerResizeController>(
    () => ({
      enabled,
      onHandlePointerDown: (event) => startResizePointer(event, true),
      onHeaderPointerDown: (event) => startResizePointer(event, false),
    }),
    [enabled, startResizePointer]
  )

  return { lockedHeight, controller }
}

export interface DrawerContentProps extends DrawerPrimitive.Popup.Props {
  /**
   * Custom backdrop node (used internally by composite components like Dialog / Select).
   * When omitted, renders a default `<LiquidSurfaceBackdrop />` (opaque when `glass={false}`).
   */
  backdrop?: React.ReactNode
  /**
   * Apple 27 Liquid Glass surface. `false` renders the same surface opaque
   * (Tinted-end colors at 100% opacity, no refraction).
   * @default true
   */
  glass?: boolean
}

function DrawerContent(props: React.ComponentProps<typeof DrawerContentImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <DrawerContentImpl {...props} />
    </LiquidGlassConfig>
  )
}

function DrawerContentImpl({
  className,
  style,
  ref,
  children,
  backdrop,
  glass: glassProp,
  ...props
}: DrawerContentProps) {
  const glass = useInheritedGlass(glassProp)
  const reduceMotion = useLiquidReducedMotion()
  const {
    closeDrawer,
    hasSnapPoints,
    modal,
    resetEpoch,
    showSwipeHandle,
    swipeDirection,
  } = useDrawer()
  const swipeAxis =
    swipeDirection === "down" || swipeDirection === "up" ? "y" : "x"
  const canResize = swipeDirection === "down" && !hasSnapPoints

  const [popupNode, setPopupNode] = React.useState<HTMLDivElement | null>(null)
  const popupRef = React.useRef<HTMLDivElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const overlayRef = React.useRef<HTMLDivElement | null>(null)

  const { lockedHeight, controller: resizeController } = useDrawerHeightResize({
    enabled: canResize,
    popupNode,
    popupRef,
    contentRef,
    overlayRef,
    reduceMotion,
    resetEpoch,
    onDismiss: closeDrawer,
  })

  const mergedPopupRef = React.useMemo(
    () => mergeRefs(popupRef, setPopupNode, ref),
    [ref]
  )

  const popupStyle = React.useMemo<React.CSSProperties | undefined>(() => {
    if (lockedHeight === null) return style as React.CSSProperties | undefined
    return {
      ...((style as React.CSSProperties | undefined) ?? {}),
      ["--drawer-locked-height" as string]: `${lockedHeight}px`,
    }
  }, [lockedHeight, style])

  const resolvedBackdrop =
    backdrop !== undefined ? (
      backdrop
    ) : (
      <LiquidSurfaceBackdrop
        size="medium"
        radius={swipeAxis === "y" ? 32 : 28}
        bezel={24}
        openBottom={swipeDirection === "down"}
      />
    )

  return (
    <DrawerPortal data-slot="drawer-portal">
      {modal === true && (
        <DrawerOverlay
          ref={overlayRef}
          data-snap-points={hasSnapPoints ? "" : undefined}
        />
      )}
      <DrawerPrimitive.Viewport
        data-slot="drawer-viewport"
        data-modal={modal}
        className="pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto"
      >
        <DrawerPrimitive.Popup
          ref={mergedPopupRef}
          data-slot="drawer-popup"
          data-swipe-axis={swipeAxis}
          data-snap-points={hasSnapPoints ? "" : undefined}
          data-glass={glass ? "true" : "false"}
          style={popupStyle}
          className={cn(
            // Base
            "group/drawer-popup pointer-events-auto fixed isolate z-50 m-(--drawer-inset,0px) flex h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) min-h-0 w-(--drawer-content-width,auto) transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] flex-col text-sm ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform outline-none select-none [interpolate-size:allow-keywords]",
            // Apple 27 Liquid Glass surface (`glass={false}`: the same surface, opaque)
            [
                  "[--drawer-inset:0px] [--drawer-bleed-background:transparent]",
                  "border-0 bg-transparent text-neutral-900 dark:text-white",
                  "data-[swipe-direction=down]:rounded-t-[32px] data-[swipe-direction=down]:rounded-b-none",
                  "data-[swipe-direction=up]:rounded-b-[32px] data-[swipe-direction=up]:rounded-t-none",
                  "data-[swipe-direction=left]:rounded-r-[28px] data-[swipe-direction=left]:rounded-l-none",
                  "data-[swipe-direction=right]:rounded-l-[28px] data-[swipe-direction=right]:rounded-r-none",
                  "shadow-[0_-16px_48px_-12px_rgba(0,0,0,0.22),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
                  "dark:shadow-[0_-20px_56px_-12px_rgba(0,0,0,0.68),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
                  "after:hidden",
            ],
            // Nested
            "data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95",
            // Sizing: first screen fits content (up to 90dvh), then locks to `--drawer-locked-height`
            "[--drawer-content-height:var(--drawer-locked-height,var(--drawer-height,auto))] data-[swipe-axis=x]:[--drawer-content-width:82%] data-[swipe-axis=y]:[--drawer-content-max-height:90dvh] data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh] data-[swipe-axis=x]:sm:[--drawer-content-width:24rem]",
            // Stack
            "[--bleed:3rem] [--peek:1rem] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))] [--stack-step:0.05]",
            // Transitions
            reduceMotion
              ? [
                  "transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0",
                  // A drawer swiped away keeps following the finger
                  "data-ending-style:data-swipe-dismiss:transform-(--closed-transform) data-ending-style:data-swipe-dismiss:opacity-[0.9999] data-ending-style:data-swipe-dismiss:transition-[transform,opacity] data-ending-style:data-swipe-dismiss:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
                ]
              : [
                  "transition-[transform,height,opacity,filter] duration-450",
                  "data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[0.9999] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-nested-drawer-swiping:duration-0 data-ending-style:data-nested-drawer-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:transform-(--closed-transform) data-swiping:duration-0 data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
                ],
            "data-resizing:duration-0!",
            // Axis: y
            "data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height)",
            // Axis: x
            "data-[swipe-axis=x]:inset-y-0 data-[swipe-axis=x]:flex-row",
            // Direction: down
            "data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:[--closed-transform:translate3d(0,calc(100%+var(--drawer-inset,0px)+2px),0)] data-[swipe-direction=down]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--drawer-resize-y,0px)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]",
            // Direction: up
            "data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:[--closed-transform:translate3d(0,calc(-100%-var(--drawer-inset,0px)-2px),0)] data-[swipe-direction=up]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--stack-shrink)*var(--stack-height)))]",
            // Direction: left
            "data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:origin-left data-[swipe-direction=left]:[--closed-transform:translate3d(calc(-100%-var(--drawer-inset,0px)-2px),0,0)] data-[swipe-direction=left]:[--translate-x:calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)+(var(--stack-shrink)*100%))]",
            // Direction: right
            "data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:origin-right data-[swipe-direction=right]:[--closed-transform:translate3d(calc(100%+var(--drawer-inset,0px)+2px),0,0)] data-[swipe-direction=right]:[--translate-x:calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)-(var(--stack-shrink)*100%))]",
            className
          )}
          {...liquidOpaqueSurfaceProps(!glass)}
          {...props}
        >
          <DrawerResizeContext.Provider value={resizeController}>
            <LiquidOpaqueSurface enabled={!glass}>
              {resolvedBackdrop}
              {showSwipeHandle && <DrawerSwipeHandle />}
              <DrawerPages
                enabled={swipeDirection === "down"}
                contentRef={contentRef}
              >
                <OverGlass enabled={Boolean(resolvedBackdrop)} opaque={!glass}>
                  {children}
                </OverGlass>
              </DrawerPages>
            </LiquidOpaqueSurface>
          </DrawerResizeContext.Provider>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}
/* -------------------------------------------------------------------------- */
/* Pages                                                                      */
/* -------------------------------------------------------------------------- */

const PAGE_TIMING: KeyframeAnimationOptions = {
  duration: 380,
  easing: "cubic-bezier(0.32,0.72,0,1)",
}

/**
 * Moves the drawer from its previous height to the current one with `translate`
 * only. Animating `height` would rebuild the glass refraction on every frame.
 */
function animateDrawerHeight(popup: HTMLElement, from: number) {
  const delta = popup.offsetHeight - from
  if (!from || Math.abs(delta) < 1) return
  if (delta > 0) {
    popup.animate({ translate: [`0 ${delta}px`, "0 0"] }, PAGE_TIMING)
    return
  }
  // Shorter page: keep the height while it slides down, then drop the rest off screen
  // (without the popup's own `height` transition)
  popup.style.transitionProperty = "transform, opacity, filter"
  popup.style.height = `${from}px`
  const animation = popup.animate(
    { translate: ["0 0", `0 ${-delta}px`] },
    { ...PAGE_TIMING, fill: "forwards" }
  )
  const settle = () => {
    popup.style.height = ""
    void popup.offsetHeight
    popup.style.transitionProperty = ""
    animation.cancel()
  }
  animation.onfinish = settle
  return settle
}

/** What `getSnapshotBeforeUpdate` keeps of the page that is about to leave. */
interface LeavingPage {
  height: number
  ghosts: HTMLElement[]
  scrolls: [element: Element, top: number, left: number][]
}

const runningPush = new WeakMap<HTMLElement, () => void>()

/** Elements of the visible page: the drawer's own content or an opened page. */
function getPageElements(parent: HTMLElement): HTMLElement[] {
  return Array.from(parent.children).flatMap((child) => {
    if (
      !(child instanceof HTMLElement) ||
      child.hasAttribute("data-drawer-ghost") ||
      child.getClientRects().length === 0
    ) {
      return []
    }
    return child.dataset.slot === "drawer-pages"
      ? getPageElements(child)
      : [child]
  })
}

/**
 * Copies the visible page, which is hidden or unmounted by the time it should
 * slide out. The copies are inert and never submit or load anything.
 */
function copyPage(content: HTMLElement): LeavingPage {
  runningPush.get(content)?.()
  const scrolls: LeavingPage["scrolls"] = []
  const ghosts = getPageElements(content).map((element) => {
    const ghost = element.cloneNode(true) as HTMLElement
    const originals = [element, ...element.querySelectorAll("*")]
    const copies = [ghost, ...ghost.querySelectorAll("*")]
    copies.forEach((copy, index) => {
      const { scrollTop, scrollLeft } = originals[index]
      if (scrollTop || scrollLeft) scrolls.push([copy, scrollTop, scrollLeft])
      copy.removeAttribute("name")
      if (copy.matches("iframe, video, audio")) copy.removeAttribute("src")
    })
    ghost.setAttribute("data-drawer-ghost", "")
    ghost.setAttribute("aria-hidden", "true")
    ghost.inert = true
    const style = {
      display: getComputedStyle(element).display,
      position: "absolute",
      inset: "auto",
      top: `${element.offsetTop}px`,
      left: `${element.offsetLeft}px`,
      width: `${element.offsetWidth}px`,
      height: `${element.offsetHeight}px`,
      "max-width": "none",
      "max-height": "none",
      margin: "0",
    }
    for (const [property, value] of Object.entries(style)) {
      ghost.style.setProperty(property, value, "important")
    }
    return ghost
  })
  const popup = content.closest<HTMLElement>("[data-swipe-axis]")
  return { height: popup?.offsetHeight ?? 0, ghosts, scrolls }
}

/**
 * iOS navigation push: the new page slides in from the trailing edge and moves
 * the old one out; going back reverses it. They travel side by side, since
 * overlapping pages would show through each other on glass.
 */
function pushPage(
  content: HTMLElement,
  { height, ghosts, scrolls }: LeavingPage,
  forward: boolean
) {
  const entering = getPageElements(content)
  const popup = content.closest<HTMLElement>("[data-swipe-axis]")
  const inline = getComputedStyle(content).direction === "rtl" ? -1 : 1
  const width = content.clientWidth * inline
  const trailing = { translate: `${width}px 0` }
  const leading = { translate: `${-width}px 0` }
  const center = { translate: "0 0" }

  content.append(...ghosts)
  for (const [element, top, left] of scrolls) {
    element.scrollTo({ top, left, behavior: "instant" })
  }

  const animations = [
    ...entering.map((element) =>
      element.animate([forward ? trailing : leading, center], PAGE_TIMING)
    ),
    ...ghosts.map((ghost) =>
      ghost.animate([center, forward ? leading : trailing], {
        ...PAGE_TIMING,
        fill: "forwards",
      })
    ),
  ]
  const settleHeight = popup ? animateDrawerHeight(popup, height) : undefined
  const stop = () => {
    runningPush.delete(content)
    for (const animation of animations) animation.cancel()
    for (const ghost of ghosts) ghost.remove()
    settleHeight?.()
  }
  runningPush.set(content, stop)
  const last = animations.at(-1)
  if (last) last.onfinish = stop
  else stop()
}

interface DrawerPushProps {
  /** Grows when a page opens, shrinks on the way back. */
  depth: number
  /** The drawer's content or anything in it. */
  within: React.RefObject<HTMLElement | null>
}

// A class for `getSnapshotBeforeUpdate`: the only moment the old page is still there
class DrawerPushTransition extends React.Component<
  DrawerPushProps & { disabled: boolean }
> {
  getContent() {
    return (
      this.props.within.current?.closest<HTMLElement>(
        "[data-slot=drawer-content]"
      ) ?? null
    )
  }

  getSnapshotBeforeUpdate(previous: DrawerPushProps): LeavingPage | null {
    const content = this.getContent()
    return content && !this.props.disabled && previous.depth !== this.props.depth
      ? copyPage(content)
      : null
  }

  componentDidUpdate(
    previous: DrawerPushProps,
    _state: unknown,
    leaving: LeavingPage | null
  ) {
    const content = this.getContent()
    if (content && leaving) {
      pushPage(content, leaving, this.props.depth > previous.depth)
    }
  }

  render() {
    return null
  }
}

/** Slides between the pages or levels of a bottom drawer when `depth` changes. */
function DrawerPush(props: DrawerPushProps) {
  return <DrawerPushTransition {...props} disabled={useLiquidReducedMotion()} />
}

/**
 * Content of the drawer plus the pages opened in it (see `useDrawerPage`). The
 * content stays mounted behind a page, so it keeps its state and scroll position.
 */
function DrawerPages({
  enabled,
  contentRef,
  children,
}: {
  enabled: boolean
  contentRef: React.RefObject<HTMLDivElement | null>
  children?: React.ReactNode
}) {
  const { pagesRef } = useDrawer()
  const [slot, setSlot] = React.useState<HTMLElement | null>(null)
  const [stack, setStack] = React.useState<readonly string[]>([])
  const shownDepth = React.useRef(0)
  const returnFocus = React.useRef<HTMLElement | null>(null)
  const cancelFocus = React.useRef<(() => void) | undefined>(undefined)

  const value = React.useMemo<Omit<DrawerPagesContextValue, "slot" | "stack">>(
    () => ({
      add(id, entry) {
        pagesRef.current.set(id, entry)
        setStack((prev) => (prev.includes(id) ? prev : [...prev, id]))
      },
      remove(id) {
        const entry = pagesRef.current.get(id)
        if (!entry) return
        returnFocus.current = entry.trigger
        pagesRef.current.delete(id)
        setStack((prev) => prev.filter((item) => item !== id))
      },
    }),
    [pagesRef]
  )

  React.useLayoutEffect(() => {
    const content = contentRef.current
    const depth = shownDepth.current
    if (!content || depth === stack.length) return
    shownDepth.current = stack.length

    const forward = stack.length > depth
    const page = getPageElements(content)[0]

    // A search field only where that does not bring up an on-screen keyboard
    const search = window.matchMedia("(pointer: fine)").matches
      ? page?.querySelector<HTMLElement>("[data-page-search]")
      : null
    const moveFocus = () => {
      const targets = forward
        ? [
            search,
            ...Array.from(
              page?.querySelectorAll<HTMLElement>("[data-slot=drawer-back]") ?? []
            ),
          ]
        : [returnFocus.current]
      const target = targets.find((element) => element?.getClientRects().length)
      if (target !== document.activeElement) target?.focus({ preventScroll: true })
    }
    moveFocus()
    // Again: a `PopoverHeader` replaces the navigation bar right after mounting
    cancelFocus.current?.()
    const focusFrame = requestAnimationFrame(moveFocus)
    cancelFocus.current = () => cancelAnimationFrame(focusFrame)
  }, [stack])

  const contextValue = React.useMemo(
    () => (enabled ? { ...value, slot, stack } : null),
    [enabled, slot, stack, value]
  )

  return (
    <DrawerPagesContext.Provider value={contextValue}>
      <DrawerPageContext.Provider value={null}>
        <DrawerPrimitive.Content
          ref={contentRef}
          data-slot="drawer-content"
          data-page-open={stack.length > 0 ? "" : undefined}
          className={cn(
            "flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] transition-opacity duration-300 ease-[cubic-bezier(0.45,1.005,0,1.005)] select-text group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-swiping/drawer-popup:select-none",
            "data-page-open:[&>:not([data-slot=drawer-pages])]:hidden!"
          )}
        >
          {children}
          <DrawerPush depth={stack.length} within={contentRef} />
          {enabled ? (
            <div
              ref={setSlot}
              data-slot="drawer-pages"
              className={stack.length > 0 ? "flex min-h-0 flex-1 flex-col" : "hidden"}
            />
          ) : null}
        </DrawerPrimitive.Content>
      </DrawerPageContext.Provider>
    </DrawerPagesContext.Provider>
  )
}

interface DrawerPageContextValue {
  titleId: string
  /** Replaces the page's own navigation bar (`PopoverHeader`). */
  barSlot: HTMLElement | null
  back: () => void
}

const DrawerPageContext = React.createContext<DrawerPageContextValue | null>(null)

/** The drawer page this component is rendered in, if any. */
function useDrawerPageContext() {
  return React.useContext(DrawerPageContext)
}

export interface DrawerPageProps
  extends Omit<React.ComponentProps<"div">, "title"> {
  /** From `useDrawerPage()`. */
  page: DrawerPageHandle
  title?: React.ReactNode
}

/** One page of a bottom drawer: navigation bar ("Back" and title) and content. */
function DrawerPage({ page, title, className, children, ...props }: DrawerPageProps) {
  const portalProps = useLiquidGlassPortalProps()
  const titleId = React.useId()
  const [barSlot, setBarSlot] = React.useState<HTMLElement | null>(null)
  const { back } = page
  const contextValue = React.useMemo(
    () => ({ titleId, barSlot, back }),
    [back, barSlot, titleId]
  )

  if (!page.active || !page.slot) return null

  return createPortal(
    <DrawerPageContext.Provider value={contextValue}>
      <div
        role="group"
        aria-labelledby={titleId}
        data-slot="drawer-page"
        className={cn(
          "flex min-h-0 flex-1 flex-col",
          className,
          !page.current && "hidden"
        )}
        {...portalProps}
        {...props}
      >
        <div ref={setBarSlot} className="peer/bar shrink-0 empty:hidden" />
        <DrawerPageHeader className="peer-[:not(:empty)]/bar:hidden">
          {title ? <DrawerTitle className="truncate">{title}</DrawerTitle> : null}
        </DrawerPageHeader>
        {children}
      </div>
    </DrawerPageContext.Provider>,
    page.slot
  )
}

/** `ref` of a list in a drawer: opens it with the selected row in the middle. */
function scrollToSelected(list: HTMLElement | null) {
  const row = list?.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!list || !row) return
  // Not `scrollIntoView`: it would also scroll the drawer and the page behind it
  const offset =
    row.getBoundingClientRect().top - list.getBoundingClientRect().top
  list.scrollTop += offset - (list.clientHeight - row.offsetHeight) / 2
}

/** Navigation bar of a page: "Back" unless `leading` replaces it. */
function DrawerPageHeader({ leading, className, ...props }: DrawerHeaderProps) {
  return (
    <DrawerHeader
      leading={leading ?? <DrawerBackButton />}
      className={cn("px-4 pt-2.5 pb-2", className)}
      {...props}
    />
  )
}

function DrawerBackButton() {
  const page = useDrawerPageContext()
  const t = useLiquidGlassTranslation("drawer", DRAWER_MESSAGES)
  return (
    <button
      type="button"
      data-slot="drawer-back"
      onClick={page?.back}
      className="relative inline-flex h-8 w-fit shrink-0 cursor-pointer items-center gap-0.5 rounded-full pe-2 ps-0.5 text-[15px] leading-none font-medium text-(--liquid-blue) transition-opacity outline-none after:absolute after:-inset-2 focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 active:opacity-60"
    >
      <ChevronLeftIcon
        aria-hidden="true"
        className="-ms-0.5 size-[18px] shrink-0 stroke-[2.25] rtl:rotate-180"
      />
      <span>{t.back}</span>
    </button>
  )
}

/**
 * Arrow of a trigger: `children` (↓, ↕), or "›" in a bottom drawer on phones,
 * where the menu or picker opens as the next page.
 */
function DrawerPageChevron({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile()
  const pages = React.useContext(DrawerPagesContext)
  return isMobile && pages ? (
    <ChevronRightIcon
      aria-hidden="true"
      className="pointer-events-none size-4 shrink-0 text-muted-foreground/80 rtl:rotate-180"
    />
  ) : (
    children
  )
}

/** Trigger of a component that opens as a drawer page. */
function DrawerPageTrigger({
  page,
  onClick,
  ...props
}: ButtonPrimitive.Props & { page: DrawerPageHandle }) {
  return (
    <ButtonPrimitive
      aria-haspopup="dialog"
      aria-expanded={page.open}
      data-popup-open={page.open ? "" : undefined}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) page.show(event.currentTarget)
      }}
      {...props}
    />
  )
}

function isDrawerTitleNode(node: React.ReactNode): boolean {
  if (!React.isValidElement(node)) return false
  const type = node.type as { displayName?: string; name?: string } | string
  if (type === DrawerTitle) return true
  if (typeof type === "function" || typeof type === "object") {
    const name = type?.displayName ?? type?.name
    if (name && /Title$/.test(name)) return true
  }
  return false
}

export interface DrawerHeaderProps extends React.ComponentProps<"div"> {
  /**
   * Optional action rendered to the left of the title, vertically aligned on the same midline.
   * When `leading` or `trailing` is provided, the title bar uses a symmetric 3-column grid so the title stays horizontally centered.
   */
  leading?: React.ReactNode
  /**
   * Optional action rendered to the right of the title, vertically aligned on the same midline.
   */
  trailing?: React.ReactNode
}

function DrawerHeader({
  className,
  leading,
  trailing,
  onPointerDown,
  children,
  ...props
}: DrawerHeaderProps) {
  const resize = React.useContext(DrawerResizeContext)
  const hasActionSlots = leading !== undefined || trailing !== undefined
  const headerDragProps = resize?.enabled
    ? {
        "data-base-ui-swipe-ignore": "y" as const,
        onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
          onPointerDown?.(event)
          if (!event.defaultPrevented) {
            resize.onHeaderPointerDown(event)
          }
        },
      }
    : { onPointerDown }

  if (hasActionSlots) {
    const childArray = React.Children.toArray(children)
    const explicitTitles = childArray.filter(isDrawerTitleNode)
    const titleNodes =
      explicitTitles.length > 0 ? explicitTitles : childArray.slice(0, 1)
    const restNodes =
      explicitTitles.length > 0
        ? childArray.filter((child) => !isDrawerTitleNode(child))
        : childArray.slice(1)

    return (
      <div
        data-slot="drawer-header"
        className={cn(
          "flex w-full shrink-0 flex-col gap-1 px-5 pt-3 pb-2 group-data-[swipe-axis=y]/drawer-popup:items-center group-data-[swipe-axis=y]/drawer-popup:text-center",
          resize?.enabled && "touch-none",
          className
        )}
        {...props}
        {...headerDragProps}
      >
        <div
          data-slot="drawer-header-bar"
          className="grid min-h-8 w-full grid-cols-[minmax(4.5rem,1fr)_minmax(0,auto)_minmax(4.5rem,1fr)] items-center gap-2"
        >
          <div className="flex min-w-0 items-center justify-start">
            {leading}
          </div>
          <div className="flex min-w-0 items-center justify-center text-center">
            {titleNodes}
          </div>
          <div className="flex min-w-0 items-center justify-end">
            {trailing}
          </div>
        </div>
        {restNodes.length > 0 ? (
          <div className="flex w-full flex-col gap-1 group-data-[swipe-axis=y]/drawer-popup:items-center group-data-[swipe-axis=y]/drawer-popup:text-center">
            {restNodes}
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex w-full shrink-0 flex-col gap-1 px-5 pt-4 pb-2 group-data-[swipe-axis=y]/drawer-popup:items-center group-data-[swipe-axis=y]/drawer-popup:text-center",
        resize?.enabled && "touch-none",
        className
      )}
      {...props}
      {...headerDragProps}
    >
      {children}
    </div>
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex shrink-0 flex-col gap-2.5 px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
        className
      )}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  const page = useDrawerPageContext()
  const titleClassName = cn(
    "m-0 font-heading text-[17px] leading-[1.25] font-semibold tracking-[-0.015em] text-foreground md:text-[16px]",
    className
  )

  // Titles the page; the drawer itself keeps the name from its own title
  if (page) {
    return (
      <h2
        id={page.titleId}
        data-slot="drawer-title"
        {...(props as React.ComponentProps<"h2">)}
        className={titleClassName}
      />
    )
  }

  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={titleClassName}
      {...props}
    />
  )
}
DrawerTitle.displayName = "DrawerTitle"

function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props) {
  const page = useDrawerPageContext()
  const descriptionClassName = cn(
    "text-[14px] leading-relaxed text-balance text-muted-foreground md:text-[13px]",
    className
  )

  if (page) {
    return (
      <p
        data-slot="drawer-description"
        {...(props as React.ComponentProps<"p">)}
        className={descriptionClassName}
      />
    )
  }

  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={descriptionClassName}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerPage,
  DrawerPageChevron,
  DrawerPageHeader,
  DrawerPageTrigger,
  DrawerPush,
  scrollToSelected,
  useDrawerPageContext,
}
