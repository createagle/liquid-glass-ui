"use client"

import * as React from "react"
import { cn } from "cn"

import { Slider } from "@/components/ui/slider"

export const LIQUID_GLASS_PRESETS = {
  clear: 0,
  regular: 0.5,
  tinted: 1,
} as const

export type LiquidGlassPreset = keyof typeof LIQUID_GLASS_PRESETS

// Apple 27 UI Kit "System Colors" (pressed = "Light Vibrant" / "Dark plus-lighter" swatches).
// Pink follows the macOS System Settings accent (`controlAccentColor` #F74F9E), since
// systemPink (#FF2D55) is nearly indistinguishable from systemRed next to it.
// Yellow light stays deepened (#F5A600 vs kit #FFCC00) to keep white labels legible.
export const LIQUID_GLASS_ACCENTS = {
  blue: {
    label: "Blue",
    light: "#0088ff",
    dark: "#0091ff",
    pressedLight: "#0078f0",
    pressedDark: "#0a99ff",
  },
  purple: {
    label: "Purple",
    light: "#cb30e0",
    dark: "#db34f2",
    pressedLight: "#b72bc9",
    pressedDark: "#e647fc",
  },
  pink: {
    label: "Pink",
    light: "#f74f9e",
    dark: "#f74f9e",
    pressedLight: "#d93b86",
    pressedDark: "#ff59a8",
  },
  red: {
    label: "Red",
    light: "#ff383c",
    dark: "#ff4245",
    pressedLight: "#f52f32",
    pressedDark: "#ff4747",
  },
  orange: {
    label: "Orange",
    light: "#ff8d28",
    dark: "#ff9230",
    pressedLight: "#f58625",
    pressedDark: "#ff9e33",
  },
  yellow: {
    label: "Yellow",
    light: "#f5a600",
    dark: "#ffd600",
    pressedLight: "#dc9200",
    pressedDark: "#ffe014",
  },
  green: {
    label: "Green",
    light: "#34c759",
    dark: "#30d158",
    pressedLight: "#26bf4d",
    pressedDark: "#3bdb63",
  },
  graphite: {
    label: "Graphite",
    light: "#8e8e93",
    dark: "#98989d",
    pressedLight: "#848489",
    pressedDark: "#a2a2a7",
  },
} as const

export type LiquidGlassAccentPreset = keyof typeof LIQUID_GLASS_ACCENTS
export type LiquidGlassAccent = LiquidGlassAccentPreset | (string & {})

export const LIQUID_GLASS_ACCENT_NAMES = Object.keys(
  LIQUID_GLASS_ACCENTS
) as LiquidGlassAccentPreset[]

export function isLiquidGlassAccentPreset(
  value: unknown
): value is LiquidGlassAccentPreset {
  return typeof value === "string" && value in LIQUID_GLASS_ACCENTS
}

export const LIQUID_GLASS_STORAGE_KEY = "apple-liquid-ui:glass-tint"
export const LIQUID_GLASS_MESSAGE_TYPE = "apple-liquid:set-glass-tint"
/** External tint / accent syncs arriving this soon after a local change are echoes. */
const EXTERNAL_SYNC_QUIET_MS = 400
export const LIQUID_GLASS_ACCENT_STORAGE_KEY = "apple-liquid-ui:accent"
export const LIQUID_GLASS_ACCENT_MESSAGE_TYPE = "apple-liquid:set-accent"
export const LIQUID_GLASS_LOCALE_MESSAGE_TYPE = "apple-liquid:set-locale"

export const LIQUID_GLASS_LOCALES = [
  "en",
  "zh-CN",
  "zh-TW",
  "ja",
  "ko",
  "es",
  "fr",
  "de",
  "pt",
  "ru",
  "it",
  "ar",
] as const

export type LiquidGlassLocale = (typeof LIQUID_GLASS_LOCALES)[number]

/** Accepts any built-in locale or BCP 47 language tag (e.g. `"zh"`, `"zh-CN"`, `"zh-HK"`, `"en-US"`, `"pt-BR"`). */
export type LiquidGlassLocaleInput = LiquidGlassLocale | "zh" | (string & {})

export const LIQUID_GLASS_DEFAULT_LOCALE: LiquidGlassLocale = "en"

/**
 * Normalizes any BCP 47 language tag to one of the built-in `LiquidGlassLocale`
 * keys, falling back to `"en"` when unsupported or empty.
 */
export function resolveLiquidGlassLocale(
  value: string | undefined | null,
  fallback: LiquidGlassLocale = LIQUID_GLASS_DEFAULT_LOCALE
): LiquidGlassLocale {
  if (!value || typeof value !== "string") return fallback
  const normalized = value.trim().replace(/_/g, "-").toLowerCase()
  if (!normalized) return fallback

  if (normalized === "zh" || normalized.startsWith("zh-")) {
    if (
      normalized.includes("hant") ||
      normalized.endsWith("-tw") ||
      normalized.endsWith("-hk") ||
      normalized.endsWith("-mo")
    ) {
      return "zh-TW"
    }
    return "zh-CN"
  }

  const base = normalized.split("-")[0]
  switch (base) {
    case "en":
      return "en"
    case "ja":
      return "ja"
    case "ko":
      return "ko"
    case "es":
      return "es"
    case "fr":
      return "fr"
    case "de":
      return "de"
    case "pt":
      return "pt"
    case "ru":
      return "ru"
    case "it":
      return "it"
    case "ar":
      return "ar"
    default:
      return fallback
  }
}

