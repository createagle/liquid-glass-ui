"use client"

import * as React from "react"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"
import { cn } from "cn"

import { Button, type ButtonProps } from "@/components/ui/button"
import {
  ControlLayer,
  LiquidSurfaceBackdrop,
  OverGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"

/**
 * Apple 27 toolbar: the Liquid Glass *control layer* that floats above
 * content (SwiftUI `.toolbar`). The bar itself is transparent; every control
 * inside defaults to glass without passing `glass`:
 *
 * - a standalone `ToolbarButton` is its own glass circle / capsule;
 * - a `ToolbarGroup` merges several buttons into one shared glass capsule
 *   whose buttons turn borderless (Over-Glass), like the system groups items;
 * - `Toggle`, `ToggleGroup`, `Input`, `Select` inside follow the same rules.
 *
 * Built on Base UI Toolbar (roving focus, arrow-key navigation).
 */
function Toolbar({
  className,
  orientation = "horizontal",
  children,
  ...props
}: ToolbarPrimitive.Root.Props) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      orientation={orientation}
      className={cn(
        "group/toolbar flex w-full items-center gap-2.5 md:gap-2",
        "data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <ControlLayer>{children}</ControlLayer>
    </ToolbarPrimitive.Root>
  )
}

/**
 * Several toolbar items sharing one Liquid Glass capsule (iOS 27
 * `Toolbars / Buttons` groups, macOS 27 toolbar segmented items). Items keep
 * the standalone control height: the capsule is 44pt / 32px tall with a 4px /
 * 2px inset around 36pt / 28px buttons.
 */
function ToolbarGroup({
  className,
  children,
  ...props
}: ToolbarPrimitive.Group.Props) {
  const onGlass = useOverGlass()
  const isGlass = !onGlass

  return (
    <ToolbarPrimitive.Group
      data-slot="toolbar-group"
      data-glass={isGlass ? "true" : undefined}
      className={cn(
        "relative isolate flex items-center rounded-full p-1 md:p-0.5",
        "group-data-[orientation=vertical]/toolbar:flex-col",
        // Buttons inside are inset in the shared capsule
        "**:data-[slot=button]:h-9 md:**:data-[slot=button]:h-7",
        "**:data-[slot=button]:data-[size^=icon]:w-9 md:**:data-[slot=button]:data-[size^=icon]:w-7",
        className
      )}
      {...props}
    >
      {isGlass ? <LiquidSurfaceBackdrop size="small" /> : null}
      <OverGlass enabled={isGlass}>{children}</OverGlass>
    </ToolbarPrimitive.Group>
  )
}

export type ToolbarButtonProps = ButtonProps &
  Pick<ToolbarPrimitive.Button.Props, "focusableWhenDisabled">

/**
 * A toolbar item. Defaults to the borderless (`ghost`) style: glass on its
 * own, borderless inside a `ToolbarGroup`. Use `variant="default"` for the
 * prominent (accent) action, e.g. "Done".
 */
function ToolbarButton({
  variant = "ghost",
  focusableWhenDisabled,
  disabled,
  ...props
}: ToolbarButtonProps) {
  return (
    <ToolbarPrimitive.Button
      disabled={disabled}
      focusableWhenDisabled={focusableWhenDisabled}
      render={<Button variant={variant} disabled={disabled} {...props} />}
    />
  )
}

/** Hairline between toolbar items or groups. */
function ToolbarSeparator({
  className,
  ...props
}: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn(
        "shrink-0 bg-black/[0.12] dark:bg-white/[0.16]",
        "data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px",
        "data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-5",
        className
      )}
      {...props}
    />
  )
}

/** Flexible space that pushes the following items to the far edge. */
function ToolbarSpacer({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="toolbar-spacer"
      className={cn("flex-1", className)}
      {...props}
    />
  )
}

export { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarSpacer }
