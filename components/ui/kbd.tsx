import * as React from "react"
import { cn } from "cn"

/**
 * Apple 27 keyboard shortcut glyph (menu / tooltip key equivalents): a soft
 * keycap in the system font, readable on content, glass and tooltips.
 */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-[22px] w-fit min-w-[22px] items-center justify-center gap-0.5 rounded-[6px] px-1.5 font-sans text-[12px] font-medium tracking-[0.02em] text-foreground/60 select-none md:h-5 md:min-w-5 md:rounded-[5px] md:px-1 md:text-[11px]",
        "bg-black/[0.06] shadow-[inset_0_-0.5px_0_rgba(0,0,0,0.1)] dark:bg-white/[0.1] dark:text-white/65 dark:shadow-[inset_0_-0.5px_0_rgba(255,255,255,0.08)]",
        "in-data-[slot=tooltip-content]:bg-white/18 in-data-[slot=tooltip-content]:text-current in-data-[slot=tooltip-content]:shadow-none",
        "[&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