export function pickLiquidGlassLocale<T>(
  table: Record<LiquidGlassLocale, T>,
  locale?: string | null
): T {
  return table[resolveLiquidGlassLocale(locale)]
}

/** Default Liquid Glass tint (75%, between Regular and Tinted); mirrors the `--liquid-glass-tint` CSS token. */
export const LIQUID_GLASS_DEFAULT_TINT = 0.75
const DEFAULT_TINT: number = LIQUID_GLASS_DEFAULT_TINT
const DEFAULT_ACCENT: LiquidGlassAccentPreset = "blue"

export function clampLiquidGlassTint(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TINT
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100))
}

export function resolveLiquidGlassTint(
  value: number | LiquidGlassPreset | undefined,
  fallback: number = DEFAULT_TINT
): number {
  if (typeof value === "number") return clampLiquidGlassTint(value)
  if (typeof value === "string" && value in LIQUID_GLASS_PRESETS) {
    return LIQUID_GLASS_PRESETS[value]
  }
  return clampLiquidGlassTint(fallback)
}

export function resolveLiquidGlassAccent(
  value: LiquidGlassAccent | undefined,
  fallback: LiquidGlassAccent = DEFAULT_ACCENT
): LiquidGlassAccent {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim()
  }
  return fallback
}

export function getLiquidGlassPresetName(
  tint: number
): LiquidGlassPreset | "custom" {
  if (tint <= 0.04) return "clear"
  if (Math.abs(tint - 0.5) <= 0.04) return "regular"
  if (tint >= 0.96) return "tinted"
  return "custom"
}

interface ProviderMessages {
  tintLabel: string
  tintClear: string
  tintTinted: string
  tintClearTitle: string
  tintTintedTitle: string
  tintClearAriaLabel: string
  tintTintedAriaLabel: string
  tintSliderAriaLabel: string
  tintDescription: string
  accentLabel: string
  accentGroupAriaLabel: string
  accentCustom: string
  accentItemAriaLabel: (label: string) => string
  accents: Record<LiquidGlassAccentPreset, string>
}

