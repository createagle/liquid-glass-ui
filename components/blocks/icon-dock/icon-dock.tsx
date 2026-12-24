"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"
import { motion, type Transition } from "motion/react"

import {
  LiquidGlassConfig,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"
import {
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"

/**
 * Size of the details: a touch of overshoot, so the capsule settles like a gel.
 * One item folding while the next one opens share it, so the row moves as a
 * single continuous motion.
 */
const EXPAND_SPRING: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.9,
}

/** The details clear their blur a beat after the item starts to open. */
const DETAILS_IN: Transition = { duration: 0.32, ease: [0.32, 0.72, 0, 1], delay: 0.05 }
const DETAILS_OUT: Transition = { duration: 0.16, ease: [0.4, 0, 1, 1] }
const FADE_ONLY: Transition = { duration: 0.18, ease: "easeOut" }

type ExpandSource = "pointer" | "focus" | "touch"

interface IconDockContextValue {
  value: string | null
  orientation: "horizontal" | "vertical"
  size: "default" | "sm"
  reduceMotion: boolean
  expand: (value: string | null, source: ExpandSource) => void
}

const IconDockContext = React.createContext<IconDockContextValue | null>(null)

function useIconDock() {
  const context = React.useContext(IconDockContext)
  if (!context) throw new Error("IconDockItem must be used within an IconDock.")
  return context
}

export interface IconDockProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /**
   * `horizontal` lays icons in a row; `vertical` stacks them in a column.
   * In either orientation, an item opens sideways with its title above its
   * description.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical"
  /**
   * `sm` keeps the compact desktop size (36px items) on phones too, for a
   * dense row such as a toolbar; `default` grows to 44px touch targets on phones.
   * @default "default"
   */
  size?: "default" | "sm"
  /** The open item (controlled); `null` for none. */
  value?: string | null
  /** The item open on first render. */
  defaultValue?: string | null
  /** Called when an item opens, or with `null` when all of them fold back. */
  onValueChange?: (value: string | null) => void
  /**
   * Liquid Glass items; `false` renders them 100% opaque. On a glass surface
   * they are flat Over-Glass fills. Unset, it is inherited.
   * @default true
   */
  glass?: boolean
  /** Opens and folds the items without springs or blur, fading only. */
  disableMotion?: boolean
}

function IconDock(props: IconDockProps) {
  // The component's own settings reach everything it renders (parts, children)
  return (
    <LiquidGlassConfig glass={props.glass} disableMotion={props.disableMotion}>
      <IconDockRoot {...props} />
    </LiquidGlassConfig>
  )
}

function IconDockRoot({
  orientation = "horizontal",
  size = "default",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  glass: _glass,
  disableMotion: disableMotionProp,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  onBlur,
  ...props
}: IconDockProps) {
  const reduceMotion = useLiquidReducedMotion(disableMotionProp)

  const [uncontrolled, setUncontrolled] = React.useState<string | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : uncontrolled
  const valueRef = React.useRef(value)
  valueRef.current = value
  const source = React.useRef<ExpandSource | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const lastPointer = React.useRef<{ x: number; y: number } | null>(null)

  const onValueChangeRef = React.useRef(onValueChange)
  onValueChangeRef.current = onValueChange
  const controlled = valueProp !== undefined

  const expand = React.useCallback(
    (next: string | null, from: ExpandSource) => {
      source.current = next === null ? null : from
      if (next === valueRef.current) return
      valueRef.current = next
      if (!controlled) setUncontrolled(next)
      onValueChangeRef.current?.(next)
    },
    [controlled]
  )

  // Opened with a tap: a tap anywhere else folds it back
  React.useEffect(() => {
    if (value === null || source.current !== "touch") return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) expand(null, "touch")
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [value, expand])

  const contextValue = React.useMemo<IconDockContextValue>(
    () => ({ value, orientation, size, reduceMotion, expand }),
    [value, orientation, size, reduceMotion, expand]
  )

  return (
    <div
      ref={rootRef}
      role="group"
      data-slot="icon-dock"
      data-orientation={orientation}
      className={cn(
        "flex w-fit max-w-full",
        size === "sm" ? "gap-1.5" : "gap-2 md:gap-1.5",
        orientation === "horizontal" ? "items-center" : "flex-col items-start",
        className
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.pointerType !== "mouse") return
        // Only a real move picks an item: when an item opens, its neighbours
        // slide under a still cursor, and must not take over from it
        const last = lastPointer.current
        if (last && last.x === event.clientX && last.y === event.clientY) return
        lastPointer.current = { x: event.clientX, y: event.clientY }
        const item = (event.target as Element).closest<HTMLElement>(
          "[data-slot=icon-dock-item]"
        )
        if (item?.dataset.value && !item.hasAttribute("data-disabled")) {
          expand(item.dataset.value, "pointer")
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        lastPointer.current = null
        if (event.pointerType === "mouse" && source.current === "pointer") {
          expand(null, "pointer")
        }
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (
          source.current === "focus" &&
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          expand(null, "focus")
        }
      }}
      {...props}
    >
      <IconDockContext.Provider value={contextValue}>
        {children}
      </IconDockContext.Provider>
    </div>
  )
}

