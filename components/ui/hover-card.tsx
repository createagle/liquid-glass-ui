"use client"

import * as React from "react"
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"
import { cn } from "cn"

import {
  touchPressTriggerClassName,
  useTouchPress,
  withTouchPress,
} from "@/hooks/use-touch-press"

import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import {
  LiquidGlassConfig,
  useLiquidGlassPortalProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"

type HoverCardHandle = ReturnType<typeof PreviewCardPrimitive.createHandle>

/** Handle shared by the root and its triggers so touch gestures can open the card. */
const HoverCardHandleContext = React.createContext<HoverCardHandle | null>(null)

function HoverCard({ handle: handleProp, ...props }: PreviewCardPrimitive.Root.Props) {
  const [ownHandle] = React.useState(() => PreviewCardPrimitive.createHandle())
  const handle = (handleProp as HoverCardHandle | undefined) ?? ownHandle
  return (
    <HoverCardHandleContext.Provider value={handle}>
      <PreviewCardPrimitive.Root data-slot="hover-card" handle={handle} {...props} />
    </HoverCardHandleContext.Provider>
  )
}

/**
 * Hover / focus opens the card with a mouse (macOS). Touch screens have no hover, so with a
 * finger (iOS): a tap toggles the card, unless the trigger is a real link (`<a href>`), whose tap
 * keeps navigating; a long press always opens it as a preview, like iOS link previews.
 */
function HoverCardTrigger({
  handle: handleProp,
  id: idProp,
  className,
  ...props
}: PreviewCardPrimitive.Trigger.Props) {
  const contextHandle = React.useContext(HoverCardHandleContext)
  const handle = (handleProp as HoverCardHandle | undefined) ?? contextHandle ?? undefined
  const generatedId = React.useId()
  const id = idProp ?? generatedId

  const touchProps = useTouchPress({
    onTap(event) {
      if (!handle || event.currentTarget.matches("a[href]")) return
      if (handle.isOpen) handle.close()
      else handle.open(id)
    },
    onLongPress() {
      handle?.open(id)
    },
  })

  return (
    <PreviewCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      id={id}
      handle={handle}
      className={
        typeof className === "function"
          ? (state) => cn(touchPressTriggerClassName, className(state))
          : cn(touchPressTriggerClassName, className)
      }
      {...withTouchPress(touchProps, props)}
    />
  )
}

export interface HoverCardContentProps
  extends PreviewCardPrimitive.Popup.Props,
    Pick<
      PreviewCardPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > {
  /**
   * Enable Apple 27 Liquid Glass optical refraction backdrop.
   * @default true
   */
  glass?: boolean
}

function HoverCardContent(props: React.ComponentProps<typeof HoverCardContentImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <HoverCardContentImpl {...props} />
    </LiquidGlassConfig>
  )
}

function HoverCardContentImpl({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "center",
  alignOffset = 0,
  glass: glassProp,
  children,
  ...props
}: HoverCardContentProps) {
  const reduceMotion = useLiquidReducedMotion()
  const portalProps = useLiquidGlassPortalProps()
  const glass = useInheritedGlass(glassProp)
  return (
    <PreviewCardPrimitive.Portal {...portalProps} data-slot="hover-card-portal">
      <PreviewCardPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50 outline-none"
      >
        <PreviewCardPrimitive.Popup
          data-slot="hover-card-content"
          data-glass={glass ? "true" : "false"}
          {...liquidOpaqueSurfaceProps(!glass)}
          className={cn(
            "relative isolate z-50 w-72 max-w-[calc(100vw-2rem)] origin-(--transform-origin) rounded-[22px] p-4 text-[13px] outline-none",
            [
                  "bg-transparent text-neutral-900 dark:text-white",
                  "shadow-[0_18px_46px_-8px_rgba(0,0,0,0.22),0_4px_14px_-2px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-0.5px_0_rgba(255,255,255,0.35)]",
                  "dark:shadow-[0_20px_52px_-8px_rgba(0,0,0,0.62),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(255,255,255,0.06)]",
                ],
            "duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:opacity-0 data-ending-style:opacity-0",
            reduceMotion
              ? "transition-opacity"
              : "transition-[transform,opacity] data-starting-style:scale-[0.95] data-ending-style:scale-[0.97]",
            className
          )}
          {...props}
        >
          <LiquidOpaqueSurface enabled={!glass}>
            <LiquidSurfaceBackdrop radius={22} bezel={18} size="menu" />
          </LiquidOpaqueSurface>
          <OverGlass opaque={!glass}>{children}</OverGlass>
        </PreviewCardPrimitive.Popup>
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
