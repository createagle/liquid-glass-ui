"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Separator } from "@/components/ui/separator"
import {
  LiquidSurfaceBackdrop,
  liquidPanelGlassClassName,
  OverGlass,
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"
import { hasContent, Skeleton, SkeletonText } from "@/components/ui/skeleton"

/** `Item`'s `loading`, read by the parts that draw placeholders. */
const ItemLoadingContext = React.createContext(false)

/**
 * Whether a part draws its placeholder: it's loading (its own `loading` wins
 * over the item's) and has nothing to show yet.
 */
function useItemPlaceholder(
  loading: boolean | undefined,
  children: React.ReactNode
) {
  const itemLoading = React.useContext(ItemLoadingContext)
  return (loading ?? itemLoading) && !hasContent(children)
}

interface ItemPartLoadingProps {
  /** Overrides the item's `loading` for this part only (placeholder only while it has no content). */
  loading?: boolean
}

function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="list"
      data-slot="item-group"
      className={cn(
        "group/item-group flex w-full flex-col gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={cn("my-2", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  [
    // Apple 27 list cell: 18px (iOS inset grouped) -> 12px (macOS) corners
    "group/item flex w-full flex-wrap items-center rounded-[18px] border text-[15px] transition-colors duration-150 outline-none md:rounded-[12px] md:text-[13px]",
    "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
    "[a]:cursor-pointer [a]:hover:bg-black/[0.04] [a]:active:bg-black/[0.07] dark:[a]:hover:bg-white/[0.06] dark:[a]:active:bg-white/[0.09]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "border-transparent",
        outline:
          "border-black/[0.1] dark:border-white/[0.12]",
        muted:
          "border-transparent bg-white/75 shadow-[0_0_0_0.5px_rgba(0,0,0,0.05)] dark:bg-white/[0.06] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.06)]",
      },
      size: {
        default: "gap-3 px-4 py-3 md:gap-2.5 md:px-3 md:py-2.5",
        sm: "gap-2.5 px-3.5 py-2.5 md:px-3 md:py-2",
        xs: "gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export type ItemProps = useRender.ComponentProps<"div"> &
  VariantProps<typeof itemVariants> & {
    /**
     * Renders the `outline` / `muted` cell on an Apple Liquid Glass panel
     * (responds to the global glass tint). Pass `glass={false}` for the solid
     * style. The `default` variant is a transparent row and never glass, and
     * no cell is glass inside another glass surface.
     * @default true
     */
    glass?: boolean
    /** Placement context; detected automatically inside glass surfaces. */
    surface?: "default" | "over-glass"
    /**
     * The data is still loading: `ItemMedia`, `ItemTitle` and
     * `ItemDescription` that have nothing to show yet (`undefined`, `null`,
     * `""` or an empty array) draw skeletons at their own size. Parts that
     * already have content, such as a fixed icon, show it as usual, and
     * actions, header and footer never change. Each of those three parts also
     * takes its own `loading` to override this one.
     * @default false
     */
    loading?: boolean
  }

function Item(props: React.ComponentProps<typeof ItemImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <ItemImpl {...props} />
    </LiquidGlassConfig>
  )
}

function ItemImpl({
  className,
  variant = "default",
  size = "default",
  glass,
  surface: surfaceProp,
  loading = false,
  render,
  children,
  ...props
}: ItemProps) {
  const { surface, isGlass: glassSurface, opaque: opaqueSurface } =
    useGlassPanel(glass, surfaceProp)
  // `default` items are plain rows: only the card variants carry a surface
  const isGlass = glassSurface && variant !== "default"
  const opaque = opaqueSurface && isGlass

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          itemVariants({ variant, size }),
          isGlass && [
            "relative isolate dark:bg-transparent",
            liquidPanelGlassClassName,
          ],
          className
        ),
        children: (
          <LiquidOpaqueSurface enabled={opaque}>
            {isGlass ? <LiquidSurfaceBackdrop radius="auto" size="medium" bezel={16} /> : null}
            <OverGlass enabled={isGlass} opaque={opaque}>
              <ItemLoadingContext.Provider value={loading}>
                {children}
              </ItemLoadingContext.Provider>
            </OverGlass>
          </LiquidOpaqueSurface>
        ),
        "aria-busy": loading || undefined,
        ...(loading ? { "data-loading": "" } : null),
        ...liquidOpaqueSurfaceProps(opaque),
      },
      props
    ),
    render,
    state: {
      slot: "item",
      variant,
      size,
      glass: isGlass,
      surface,
    },
  })
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "text-(--liquid-blue) [&_svg:not([class*='size-'])]:size-5 md:[&_svg:not([class*='size-'])]:size-4",
        image:
          "size-11 overflow-hidden rounded-[10px] group-data-[size=sm]/item:size-9 group-data-[size=xs]/item:size-7 md:size-10 md:rounded-[8px] md:group-data-[size=sm]/item:size-8 md:group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/** Placeholder per media variant: icon square, image fill, or an avatar circle. */
const itemMediaSkeletonClassName = {
  icon: "size-5 rounded-[6px] md:size-4 md:rounded-[5px]",
  image: "size-full rounded-none",
  default: "size-10 rounded-full md:size-8",
} as const

function ItemMedia({
  className,
  variant = "default",
  loading: loadingProp,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof itemMediaVariants> &
  ItemPartLoadingProps) {
  const placeholder = useItemPlaceholder(loadingProp, children)
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    >
      {placeholder ? (
        <Skeleton className={itemMediaSkeletonClassName[variant ?? "default"]} />
      ) : (
        children
      )}
    </div>
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({
  className,
  loading: loadingProp,
  children,
  ...props
}: React.ComponentProps<"div"> & ItemPartLoadingProps) {
  const placeholder = useItemPlaceholder(loadingProp, children)
  return (
    <div
      data-slot="item-title"
      className={cn(
        "line-clamp-1 flex w-fit items-center gap-2 text-[17px] leading-snug font-normal tracking-[-0.02em] md:text-[13px] md:font-medium md:tracking-normal",
        className
      )}
      {...props}
    >
      {placeholder ? <SkeletonText className="w-[8em]" /> : children}
    </div>
  )
}

function ItemDescription({
  className,
  loading: loadingProp,
  children,
  ...props
}: React.ComponentProps<"p"> & ItemPartLoadingProps) {
  const placeholder = useItemPlaceholder(loadingProp, children)
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-start text-[15px] leading-normal font-normal text-muted-foreground group-data-[size=xs]/item:text-[13px] md:text-[12px] md:group-data-[size=xs]/item:text-[11px] [&>a]:text-(--liquid-blue) [&>a]:underline-offset-4 [&>a:hover]:underline",
        className
      )}
      {...props}
    >
      {placeholder ? <SkeletonText className="w-[15em]" /> : children}
    </p>
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}
