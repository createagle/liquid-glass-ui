"use client"

import * as React from "react"
import { cn } from "cn"

import { useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"
import { useOverGlass } from "@/components/ui/liquid-surface"

/**
 * The band of light of `Skeleton shimmer`, hoisted and de-duplicated by React
 * 19 so the component works without any global CSS.
 */
const SHIMMER_KEYFRAMES = `@keyframes liquid-skeleton-shimmer{from{translate:-100% 0}to{translate:100% 0}}`

/**
 * The band lives on a pseudo-element: it only moves on the compositor, and
 * glass over the placeholder is not redrawn along with it. `content-visibility`
 * stops it while the placeholder is off screen (lazy images further down).
 */
const SHIMMER_CLASS =
  "relative overflow-hidden [content-visibility:auto] after:absolute after:inset-0 after:animate-[liquid-skeleton-shimmer_1.6s_linear_infinite] after:bg-linear-to-r after:from-transparent after:via-white/55 after:to-transparent motion-reduce:after:hidden rtl:after:[animation-direction:reverse] dark:after:via-white/20"

/** Fill, animation and Over-Glass softening shared by `Skeleton` and `SkeletonText`. */
function useSkeletonStyle(shimmer = false) {
  const reduceMotion = useLiquidReducedMotion()
  const onGlass = useOverGlass()
  return {
    surface: onGlass ? "over-glass" : "default",
    className: cn(
      "rounded-[7px]",
      shimmer
        ? [SHIMMER_CLASS, reduceMotion && "after:hidden"]
        : [
            "animate-pulse motion-reduce:animate-none",
            reduceMotion && "animate-none",
          ],
      onGlass
        ? "bg-black/[0.1] dark:bg-white/[0.14]"
        : "bg-black/[0.14] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.2] dark:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.09)]"
    ),
  }
}

export interface SkeletonProps extends React.ComponentProps<"div"> {
  /**
   * A band of light sweeps across instead of the pulse. Meant for images and
   * other large media, where a pulse is easy to miss.
   * @default false
   */
  shimmer?: boolean
}

/**
 * Apple 27 redacted placeholder (SwiftUI `.redacted(reason: .placeholder)`):
 * a system-fill block with the platform's gentle breathing pulse. Uses a
 * higher-contrast fill standalone so it remains legible over rich or plain
 * canvases, and softens slightly on Over-Glass surfaces (`Card`, `Dialog`, ...).
 */
function Skeleton({ shimmer = false, className, ...props }: SkeletonProps) {
  const style = useSkeletonStyle(shimmer)

  return (
    <>
      {shimmer && (
        <style href="liquid-glass-skeleton" precedence="default">
          {SHIMMER_KEYFRAMES}
        </style>
      )}
      <div
        data-slot="skeleton"
        data-surface={style.surface}
        aria-hidden="true"
        className={cn(style.className, className)}
        {...props}
      />
    </>
  )
}

export interface SkeletonTextProps extends React.ComponentProps<"span"> {
  /**
   * Number of lines. With more than one, the last line is shorter, like the
   * end of a paragraph.
   * @default 1
   */
  lines?: number
}

/**
 * Placeholder for text. Each line is one line box of the surrounding font
 * (`1lh`) holding a bar about as tall as the letters, so a title or paragraph
 * keeps its height while it loads and nothing jumps when the words arrive.
 * Only `<span>`s, so it also fits inside `<p>` and headings. Set the width with
 * `className` (`w-[8em]`, `w-full`…); in a flex row give it a width, or it
 * shrinks to nothing.
 */
function SkeletonText({
  lines = 1,
  className,
  ...props
}: SkeletonTextProps) {
  const style = useSkeletonStyle()
  const count = Math.max(1, Math.floor(lines))

  return (
    <span
      data-slot="skeleton-text"
      aria-hidden="true"
      className={cn("flex w-full max-w-full flex-col", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="flex h-[1lh] items-center">
          <span
            data-slot="skeleton"
            data-surface={style.surface}
            className={cn(
              style.className,
              "block h-[0.72em] rounded-[0.28em]",
              count > 1 && index === count - 1 ? "w-3/5" : "w-full"
            )}
          />
        </span>
      ))}
    </span>
  )
}

/**
 * Whether `node` renders anything (`null`, `undefined`, booleans, `""` and
 * empty arrays don't). Components with a `loading` prop draw their placeholder
 * only where this is `false`: whatever is already there (fixed text, icons,
 * data from an earlier load) keeps showing.
 */
function hasContent(node: React.ReactNode) {
  return React.Children.toArray(node).some((child) => child !== "")
}

export { Skeleton, SkeletonText, hasContent }
