"use client"

import * as React from "react"
import { cn } from "cn"

import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"
import { hasContent, SkeletonText } from "@/components/ui/skeleton"

/** `Card`'s `loading`, read by the parts that draw placeholders. */
const CardLoadingContext = React.createContext(false)

/**
 * Whether a part draws its placeholder: it's loading (its own `loading` wins
 * over the card's) and has nothing to show yet.
 */
function useCardPlaceholder(
  loading: boolean | undefined,
  children: React.ReactNode
) {
  const cardLoading = React.useContext(CardLoadingContext)
  return (loading ?? cardLoading) && !hasContent(children)
}

interface CardPartLoadingProps {
  /** Overrides the card's `loading` for this part only (placeholder only while it has no content). */
  loading?: boolean
}

export interface CardProps extends React.ComponentProps<"div"> {
  /**
   * Density and corner-radius scale.
   * @default "default"
   */
  size?: "default" | "sm"
  /**
   * Renders the Apple Liquid Glass translucent surface by default.
   * Pass `glass={false}` for a solid iOS/macOS grouped card surface.
   * @default true
   */
  glass?: boolean
  /**
   * Placement context. Inside another Liquid Glass surface (Dialog, Popover,
   * glass Card, ...) it is detected as `over-glass` automatically and renders the
   * macOS 27 Group Box translucent fill instead of nested glass.
   */
  surface?: "default" | "over-glass"
  /**
   * The data is still loading: `CardTitle`, `CardDescription` and
   * `CardContent` that have nothing to show yet (`undefined`, `null`, `""` or
   * an empty array) draw skeleton lines at the size of their text. Parts that
   * already have content, such as a fixed title, show it as usual, and
   * `CardAction` / `CardFooter` never change. Each of those three parts also
   * takes its own `loading` to override this one.
   * @default false
   */
  loading?: boolean
}

function Card(props: React.ComponentProps<typeof CardImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <CardImpl {...props} />
    </LiquidGlassConfig>
  )
}

function CardImpl({
  className,
  size = "default",
  glass,
  surface: surfaceProp,
  loading = false,
  children,
  ...props
}: CardProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)

  return (
    <div
      data-slot="card"
      data-size={size}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      className={cn(
        "group/card relative isolate flex min-h-0 min-w-0 flex-col gap-(--card-spacing) overflow-clip py-(--card-spacing) text-sm text-card-foreground [--card-spacing:--spacing(5)] md:[--card-spacing:--spacing(4)]",
        "rounded-[26px] md:rounded-[22px] data-[size=sm]:rounded-[20px] md:data-[size=sm]:rounded-[16px]",
        "has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3.5)] md:data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0",
        "*:[img:first-child]:rounded-t-[inherit] *:[img:last-child]:rounded-b-[inherit]",
        isGlass
          ? "bg-transparent shadow-[0_14px_38px_-10px_var(--liquid-panel-shadow),0_2px_10px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.88)] dark:shadow-[0_18px_44px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]"
          : // Over-Glass: a flat well on the enclosing glass surface
            "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)]",
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? (
          <LiquidSurfaceBackdrop
            radius="auto"
            bezel={24}
            size="medium"
          />
        ) : null}
        <OverGlass enabled={isGlass} opaque={opaque}>
          <CardLoadingContext.Provider value={loading}>
            {children}
          </CardLoadingContext.Provider>
        </OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min grid-cols-1 items-start gap-1 rounded-t-[inherit] px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:border-black/[0.06] [.border-b]:pb-(--card-spacing) dark:[.border-b]:border-white/[0.08]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  loading: loadingProp,
  children,
  ...props
}: React.ComponentProps<"div"> & CardPartLoadingProps) {
  const placeholder = useCardPlaceholder(loadingProp, children)
  return (
    <div
      data-slot="card-title"
      className={cn(
        "min-w-0 font-heading text-[16px] leading-snug font-semibold tracking-[-0.015em] text-foreground md:text-[15px] group-data-[size=sm]/card:text-[14px]",
        className
      )}
      {...props}
    >
      {placeholder ? <SkeletonText className="w-[9em]" /> : children}
    </div>
  )
}

function CardDescription({
  className,
  loading: loadingProp,
  children,
  ...props
}: React.ComponentProps<"div"> & CardPartLoadingProps) {
  const placeholder = useCardPlaceholder(loadingProp, children)
  return (
    <div
      data-slot="card-description"
      className={cn(
        "min-w-0 text-[13.5px] leading-relaxed text-muted-foreground md:text-[13px]",
        className
      )}
      {...props}
    >
      {placeholder ? <SkeletonText className="w-[16em]" /> : children}
    </div>
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({
  className,
  loading: loadingProp,
  children,
  ...props
}: React.ComponentProps<"div"> & CardPartLoadingProps) {
  const placeholder = useCardPlaceholder(loadingProp, children)
  return (
    <div
      data-slot="card-content"
      className={cn("min-w-0 px-(--card-spacing)", className)}
      {...props}
    >
      {placeholder ? <SkeletonText lines={3} /> : children}
    </div>
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 rounded-b-[inherit] border-t border-black/[0.06] bg-black/[0.025] p-(--card-spacing) dark:border-white/[0.08] dark:bg-white/[0.035]",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
