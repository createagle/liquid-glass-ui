import type { LiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

export interface AppBarMessages {
  /** Accessible name of the navigation. */
  label: string
  /** Button that brings the links of the minimized bar back. */
  expand: string
}

export const APP_BAR_MESSAGES: Record<LiquidGlassLocale, AppBarMessages> = {
  en: { label: "Main navigation", expand: "Show navigation" },
  "zh-CN": { label: "主导航", expand: "展开导航" },
  "zh-TW": { label: "主導覽", expand: "展開導覽" },
  ja: { label: "メインナビゲーション", expand: "ナビゲーションを表示" },
  ko: { label: "기본 내비게이션", expand: "내비게이션 표시" },
  es: { label: "Navegación principal", expand: "Mostrar navegación" },
  fr: { label: "Navigation principale", expand: "Afficher la navigation" },
  de: { label: "Hauptnavigation", expand: "Navigation anzeigen" },
  pt: { label: "Navegação principal", expand: "Mostrar navegação" },
  ru: { label: "Основная навигация", expand: "Показать навигацию" },
  it: { label: "Navigazione principale", expand: "Mostra navigazione" },
  ar: { label: "التنقل الرئيسي", expand: "إظهار التنقل" },
}
