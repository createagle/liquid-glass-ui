"use client"

import { cn } from "cn"
import * as ResizablePrimitive from "react-resizable-panels"

function ResizablePanelGroup({
  className,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full aria-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

const mirroredKeys = new WeakSet<Event>()

/**
 * react-resizable-panels mirrors dragging in right-to-left layouts but not the
 * arrow keys: swap ← → before its own listener sees them.
 */
function mirrorArrowKeys(event: React.KeyboardEvent<HTMLDivElement>) {
  const handle = event.currentTarget
  if (
    (event.key !== "ArrowLeft" && event.key !== "ArrowRight") ||
    mirroredKeys.has(event.nativeEvent) ||
    getComputedStyle(handle).direction !== "rtl"
  ) {
    return
  }
  event.preventDefault()
  event.stopPropagation()
  const mirrored = new KeyboardEvent("keydown", {
    key: event.key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft",
    bubbles: true,
    cancelable: true,
  })
  mirroredKeys.add(mirrored)
  handle.dispatchEvent(mirrored)
}

function ResizableHandle({
  withHandle,
  className,
  onKeyDownCapture,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event)
        mirrorArrowKeys(event)
      }}
      className={cn(
        "relative flex w-px items-center justify-center bg-black/[0.1] transition-colors after:absolute after:inset-y-0 after:left-1/2 after:w-2 after:-translate-x-1/2 hover:bg-(--liquid-blue)/50 focus-visible:bg-(--liquid-blue) focus-visible:outline-hidden data-[separator=active]:bg-(--liquid-blue) dark:bg-white/[0.12] aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-8 w-1.5 shrink-0 rounded-full bg-black/25 shadow-[0_0_0_2px_var(--background)] md:h-6 md:w-1 dark:bg-white/35" />
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
