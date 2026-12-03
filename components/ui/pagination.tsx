"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

export interface PaginationMessages {
  label: string
  previous: string
  next: string
  morePages: string
}

const PAGINATION_MESSAGES: Record<LiquidGlassLocale, PaginationMessages> = {
  en: { label: "Pagination", previous: "Previous", next: "Next", morePages: "More pages" },
  "zh-CN": { label: "分页", previous: "上一页", next: "下一页", morePages: "更多页" },
  "zh-TW": { label: "分頁", previous: "上一頁", next: "下一頁", morePages: "更多頁" },
  ja: { label: "ページネーション", previous: "前へ", next: "次へ", morePages: "その他のページ" },
  ko: { label: "페이지네이션", previous: "이전", next: "다음", morePages: "더 많은 페이지" },
  es: { label: "Paginación", previous: "Anterior", next: "Siguiente", morePages: "Más páginas" },
  fr: { label: "Pagination", previous: "Précédent", next: "Suivant", morePages: "Plus de pages" },
  de: { label: "Seitennummerierung", previous: "Zurück", next: "Weiter", morePages: "Weitere Seiten" },
  pt: { label: "Paginação", previous: "Anterior", next: "Próximo", morePages: "Mais páginas" },
  ru: { label: "Навигация по страницам", previous: "Назад", next: "Далее", morePages: "Ещё страницы" },
  it: { label: "Paginazione", previous: "Precedente", next: "Successivo", morePages: "Altre pagine" },
  ar: { label: "ترقيم الصفحات", previous: "السابق", next: "التالي", morePages: "المزيد من الصفحات" },
}

function Pagination({
  className,
  locale,
  messages,
  ...props
}: React.ComponentProps<"nav"> & LiquidGlassTextProps<PaginationMessages>) {
  const t = useLiquidGlassTranslation("pagination", PAGINATION_MESSAGES, {
    locale,
    messages,
  })
  return (
    <LiquidGlassComponentConfig
      component="pagination"
      locale={locale}
      messages={messages}
    >
      <nav
        role="navigation"
        aria-label={t.label}
        data-slot="pagination"
        className={cn("mx-auto flex w-full justify-center", className)}
        {...props}
      />
    </LiquidGlassComponentConfig>
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1 md:gap-0.5", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      // Current page: theme accent capsule; others borderless
      glass={false}
      variant={isActive ? "default" : "ghost"}
      size={size}
      className={cn(
        "font-medium tabular-nums",
        isActive ? "font-semibold" : "text-foreground/80",
        className
      )}
      nativeButton={false}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  )
}

function PaginationPrevious({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const t = useLiquidGlassTranslation("pagination", PAGINATION_MESSAGES)
  const label = text ?? t.previous
  return (
    <PaginationLink
      aria-label={label}
      size="default"
      className={cn("ps-1.5!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" className="rtl:rotate-180" />
      <span className="hidden sm:block">{label}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const t = useLiquidGlassTranslation("pagination", PAGINATION_MESSAGES)
  const label = text ?? t.next
  return (
    <PaginationLink
      aria-label={label}
      size="default"
      className={cn("pe-1.5!", className)}
      {...props}
    >
      <span className="hidden sm:block">{label}</span>
      <ChevronRightIcon data-icon="inline-end" className="rtl:rotate-180" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const t = useLiquidGlassTranslation("pagination", PAGINATION_MESSAGES)
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-11 items-center justify-center text-muted-foreground md:size-8 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon
      />
      <span className="sr-only">{t.morePages}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
