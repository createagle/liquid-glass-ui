"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"

import {
  getLiquidRenderer,
  LIQUID_RIM_PROFILE,
  useLiquidGl,
  type LiquidGlOptics,
} from "@/components/ui/liquid-gl"
import { useLiquidGlass } from "@/components/ui/liquid-glass-provider"
import {
  drawLetters,
  layOutLetters,
  reliefOf,
  type LettersRelief,
} from "@/components/ui/liquid-outline"
import {
  getLiquidGlassMaterial,
  liquidFrostClassName,
  useGlassSurface,
} from "@/components/ui/liquid-surface"

/** Key light, degrees clockwise from straight up. */
const LIGHT_ANGLE = -32
/** Half of a bold stroke, as a part of the font size (where it is not measured). */
const STROKE = 0.07
const MAX_DPR = 2
/** Strokes thicker than this (half of one, CSS px) look no further into the glass, or shapes behind them would be pulled apart. */
const MAX_PULL = 18

/**
 * Fine letters are read by their fill alone: thin strokes have no room for a lens. So the finer
 * they are (`thickness`: half a stroke, CSS px), the less of the page shows through them.
 */
const legible = (fill: number, thickness: number) =>
  Math.max(fill, 0.82 * Math.max(0, Math.min(1, (7 - thickness) / 5)))

/**
 * The letters themselves, before their glass is drawn and above their frost where there is no
 * lens: in the menu surfaces' opacity. Under the lens they are only there to be selected and read
 * out, and cast its shadow.
 */
const lettersClassName =
  "inline-block [-webkit-text-fill-color:color-mix(in_srgb,currentColor_calc(var(--lq-letters-fill,var(--liquid-surface-menu-alpha,0.62))*100%),transparent)] data-lens:[-webkit-text-fill-color:transparent] data-lens:[text-shadow:0_0.02em_0.06em_rgb(0_0_0/0.14),0_0.05em_0.18em_rgb(0_0_0/0.1)]"

interface Letters {
  /** The letters, opaque. */
  mask: HTMLCanvasElement
  /** Half the width of their strokes, CSS px. */
  thickness: number
  /** What the lens bends by. */
  relief: LettersRelief | null
  /** The same as an image, to cut frost to. */
  image: string | null
}

/**
 * Follows the letters in `text` wherever the page lays them out: puts `layer` over their ink, and
 * draws their outline again when they change. `lens`: for a lens, or (`false`) for frost.
 */
function useLetters(text: HTMLElement | null, layer: HTMLElement | null, lens: boolean | null) {
  const [letters, setLetters] = React.useState<Letters | null>(null)

  React.useLayoutEffect(() => {
    if (!text || !layer || lens === null) return
    let last = ""
    /** The letters as they are now; `undefined`: as before. */
    const read = (): Letters | null | undefined => {
      const shown = text.getBoundingClientRect().width
      const own = text.offsetWidth
      // (The size in the layout is a whole number)
      const scale = own && Math.abs(shown - own) > 1 ? shown / own : 1
      const at = layer.getBoundingClientRect()
      const x = at.left - (Number.parseFloat(layer.style.left) || 0) * scale
      const y = at.top - (Number.parseFloat(layer.style.top) || 0) * scale
      const layout = layOutLetters(text, { x, y }, scale)
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const key = layout ? `${dpr}|${layout.key}` : ""
      if (key === last) return undefined
      last = key
      if (!layout) return null
      for (const side of ["left", "top", "width", "height"] as const) {
        layer.style[side] = `${layout[side]}px`
      }
      const { canvas } = drawLetters(layout, dpr)
      const relief = lens ? reliefOf(layout, LIQUID_RIM_PROFILE, dpr) : null
      return {
        mask: canvas,
        thickness: relief?.thickness ?? layout.fontSize * STROKE,
        relief,
        image: lens ? null : canvas.toDataURL(),
      }
    }
    const first = read()
    if (first !== undefined) setLetters(first)

    // In the frame that shows the new letters
    const update = () => {
      const next = read()
      if (next !== undefined) flushSync(() => setLetters(next))
    }
    const size = new ResizeObserver(update)
    size.observe(text)
    const content = new MutationObserver(update)
    content.observe(text, { subtree: true, childList: true, characterData: true, attributes: true })
    document.fonts?.addEventListener?.("loadingdone", update)
    window.addEventListener("resize", update)
    return () => {
      size.disconnect()
      content.disconnect()
      document.fonts?.removeEventListener?.("loadingdone", update)
      window.removeEventListener("resize", update)
    }
  }, [layer, lens, text])

  return letters
}