const PROVIDER_MESSAGES: Record<LiquidGlassLocale, ProviderMessages> = {
  en: {
    tintLabel: "Liquid Glass Opacity",
    tintClear: "Clear",
    tintTinted: "Tinted",
    tintClearTitle: "Clear",
    tintTintedTitle: "Tinted",
    tintClearAriaLabel: "Set to Clear (more transparent)",
    tintTintedAriaLabel: "Set to Tinted (higher opacity)",
    tintSliderAriaLabel: "Liquid Glass opacity (0 Clear, 1 Tinted)",
    tintDescription:
      "Clear is more transparent; Tinted increases opacity to boost contrast for content and controls.",
    accentLabel: "Accent Color",
    accentGroupAriaLabel: "Accent color",
    accentCustom: "Custom",
    accentItemAriaLabel: (label) => `Accent color: ${label}`,
    accents: {
      blue: "Blue",
      purple: "Purple",
      pink: "Pink",
      red: "Red",
      orange: "Orange",
      yellow: "Yellow",
      green: "Green",
      graphite: "Graphite",
    },
  },
  "zh-CN": {
    tintLabel: "Liquid Glass 通透度",
    tintClear: "透明",
    tintTinted: "色调",
    tintClearTitle: "透明（Clear）",
    tintTintedTitle: "色调（Tinted）",
    tintClearAriaLabel: "设为透明（更通透）",
    tintTintedAriaLabel: "设为色调（更高不透明度）",
    tintSliderAriaLabel: "Liquid Glass 通透度（0 为透明，1 为色调）",
    tintDescription:
      "“透明”更通透，“色调”可增加不透明度，提升内容和控制项的对比度。",
    accentLabel: "强调色",
    accentGroupAriaLabel: "主题强调色",
    accentCustom: "自定义",
    accentItemAriaLabel: (label) => `强调色：${label}`,
    accents: {
      blue: "蓝色",
      purple: "紫色",
      pink: "粉色",
      red: "红色",
      orange: "橙色",
      yellow: "黄色",
      green: "绿色",
      graphite: "石墨灰",
    },
  },
  "zh-TW": {
    tintLabel: "Liquid Glass 透明度",
    tintClear: "透明",
    tintTinted: "色調",
    tintClearTitle: "透明（Clear）",
    tintTintedTitle: "色調（Tinted）",
    tintClearAriaLabel: "設為透明（更通透）",
    tintTintedAriaLabel: "設為色調（較高不透明度）",
    tintSliderAriaLabel: "Liquid Glass 透明度（0 為透明，1 為色調）",
    tintDescription:
      "「透明」更通透，「色調」可提高不透明度，增強內容與控制項的對比度。",
    accentLabel: "強調色",
    accentGroupAriaLabel: "主題強調色",
    accentCustom: "自訂",
    accentItemAriaLabel: (label) => `強調色：${label}`,
    accents: {
      blue: "藍色",
      purple: "紫色",
      pink: "粉紅色",
      red: "紅色",
      orange: "橙色",
      yellow: "黃色",
      green: "綠色",
      graphite: "石墨灰",
    },
  },
  ja: {
    tintLabel: "Liquid Glass 透過度",
    tintClear: "クリア",
    tintTinted: "ティント",
    tintClearTitle: "クリア（Clear）",
    tintTintedTitle: "ティント（Tinted）",
    tintClearAriaLabel: "クリアに設定（より透明）",
    tintTintedAriaLabel: "ティントに設定（不透明度を高める）",
    tintSliderAriaLabel: "Liquid Glass 透過度（0: クリア、1: ティント）",
    tintDescription:
      "「クリア」は透明度を高め、「ティント」は不透明度を上げてコンテンツとコントロールのコントラストを高めます。",
    accentLabel: "アクセントカラー",
    accentGroupAriaLabel: "テーマのアクセントカラー",
    accentCustom: "カスタム",
    accentItemAriaLabel: (label) => `アクセントカラー：${label}`,
    accents: {
      blue: "ブルー",
      purple: "パープル",
      pink: "ピンク",
      red: "レッド",
      orange: "オレンジ",
      yellow: "イエロー",
      green: "グリーン",
      graphite: "グラファイト",
    },
  },
  ko: {
    tintLabel: "Liquid Glass 투명도",
    tintClear: "투명",
    tintTinted: "틴트",
    tintClearTitle: "투명 (Clear)",
    tintTintedTitle: "틴트 (Tinted)",
    tintClearAriaLabel: "투명으로 설정 (더 투명하게)",
    tintTintedAriaLabel: "틴트로 설정 (더 불투명하게)",
    tintSliderAriaLabel: "Liquid Glass 투명도 (0: 투명, 1: 틴트)",
    tintDescription:
      "“투명”은 더 맑게 보이고, “틴트”는 불투명도를 높여 콘텐츠와 컨트롤의 대비를 강화합니다.",
    accentLabel: "강조 색상",
    accentGroupAriaLabel: "테마 강조 색상",
    accentCustom: "사용자 지정",
    accentItemAriaLabel: (label) => `강조 색상: ${label}`,
    accents: {
      blue: "블루",
      purple: "퍼플",
      pink: "핑크",
      red: "레드",
      orange: "오렌지",
      yellow: "옐로",
      green: "그린",
      graphite: "그래파이트",
    },
  },
  es: {
    tintLabel: "Opacidad de Liquid Glass",
    tintClear: "Claro",
    tintTinted: "Tintado",
    tintClearTitle: "Claro",
    tintTintedTitle: "Tintado",
    tintClearAriaLabel: "Establecer en Claro (más transparente)",
    tintTintedAriaLabel: "Establecer en Tintado (mayor opacidad)",
    tintSliderAriaLabel: "Opacidad de Liquid Glass (0 Claro, 1 Tintado)",
    tintDescription:
      "Claro es más transparente; Tintado aumenta la opacidad para mejorar el contraste de contenidos y controles.",
    accentLabel: "Color de acento",
    accentGroupAriaLabel: "Color de acento",
    accentCustom: "Personalizado",
    accentItemAriaLabel: (label) => `Color de acento: ${label}`,
    accents: {
      blue: "Azul",
      purple: "Morado",
      pink: "Rosa",
      red: "Rojo",
      orange: "Naranja",
      yellow: "Amarillo",
      green: "Verde",
      graphite: "Grafito",
    },
  },
  fr: {
    tintLabel: "Opacité Liquid Glass",
    tintClear: "Clair",
    tintTinted: "Teinté",
    tintClearTitle: "Clair",
    tintTintedTitle: "Teinté",
    tintClearAriaLabel: "Définir sur Clair (plus transparent)",
    tintTintedAriaLabel: "Définir sur Teinté (plus opaque)",
    tintSliderAriaLabel: "Opacité Liquid Glass (0 Clair, 1 Teinté)",
    tintDescription:
      "Clair est plus transparent ; Teinté augmente l’opacité pour renforcer le contraste du contenu et des contrôles.",
    accentLabel: "Couleur d’accentuation",
    accentGroupAriaLabel: "Couleur d’accentuation",
    accentCustom: "Personnalisée",
    accentItemAriaLabel: (label) => `Couleur d’accentuation : ${label}`,
    accents: {
      blue: "Bleu",
      purple: "Violet",
      pink: "Rose",
      red: "Rouge",
      orange: "Orange",
      yellow: "Jaune",
      green: "Vert",
      graphite: "Graphite",
    },
  },
  de: {
    tintLabel: "Liquid Glass-Deckkraft",
    tintClear: "Klar",
    tintTinted: "Getönt",
    tintClearTitle: "Klar",
    tintTintedTitle: "Getönt",
    tintClearAriaLabel: "Auf Klar setzen (transparenter)",
    tintTintedAriaLabel: "Auf Getönt setzen (höhere Deckkraft)",
    tintSliderAriaLabel: "Liquid Glass-Deckkraft (0 Klar, 1 Getönt)",
    tintDescription:
      "Klar ist transparenter; Getönt erhöht die Deckkraft, um den Kontrast von Inhalten und Steuerelementen zu verbessern.",
    accentLabel: "Akzentfarbe",
    accentGroupAriaLabel: "Akzentfarbe",
    accentCustom: "Benutzerdefiniert",
    accentItemAriaLabel: (label) => `Akzentfarbe: ${label}`,
    accents: {
      blue: "Blau",
      purple: "Lila",
      pink: "Pink",
      red: "Rot",
      orange: "Orange",
      yellow: "Gelb",
      green: "Grün",
      graphite: "Graphit",
    },
  },
  pt: {
    tintLabel: "Opacidade do Liquid Glass",
    tintClear: "Claro",
    tintTinted: "Colorido",
    tintClearTitle: "Claro",
    tintTintedTitle: "Colorido",
    tintClearAriaLabel: "Definir como Claro (mais transparente)",
    tintTintedAriaLabel: "Definir como Colorido (maior opacidade)",
    tintSliderAriaLabel: "Opacidade do Liquid Glass (0 Claro, 1 Colorido)",
    tintDescription:
      "Claro é mais transparente; Colorido aumenta a opacidade para melhorar o contraste do conteúdo e dos controles.",
    accentLabel: "Cor de destaque",
    accentGroupAriaLabel: "Cor de destaque",
    accentCustom: "Personalizada",
    accentItemAriaLabel: (label) => `Cor de destaque: ${label}`,
    accents: {
      blue: "Azul",
      purple: "Roxo",
      pink: "Rosa",
      red: "Vermelho",
      orange: "Laranja",
      yellow: "Amarelo",
      green: "Verde",
      graphite: "Grafite",
    },
  },
  ru: {
    tintLabel: "Прозрачность Liquid Glass",
    tintClear: "Прозрачный",
    tintTinted: "Тонированный",
    tintClearTitle: "Прозрачный",
    tintTintedTitle: "Тонированный",
    tintClearAriaLabel: "Установить «Прозрачный»",
    tintTintedAriaLabel: "Установить «Тонированный»",
    tintSliderAriaLabel: "Прозрачность Liquid Glass (0 — прозрачный, 1 — тонированный)",
    tintDescription:
      "«Прозрачный» делает стекло легче, а «Тонированный» повышает непрозрачность для лучшего контраста.",
    accentLabel: "Акцентный цвет",
    accentGroupAriaLabel: "Акцентный цвет",
    accentCustom: "Свой",
    accentItemAriaLabel: (label) => `Акцентный цвет: ${label}`,
    accents: {
      blue: "Синий",
      purple: "Фиолетовый",
      pink: "Розовый",
      red: "Красный",
      orange: "Оранжевый",
      yellow: "Жёлтый",
      green: "Зелёный",
      graphite: "Графитовый",
    },
  },
  it: {
    tintLabel: "Opacità Liquid Glass",
    tintClear: "Chiaro",
    tintTinted: "Colorato",
    tintClearTitle: "Chiaro",
    tintTintedTitle: "Colorato",
    tintClearAriaLabel: "Imposta su Chiaro (più trasparente)",
    tintTintedAriaLabel: "Imposta su Colorato (più opaco)",
    tintSliderAriaLabel: "Opacità Liquid Glass (0 Chiaro, 1 Colorato)",
    tintDescription:
      "Chiaro è più trasparente; Colorato aumenta l’opacità per migliorare il contrasto di contenuti e controlli.",
    accentLabel: "Colore di accento",
    accentGroupAriaLabel: "Colore di accento",
    accentCustom: "Personalizzato",
    accentItemAriaLabel: (label) => `Colore di accento: ${label}`,
    accents: {
      blue: "Blu",
      purple: "Viola",
      pink: "Rosa",
      red: "Rosso",
      orange: "Arancione",
      yellow: "Giallo",
      green: "Verde",
      graphite: "Grafite",
    },
  },
  ar: {
    tintLabel: "شفافية Liquid Glass",
    tintClear: "شفاف",
    tintTinted: "ملوّن",
    tintClearTitle: "شفاف",
    tintTintedTitle: "ملوّن",
    tintClearAriaLabel: "تعيين إلى شفاف",
    tintTintedAriaLabel: "تعيين إلى ملوّن (تعتيم أعلى)",
    tintSliderAriaLabel: "شفافية Liquid Glass (0 شفاف، 1 ملوّن)",
    tintDescription:
      "الوضع الشفاف أكثر صفاءً، بينما يزيد الوضع الملوّن التعتيم لتعزيز تباين المحتوى وعناصر التحكم.",
    accentLabel: "لون التمييز",
    accentGroupAriaLabel: "لون التمييز",
    accentCustom: "مخصص",
    accentItemAriaLabel: (label) => `لون التمييز: ${label}`,
    accents: {
      blue: "أزرق",
      purple: "بنفسجي",
      pink: "وردي",
      red: "أحمر",
      orange: "برتقالي",
      yellow: "أصفر",
      green: "أخضر",
      graphite: "غرافيتي",
    },
  },
}

