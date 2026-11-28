import * as React from "react"
import { cn } from "cn"

/**
 * Apple 27 redacted placeholder (SwiftUI `.redacted(reason: .placeholder)`):
 * a soft system-fill block with the platform's gentle breathing pulse.
 * Works on content, glass and Over-Glass surfaces alike.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[7px] bg-black/[0.07] motion-reduce:animate-none dark:bg-white/[0.09]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
