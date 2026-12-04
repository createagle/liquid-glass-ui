"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  liquidCompactPanelGlassClassName,
  LiquidSurfaceBackdrop,
  OverGlass,
  liquidOpaqueSurfaceProps,
  LiquidOpaqueSurface,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig, useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"

const attachmentVariants = cva(
  [
    "group/attachment relative isolate flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-[14px] border text-foreground transition-[background-color,border-color,box-shadow] duration-150 md:rounded-[10px]",
    "focus-within:ring-3 focus-within:ring-(--liquid-blue)/40",
    // Hover / press wash for clickable chips, between the glass layer and the content
    "after:pointer-events-none after:absolute after:inset-0 after:-z-5 after:rounded-[inherit] after:transition-colors after:duration-150",
    "has-[>a,>button]:hover:after:bg-black/[0.04] has-[>a,>button]:active:after:bg-black/[0.07] dark:has-[>a,>button]:hover:after:bg-white/[0.06] dark:has-[>a,>button]:active:after:bg-white/[0.09]",
  ].join(" "),
  {
    variants: {
      size: {
        default:
          "gap-2.5 text-[15px] has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2 md:gap-2 md:text-[13px]",
        sm: "gap-2 text-[13px] has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5 md:text-[12px]",
        xs: "gap-1.5 rounded-[11px] text-[12px] has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1 md:rounded-[8px] md:text-[11px]",
      },
      orientation: {
        horizontal: "min-w-40 items-center",
        vertical: "w-24 flex-col has-data-[slot=attachment-content]:w-30",
      },
    },
  }
)

export type AttachmentProps = React.ComponentProps<"div"> &
  VariantProps<typeof attachmentVariants> & {
    state?: "idle" | "uploading" | "processing" | "error" | "done"
    /**
     * Renders the chip on an Apple Liquid Glass panel (responds to the global
     * glass tint). Pass `glass={false}` for the solid card style. Inside a
     * glass surface (message composer `InputGroup`, Card, Dialog, ...) the chip
     * switches to the flat Over-Glass fill automatically.
     * @default true
     */
    glass?: boolean
    /** Placement context; detected automatically inside glass surfaces. */
    surface?: "default" | "over-glass"
  }

function Attachment(props: React.ComponentProps<typeof AttachmentImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <AttachmentImpl {...props} />
    </LiquidGlassConfig>
  )
}

function AttachmentImpl({
  className,
  state = "done",
  size = "default",
  orientation = "horizontal",
  glass,
  surface: surfaceProp,
  children,
  ...props
}: AttachmentProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)

  return (
    <div
      data-slot="attachment"
      data-state={state}
      data-size={size}
      data-orientation={orientation}
      data-surface={isGlass ? "glass" : surface}
      className={cn(
        attachmentVariants({ size, orientation }),
        isGlass
          ? [
              liquidCompactPanelGlassClassName,
              "border-black/[0.06] dark:border-white/[0.1]",
            ]
          : surface === "over-glass"
            ? "border-transparent bg-(--liquid-fill-over-glass)"
            : "border-black/[0.08] bg-white dark:border-white/[0.1] dark:bg-[#1c1c1e]",
        "data-[state=error]:border-(--liquid-red)/35 data-[state=idle]:border-dashed data-[state=idle]:border-black/[0.2] dark:data-[state=idle]:border-white/[0.24]",
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? <LiquidSurfaceBackdrop radius="auto" bezel={10} size="menu" /> : null}
        <OverGlass enabled={isGlass} opaque={opaque}>{children}</OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

const attachmentMediaVariants = cva(
  [
    "relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-(--liquid-fill-bordered-ios) text-foreground/70 md:w-9 md:rounded-[7px] md:bg-(--liquid-fill-bordered-mac)",
    "group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-[7px] md:group-data-[size=xs]/attachment:rounded-[5px]",
    "group-data-[state=error]/attachment:bg-(--liquid-fill-destructive-ios) group-data-[state=error]/attachment:text-(--liquid-red)",
    "group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6!",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5 md:[&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5",
  ].join(" "),
  {
    variants: {
      variant: {
        icon: "",
        image:
          "opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "icon",
    },
  }
)

function AttachmentMedia({
  className,
  variant = "icon",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof attachmentMediaVariants>) {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(attachmentMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

function AttachmentContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={cn(
        "max-w-full min-w-0 flex-1 leading-tight group-data-[orientation=vertical]/attachment:px-1",
        className
      )}
      {...props}
    />
  )
}

function AttachmentTitle({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const reduceMotion = useLiquidReducedMotion()
  return (
    <span
      data-slot="attachment-title"
      // File names keep their own direction, so truncation never hides their start
      dir="auto"
      className={cn(
        "block max-w-full rtl:text-right min-w-0 truncate font-medium",
        !reduceMotion &&
          "group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
        className
      )}
      {...props}
    />
  )
}

function AttachmentDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-description"
      className={cn(
        "mt-0.5 block max-w-full min-w-0 truncate text-[13px] text-muted-foreground group-data-[state=error]/attachment:text-(--liquid-red) md:text-[11px]",
        className
      )}
      {...props}
    />
  )
}

function AttachmentActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-actions"
      className={cn(
        "relative z-20 flex shrink-0 items-center group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-3 group-data-[orientation=vertical]/attachment:end-3 group-data-[orientation=vertical]/attachment:gap-1",
        className
      )}
      {...props}
    />
  )
}

function AttachmentAction({
  className,
  variant,
  size = "icon-xs",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="attachment-action"
      variant={variant ?? "ghost"}
      size={size}
      className={cn("rounded-full", className)}
      {...props}
    />
  )
}

function AttachmentTrigger({
  className,
  render,
  type,
  ...props
}: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        type: render ? type : (type ?? "button"),
        className: cn(
          "absolute inset-0 z-10 cursor-pointer rounded-[inherit] outline-none",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "attachment-trigger",
    },
  })
}

function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-group"
      className={cn(
        "flex min-w-0 scroll-fade-x snap-x snap-mandatory scroll-px-1 no-scrollbar gap-2.5 overflow-x-auto overscroll-x-contain py-1 *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start md:gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
}