export interface LiquidGlassContextValue {
  /**
   * Current Liquid Glass tint opacity between `0` (Clear / 透明) and `1` (Tinted / 色调).
   */
  tint: number
  /**
   * Update tint continuously (`0`–`1`) or by preset (`"clear" | "regular" | "tinted"`).
   */
  setTint: (next: number | LiquidGlassPreset) => void
  /**
   * Active Apple preset if within tolerance, otherwise `"custom"`.
   */
  preset: LiquidGlassPreset | "custom"
  /**
   * Jump directly to a named preset (`"clear" | "regular" | "tinted"`).
   */
  setPreset: (preset: LiquidGlassPreset) => void
  /**
   * Reset tint back to the provider's `defaultTint`.
   */
  resetTint: () => void
  /**
   * Active Apple accent color preset name (e.g. `"blue"`, `"purple"`) or custom CSS color string.
   */
  accent: LiquidGlassAccent
  /**
   * Update the active accent color across all Liquid Glass components.
   */
  setAccent: (next: LiquidGlassAccent) => void
  /**
   * Reset accent color back to the provider's `defaultAccent`.
   */
  resetAccent: () => void
  /**
   * Active normalized UI language (`en`, `zh-CN`, `zh-TW`, `ja`, `ko`, `es`, `fr`, `de`, `pt`, `ru`, `it`, `ar`).
   * Each component resolves its own built-in translations from this locale.
   */
  locale: LiquidGlassLocale
  /**
   * Update the active UI language across all Liquid Glass components.
   */
  setLocale: (next: LiquidGlassLocaleInput) => void
}

