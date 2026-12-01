"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  LiquidSurfaceBackdrop,
  OverGlass,
  useOverGlass,
  LiquidMaterial,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { Separator } from "@/components/ui/separator"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"

const buttonGroupVariants = cva(
  "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-full [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal: "",
        vertical: "flex-col",
      },
      glass: {
        // Joined Bordered buttons: full radius on the ends, straight inner edges
        false: "",
        // Apple 27 toolbar group: one shared Liquid Glass capsule whose buttons
        // keep their own shape inset by 4px (iOS 44pt) / 2px (macOS 32px), so
        // the capsule is as tall as a standalone glass button
        true: [
          "relative isolate items-center rounded-full p-1 md:p-0.5",
          "**:data-[slot=button]:h-9 md:**:data-[slot=button]:h-7",
          "**:data-[slot=button]:data-[size^=icon]:w-9 md:**:data-[slot=button]:data-[size^=icon]:w-7",
        ].join(" "),
      },
    },
    compoundVariants: [
      {
        orientation: "horizontal",
        glass: false,
        class:
          "*:data-slot:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-full! [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0",
      },
      {
        orientation: "vertical",
        glass: false,
        class:
          "*:data-slot:rounded-t-[18px] md:*:data-slot:rounded-t-[12px] *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-[18px]! md:[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-[12px]! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
      },
    ],
    defaultVariants: {
      orientation: "horizontal",
      glass: false,
    },
  }
)

export interface ButtonGroupProps
  extends React.ComponentProps<"div">,
    Omit<VariantProps<typeof buttonGroupVariants>, "glass"> {
  /**
   * Merges the buttons into one shared Liquid Glass capsule (iOS 27
   * `Toolbars / Buttons` groups, macOS 27 toolbar items). Buttons inside turn
   * the kit's Over-Glass style automatically; `variant="ghost"` gives the
   * borderless toolbar look. On a Liquid Glass surface the capsule is dropped
   * (Apple never stacks glass on glass). `glass={false}` joins the buttons
   * edge to edge instead (the kit's `Bordered` segmented row).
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
  orientation,
  glass: glassProp,
  children,
  ...props
}: ButtonGroupProps) {
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const isGlass = glass && !onGlass

  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      data-glass={isGlass ? "true" : undefined}
      className={cn(
        buttonGroupVariants({ orientation, glass: isGlass }),
        className
      )}
      {...props}
    >
      {isGlass ? <LiquidSurfaceBackdrop size="small" /> : null}
      <LiquidMaterial glass={glass}>
        <OverGlass enabled={isGlass}>{children}</OverGlass>
      </LiquidMaterial>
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
          "flex items-center gap-2 rounded-full bg-(--apple-fill-bordered-ios) px-4 text-[15px] font-medium text-muted-foreground md:bg-(--apple-fill-bordered-mac) md:px-3 md:text-[13px] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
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