export interface IconDockItemProps
  extends Omit<useRender.ComponentProps<"button">, "title"> {
  /** Identifies the item for `value` / `onValueChange`. Generated when omitted. */
  value?: string
  /** Shown at all times. */
  icon: React.ReactNode
  /**
   * First line of the open item; also the item's accessible name.
   */
  title?: React.ReactNode
  /**
   * In a lighter tone below the title; read as the item's description. Without
   * a title it is shown alone and names the item.
   */
  description?: React.ReactNode
  disabled?: boolean
}

function hasContent(node: React.ReactNode) {
  return node != null && node !== false && node !== ""
}

function IconDockItem({
  value: valueProp,
  icon,
  title,
  description,
  disabled,
  className,
  render,
  onClick,
  onPointerDown,
  onFocus,
  ...props
}: IconDockItemProps) {
  const dock = useIconDock()
  const generatedValue = React.useId()
  const value = valueProp ?? generatedValue
  const descriptionId = React.useId()
  const pointerType = React.useRef<string | null>(null)
  const { reduceMotion, orientation, size } = dock
  const sm = size === "sm"

  const hasTitle = hasContent(title)
  const hasDescription = hasContent(description)
  // An item with nothing to show stays an icon
  const hasDetails = hasTitle || hasDescription
  const expanded = hasDetails && dock.value === value

  // Every item is its own control: glass, a flat fill on a glass surface, or
  // the kit's opaque `Bordered` fill with `glass={false}`
  const glass = useInheritedGlass()
  const onGlass = useOverGlass()
  const material = onGlass ? "over-glass" : glass ? "glass" : "bordered"

  return useRender({
    defaultTagName: "button",
    render,
    props: {
      ...(render ? null : { type: "button" as const, disabled }),
      ...props,
      "data-slot": "icon-dock-item",
      "data-value": value,
      "data-material": material,
      "data-expanded": expanded ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
      "aria-disabled": render && disabled ? true : undefined,
      "aria-describedby": hasTitle && hasDescription ? descriptionId : undefined,
      className: cn(
        "group/icon-dock-item relative isolate flex min-w-0 max-w-full shrink-0 cursor-pointer items-center rounded-full text-start outline-none select-none",
        sm ? "h-9" : "h-11 md:h-9",
        // Only the open item gives way when the row runs out of room (its text truncates)
        orientation === "horizontal" && "data-expanded:shrink",
        "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45",
        !reduceMotion &&
          "transition-[scale] duration-200 ease-out active:scale-[0.96]",
        // Hover / press wash between the material and the content
        "after:pointer-events-none after:absolute after:inset-0 after:-z-5 after:rounded-[inherit] after:transition-colors after:duration-200",
        material === "glass" &&
          "text-(--lq-text) hover:after:bg-white/10 active:after:bg-black/6 dark:text-white dark:hover:after:bg-white/6 dark:active:after:bg-white/16",
        material === "over-glass" &&
          "bg-(--liquid-fill-over-glass) text-foreground active:bg-(--liquid-fill-over-glass-pressed)",
        material === "bordered" &&
          "bg-(--liquid-fill-bordered-ios) text-foreground active:bg-(--liquid-fill-bordered-ios-pressed) md:bg-(--liquid-fill-bordered-mac) md:hover:bg-(--liquid-fill-bordered-mac-hover) md:active:bg-(--liquid-fill-bordered-mac-pressed)",
        // Opacity on the host would make it a Backdrop Root and blank the glass
        "data-disabled:pointer-events-none data-disabled:*:opacity-45",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        sm
          ? "[&_svg:not([class*='size-'])]:size-[18px]"
          : "[&_svg:not([class*='size-'])]:size-5 md:[&_svg:not([class*='size-'])]:size-[18px]",
        className
      ),
      onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
        pointerType.current = event.pointerType
        onPointerDown?.(event)
      },
      onFocus: (event: React.FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event)
        // Keyboard focus opens the item; a click's focus is left to the pointer
        if (event.currentTarget.matches(":focus-visible") && !disabled) {
          dock.expand(value, "focus")
        }
      },
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        const type = pointerType.current
        pointerType.current = null
        if (disabled) {
          event.preventDefault()
          return
        }
        const touch = hasDetails && (type === "touch" || type === "pen")
        // Touch has no hover: the first tap opens the item, the next one acts
        if (touch && !expanded) {
          event.preventDefault()
          dock.expand(value, "touch")
          return
        }
        if (touch) dock.expand(null, "touch")
        onClick?.(event as never)
      },
      children: (
        <OverGlass enabled={material === "glass"}>
          {material === "glass" ? <LiquidSurfaceBackdrop size="small" /> : null}
          <span
            aria-hidden="true"
            className={cn(
              "flex shrink-0 items-center justify-center",
              sm ? "size-9" : "size-11 md:size-9"
            )}
          >
            {icon}
          </span>
          {hasDetails ? (
            <motion.span
              initial={false}
              animate={{ width: expanded ? "auto" : 0 }}
              transition={reduceMotion ? { duration: 0 } : EXPAND_SPRING}
              className="flex min-w-0 overflow-hidden"
            >
              <motion.span
                initial={false}
                animate={
                  reduceMotion
                    ? // Still sets the filter: the reduced-motion preference is
                      // read after hydration, and a blur left by the first
                      // render would otherwise stay on the text
                      { opacity: expanded ? 1 : 0, filter: "blur(0px)" }
                    : {
                        opacity: expanded ? 1 : 0,
                        filter: expanded ? "blur(0px)" : "blur(4px)",
                      }
                }
                transition={reduceMotion ? FADE_ONLY : expanded ? DETAILS_IN : DETAILS_OUT}
                // --icon-dock-details-end reserves room after the text (e.g. for a
                // close button laid over the open item); it grows with the item
                className={cn(
                  "flex min-w-0 flex-col items-start leading-tight whitespace-nowrap",
                  sm
                    ? "pe-(--icon-dock-details-end,0.875rem)"
                    : "pe-(--icon-dock-details-end,1rem) md:pe-(--icon-dock-details-end,0.875rem)"
                )}
              >
                {hasTitle ? (
                  <span
                    className={cn(
                      "max-w-(--icon-dock-label-width,15rem) truncate font-semibold tracking-[-0.01em]",
                      sm ? "text-[13px]" : "text-[15px] md:text-[13px]"
                    )}
                  >
                    {title}
                  </span>
                ) : null}
                {hasDescription ? (
                  <span
                    id={descriptionId}
                    // With a title it leaves the accessible name and is read as
                    // the description instead; alone, it names the item
                    aria-hidden={hasTitle ? true : undefined}
                    className={cn(
                      "max-w-(--icon-dock-label-width,15rem) truncate text-muted-foreground",
                      sm ? "text-[11.5px]" : "text-[13px] md:text-[11.5px]",
                      material === "glass" && "text-(--lq-text-dim)"
                    )}
                  >
                    {description}
                  </span>
                ) : null}
              </motion.span>
            </motion.span>
          ) : null}
        </OverGlass>
      ),
    },
  })
}

export { IconDock, IconDockItem }
