"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "cn"
import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"

export interface BreadcrumbMessages {
  label: string
  more: string
}

const BREADCRUMB_MESSAGES: Record<LiquidGlassLocale, BreadcrumbMessages> = {
  en: { label: "Breadcrumb", more: "More" },
  "zh-CN": { label: "面包屑导航", more: "更多" },
  "zh-TW": { label: "麵包屑導覽", more: "更多" },
  ja: { label: "パンくずリスト", more: "その他" },
  ko: { label: "탐색 경로", more: "더 보기" },
  es: { label: "Ruta de navegación", more: "Más" },
  fr: { label: "Fil d’Ariane", more: "Plus" },
  de: { label: "Brotkrümelnavigation", more: "Mehr" },
  pt: { label: "Navegação estrutural", more: "Mais" },
  ru: { label: "Навигационная цепочка", more: "Ещё" },
  it: { label: "Percorso di navigazione", more: "Altro" },
  ar: { label: "مسار التنقل", more: "المزيد" },
}

function Breadcrumb({
  className,
  locale,
  messages,
  ...props
}: React.ComponentProps<"nav"> & LiquidGlassTextProps<BreadcrumbMessages>) {
  const t = useLiquidGlassTranslation("breadcrumb", BREADCRUMB_MESSAGES, {
    locale,
    messages,
  })
  return (
    <LiquidGlassComponentConfig
      component="breadcrumb"
      locale={locale}
      messages={messages}
    >
      <nav
        aria-label={t.label}
        data-slot="breadcrumb"
        className={cn(className)}
        {...props}
      />
    </LiquidGlassComponentConfig>
  )
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1 text-[15px] wrap-break-word text-muted-foreground md:text-[13px]",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn("rounded-[6px] px-1 py-0.5 transition-colors outline-none hover:bg-black/[0.05] hover:text-foreground focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 dark:hover:bg-white/[0.08]", className),
      },
      props
    ),
    render,
    state: {
      slot: "breadcrumb-link",
    },
  })
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("px-1 font-medium text-foreground", className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("text-muted-foreground/60 [&>svg]:size-3.5 md:[&>svg]:size-3", className)}
      {...props}
    >
      {children ?? (
        <ChevronRightIcon className="rtl:rotate-180" />
      )}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const t = useLiquidGlassTranslation("breadcrumb", BREADCRUMB_MESSAGES)
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn(
        "flex size-6 items-center justify-center rounded-[6px] [&>svg]:size-4 md:size-5",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon
      />
      <span className="sr-only">{t.more}</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