/** The letters, and over them the same cut out of glass. */
function GlassLetters({ children }: { children?: React.ReactNode }) {
  const { tint } = useLiquidGlass()
  const [text, setText] = React.useState<HTMLElement | null>(null)
  const [layer, setLayer] = React.useState<HTMLElement | null>(null)
  const [canvas, setCanvas] = React.useState<HTMLCanvasElement | null>(null)
  // (`null`: not known yet)
  const [lens, setLens] = React.useState<boolean | null>(null)
  React.useLayoutEffect(() => setLens(getLiquidRenderer() === "webgl"), [])
  const letters = useLetters(text, layer, lens)

  const material = getLiquidGlassMaterial("small", tint)
  const { edgePull, clearBlurPx, saturation } = material
  const fillOpacity = letters && legible(material.fillOpacity, letters.thickness)
  const optics = React.useMemo<LiquidGlOptics | null>(() => {
    if (!letters?.relief || fillOpacity === null) return null
    const { mask, relief, thickness } = letters
    return {
      radius: 0,
      bezel: 0,
      profile: LIQUID_RIM_PROFILE,
      curvature: 0,
      // (The shader pulls by half the peak)
      peak: Math.min(thickness, MAX_PULL) * edgePull * 2,
      blur: clearBlurPx,
      rimFocus: 0,
      specularOpacity: 0,
      specularSaturation: 1,
      colouredRimOpacity: 0,
      dispersion: 0,
      saturation,
      lightAngle: LIGHT_ANGLE,
      outline: {
        ...relief,
        mask,
        fillOpacity,
        rimWidth: Math.max(1, Math.min(2.5, thickness * 0.2)),
        // (A hairline along fine letters would only blur them)
        rimLight: Math.min(1, 0.35 + thickness * 0.11),
      },
    }
  }, [clearBlurPx, edgePull, fillOpacity, letters, saturation])

  const { ready } = useLiquidGl(canvas, layer, optics, {
    enabled: lens === true,
    surface: text?.parentElement,
  })
  const image = letters?.image

  return (
    <>
      <span
        ref={setText}
        data-slot="glass-text-letters"
        data-lens={lens && ready ? "" : undefined}
        className={lettersClassName}
        style={fillOpacity === null ? undefined : ({ "--lq-letters-fill": fillOpacity } as React.CSSProperties)}
      >
        {children}
      </span>
      <span
        ref={setLayer}
        aria-hidden="true"
        data-liquid-gl=""
        className={cn(
          "pointer-events-none absolute top-0 left-0",
          !lens && "-z-10",
          image && liquidFrostClassName.small
        )}
        style={image ? { maskImage: `url(${image})`, maskSize: "100% 100%" } : undefined}
      >
        {lens && <canvas ref={setCanvas} data-liquid-gl="" className="absolute inset-0 size-full" />}
      </span>
    </>
  )
}

export interface GlassTextProps extends useRender.ComponentProps<"span"> {
  /**
   * Letters of Liquid Glass; `false` paints them in plain, opaque colour.
   * @default the material of the surface around it, else the global `glass`
   */
  glass?: boolean
  /** Placement context; detected automatically inside glass surfaces, where the letters are plain. */
  surface?: "default" | "over-glass"
}

/**
 * Text cut out of Liquid Glass. Its size, weight and font come from `className`, and so does the
 * colour the glass is dyed with (`text-*`). It stays real text: it wraps, can be selected and
 * searched, and is read out.
 */
function GlassText({
  className,
  glass,
  surface: surfaceProp,
  render,
  children,
  ...props
}: GlassTextProps) {
  const { surface, isGlass } = useGlassSurface(glass, surfaceProp)
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn("relative isolate inline-block font-bold", className),
        children: isGlass ? <GlassLetters>{children}</GlassLetters> : children,
      },
      props
    ),
    render,
    state: { slot: "glass-text", glass: isGlass, surface },
  })
}

export { GlassText }
