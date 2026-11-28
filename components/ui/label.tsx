"use client"

import * as React from "react"
import { cn } from "cn"

/**
 * Apple 27 form label: iOS 27 `Subheadline` (15px) on mobile -> macOS 27 form
 * label (13px) on desktop.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-[15px] leading-snug font-medium tracking-[-0.01em] text-foreground select-none md:text-[13px] md:tracking-normal",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-45 peer-disabled:cursor-not-allowed peer-disabled:opacity-45",
        className
      )}
      {...props}
    />
  )
}

export { Label }
