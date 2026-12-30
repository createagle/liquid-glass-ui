"use client"

import * as React from "react"
import { EyeIcon } from "lucide-react"

import { cn } from "cn"

import { useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"

import type { VellumMessages } from "../i18n"
import {
  isDirectUrl,
  storageErrorMessage,
  type FileStorageAdapter,
} from "../storage"
import { openImageFullscreen } from "./fullscreen"
import { observeOnceInView } from "./observe-in-view"

/**
 * Images skip the Referer header: hot-link protection on external images
 * (e.g. WeChat articles) swaps them for placeholders when it sees a foreign
 * Referer, and signed storage links never depend on it.
 */
export interface ImageDisplayProps extends React.ComponentProps<"img"> {
  adapter?: FileStorageAdapter | null
  messages: Pick<
    VellumMessages,
    "imageLoadFailed" | "imageLoading" | "imagePreview"
  >
  /** Hover chip + click to open the shared fullscreen viewer. */
  preview?: boolean
  /** Shown while the URL is missing or failed to resolve. Defaults to a skeleton / status line. */
  fallback?: React.ReactNode
  /** Extra size classes while loading: unloaded images have no intrinsic size. */
  skeletonClassName?: string
}

/** Placeholder with a band of light sweeping across, see `styles.css`. */
const SKELETON_CLASS = "vellum-image-loading"

/** Attach the ref to an image or placeholder; stays true after first entering the viewport. */
function useInView() {
  const [node, setNode] = React.useState<HTMLElement | null>(null)
  const [inView, setInView] = React.useState(false)
  React.useEffect(() => {
    if (!node || inView) return
    return observeOnceInView(node, () => setInView(true))
  }, [node, inView])
  return { ref: setNode, inView }
}

export function ImageDisplay({
  src,
  adapter,
  messages: text,
  preview,
  fallback,
  skeletonClassName,
  alt = "",
  className,
  style,
  onLoad,
  onError,
  loading: loadingMode = "lazy",
  decoding = "async",
  srcSet,
  ...props
}: ImageDisplayProps) {
  const { ref: visibilityRef, inView } = useInView()
  const reduceMotion = useLiquidReducedMotion()
  const skeletonClass = cn(
    SKELETON_CLASS,
    reduceMotion && "[animation:none]!",
    skeletonClassName,
  )
  const shouldLoad = loadingMode === "eager" || inView
  const [state, setState] = React.useState<{
    value: string
    url: string
    failed: boolean
    /** Text from a `VellumStorageError` thrown by `resolve`. */
    error?: string
  }>({ value: "", url: "", failed: false })
  const value = typeof src === "string" ? src : ""
  const direct = isDirectUrl(value)
  React.useEffect(() => {
    if (!shouldLoad || !value || direct || !adapter) return
    const controller = new AbortController()
    void adapter.resolve(value, { nodeType: "image", signal: controller.signal }).then(
      (url) => {
        if (!controller.signal.aborted) setState({ value, url, failed: false })
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setState({
            value,
            url: "",
            failed: true,
            error: storageErrorMessage(error),
          })
      },
    )
    return () => controller.abort()
  }, [shouldLoad, value, direct, adapter])
  const resolvedUrl = direct ? value : state.value === value ? state.url : ""
  const url = shouldLoad ? resolvedUrl : ""
  // Skeleton until the bytes arrive (or fail); keyed by URL so swaps re-enter loading.
  const [settledUrl, setSettledUrl] = React.useState("")
  const loading = !url || settledUrl !== url
  const settle = () => setSettledUrl(url)
  // SSR'd direct links can finish before hydration and miss onLoad; catch up via `complete`.
  const imageRef = React.useCallback(
    (image: HTMLImageElement | null) => {
      visibilityRef(image)
      if (image?.complete && url && settledUrl !== url) setSettledUrl(url)
    },
    [visibilityRef, url, settledUrl],
  )
  const imageProps = {
    referrerPolicy: "no-referrer" as const,
    ...props,
    ref: imageRef,
    src: url,
    srcSet: shouldLoad ? srcSet : undefined,
    loading: loadingMode,
    decoding,
    style,
    onLoad: (event: React.SyntheticEvent<HTMLImageElement, Event>) => {
      settle()
      onLoad?.(event)
    },
    onError: (event: React.SyntheticEvent<HTMLImageElement, Event>) => {
      settle()
      onError?.(event)
    },
  }
  if (!url && fallback !== undefined)
    return (
      <span ref={visibilityRef} style={style} className={cn("block", className)}>
        {fallback}
      </span>
    )
  if (
    shouldLoad &&
    !url &&
    (!adapter || (state.value === value && state.failed))
  )
    return (
      <span role="status" className="text-sm text-muted-foreground">
        {(state.value === value && state.error) || text.imageLoadFailed}
      </span>
    )
  if (!url)
    return (
      <span
        ref={visibilityRef}
        role="status"
        aria-label={text.imageLoading}
        style={style}
        className={cn("block", className, skeletonClass)}
      />
    )
  if (!preview)
    return (
      // Storage URLs are signed at runtime and cannot use the Next image optimizer.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...imageProps}
        alt={alt}
        className={cn(className, loading && skeletonClass)}
      />
    )

  // The wrapper mirrors the caller's sizing classes so it hugs the image,
  // giving the centered view chip a box to sit in.
  return (
    <span
      className={cn(
        "group/image-preview relative inline-block",
        className,
        loading && skeletonClassName,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...imageProps}
        alt={alt}
        className={cn(
          className,
          "cursor-zoom-in",
          loading && skeletonClass,
        )}
        onClick={() => openImageFullscreen(url, alt)}
      />
      <button
        type="button"
        aria-label={text.imagePreview}
        title={text.imagePreview}
        onClick={() => openImageFullscreen(url, alt)}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-zoom-in rounded-full bg-black/55 p-2 text-white opacity-0 transition-opacity group-hover/image-preview:opacity-100 focus-visible:opacity-100"
      >
        <EyeIcon className="pointer-events-none size-4" aria-hidden />
      </button>
    </span>
  )
}
