"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  liquidCompactPanelGlassClassName,
  LiquidSurfaceBackdrop,
  OverGlass,
  useOverGlass,
  LiquidMaterial,
  useInheritedGlass,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"

/* -------------------------------------------------------------------------- */
/* Group                                                                      */
/* -------------------------------------------------------------------------- */

/** Consecutive bubbles from one sender, stacked tight like Apple Messages. */
function BubbleGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-group"
      // Full row width so each bubble's max-width resolves against the row
      className={cn("flex w-full min-w-0 flex-col gap-1 md:gap-0.5", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Bubble                                                                     */
/* -------------------------------------------------------------------------- */

const bubbleVariants = cva(
  [
    "group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1 md:max-w-[72%]",
    "group-data-[align=end]/message:self-end data-[align=end]:self-end data-[variant=ghost]:max-w-full",
    // Leave room for tapback reactions that hang off the bubble edge
    "has-[>[data-slot=bubble-reactions][data-side=bottom]]:mb-4 has-[>[data-slot=bubble-reactions][data-side=top]]:mt-4",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        secondary: "",
        muted: "",
        tinted: "",
        outline: "",
        ghost: "",
        destructive: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

type BubbleVariant = NonNullable<VariantProps<typeof bubbleVariants>["variant"]>

/** Variants that have a neutral fill and can turn into Liquid Glass. */
const GLASS_CAPABLE: ReadonlySet<BubbleVariant> = new Set([
  "secondary",
  "muted",
  "outline",
])

interface BubbleContextValue {
  variant: BubbleVariant
  surface: "default" | "glass" | "over-glass"
}

const BubbleContext = React.createContext<BubbleContextValue>({
  variant: "default",
  surface: "default",
})

export type BubbleProps = React.ComponentProps<"div"> &
  VariantProps<typeof bubbleVariants> & {
    align?: "start" | "end"
    /**
     * Renders the neutral bubbles (`secondary` / `muted` / `outline`) as Apple
     * Liquid Glass (responds to the global glass tint), for conversations over
     * a wallpaper or imagery. `glass={false}` gives Apple Messages' solid
     * bubbles. `default` / `tinted` / `destructive` keep their color fills.
     * @default true
     */
    glass?: boolean
    /**
     * Placement context; detected automatically inside glass surfaces, where
     * neutral bubbles switch to the flat Over-Glass fill.
     */
    surface?: "default" | "over-glass"
  }

function Bubble(props: React.ComponentProps<typeof BubbleImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <BubbleImpl {...props} />
    </LiquidGlassConfig>
  )
}

function BubbleImpl({
  variant = "default",
  align = "start",
  glass: glassProp,
  surface: surfaceProp,
  className,
  ...props
}: BubbleProps) {
  const glass = useInheritedGlass(glassProp)
  const onGlass = useOverGlass()
  const resolvedVariant: BubbleVariant = variant ?? "default"
  const overGlass = (surfaceProp ?? (onGlass ? "over-glass" : "default")) === "over-glass"
  const neutral = GLASS_CAPABLE.has(resolvedVariant)

  const surface: BubbleContextValue["surface"] =
    neutral && overGlass ? "over-glass" : neutral && glass ? "glass" : "default"

  const context = React.useMemo(
    () => ({ variant: resolvedVariant, surface }),
    [resolvedVariant, surface]
  )

  return (
    <LiquidMaterial glass={glass}>
      <BubbleContext.Provider value={context}>
        <div
          data-slot="bubble"
          data-variant={resolvedVariant}
          data-align={align}
          data-surface={surface}
          className={cn(bubbleVariants({ variant: resolvedVariant }), className)}
          {...props}
        />
      </BubbleContext.Provider>
    </LiquidMaterial>
  )
}

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

// Apple Messages bubble: iOS 27 `Body` 17/22 in an 18px capsule ->
// macOS 27 13/18 in a 14px capsule
const bubbleContentBase = [
  "relative w-fit max-w-full min-h-0 min-w-0 overflow-clip rounded-[18px] border border-transparent px-3 py-[7px] text-[17px] leading-[22px] tracking-[-0.43px] wrap-break-word",
  "md:rounded-[14px] md:px-2.5 md:py-[5px] md:text-[13px] md:leading-[18px] md:tracking-normal",
  "group-data-[align=end]/bubble:self-end",
  "[button]:text-start [button,a]:cursor-pointer [button,a]:transition-[background-color,filter] [button,a]:duration-150 [button,a]:outline-none [button,a]:focus-visible:ring-3 [button,a]:focus-visible:ring-(--liquid-blue)/40",
].join(" ")

const bubbleContentVariants: Record<BubbleVariant, string> = {
  // Sent message: solid accent (iMessage blue follows the accent color)
  default:
    "bg-(--liquid-accent) text-white [button,a]:hover:bg-(--liquid-accent-pressed) [button,a]:active:brightness-95",
  // Received message: iOS 27 / macOS 27 Messages gray
  secondary:
    "bg-[#e9e9eb] text-foreground [button,a]:hover:bg-[#dedee0] dark:bg-[#262629] dark:[button,a]:hover:bg-[#303033]",
  muted:
    "bg-(--liquid-fill-bordered-ios) text-foreground [button,a]:hover:bg-(--liquid-fill-bordered-ios-pressed) md:bg-(--liquid-fill-bordered-mac) md:[button,a]:hover:bg-(--liquid-fill-bordered-mac-hover)",
  tinted:
    "bg-[color-mix(in_srgb,var(--liquid-accent)_14%,var(--liquid-fill-base,var(--background)))] text-foreground [button,a]:hover:bg-[color-mix(in_srgb,var(--liquid-accent)_20%,var(--liquid-fill-base,var(--background)))] dark:bg-[color-mix(in_srgb,var(--liquid-accent)_26%,var(--liquid-fill-base,var(--background)))] dark:[button,a]:hover:bg-[color-mix(in_srgb,var(--liquid-accent)_32%,var(--liquid-fill-base,var(--background)))]",
  outline:
    "border-black/[0.1] bg-background text-foreground [button,a]:hover:bg-[color-mix(in_srgb,black_4%,var(--liquid-fill-base,var(--background)))] dark:border-white/[0.14] dark:[button,a]:hover:bg-[color-mix(in_srgb,white_6%,var(--liquid-fill-base,var(--background)))]",
  ghost:
    "rounded-none bg-transparent p-0 text-foreground md:rounded-none md:p-0 [button,a]:hover:bg-black/[0.04] dark:[button,a]:hover:bg-white/[0.06]",
  destructive:
    "bg-(--liquid-fill-destructive-ios) text-(--liquid-red) [button,a]:hover:bg-(--liquid-fill-destructive-ios-pressed) md:bg-(--liquid-fill-destructive-mac) md:text-(--liquid-label-destructive-mac) md:[button,a]:hover:bg-(--liquid-fill-destructive-mac-pressed)",
}

const bubbleContentGlass = [
  "isolate text-foreground",
  liquidCompactPanelGlassClassName,
  // Hover wash between the glass layer and the text
  "[button,a]:after:pointer-events-none [button,a]:after:absolute [button,a]:after:inset-0 [button,a]:after:-z-5 [button,a]:after:rounded-[inherit] [button,a]:after:transition-colors [button,a]:hover:after:bg-black/[0.04] dark:[button,a]:hover:after:bg-white/[0.06]",
].join(" ")

const bubbleContentOverGlass =
  "border-transparent bg-(--liquid-fill-over-glass) text-foreground [button,a]:hover:bg-(--liquid-fill-over-glass-pressed)"

function BubbleContent({
  className,
  render,
  children,
  ...props
}: useRender.ComponentProps<"div">) {
  const { variant, surface } = React.useContext(BubbleContext)
  const isGlass = surface === "glass"

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          bubbleContentBase,
          surface === "glass"
            ? [
                bubbleContentGlass,
                variant === "outline" &&
                  "border-black/[0.08] dark:border-white/[0.12]",
              ]
            : surface === "over-glass"
              ? bubbleContentOverGlass
              : bubbleContentVariants[variant],
          className
        ),
        children: (
          <>
            {isGlass ? (
              <LiquidSurfaceBackdrop
                radius="auto"
                bezel={14}
                size="menu"
              />
            ) : null}
            <OverGlass enabled={isGlass}>{children}</OverGlass>
          </>
        ),
      },
      props
    ),
    render,
    state: {
      slot: "bubble-content",
    },
  })
}

