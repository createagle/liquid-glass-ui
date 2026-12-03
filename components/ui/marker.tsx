import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Apple Messages / Mail section marker: secondary caption (iOS 13px ->
// macOS 11px), hairline separators and accent-colored links
const markerVariants = cva(
  [
    "group/marker relative flex min-h-4 w-full items-center gap-2 text-start text-[13px] leading-[18px] text-muted-foreground md:gap-1.5 md:text-[11px] md:leading-[14px]",
    "[&_svg:not([class*='size-'])]:size-4 md:[&_svg:not([class*='size-'])]:size-3.5",
    "[a]:text-(--liquid-blue) [a]:underline-offset-3 [a]:hover:underline",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        separator:
          "before:me-1 before:h-px before:min-w-0 before:flex-1 before:bg-black/[0.12] after:ms-1 after:h-px after:min-w-0 after:flex-1 after:bg-black/[0.12] dark:before:bg-white/[0.18] dark:after:bg-white/[0.18]",
        border:
          "border-b border-black/[0.12] pb-2 dark:border-white/[0.18] md:pb-1.5",
      },
    },
  }
)

function Marker({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof markerVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(markerVariants({ variant, className })),
      },
      props
    ),
    render,
    state: {
      slot: "marker",
      variant,
    },
  })
}

function MarkerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden="true"
      className={cn(
        "flex size-4 shrink-0 items-center justify-center md:size-3.5 [&_svg:not([class*='size-'])]:size-4 md:[&_svg:not([class*='size-'])]:size-3.5",
        className
      )}
      {...props}
    />
  )
}

function MarkerContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-content"
      className={cn(
        "min-w-0 wrap-break-word group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:text-(--liquid-blue) *:[a]:underline-offset-3 *:[a]:hover:underline [&_strong]:font-semibold [&_strong]:text-foreground/80",
        className
      )}
      {...props}
    />
  )
}

export { Marker, MarkerIcon, MarkerContent, markerVariants }
