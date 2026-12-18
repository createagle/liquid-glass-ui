"use client"

import type { LiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

/** All user-facing text of DocsPage. Resolves from `<LiquidGlassProvider locale>`; override per page via `messages`. */
export interface DocsPageMessages {
  onThisPage: string
  noHeadings: string
  previousPage: string
  nextPage: string
  tocLabel: string
}

export const DOCS_PAGE_MESSAGES: Record<LiquidGlassLocale, DocsPageMessages> = {
  en: {
    onThisPage: "On this page",
    noHeadings: "No headings",
    previousPage: "Previous",
    nextPage: "Next",
    tocLabel: "Table of contents",
  },
  "zh-CN": {
    onThisPage: "本页目录",
    noHeadings: "暂无目录",
    previousPage: "上一页",
    nextPage: "下一页",
    tocLabel: "页面目录",
  },
  "zh-TW": {
    onThisPage: "本頁目錄",
    noHeadings: "暫無目錄",
    previousPage: "上一頁",
    nextPage: "下一頁",
    tocLabel: "頁面目錄",
  },
  ja: {
    onThisPage: "このページの内容",
    noHeadings: "見出しはありません",
    previousPage: "前のページ",
    nextPage: "次のページ",
    tocLabel: "目次",
  },
  ko: {
    onThisPage: "이 페이지의 내용",
    noHeadings: "제목이 없습니다",
    previousPage: "이전",
    nextPage: "다음",
    tocLabel: "목차",
  },
  es: {
    onThisPage: "En esta página",
    noHeadings: "Sin encabezados",
    previousPage: "Anterior",
    nextPage: "Siguiente",
    tocLabel: "Tabla de contenidos",
  },
  fr: {
    onThisPage: "Sur cette page",
    noHeadings: "Aucun titre",
    previousPage: "Précédent",
    nextPage: "Suivant",
    tocLabel: "Sommaire",
  },
  de: {
    onThisPage: "Auf dieser Seite",
    noHeadings: "Keine Überschriften",
    previousPage: "Zurück",
    nextPage: "Weiter",
    tocLabel: "Inhaltsverzeichnis",
  },
  pt: {
    onThisPage: "Nesta página",
    noHeadings: "Sem títulos",
    previousPage: "Anterior",
    nextPage: "Próximo",
    tocLabel: "Índice",
  },
  ru: {
    onThisPage: "На этой странице",
    noHeadings: "Нет заголовков",
    previousPage: "Назад",
    nextPage: "Далее",
    tocLabel: "Содержание",
  },
  it: {
    onThisPage: "In questa pagina",
    noHeadings: "Nessuna intestazione",
    previousPage: "Precedente",
    nextPage: "Successivo",
    tocLabel: "Indice",
  },
  ar: {
    onThisPage: "في هذه الصفحة",
    noHeadings: "لا توجد عناوين",
    previousPage: "السابق",
    nextPage: "التالي",
    tocLabel: "جدول المحتويات",
  },
}