const LiquidGlassContext = React.createContext<LiquidGlassContextValue | null>(
  null
)

export interface LiquidGlassProviderProps {
  children: React.ReactNode
  /**
   * Controlled UI language code or BCP 47 tag (e.g. `"en"`, `"zh"`, `"zh-CN"`, `"zh-TW"`, `"ja"`, `"ko"`, `"es"`, `"fr"`, `"de"`, `"pt"`, `"ru"`, `"it"`, `"ar"`).
   * Each component resolves its own built-in translations internally.
   */
  locale?: LiquidGlassLocaleInput
  /**
   * Initial UI language when uncontrolled.
   * @default "en"
   */
  defaultLocale?: LiquidGlassLocaleInput
  /**
   * Callback fired whenever the locale changes via `setLocale`.
   */
  onLocaleChange?: (locale: LiquidGlassLocale) => void
  /**
   * Initial Liquid Glass tint opacity (`0` = 透明 Clear, `0.5` = 标准 Regular, `1` = 色调 Tinted). Defaults to `0.75`.
   * @default 0.5
   */
  defaultTint?: number | LiquidGlassPreset
  /**
   * Controlled tint value (`0`–`1`).
   */
  tint?: number
  /**
   * Callback fired whenever the tint value changes.
   */
  onTintChange?: (tint: number) => void
  /**
   * Initial Apple accent color preset or custom CSS color string.
   * @default "blue"
   */
  defaultAccent?: LiquidGlassAccent
  /**
   * Controlled accent color preset or custom CSS color string.
   */
  accent?: LiquidGlassAccent
  /**
   * Callback fired whenever the accent color changes.
   */
  onAccentChange?: (accent: LiquidGlassAccent) => void
  /**
   * Persist user tint preference in `localStorage`. Pass `false` to disable persistence.
   * Automatically disabled when `syncToRoot={false}` unless explicitly provided.
   * @default "apple-liquid-ui:glass-tint"
   */
  storageKey?: string | false
  /**
   * Persist user accent color preference in `localStorage`. Pass `false` to disable persistence.
   * Automatically disabled when `syncToRoot={false}` unless explicitly provided.
   * @default "apple-liquid-ui:accent"
   */
  accentStorageKey?: string | false
  /**
   * When `true` (default), writes `--liquid-glass-tint` & `data-apple-accent` onto `document.documentElement`
   * so all components and portaled overlays (Select dropdowns, Drawers, Dialogs, Popovers)
   * stay in sync. Set to `false` to isolate a local subtree (e.g. side-by-side comparison).
   * @default true
   */
  syncToRoot?: boolean
  /**
   * Optional className applied to the scoped wrapper `<div>` when `syncToRoot={false}`.
   */
  className?: string
}

