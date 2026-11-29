"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  Toggle,
  toggleVariants,
  type ToggleProps,
} from "@/components/ui/toggle"
import {
  LiquidSurfaceBackdrop,
  OverGlass,
  useOverGlass,
  LiquidMaterial,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  spacing?: number
  orientation?: "horizontal" | "vertical"
  glass?: boolean
}

/**
 * Item heights inside a glass group: the capsule (4px / 2px inset) matches the
 * glass `Button` / `<ButtonGroup glass>` heights (default: 44pt iOS / 32px macOS), so
 * a segmented control lines up with the other glass controls in a toolbar row.
 */
const glassItemSizes = {
  sm: "h-7 min-w-7 md:h-5 md:min-w-5",
  default: "h-9 min-w-9 md:h-7 md:min-w-7",
  lg: "h-10 min-w-10 md:h-8 md:min-w-8",
} as const

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal",
  glass: false,
})

export interface ToggleGroupProps
  extends ToggleGroupPrimitive.Props, VariantProps<typeof toggleVariants> {
  /**
   * Gap between items (Tailwind spacing scale). `0` joins the items into an
   * Apple 27 Segmented Control: one shared capsule with hairline separators.
   * @default 0
   */
  spacing?: number
  orientation?: "horizontal" | "vertical"
  /**
   * Renders the whole group as one Liquid Glass capsule (macOS 27 toolbar
   * segmented control / iOS 27 toolbar group). Items inside switch to the
   * Over-Glass style automatically.
   * @default true
   */
  glass?: boolean
  /**
   * SVG SDF edge refraction of the Liquid Glass (Apple 27 lens bezel).
   * `refract={false}` keeps the same glass frost-only.
   * @default true
   */
  refract?: boolean
}

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  orientation = "horizontal",
  glass: glassProp,
  refract = true,
  children,
  ...props
}: ToggleGroupProps) {
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const isGlass = glass && !onGlass
  const joined = spacing === 0

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      data-glass={isGlass ? "" : undefined}
      orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group relative isolate flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-full",
        "data-vertical:flex-col data-vertical:items-stretch data-vertical:rounded-[22px] md:data-vertical:rounded-[14px]",
        // Joined segmented control: kit `Segmented Controls / Content Area`
        // container fill (iOS tertiary fill -> macOS 8%)
        joined &&
          !isGlass &&
          "bg-(--apple-fill-bordered-ios) md:bg-(--apple-fill-bordered-mac)",
        joined &&
          onGlass &&
          "bg-(--apple-fill-over-glass) md:bg-(--apple-fill-over-glass)",
        // Glass toolbar group: kit `Titlebars and Toolbars` (2px inset at 24px)
        isGlass && "p-1 text-(--lq-text) md:p-0.5 dark:text-white",
        className,
      )}
      {...props}
    >
      {isGlass ? <LiquidSurfaceBackdrop refract={refract} size="small" /> : null}
      <LiquidMaterial glass={glass}>
        <OverGlass enabled={isGlass}>
          <ToggleGroupContext.Provider
            value={{ variant, size, spacing, orientation, glass: isGlass }}
          >
            {children}
          </ToggleGroupContext.Provider>
        </OverGlass>
      </LiquidMaterial>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: Omit<ToggleProps, "glass">) {
  const context = React.useContext(ToggleGroupContext)
  const joined = context.spacing === 0
  const resolvedVariant = context.variant || variant
  const resolvedSize = context.size || size

  return (
    <Toggle
      // Items never carry their own glass: the group owns the material
      glass={false}
      data-slot="toggle-group-item"
      data-spacing={context.spacing}
      variant={joined ? "default" : resolvedVariant}
      size={resolvedSize}
      className={cn(
        "focus:z-10 focus-visible:z-10",
        joined && [
          // Segments share the container fill; only hover / press wash them
          "group-data-vertical/toggle-group:w-full group-data-vertical/toggle-group:justify-start",
          // Hairline separators (kit `Separator`), hidden next to a pressed segment
          "not-first:before:pointer-events-none not-first:before:absolute not-first:before:bg-black/12 not-first:before:transition-opacity dark:not-first:before:bg-white/14",
          "group-data-horizontal/toggle-group:not-first:before:top-1/2 group-data-horizontal/toggle-group:not-first:before:left-0 group-data-horizontal/toggle-group:not-first:before:h-[55%] group-data-horizontal/toggle-group:not-first:before:w-px group-data-horizontal/toggle-group:not-first:before:-translate-y-1/2",
          "group-data-vertical/toggle-group:not-first:before:top-0 group-data-vertical/toggle-group:not-first:before:left-1/2 group-data-vertical/toggle-group:not-first:before:h-px group-data-vertical/toggle-group:not-first:before:w-[70%] group-data-vertical/toggle-group:not-first:before:-translate-x-1/2",
          "hover:before:opacity-0 data-pressed:before:opacity-0 [:hover+&]:before:opacity-0 [[data-pressed]+&]:before:opacity-0",
        ],
        // Toolbar glass group: items sit inside the capsule; pressed keeps the
        // solid accent fill of every other toggle
        context.glass && glassItemSizes[resolvedSize ?? "default"],
        className,
      )}
      {...props}
    >
      {children}
    </Toggle>
  )
}

export { ToggleGroup, ToggleGroupItem }
