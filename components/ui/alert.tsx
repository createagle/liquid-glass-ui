"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  LiquidSurfaceBackdrop,
  liquidPanelGlassClassName,
  OverGlass,
  liquidOpaqueSurfaceProps,
  LiquidOpaqueSurface,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"

const alertVariants = cva(
  [
    // Apple 27 inline notice: soft grouped surface with a hairline, 18px
    // (iOS) -> 12px (macOS) corners
    "group/alert relative grid w-full gap-0.5 rounded-[18px] px-4 py-3 text-start text-[15px] md:rounded-[12px] md:px-3.5 md:py-2.5 md:text-[13px]",
    "has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-24 md:has-data-[slot=alert-action]:pe-20",
    "has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-3 md:has-[>svg]:gap-x-2.5",
    "*:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg:not([class*='size-'])]:size-5 md:*:[svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-white/80 text-foreground shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.04)] *:[svg]:text-(--liquid-blue) dark:bg-white/[0.07] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)]",
        destructive:
          "bg-(--liquid-red)/[0.08] text-(--liquid-red) shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--liquid-red)_22%,transparent)] *:data-[slot=alert-description]:text-(--liquid-red)/85 *:[svg]:text-current dark:bg-(--liquid-red)/[0.14]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface AlertProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof alertVariants> {
  /**
   * Renders on an Apple Liquid Glass panel (responds to the global glass
   * tint). Pass `glass={false}` for the solid style. Inside another glass
   * surface it is never glass (no glass on glass).
   * @default true
   */
  glass?: boolean
  /** Placement context; detected automatically inside glass surfaces. */
  surface?: "default" | "over-glass"
}

function Alert(props: React.ComponentProps<typeof AlertImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <AlertImpl {...props} />
    </LiquidGlassConfig>
  )
}

function AlertImpl({
  className,
  variant,
  glass,
  surface: surfaceProp,
  children,
  ...props
}: AlertProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)

  return (
    <div
      data-slot="alert"
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      role="alert"
      className={cn(
        alertVariants({ variant }),
        isGlass && ["isolate dark:bg-transparent", liquidPanelGlassClassName],
        // Glass `destructive`: a red wash over the glass instead of a fill
        isGlass &&
          variant === "destructive" &&
          "bg-(--liquid-red)/[0.1] dark:bg-(--liquid-red)/[0.16]",
        !isGlass &&
          surface === "over-glass" &&
          variant !== "destructive" &&
          "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)]",
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? <LiquidSurfaceBackdrop radius="auto" size="medium" bezel={16} /> : null}
        <OverGlass enabled={isGlass} opaque={opaque}>{children}</OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-semibold tracking-[-0.01em] group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-[15px] text-balance text-muted-foreground md:text-pretty md:text-[13px] [&_a]:text-(--liquid-blue) [&_a]:underline-offset-3 [&_a]:hover:underline [&_p:not(:last-child)]:mb-3",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-1/2 end-3 -translate-y-1/2 md:end-2.5", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
