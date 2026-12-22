"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"
import { ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  LiquidGlassComponentConfig,
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
  type LiquidGlassLocale,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"

export interface BackToTopMessages {
  backToTop: string
}

const BACK_TO_TOP_MESSAGES: Record<LiquidGlassLocale, BackToTopMessages> = {
  en: { backToTop: "Back to top" },
  "zh-CN": { backToTop: "返回顶部" },
  "zh-TW": { backToTop: "返回頂部" },
  ja: { backToTop: "トップへ戻る" },
  ko: { backToTop: "맨 위로" },
  es: { backToTop: "Volver arriba" },
  fr: { backToTop: "Retour en haut" },
  de: { backToTop: "Nach oben" },
  pt: { backToTop: "Voltar ao topo" },
  ru: { backToTop: "Наверх" },
  it: { backToTop: "Torna su" },
  ar: { backToTop: "العودة إلى الأعلى" },
}

type ScrollContainer =
  | React.RefObject<HTMLElement | null>
  | HTMLElement
  | null

/** The element that scrolls, or `null` while a ref is still empty. */
function resolveScroller(container: ScrollContainer | undefined) {
  if (container == null) return window
  const element = "current" in container ? container.current : container
  // `ScrollArea` forwards its ref to the root; its viewport is what scrolls
  return (
    element?.querySelector<HTMLElement>(
      ":scope > [data-slot=scroll-area-viewport]"
    ) ?? element
  )
}

function scrollTopOf(scroller: Window | HTMLElement) {
  return scroller instanceof HTMLElement ? scroller.scrollTop : scroller.scrollY
}

export interface BackToTopState extends Record<string, unknown> {
  /** Scrolled past `threshold`, so the button is showing. */
  visible: boolean
}

export interface BackToTopProps
  extends Omit<
      useRender.ComponentProps<"button", BackToTopState>,
      "className" | "style"
    >,
    Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "glass">,
    LiquidGlassTextProps<BackToTopMessages> {
  /**
   * The element that scrolls (an element, its ref, or the ref of a
   * `ScrollArea`). Leave it out to follow the page.
   */
  scrollContainer?: ScrollContainer
  /**
   * How far to scroll, in pixels, before the button appears.
   * @default 400
   */
  threshold?: number
  /**
   * Replaces the default glass button with your own element, which keeps all
   * of its own styles. It must accept `ref` and `onClick`; without children of
   * its own it gets the default arrow and label.
   */
  render?: useRender.ComponentProps<"button", BackToTopState>["render"]
  /**
   * Classes for the positioning box around the button. By default it sits in
   * the bottom end corner: of the window, or of the nearest positioned
   * ancestor when `scrollContainer` is set.
   */
  className?: string
  /** Styles for the positioning box around the button. */
  style?: React.CSSProperties
  /** Jumps to the top and shows / hides the button without animation. */
  disableMotion?: boolean
}

/**
 * Appears once the page (or `scrollContainer`) is scrolled past `threshold` and
 * scrolls it back to the top. The default trigger is a round Liquid Glass
 * `Button`; pass `render` to use any element instead.
 */
function BackToTop({
  glass,
  disableMotion,
  locale,
  messages,
  ...props
}: BackToTopProps) {
  // The component's own settings reach the trigger, a custom one included
  return (
    <LiquidGlassComponentConfig
      component="backToTop"
      locale={locale}
      messages={messages}
      glass={glass}
      disableMotion={disableMotion}
    >
      <BackToTopImpl {...props} />
    </LiquidGlassComponentConfig>
  )
}

function BackToTopImpl({
  scrollContainer,
  threshold = 400,
  variant = "secondary",
  size = "icon",
  render,
  className,
  style,
  children,
  onClick,
  ref,
  ...props
}: Omit<
  BackToTopProps,
  "glass" | "disableMotion" | "locale" | "messages"
>) {
  const reduceMotion = useLiquidReducedMotion()
  const t = useLiquidGlassTranslation("backToTop", BACK_TO_TOP_MESSAGES)
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const scroller = resolveScroller(scrollContainer)
    if (!scroller) return
    const update = () => setVisible(scrollTopOf(scroller) > threshold)
    update()
    scroller.addEventListener("scroll", update, { passive: true })
    return () => scroller.removeEventListener("scroll", update)
  }, [scrollContainer, threshold])

  const trigger = useRender<BackToTopState, HTMLButtonElement>({
    defaultTagName: "button",
    render: render ?? <Button variant={variant} size={size} />,
    ref,
    state: { visible },
    props: {
      type: "button",
      "data-slot": "back-to-top-trigger",
      ...props,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        resolveScroller(scrollContainer)?.scrollTo({
          top: 0,
          behavior: reduceMotion ? "instant" : "smooth",
        })
      },
      children: children ?? (
        <>
          <ArrowUpIcon aria-hidden="true" />
          <span className="sr-only">{t.backToTop}</span>
        </>
      ),
    },
  })

  return (
    <div
      data-slot="back-to-top"
      data-visible={visible ? "" : undefined}
      className={cn(
        "z-30 w-fit",
        scrollContainer
          ? "absolute end-4 bottom-4"
          : "fixed end-4 bottom-[calc(1rem+max(env(safe-area-inset-bottom),var(--app-bar-bottom,0px)))] md:end-6 md:bottom-[calc(1.5rem+var(--app-bar-bottom,0px))]",
        // `invisible` also takes the hidden button out of the tab order
        "transition-[opacity,scale,translate,visibility] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
        !visible && "pointer-events-none invisible opacity-0",
        !visible && !reduceMotion && "translate-y-3 scale-90",
        reduceMotion && "transition-[opacity,visibility]",
        className
      )}
      style={style}
    >
      {trigger}
    </div>
  )
}

export { BackToTop }
