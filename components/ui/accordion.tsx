"use client"

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { cn } from "cn"
import { ChevronRightIcon } from "lucide-react"

import {
  LiquidSurfaceBackdrop,
  liquidPanelGlassClassName,
  OverGlass,
  liquidOpaqueSurfaceProps,
  LiquidOpaqueSurface,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { LiquidGlassConfig, useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"

export interface AccordionProps extends AccordionPrimitive.Root.Props {
  /**
   * Renders the list on an Apple Liquid Glass inset-grouped panel (responds
   * to the global glass tint). Pass `glass={false}` for a plain list. Inside
   * another glass surface it is always plain (no glass on glass).
   * @default true
   */
  glass?: boolean
  /** Placement context; detected automatically inside glass surfaces. */
  surface?: "default" | "over-glass"
}

/**
 * Apple 27 disclosure list: rows separated by hairlines, a trailing chevron
 * that turns down when expanded (iOS 27 expandable list rows / macOS 27
 * disclosure), and a height-animated panel, on a Liquid Glass inset-grouped
 * panel by default.
 */
function Accordion(props: React.ComponentProps<typeof AccordionImpl>) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassConfig
      glass={props.glass}
    >
      <AccordionImpl {...props} />
    </LiquidGlassConfig>
  )
}

function AccordionImpl({
  className,
  glass,
  surface: surfaceProp,
  children,
  ...props
}: AccordionProps) {
  const { surface, isGlass, opaque } = useGlassPanel(glass, surfaceProp)

  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      className={cn(
        "flex w-full flex-col",
        isGlass &&
          cn(
            "relative isolate rounded-[24px] px-4 py-1 md:rounded-[16px] md:px-3.5 md:py-0.5",
            liquidPanelGlassClassName
          ),
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
      {...props}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? <LiquidSurfaceBackdrop radius="auto" size="medium" bezel={20} /> : null}
        <OverGlass enabled={isGlass} opaque={opaque}>{children}</OverGlass>
      </LiquidOpaqueSurface>
    </AccordionPrimitive.Root>
  )
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "border-black/[0.1] not-last:border-b dark:border-white/[0.12]",
        className
      )}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  const reduceMotion = useLiquidReducedMotion()
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger relative flex min-h-11 flex-1 cursor-pointer items-center justify-between gap-3 rounded-[10px] py-2.5 text-start outline-none select-none md:min-h-8 md:rounded-[6px] md:py-1.5",
          // iOS 27 Body (17px) -> macOS 27 13px medium
          "text-[17px] font-normal tracking-[-0.02em] text-foreground md:text-[13px] md:font-medium md:tracking-normal",
          "transition-colors duration-150 active:text-foreground/70",
          "focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40",
          "aria-disabled:pointer-events-none aria-disabled:opacity-45",
          "**:data-[slot=accordion-trigger-icon]:ms-auto",
          className
        )}
        {...props}
      >
        {children}
        <ChevronRightIcon
          data-slot="accordion-trigger-icon"
          aria-hidden="true"
          className={cn(
            "pointer-events-none size-[18px] shrink-0 text-muted-foreground/80 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-aria-expanded/accordion-trigger:rotate-90 rtl:rotate-180 rtl:group-aria-expanded/accordion-trigger:rotate-90 motion-reduce:transition-none md:size-3.5",
            reduceMotion && "transition-none"
          )}
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  const reduceMotion = useLiquidReducedMotion()
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={cn(
        "h-(--accordion-panel-height) overflow-hidden",
        "transition-[height,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        reduceMotion && "transition-none",
        "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0"
      )}
      {...props}
    >
      <div
        className={cn(
          "pb-3 text-[15px] leading-relaxed text-muted-foreground md:pb-2.5 md:text-[13px] md:leading-normal",
          "[&_a]:text-(--liquid-blue) [&_a]:underline-offset-3 [&_a]:hover:underline [&_p:not(:last-child)]:mb-3",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