export function LiquidGlassProvider({
  children,
  locale: controlledLocale,
  defaultLocale = LIQUID_GLASS_DEFAULT_LOCALE,
  onLocaleChange,
  defaultTint = DEFAULT_TINT,
  tint: controlledTint,
  onTintChange,
  defaultAccent = DEFAULT_ACCENT,
  accent: controlledAccent,
  onAccentChange,
  storageKey,
  accentStorageKey,
  syncToRoot = true,
  className,
}: LiquidGlassProviderProps) {
  const initialTint = resolveLiquidGlassTint(defaultTint, DEFAULT_TINT)
  const initialAccent = resolveLiquidGlassAccent(defaultAccent, DEFAULT_ACCENT)
  const initialLocale = resolveLiquidGlassLocale(defaultLocale)

  const resolvedStorageKey =
    storageKey !== undefined
      ? storageKey
      : syncToRoot
        ? LIQUID_GLASS_STORAGE_KEY
        : false

  const resolvedAccentStorageKey =
    accentStorageKey !== undefined
      ? accentStorageKey
      : syncToRoot
        ? LIQUID_GLASS_ACCENT_STORAGE_KEY
        : false

  const isControlled = controlledTint !== undefined
  const [uncontrolledTint, setUncontrolledTint] =
    React.useState<number>(initialTint)

  const isAccentControlled = controlledAccent !== undefined
  const [uncontrolledAccent, setUncontrolledAccent] =
    React.useState<LiquidGlassAccent>(initialAccent)

  const isLocaleControlled = controlledLocale !== undefined
  const [uncontrolledLocale, setUncontrolledLocale] =
    React.useState<LiquidGlassLocale>(initialLocale)

  const currentTint = isControlled
    ? clampLiquidGlassTint(controlledTint)
    : uncontrolledTint

  const currentAccent = isAccentControlled
    ? resolveLiquidGlassAccent(controlledAccent, DEFAULT_ACCENT)
    : uncontrolledAccent

  const currentLocale = isLocaleControlled
    ? resolveLiquidGlassLocale(controlledLocale)
    : uncontrolledLocale

  // Time of the last local tint / accent change. While the user drags a
  // slider, a parent page (or another frame) syncs the value back through
  // `storage` / `postMessage` a few frames late; applying those stale echoes
  // would snap the value backwards and make the glass flicker, so external
  // updates are ignored for a short window after a local change.
  const lastLocalTintChange = React.useRef(0)
  const lastLocalAccentChange = React.useRef(0)

  // Hydrate persisted tint & accent preferences and listen for cross-tab / iframe sync
  React.useEffect(() => {
    const isEcho = (ref: React.RefObject<number>) =>
      performance.now() - ref.current < EXTERNAL_SYNC_QUIET_MS

    if (!isControlled && resolvedStorageKey) {
      try {
        const saved = window.localStorage.getItem(resolvedStorageKey)
        if (saved !== null) {
          const parsed = Number.parseFloat(saved)
          if (Number.isFinite(parsed)) {
            setUncontrolledTint(clampLiquidGlassTint(parsed))
          }
        }
      } catch {
        // Ignore storage access errors
      }
    }

    if (!isAccentControlled && resolvedAccentStorageKey) {
      try {
        const savedAccent = window.localStorage.getItem(
          resolvedAccentStorageKey
        )
        if (savedAccent && savedAccent.trim().length > 0) {
          setUncontrolledAccent(savedAccent.trim())
        }
      } catch {
        // Ignore storage access errors
      }
    }

    const handleStorage = (event: StorageEvent) => {
      if (
        !isControlled &&
        resolvedStorageKey &&
        event.key === resolvedStorageKey &&
        event.newValue !== null &&
        !isEcho(lastLocalTintChange)
      ) {
        const parsed = Number.parseFloat(event.newValue)
        if (Number.isFinite(parsed)) {
          setUncontrolledTint(clampLiquidGlassTint(parsed))
        }
      }
      if (
        !isAccentControlled &&
        resolvedAccentStorageKey &&
        event.key === resolvedAccentStorageKey &&
        event.newValue &&
        !isEcho(lastLocalAccentChange)
      ) {
        setUncontrolledAccent(event.newValue.trim())
      }
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      const data = event.data as
        | { type?: unknown; tint?: unknown; accent?: unknown; locale?: unknown }
        | null
        | undefined
      if (!data) return

      if (
        !isControlled &&
        data.type === LIQUID_GLASS_MESSAGE_TYPE &&
        typeof data.tint === "number" &&
        Number.isFinite(data.tint) &&
        !isEcho(lastLocalTintChange)
      ) {
        setUncontrolledTint(clampLiquidGlassTint(data.tint))
      }

      if (
        !isAccentControlled &&
        data.type === LIQUID_GLASS_ACCENT_MESSAGE_TYPE &&
        typeof data.accent === "string" &&
        data.accent.trim().length > 0 &&
        !isEcho(lastLocalAccentChange)
      ) {
        setUncontrolledAccent(data.accent.trim())
      }

      if (
        !isLocaleControlled &&
        data.type === LIQUID_GLASS_LOCALE_MESSAGE_TYPE &&
        typeof data.locale === "string" &&
        data.locale.trim().length > 0
      ) {
        setUncontrolledLocale(resolveLiquidGlassLocale(data.locale))
      }
    }

    window.addEventListener("storage", handleStorage)
    window.addEventListener("message", handleMessage)
    return () => {
      window.removeEventListener("storage", handleStorage)
      window.removeEventListener("message", handleMessage)
    }
  }, [
    isAccentControlled,
    isControlled,
    isLocaleControlled,
    resolvedAccentStorageKey,
    resolvedStorageKey,
  ])

  // Sync tint CSS custom property to `:root` so portaled overlays inherit automatically
  React.useEffect(() => {
    if (!syncToRoot) return
    document.documentElement.style.setProperty(
      "--liquid-glass-tint",
      String(currentTint)
    )
  }, [currentTint, syncToRoot])

  // Sync accent color attribute / custom CSS property to `:root`
  React.useEffect(() => {
    if (!syncToRoot) return
    const root = document.documentElement
    if (isLiquidGlassAccentPreset(currentAccent)) {
      root.setAttribute("data-apple-accent", currentAccent)
      root.style.removeProperty("--apple-accent")
      root.style.removeProperty("--apple-accent-pressed")
    } else {
      root.setAttribute("data-apple-accent", "custom")
      root.style.setProperty("--apple-accent", currentAccent)
      root.style.setProperty(
        "--apple-accent-pressed",
        `color-mix(in srgb, ${currentAccent} 86%, black)`
      )
    }
  }, [currentAccent, syncToRoot])

  const setTint = React.useCallback(
    (next: number | LiquidGlassPreset) => {
      const clamped = resolveLiquidGlassTint(next, currentTint)
      lastLocalTintChange.current = performance.now()
      if (!isControlled) {
        setUncontrolledTint(clamped)
      }
      if (resolvedStorageKey) {
        try {
          window.localStorage.setItem(resolvedStorageKey, String(clamped))
        } catch {
          // Ignore storage access errors
        }
      }
      onTintChange?.(clamped)
    },
    [currentTint, isControlled, onTintChange, resolvedStorageKey]
  )

  const setPreset = React.useCallback(
    (preset: LiquidGlassPreset) => {
      setTint(LIQUID_GLASS_PRESETS[preset])
    },
    [setTint]
  )

  const resetTint = React.useCallback(() => {
    setTint(initialTint)
  }, [initialTint, setTint])

  const setAccent = React.useCallback(
    (next: LiquidGlassAccent) => {
      const resolved = resolveLiquidGlassAccent(next, currentAccent)
      lastLocalAccentChange.current = performance.now()
      if (!isAccentControlled) {
        setUncontrolledAccent(resolved)
      }
      if (resolvedAccentStorageKey) {
        try {
          window.localStorage.setItem(resolvedAccentStorageKey, resolved)
        } catch {
          // Ignore storage access errors
        }
      }
      onAccentChange?.(resolved)
    },
    [
      currentAccent,
      isAccentControlled,
      onAccentChange,
      resolvedAccentStorageKey,
    ]
  )

  const resetAccent = React.useCallback(() => {
    setAccent(initialAccent)
  }, [initialAccent, setAccent])

  const setLocale = React.useCallback(
    (next: LiquidGlassLocaleInput) => {
      const resolved = resolveLiquidGlassLocale(next, currentLocale)
      if (!isLocaleControlled) {
        setUncontrolledLocale(resolved)
      }
      onLocaleChange?.(resolved)
    },
    [currentLocale, isLocaleControlled, onLocaleChange]
  )

  const value = React.useMemo<LiquidGlassContextValue>(
    () => ({
      tint: currentTint,
      setTint,
      preset: getLiquidGlassPresetName(currentTint),
      setPreset,
      resetTint,
      accent: currentAccent,
      setAccent,
      resetAccent,
      locale: currentLocale,
      setLocale,
    }),
    [
      currentAccent,
      currentLocale,
      currentTint,
      resetAccent,
      resetTint,
      setAccent,
      setLocale,
      setPreset,
      setTint,
    ]
  )

  if (!syncToRoot) {
    const isPreset = isLiquidGlassAccentPreset(currentAccent)
    const scopedStyle: React.CSSProperties = {
      "--liquid-glass-tint": String(currentTint),
      ...(isPreset
        ? null
        : {
            "--apple-accent": currentAccent,
            "--apple-accent-pressed": `color-mix(in srgb, ${currentAccent} 86%, black)`,
          }),
    } as React.CSSProperties

    return (
      <LiquidGlassContext.Provider value={value}>
        <div
          data-liquid-glass-scope=""
          data-apple-accent={isPreset ? currentAccent : "custom"}
          style={scopedStyle}
          className={className}
        >
          {children}
        </div>
      </LiquidGlassContext.Provider>
    )
  }

  return (
    <LiquidGlassContext.Provider value={value}>
      {children}
    </LiquidGlassContext.Provider>
  )
}

