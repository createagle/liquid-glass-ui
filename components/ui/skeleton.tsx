"use client"

import * as React from "react"
import { cn } from "cn"

import { useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"
import { useOverGlass } from "@/components/ui/liquid-surface"

/**
 * Apple 27 redacted placeholder (SwiftUI `.redacted(reason: .placeholder)`):
 * a system-fill block with the platform's gentle breathing pulse. Uses a
 * higher-contrast fill standalone so it remains legible over rich or plain
 * canvases, and softens slightly on Over-Glass surfaces (`Card`, `Dialog`, ...).
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  const reduceMotion = useLiquidReducedMotion()
  const onGlass = useOverGlass()

  return (
    <div
      data-slot="skeleton"
      data-surface={onGlass ? "over-glass" : "default"}
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[7px] motion-reduce:animate-none",
        reduceMotion && "animate-none",
        onGlass
          ? "bg-black/[0.1] dark:bg-white/[0.14]"
          : "bg-black/[0.14] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.2] dark:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.09)]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
