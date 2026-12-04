"use client"

import * as React from "react"
import {
  MessageScroller as MessageScrollerPrimitive,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from "@shadcn/react/message-scroller"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
  useLiquidReducedMotion,
} from "@/components/ui/liquid-glass-provider"
import { ArrowDownIcon } from "lucide-react"

export interface MessageScrollerMessages {
  scrollToEnd: string
  scrollToStart: string
}

const MESSAGE_SCROLLER_MESSAGES: Record<LiquidGlassLocale, MessageScrollerMessages> = {
  en: { scrollToEnd: "Scroll to end", scrollToStart: "Scroll to start" },
  "zh-CN": { scrollToEnd: "滚动到底部", scrollToStart: "滚动到顶部" },
  "zh-TW": { scrollToEnd: "捲動到底部", scrollToStart: "捲動到頂部" },
  ja: { scrollToEnd: "最下部へスクロール", scrollToStart: "最上部へスクロール" },
  ko: { scrollToEnd: "맨 아래로 스크롤", scrollToStart: "맨 위로 스크롤" },
  es: { scrollToEnd: "Ir al final", scrollToStart: "Ir al inicio" },
  fr: { scrollToEnd: "Aller en bas", scrollToStart: "Aller en haut" },
  de: { scrollToEnd: "Nach unten scrollen", scrollToStart: "Nach oben scrollen" },
  pt: { scrollToEnd: "Rolar para o fim", scrollToStart: "Rolar para o início" },
  ru: { scrollToEnd: "Прокрутить вниз", scrollToStart: "Прокрутить вверх" },
  it: { scrollToEnd: "Scorri in fondo", scrollToStart: "Scorri in cima" },
  ar: { scrollToEnd: "التمرير إلى الأسفل", scrollToStart: "التمرير إلى الأعلى" },
}

function MessageScrollerProvider(
  props: React.ComponentProps<typeof MessageScrollerPrimitive.Provider>
) {
  return <MessageScrollerPrimitive.Provider {...props} />
}

function MessageScroller({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof MessageScrollerRoot> & LiquidGlassTextProps<MessageScrollerMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="messageScroller"
      locale={locale}
      messages={messages}
    >
      <MessageScrollerRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function MessageScrollerRoot({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Root>) {
  return (
    <MessageScrollerPrimitive.Root
      data-slot="message-scroller"
      className={cn(
        "group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function MessageScrollerViewport({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Viewport>) {
  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      className={cn(
        "size-full min-h-0 min-w-0 scroll-fade-b overflow-y-auto overscroll-contain contain-content [scrollbar-width:thin] [scrollbar-gutter:stable] data-autoscrolling:[scrollbar-color:transparent_transparent] data-pending-scroll:invisible",
        className
      )}
      {...props}
    />
  )
}

function MessageScrollerContent({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Content>) {
  return (
    <MessageScrollerPrimitive.Content
      data-slot="message-scroller-content"
      className={cn("flex h-max min-h-full flex-col gap-4 md:gap-3", className)}
      {...props}
    />
  )
}

function MessageScrollerItem({
  className,
  scrollAnchor = false,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Item>) {
  return (
    <MessageScrollerPrimitive.Item
      data-slot="message-scroller-item"
      scrollAnchor={scrollAnchor}
      className={cn(
        "min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]",
        className
      )}
      {...props}
    />
  )
}

/**
 * Floating "jump to latest" control. It sits on the control layer above the
 * conversation, so it renders as a Liquid Glass `Button` by default (and the
 * flat Over-Glass style when the scroller itself is on a glass surface).
 */
function MessageScrollerButton({
  direction = "end",
  className,
  children,
  render,
  variant = "secondary",
  size = "icon-sm",
  glass,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Button> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "glass">) {
  const reduceMotion = useLiquidReducedMotion()
  const t = useLiquidGlassTranslation("messageScroller", MESSAGE_SCROLLER_MESSAGES)
  return (
    <MessageScrollerPrimitive.Button
      data-slot="message-scroller-button"
      data-direction={direction}
      data-variant={variant}
      data-size={size}
      direction={direction}
      className={cn(
        "absolute! inset-s-1/2 z-20 -translate-x-1/2 rounded-full transition-[translate,scale,opacity] duration-200 motion-reduce:transition-none rtl:translate-x-1/2",
        reduceMotion && "transition-none",
        "data-[active=false]:pointer-events-none data-[active=false]:scale-90 data-[active=false]:opacity-0 data-[active=false]:duration-300 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)]",
        "data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-[direction=end]:bottom-4 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full data-[direction=start]:[&_svg]:rotate-180",
        className
      )}
      render={render ?? <Button glass={glass} variant={variant} size={size} />}
      {...props}
    >
      {children ?? (
        <>
          <ArrowDownIcon />
          <span className="sr-only">
            {direction === "end" ? t.scrollToEnd : t.scrollToStart}
          </span>
        </>
      )}
    </MessageScrollerPrimitive.Button>
  )
}

export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
}
