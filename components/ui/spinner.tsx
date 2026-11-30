"use client"

import * as React from "react"
import { cn } from "cn"

import { useLiquidGlassLocales } from "@/components/ui/liquid-glass-provider"

const SPOKES = 8

/** Stepped rotation, hoisted and de-duplicated by React 19. */
const SPINNER_KEYFRAMES = `@keyframes apple-spinner-step{to{rotate:360deg}}`

/**
 * Apple 27 indeterminate activity indicator (`Progress Indicators /
 * Indeterminate Spinner`): eight rounded spokes fading around the circle,
 * advancing one spoke per tick like the system spinner. iOS 27 `Regular` 20px
 * on mobile -> macOS 27 16px on desktop; size it with `size-*` utilities.
 * Inherits `currentColor`.
 */
function Spinner({
  className,
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<"svg">) {
  const locales = useLiquidGlassLocales()
  return (
    <>
      <style href="apple-liquid-spinner" precedence="default">
        {SPINNER_KEYFRAMES}
      </style>
      <svg
        data-slot="spinner"
        role="status"
        aria-label={ariaLabel ?? locales?.spinner?.loading ?? "Loading"}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        className={cn(
          "size-5 shrink-0 text-foreground/70 md:size-4",
          "animate-[apple-spinner-step_0.8s_steps(8)_infinite] motion-reduce:animate-[apple-spinner-step_1.6s_steps(8)_infinite]",
          className
        )}
        {...props}
      >
        {Array.from({ length: SPOKES }, (_, i) => (
          <line
            key={i}
            x1="12"
            y1="3.2"
            x2="12"
            y2="7.4"
            // Leading spoke is opaque; trailing spokes fade out
            opacity={1 - (i * 0.85) / SPOKES}
            transform={`rotate(${-i * (360 / SPOKES)} 12 12)`}
          />
        ))}
      </svg>
    </>
  )
}

export { Spinner }
