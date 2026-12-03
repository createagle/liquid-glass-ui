"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  LiquidMaterial,
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"
import { Separator } from "@/components/ui/separator"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"

const buttonGroupVariants = cva(
  [
    "relative isolate flex w-fit items-center gap-0.5 rounded-full p-1 md:p-0.5",
    "*:focus-visible:relative *:focus-visible:z-10",
    "has-[>[data-slot=button-group]]:gap-2 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
    "**:data-[slot=button]:h-9 md:**:data-[slot=button]:h-7",
    "**:data-[slot=button]:data-[size^=icon]:w-9 md:**:data-[slot=button]:data-[size^=icon]:w-7",
    "**:data-[slot=button-group-text]:h-9 md:**:data-[slot=button-group-text]:h-7",
  ].join(" "),
  {
    variants: {
      orientation: {
        horizontal: "",
        vertical: "flex-col items-stretch rounded-[22px] md:rounded-[14px]",
      },
      surface: {
        capsule: "",
        "over-glass": "bg-(--liquid-fill-over-glass)",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
      surface: "capsule",
    },
  }
)

export interface ButtonGroupProps
  extends React.ComponentProps<"div">,
    Omit<VariantProps<typeof buttonGroupVariants>, "surface"> {
  /**
   * Merges the buttons into one shared Liquid Glass capsule (iOS 27
   * `Toolbars / Buttons` groups, macOS 27 toolbar items). Buttons inside turn
   * the kit's Over-Glass style automatically; `variant="ghost"` gives the
   * borderless toolbar look. `glass={false}` keeps the exact same rounded
   * capsule geometry rendered 100% opaque. Inside another glass surface, it
   * renders a flat Over-Glass capsule automatically.
   * @default true
   */
  glass?: boolean
}

function ButtonGroup(props: React.ComponentProps<typeof ButtonGroupImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ButtonGroupImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ButtonGroupImpl({
  className,
  orientation = "horizontal",
  glass: glassProp,
  children,
  ...props
}: ButtonGroupProps) {
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const isSurface = !onGlass
  const opaque = isSurface && !glass

  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      data-glass={isSurface && glass ? "true" : undefined}
      {...liquidOpaqueSurfaceProps(opaque)}
      className={cn(
        buttonGroupVariants({
          orientation,
          surface: isSurface ? "capsule" : "over-glass",
        }),
        className
      )}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isSurface ? <LiquidSurfaceBackdrop size="small" /> : null}
        <OverGlass enabled={isSurface} opaque={opaque}>
          <LiquidMaterial glass={glass}>{children}</LiquidMaterial>
        </OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-2 rounded-full bg-(--liquid-fill-bordered-ios) px-4 text-[15px] font-medium text-muted-foreground md:bg-(--liquid-fill-bordered-mac) md:px-3 md:text-[13px] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  })
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-black/[0.1] dark:bg-white/[0.14] data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