/**
 * Access and control the active Liquid Glass transparency / tint level and Apple accent color.
 * Gracefully falls back to default `tint = 0.75` and `accent = "blue"` when used outside `<LiquidGlassProvider>`.
 */
export function useLiquidGlass(): LiquidGlassContextValue {
  const ctx = React.useContext(LiquidGlassContext)
  if (ctx) return ctx

  return {
    tint: DEFAULT_TINT,
    setTint: () => {},
    preset: "regular",
    setPreset: () => {},
    resetTint: () => {},
    accent: DEFAULT_ACCENT,
    setAccent: () => {},
    resetAccent: () => {},
    locale: LIQUID_GLASS_DEFAULT_LOCALE,
    setLocale: () => {},
  }
}

/**
 * Read the normalized `locale` from the nearest `<LiquidGlassProvider>`.
 * Falls back to `"en"` when rendered outside a provider.
 */
export function useLiquidGlassLocale(): LiquidGlassLocale {
  return (
    React.useContext(LiquidGlassContext)?.locale ?? LIQUID_GLASS_DEFAULT_LOCALE
  )
}

/**
 * Resolve a component's built-in translation table against the active `<LiquidGlassProvider locale={...}>`.
 */
export function useLiquidGlassTranslation<T>(
  table: Record<LiquidGlassLocale, T>
): T {
  const locale = useLiquidGlassLocale()
  return table[locale]
}

/** Hollow overlapping glass icon matching Apple Settings "Clear / 透明" */
function ClearGlassIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
    >
      <rect
        x="2.25"
        y="3.5"
        width="10.5"
        height="8.5"
        rx="2.75"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="7.25"
        y="8"
        width="10.5"
        height="8.5"
        rx="2.75"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  )
}

/** Filled overlapping glass icon matching Apple Settings "Tinted / 色调" */
function TintedGlassIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
    >
      <rect
        x="2.25"
        y="3.5"
        width="10.5"
        height="8.5"
        rx="2.75"
        fill="currentColor"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect
        x="7.25"
        y="8"
        width="10.5"
        height="8.5"
        rx="2.75"
        fill="currentColor"
      />
    </svg>
  )
}

export interface LiquidGlassTintSliderProps {
  /**
   * Compact presentation for toolbars and sidebars.
   */
  compact?: boolean
  /**
   * Show the Apple Settings explanatory description underneath.
   */
  showDescription?: boolean
  /**
   * Show current percentage / preset label in the header.
   */
  showLabel?: boolean
  /**
   * Custom label text.
   * @default "Liquid Glass 通透度"
   */
  label?: React.ReactNode
  className?: string
}

/**
 * Ready-to-use Apple System Settings style "透明 (Clear) ↔ 色调 (Tinted)" slider.
 * Automatically reads and updates the nearest `<LiquidGlassProvider>`.
 */
