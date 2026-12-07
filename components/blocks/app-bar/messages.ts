import type { LiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

export interface AppBarMessages {
  /** Accessible name of the navigation. */
  label: string
}

export const APP_BAR_MESSAGES: Record<LiquidGlassLocale, AppBarMessages> = {
  en: { label: "Main navigation" },
  "zh-CN": { label: "主导航" },
  "zh-TW": { label: "主導覽" },
  ja: { label: "メインナビゲーション" },
  ko: { label: "기본 내비게이션" },
  es: { label: "Navegación principal" },
  fr: { label: "Navigation principale" },
  de: { label: "Hauptnavigation" },
  pt: { label: "Navegação principal" },
  ru: { label: "Основная навигация" },
  it: { label: "Navigazione principale" },
  ar: { label: "التنقل الرئيسي" },
}
