"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  liquidControlGlassClassName,
  liquidFieldWashClassName,
  OverGlass,
  useLiquidFieldRefraction,
  useOverGlass,
  LiquidMaterial,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"

type InputGroupSize = "sm" | "default" | "lg"

const InputGroupContext = React.createContext<{ size: InputGroupSize }>({
  size: "default",
})

/**
 * Apple 27 Text Field with accessories (search fields, token fields, URL
 * bars). The group owns the field surface — glass, Over-Glass or solid, with
 * the same metrics as `Input` — and the inner control is transparent, so
 * leading / trailing icons, text and buttons sit inside one capsule.
 */
const inputGroupVariants = cva(
  [
    "group/input-group relative flex w-full min-w-0 items-center rounded-full border border-transparent text-foreground outline-none",
    "transition-[background-color,border-color,box-shadow] duration-180 ease-out motion-reduce:transition-none",
    // Apple 27 focus ring (3.5px accent glow), driven by the inner control
    "has-[[data-slot=input-group-control]:focus-visible]:border-(--liquid-blue)/85 has-[[data-slot=input-group-control]:focus-visible]:ring-[3.5px] has-[[data-slot=input-group-control]:focus-visible]:ring-(--liquid-blue)/30",
    // Validation error
    "has-[[data-slot][aria-invalid=true]]:border-(--liquid-red)/80 has-[[data-slot][aria-invalid=true]]:ring-[3px] has-[[data-slot][aria-invalid=true]]:ring-(--liquid-red)/22",
    // Only a disabled field disables the group (a disabled send button must not)
    "has-[[data-slot=input-group-control]:disabled]:pointer-events-none has-[[data-slot=input-group-control]:disabled]:opacity-45",
    // Multi-line layouts (textarea, block addons) become a rounded well
    "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto",
    "has-[>[data-align=block-end]]:rounded-[18px] has-[>[data-align=block-start]]:rounded-[18px] has-[>textarea]:rounded-[18px]",
    "md:has-[>[data-align=block-end]]:rounded-[12px] md:has-[>[data-align=block-start]]:rounded-[12px] md:has-[>textarea]:rounded-[12px]",
    "has-[>[data-align=block-end]]:[&>input]:pt-2.5 has-[>[data-align=block-start]]:[&>input]:pb-2.5",
    "has-[>[data-align=inline-end]]:[&>input]:pe-1.5 has-[>[data-align=inline-start]]:[&>input]:ps-1.5",
  ].join(" "),
  {
    variants: {
      size: {
        // Same ladder as `Input` (iOS 27 touch -> macOS 27 precision)
        sm: "h-9 md:h-7",
        default: "h-11 md:h-8.5",
        lg: "h-12 md:h-10",
      },
      appearance: {
        default:
          "bg-white shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)] hover:bg-white dark:bg-[#1e1e1e] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(255,255,255,0.12)] dark:hover:bg-[#242424]",
        "over-glass":
          "bg-black/[0.05] shadow-[inset_0_1px_1px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.08)] hover:bg-black/[0.07] has-[[data-slot=input-group-control]:focus-visible]:bg-white/85 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.28),0_0_0_0.5px_rgba(255,255,255,0.1)] dark:hover:bg-white/[0.11] dark:has-[[data-slot=input-group-control]:focus-visible]:bg-white/[0.12]",
        glass: cn(
          "isolate",
          liquidControlGlassClassName,
          "hover:bg-white/10 dark:hover:bg-white/6",
          liquidFieldWashClassName
        ),
      },
    },
    defaultVariants: {
      size: "default",
      appearance: "default",
    },
  }
)

export interface InputGroupProps
  extends Omit<React.ComponentProps<"div">, "size"> {
  /** Field height, shared with the inner `InputGroupInput`. @default "default" */
  size?: InputGroupSize
  /**
   * Placement context; detected automatically inside Liquid Glass surfaces
   * (`over-glass` renders the kit's flat Over-Glass well).
   */
  surface?: "default" | "over-glass"
  /**
   * Applies the shared Liquid Glass `Regular - Small` control material (same
   * as glass `Input` / `Button`). On by default when standalone; never stacked
   * on an Over-Glass surface.
   */
  glass?: boolean
}