export function LiquidGlassTintSlider({
  compact = false,
  showDescription = false,
  showLabel = true,
  label,
  className,
}: LiquidGlassTintSliderProps) {
  const { tint, setTint, setPreset } = useLiquidGlass()
  const t = useLiquidGlassTranslation(PROVIDER_MESSAGES)
  const percent = Math.round(tint * 100)
  const modeLabel =
    percent <= 10
      ? t.tintClear
      : percent >= 90
        ? t.tintTinted
        : `${percent}%`

  return (
    <div
      data-slot="liquid-glass-tint-slider"
      className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2.5", className)}
    >
      {showLabel ? (
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "font-medium",
              compact
                ? "text-[11px] text-muted-foreground"
                : "text-sm text-foreground"
            )}
          >
            {label ?? t.tintLabel}
          </span>
          {compact ? (
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {modeLabel}
            </span>
          ) : (
            <span
              // Inline pill instead of the Badge component: Badge depends on
              // liquid-surface, which depends on this provider
              className={cn(
                "inline-flex h-5 w-fit shrink-0 items-center justify-center rounded-full bg-black/[0.07] px-2 text-[11px] font-medium whitespace-nowrap dark:bg-white/[0.12]",
                "font-mono text-muted-foreground tabular-nums"
              )}
            >
              {modeLabel}
            </span>
          )}
        </div>
      ) : null}

      <div
        className={cn(
          "flex items-center",
          compact
            ? "gap-2 rounded-lg bg-background/70 px-2 py-0.5 ring-1 ring-border/70"
            : "gap-3 rounded-full bg-black/[0.06] px-4 py-1 dark:bg-white/[0.1]"
        )}
      >
        <button
          type="button"
          onClick={() => setPreset("clear")}
          aria-label={t.tintClearAriaLabel}
          title={t.tintClearTitle}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors",
            tint <= 0.15
              ? "text-(--apple-blue)"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <ClearGlassIcon className={compact ? "size-3.5" : "size-5"} />
        </button>

        <Slider
          value={tint}
          onValueChange={(val) =>
            setTint(Array.isArray(val) ? (val[0] ?? DEFAULT_TINT) : val)
          }
          min={0}
          max={1}
          step={0.01}
          ticks={3}
          size={compact ? "sm" : "default"}
          aria-label={t.tintSliderAriaLabel}
          className="flex-1"
        />

        <button
          type="button"
          onClick={() => setPreset("tinted")}
          aria-label={t.tintTintedAriaLabel}
          title={t.tintTintedTitle}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors",
            tint >= 0.85
              ? "text-(--apple-blue)"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <TintedGlassIcon className={compact ? "size-3.5" : "size-5"} />
        </button>
      </div>

      {showDescription ? (
        <p className="px-1 text-xs leading-relaxed text-muted-foreground">
          {t.tintDescription}
        </p>
      ) : null}
    </div>
  )
}

export interface LiquidGlassAccentPickerProps {
  /**
   * Compact presentation for toolbars and sidebars.
   */
  compact?: boolean
  /**
   * Show the header label and active color name.
   */
  showLabel?: boolean
  /**
   * Custom label text.
   * @default "强调色"
   */
  label?: React.ReactNode
  className?: string
}

/**
 * Ready-to-use Apple macOS System Settings style Accent Color swatch picker.
 * Automatically reads and updates the nearest `<LiquidGlassProvider>`.
 */
export function LiquidGlassAccentPicker({
  compact = false,
  showLabel = true,
  label,
  className,
}: LiquidGlassAccentPickerProps) {
  const { accent, setAccent } = useLiquidGlass()
  const t = useLiquidGlassTranslation(PROVIDER_MESSAGES)
  const activeLabel = isLiquidGlassAccentPreset(accent)
    ? t.accents[accent]
    : t.accentCustom

  return (
    <div
      data-slot="liquid-glass-accent-picker"
      className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2.5", className)}
    >
      {showLabel ? (
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "font-medium",
              compact
                ? "text-[11px] text-muted-foreground"
                : "text-sm text-foreground"
            )}
          >
            {label ?? t.accentLabel}
          </span>
          {compact ? (
            <span className="text-[10px] text-muted-foreground">
              {activeLabel}
            </span>
          ) : (
            <span
              // Inline pill instead of the Badge component: Badge depends on
              // liquid-surface, which depends on this provider
              className={cn(
                "inline-flex h-5 w-fit shrink-0 items-center justify-center rounded-full bg-black/[0.07] px-2 text-[11px] font-medium whitespace-nowrap dark:bg-white/[0.12]",
                "text-muted-foreground"
              )}
            >
              {activeLabel}
            </span>
          )}
        </div>
      ) : null}

      <div
        role="radiogroup"
        aria-label={t.accentGroupAriaLabel}
        className={cn(
          "flex flex-wrap items-center justify-between",
          compact
            ? "gap-1 rounded-lg bg-background/70 px-2 py-1.5 ring-1 ring-border/70"
            : "gap-2 rounded-full bg-black/[0.06] px-3.5 py-2 dark:bg-white/[0.1]"
        )}
      >
        {LIQUID_GLASS_ACCENT_NAMES.map((name) => {
          const swatch = LIQUID_GLASS_ACCENTS[name]
          const swatchLabel = t.accents[name]
          const isActive = accent === name
          return (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={t.accentItemAriaLabel(swatchLabel)}
              title={swatchLabel}
              onClick={() => setAccent(name)}
              className={cn(
                "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 outline-none hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-(--apple-blue) focus-visible:ring-offset-1",
                compact ? "size-4" : "size-5.5"
              )}
              style={{
                backgroundColor: swatch.light,
                boxShadow: isActive
                  ? `0 0 0 2px var(--background), 0 0 0 3.5px ${swatch.light}`
                  : "inset 0 1px 1px rgba(255,255,255,0.4), inset 0 -1px 1px rgba(0,0,0,0.16)",
              }}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.28)]",
                    compact ? "size-1.5" : "size-2"
                  )}
                />
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
