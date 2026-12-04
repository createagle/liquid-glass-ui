"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronRightIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"

function Trace({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="trace"
      className={cn(
        "flex w-full min-w-0 flex-col gap-2.5 md:gap-2",
        // Interactive line hosts (a / button wrapping a TraceLine)
        "*:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:rounded-[6px] *:has-[>[data-slot=trace-line]]:text-start *:has-[>[data-slot=trace-line]]:outline-none *:has-[>[data-slot=trace-line]]:focus-visible:ring-3 *:has-[>[data-slot=trace-line]]:focus-visible:ring-(--liquid-blue)/40",
        className
      )}
      {...props}
    />
  )
}

function TraceLine({
  className,
  status,
  ...props
}: React.ComponentProps<"span"> & {
  status?: "running" | "error" | "pending"
}) {
  const reduceMotion = useLiquidReducedMotion()
  return (
    <span
      data-slot="trace-line"
      data-status={status}
      className={cn(
        // Secondary label (iOS 15px -> macOS 13px), primary on hover
        "flex w-fit max-w-full min-w-0 items-center gap-2 text-[15px] leading-5 text-muted-foreground transition-colors duration-150 md:gap-1.5 md:text-[13px] md:leading-[18px]",
        "in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground",
        "data-[status=error]:text-(--liquid-red) data-[status=error]:in-[a:hover,button:hover]:text-(--liquid-red)",
        "data-[status=pending]:opacity-50",
        !reduceMotion && "data-[status=running]:*:data-[slot=trace-title]:shimmer",
        className
      )}
      {...props}
    />
  )
}

function TraceIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-icon"
      aria-hidden="true"
      className={cn(
        "flex size-[18px] shrink-0 items-center justify-center md:size-4 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[18px] md:[&_svg:not([class*='size-'])]:size-4 [[data-slot=trace-title]~&]:-ms-1",
        className
      )}
      {...props}
    />
  )
}

function TraceTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-title"
      className={cn("min-w-0 truncate motion-reduce:shimmer-none", className)}
      {...props}
    />
  )
}

function TraceDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-description"
      className={cn(
        "shrink-0 text-[13px] text-muted-foreground/70 tabular-nums md:text-[11px]",
        className
      )}
      {...props}
    />
  )
}

function TraceCollapsible({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Collapsible>, "open"> &
  (
    | { open?: undefined }
    | {
        open: boolean
        onOpenChange: NonNullable<
          React.ComponentProps<typeof Collapsible>["onOpenChange"]
        >
      }
  )) {
  return (
    <Collapsible
      data-slot="trace-collapsible"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function TraceCollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger>) {
  const reduceMotion = useLiquidReducedMotion()
  return (
    <CollapsibleTrigger
      data-slot="trace-collapsible-trigger"
      className={cn(
        "group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-[6px] text-start text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 has-[[data-status=error]]:text-(--liquid-red)",
        className
      )}
      {...props}
    >
      {children}
      <TraceIcon
        className={cn(
          "text-muted-foreground/70 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-aria-expanded/trace-collapsible-trigger:rotate-90 rtl:rotate-180 rtl:group-aria-expanded/trace-collapsible-trigger:rotate-90 motion-reduce:transition-none",
          reduceMotion && "transition-none"
        )}
      >
        <ChevronRightIcon />
      </TraceIcon>
    </CollapsibleTrigger>
  )
}

function TraceCollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent
      data-slot="trace-collapsible-content"
      className="min-w-0"
      {...props}
    >
      <div
        data-slot="trace-collapsible-content-inner"
        className={cn(
          // Hairline guide aligned under the trace icon
          "mt-2 mb-1 ms-[8px] min-w-0 border-s border-black/[0.1] pe-1 ps-4 text-[15px] leading-relaxed wrap-break-word text-muted-foreground md:ms-[7px] md:ps-3.5 md:text-[13px] dark:border-white/[0.12]",
          className
        )}
      >
        {children}
      </div>
    </CollapsibleContent>
  )
}

export {
  Trace,
  TraceLine,
  TraceIcon,
  TraceTitle,
  TraceDescription,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
}
