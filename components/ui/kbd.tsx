"use client"

import * as React from "react"
import { cn } from "cn"

import {
  LiquidMaterial,
  LiquidSurfaceBackdrop,
  useGlassSurface,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"

interface KbdGroupContextValue {
  refract?: boolean
}

const KbdGroupContext = React.createContext<KbdGroupContextValue>({})

export interface KbdProps extends React.ComponentProps<"kbd"> {
  /**
   * Renders the keycap on Apple 27 Liquid Glass (`Regular - Small`).
   * Pass `glass={false}` for a 100% opaque keycap. Inside a glass surface
   * (`Card`, `Tooltip`, `InputGroup`, `Command`, ...) it automatically switches
   * to a flat Over-Glass keycap.
   * @default true
   */
  glass?: boolean
  /**
   * SVG SDF edge refraction of the Liquid Glass (Apple 27 lens bezel).
   * `refract={false}` keeps the same glass frost-only.
   * @default true
   */
  refract?: boolean
  /**
   * Placement context; detected automatically inside glass surfaces.
   */
  surface?: "default" | "over-glass"
}

/**
 * Apple 27 keyboard shortcut glyph (menu / tooltip key equivalents): a Liquid
 * Glass keycap standalone, automatically switching to a soft flat keycap on
 * Over-Glass surfaces and tooltips, or a 100% opaque keycap with `glass={false}`.
 */
function Kbd({
  className,
  glass,
  refract: refractProp,
  surface: surfaceProp,
  children,
  ...props
}: KbdProps) {
  const group = React.useContext(KbdGroupContext)
  const { surface, isGlass } = useGlassSurface(glass, surfaceProp)
  const refract = refractProp ?? group.refract ?? true

  return (
    <kbd
      data-slot="kbd"
      data-glass={isGlass ? "true" : undefined}
      data-surface={isGlass ? "glass" : surface}
      className={cn(
        "pointer-events-none relative inline-flex h-[22px] w-fit min-w-[22px] items-center justify-center gap-0.5 rounded-[6px] px-1.5 font-sans text-[12px] font-medium tracking-[0.02em] select-none md:h-5 md:min-w-5 md:rounded-[5px] md:px-1 md:text-[11px]",
        isGlass
          ? "isolate text-foreground/80 dark:text-white/85"
          : surface === "over-glass"
            ? "bg-black/[0.06] text-foreground/65 shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.1)] dark:bg-white/[0.1] dark:text-white/70 dark:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.08)]"
            : "bg-[color-mix(in_srgb,black_7%,var(--background))] text-foreground/70 shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.14),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-[color-mix(in_srgb,white_11%,var(--background))] dark:text-white/75 dark:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.12),0_0_0_0.5px_rgba(255,255,255,0.14)]",
        "in-data-[slot=tooltip-content]:bg-white/18 in-data-[slot=tooltip-content]:text-current in-data-[slot=tooltip-content]:shadow-none",
        "[&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    >
      {isGlass ? (
        <LiquidSurfaceBackdrop
          refract={refract}
          size="small"
          className="shadow-[inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-0.5px_0_rgba(0,0,0,0.1),0_1px_3px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-0.5px_0_rgba(0,0,0,0.3),0_1px_4px_rgba(0,0,0,0.4),0_0_0_0.5px_rgba(255,255,255,0.16)]"
        />
      ) : null}
      {children}
    </kbd>
  )
}

export interface KbdGroupProps extends React.ComponentProps<"div"> {
  /**
   * Default `glass` material inherited by child `<Kbd>` elements.
   * @default true
   */
  glass?: boolean
  /**
   * Default `refract` setting inherited by child `<Kbd>` elements.
   * @default true
   */
  refract?: boolean
}

function KbdGroup({
  className,
  glass: glassProp,
  refract,
  children,
  ...props
}: KbdGroupProps) {
  const glass = useInheritedGlass(glassProp)
  const ctxValue = React.useMemo(() => ({ refract }), [refract])

  return (
    <LiquidMaterial glass={glass}>
      <KbdGroupContext.Provider value={ctxValue}>
        <kbd
          data-slot="kbd-group"
          data-glass={glass ? "true" : undefined}
          className={cn("inline-flex items-center gap-1", className)}
          {...props}
        >
          {children}
        </kbd>
      </KbdGroupContext.Provider>
    </LiquidMaterial>
  )
}

export { Kbd, KbdGroup }
