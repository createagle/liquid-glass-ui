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

export interface EmptyProps extends React.ComponentProps<"div"> {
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

function Empty(props: React.ComponentProps<typeof EmptyImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <EmptyImpl {...props} />
    </LiquidGlassConfig>
  )
}

function EmptyImpl({
  className,
  glass,
  surface: surfaceProp,
  children,
  ...props
}: EmptyProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)

  return (
    <div
      data-slot="empty"
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-[22px] border-dashed border-black/[0.12] p-8 text-center text-balance md:gap-4 md:rounded-[16px] md:p-6 dark:border-white/[0.14]",
        isGlass && ["isolate border-transparent", liquidPanelGlassClassName],
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? <LiquidSurfaceBackdrop radius="auto" size="medium" bezel={20} /> : null}
        <OverGlass enabled={isGlass} opaque={opaque}>{children}</OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        // SF Symbol-style hero glyph in a soft rounded tile
        icon: "flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-black/[0.05] text-muted-foreground md:size-12 md:rounded-[13px] dark:bg-white/[0.08] [&_svg:not([class*='size-'])]:size-7 md:[&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn(
        "text-[20px] font-semibold tracking-[-0.02em] md:text-[15px] md:tracking-[-0.01em]",
        className
      )}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-[15px]/relaxed text-muted-foreground md:text-[13px]/relaxed [&>a]:text-(--liquid-blue) [&>a]:underline-offset-4 [&>a:hover]:underline",
        className
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-[15px] text-balance md:text-[13px]",
        className
      )}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
}