function InputGroup(props: React.ComponentProps<typeof InputGroupImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <InputGroupImpl {...props} />
    </LiquidGlassConfig>
  )
}

function InputGroupImpl({
  className,
  size = "default",
  surface: surfaceProp,
  glass,
  ref,
  style,
  children,
  ...props
}: InputGroupProps) {
  const onGlass = useOverGlass()
  const surface = surfaceProp ?? (onGlass ? "over-glass" : "default")
  const resolvedGlass = useInheritedGlass(glass)
  const isGlass = surface !== "over-glass" && resolvedGlass
  const refraction = useLiquidFieldRefraction<HTMLDivElement>(isGlass, ref)

  return (
    <>
      <div
        ref={refraction.ref}
        data-slot="input-group"
        data-size={size}
        data-surface={surface}
        data-glass={isGlass ? "true" : undefined}
        role="group"
        className={cn(
          inputGroupVariants({
            size,
            appearance: isGlass ? "glass" : surface,
          }),
          className
        )}
        style={isGlass ? { ...refraction.style, ...style } : style}
        {...props}
      >
        <LiquidMaterial glass={resolvedGlass}>
          <OverGlass enabled={isGlass}>
            <InputGroupContext.Provider value={{ size }}>
              {children}
            </InputGroupContext.Provider>
          </OverGlass>
        </LiquidMaterial>
      </div>
      {isGlass ? refraction.portal : null}
    </>
  )
}

const inputGroupAddonVariants = cva(
  [
    "flex h-auto cursor-text items-center justify-center gap-2 font-medium text-muted-foreground select-none",
    "text-[15px] md:text-[13px]",
    "[&>svg:not([class*='size-'])]:size-[18px] md:[&>svg:not([class*='size-'])]:size-4",
    "[&>kbd]:rounded-full",
  ].join(" "),
  {
    variants: {
      align: {
        "inline-start":
          "order-first ps-3.5 has-[>button]:ps-1.5 has-[>kbd]:ps-2 md:ps-3 md:has-[>button]:ps-1",
        "inline-end":
          "order-last pe-3.5 has-[>button]:pe-1.5 has-[>kbd]:pe-2 md:pe-3 md:has-[>button]:pe-1",
        "block-start":
          "order-first w-full justify-start px-4 pt-3 md:px-3 md:pt-2.5 [.border-b]:pb-2.5",
        "block-end":
          "order-last w-full justify-start px-4 pb-3 md:px-3 md:pb-2.5 [.border-t]:pt-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement
          ?.querySelector<HTMLElement>("input, textarea")
          ?.focus()
      }}
      {...props}
    />
  )
}

/**
 * A field accessory: its material belongs to the `InputGroup` (Over-Glass in a
 * glass field, the kit's Bordered style in an opaque one), never its own glass.
 */
function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "type" | "glass"> & {
  size?: "xs" | "sm" | "icon-xs" | "icon-sm"
  type?: "button" | "submit" | "reset"
}) {
  return (
    <Button
      glass={false}
      type={type}
      data-size={size}
      variant={variant}
      size={size}
      className={cn("shadow-none", className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-[15px] text-muted-foreground md:text-[13px] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[18px] md:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

/** Strips the field surface: the group container owns it. */
const bareControlClassName =
  "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 hover:bg-transparent focus-visible:border-0 focus-visible:bg-transparent focus-visible:ring-0 disabled:bg-transparent aria-invalid:border-0 aria-invalid:ring-0 dark:bg-transparent dark:shadow-none dark:hover:bg-transparent dark:focus-visible:bg-transparent dark:disabled:bg-transparent"

function InputGroupInput({
  className,
  size,
  ...props
}: React.ComponentProps<typeof Input>) {
  const group = React.useContext(InputGroupContext)

  return (
    <Input
      data-slot="input-group-control"
      glass={false}
      surface="default"
      size={size ?? group.size}
      className={cn(bareControlClassName, "h-full", className)}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      data-slot="input-group-control"
      glass={false}
      surface="default"
      className={cn(bareControlClassName, "resize-none py-2.5", className)}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
  inputGroupVariants,
}