/* -------------------------------------------------------------------------- */
/* Reactions                                                                  */
/* -------------------------------------------------------------------------- */

// Apple Messages tapback: a small elevated pill hanging off the bubble corner,
// kept solid so it reads on top of any bubble color
const bubbleReactionsVariants = cva(
  [
    "absolute z-10 flex w-fit shrink-0 items-center justify-center gap-0.5 rounded-full px-2 py-0.5 text-[15px] leading-5 md:px-1.5 md:text-[13px] md:leading-[18px]",
    "bg-white text-foreground shadow-[0_2px_8px_-2px_rgba(0,0,0,0.16),0_0_0_0.5px_rgba(0,0,0,0.08)] dark:bg-[#3a3a3c] dark:shadow-[0_2px_10px_-2px_rgba(0,0,0,0.6),0_0_0_0.5px_rgba(255,255,255,0.12)]",
    "has-[button]:p-0.5",
  ].join(" "),
  {
    variants: {
      side: {
        top: "top-0 -translate-y-3/4",
        bottom: "bottom-0 translate-y-3/4",
      },
      align: {
        start: "start-3 md:start-2.5",
        end: "end-3 md:end-2.5",
      },
    },
    defaultVariants: {
      side: "bottom",
      align: "end",
    },
  }
)

function BubbleReactions({
  side = "bottom",
  align = "end",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "end"
  side?: "top" | "bottom"
}) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      className={cn(bubbleReactionsVariants({ side, align }), className)}
      {...props}
    />
  )
}

export { BubbleGroup, Bubble, BubbleContent, BubbleReactions }
