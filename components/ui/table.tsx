"use client"

import * as React from "react"
import { cn } from "cn"

import {
  LiquidSurfaceBackdrop,
  liquidPanelGlassClassName,
  OverGlass,
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig } from "@/components/ui/liquid-glass-provider"

export interface TableProps extends React.ComponentProps<"table"> {
  /**
   * Renders on an Apple Liquid Glass panel (responds to the global glass
   * tint). Pass `glass={false}` for the solid style. Inside another glass
   * surface it is never glass (no glass on glass).
   * @default true
   */
  glass?: boolean
  /** Placement context; detected automatically inside glass surfaces. */
  surface?: "default" | "over-glass"
  /**
   * Classes for the scroll container around `<table>` (e.g. `min-h-0 flex-1 overflow-y-auto`
   * for a fixed-height table whose body scrolls under a sticky header).
   */
  containerClassName?: string
}

function Table(props: React.ComponentProps<typeof TableImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <TableImpl {...props} />
    </LiquidGlassConfig>
  )
}

function TableImpl({
  className,
  glass,
  surface: surfaceProp,
  containerClassName,
  children,
  ...props
}: TableProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)

  const table = (
    <div
      data-slot="table-container"
      className={cn("relative w-full overflow-x-auto", containerClassName)}
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-[15px] md:text-[13px]", className)}
        {...props}
      >
        {children}
      </table>
    </div>
  )

  if (!isGlass) return table

  // The glass layer sits outside the scroller so it never scrolls away
  return (
    <div
      data-slot="table-glass"
      data-glass="true"
      data-surface={surface}
      className={cn(
        "relative isolate flex min-h-0 w-full flex-col rounded-[22px] px-2 py-1.5 md:rounded-[14px] md:px-1.5 md:py-1",
        liquidPanelGlassClassName
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        <LiquidSurfaceBackdrop radius="auto" size="medium" bezel={20} />
        <OverGlass opaque={opaque}>{table}</OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-black/[0.1] bg-black/[0.025] font-medium dark:border-white/[0.12] dark:bg-white/[0.04] [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        // Apple 27 list rows: hairline separators, soft hover, accent selection
        "border-b border-black/[0.08] transition-colors duration-150 hover:bg-black/[0.03] has-aria-expanded:bg-black/[0.03] dark:border-white/[0.1] dark:hover:bg-white/[0.04] dark:has-aria-expanded:bg-white/[0.04]",
        "data-[state=selected]:bg-(--liquid-blue)/10! dark:data-[state=selected]:bg-(--liquid-blue)/18!",
        className
      )}
      {...props}
    />
  )
}

// Checkboxes are inline-flex: on the text baseline an empty (unchecked) box sits higher than a
// checked one, so the row height jumps when toggling. `align-middle` keeps rows stable.
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-3 text-start align-middle text-[13px] font-semibold whitespace-nowrap text-muted-foreground md:h-8 md:px-2.5 md:text-[11.5px] [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:align-middle",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-2.5 align-middle whitespace-nowrap md:px-2.5 md:py-1.5 [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:align-middle",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-3 text-[13px] text-muted-foreground md:text-[11.5px]", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
