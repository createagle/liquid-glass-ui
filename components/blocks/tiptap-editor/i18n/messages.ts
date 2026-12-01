import type { LiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

import { ar } from "./locales/ar"
import { de } from "./locales/de"
import { en, type TiptapEditorMessages } from "./locales/en"
import { es } from "./locales/es"
import { fr } from "./locales/fr"
import { it } from "./locales/it"
import { ja } from "./locales/ja"
import { ko } from "./locales/ko"
import { pt } from "./locales/pt"
import { ru } from "./locales/ru"
import { zhCN } from "./locales/zh-CN"
import { zhTW } from "./locales/zh-TW"

export type { TiptapEditorMessages }

/**
 * Built-in editor text for every Liquid Glass locale. The editor resolves the
 * active table from `<LiquidGlassProvider locale>`; the `messages` prop
 * overrides individual strings.
 */
export const TIPTAP_EDITOR_MESSAGES: Record<
  LiquidGlassLocale,
  TiptapEditorMessages
> = {
  en,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  ja,
  ko,
  es,
  fr,
  de,
  pt,
  ru,
  it,
  ar,
}

/** Imperative callers (extensions, document helpers) that have no React context. */
export function getTiptapEditorMessages(
  locale: LiquidGlassLocale = "en",
): TiptapEditorMessages {
  return TIPTAP_EDITOR_MESSAGES[locale] ?? en
}

/** Excalidraw `langCode` for the active locale. */
export function excalidrawLangCode(locale: LiquidGlassLocale): string {
  return EXCALIDRAW_LANG[locale]
}

/** diagrams.net `lang` query value for the active locale. */
export function drawioLang(locale: LiquidGlassLocale): string {
  return DRAWIO_LANG[locale]
}

const EXCALIDRAW_LANG: Record<LiquidGlassLocale, string> = {
  en: "en",
  "zh-CN": "zh-CN",
  "zh-TW": "zh-TW",
  ja: "ja-JP",
  ko: "ko-KR",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  pt: "pt-BR",
  ru: "ru-RU",
  it: "it-IT",
  ar: "ar-SA",
}

const DRAWIO_LANG: Record<LiquidGlassLocale, string> = {
  en: "en",
  "zh-CN": "zh",
  "zh-TW": "zh_tw",
  ja: "ja",
  ko: "ko",
  es: "es",
  fr: "fr",
  de: "de",
  pt: "pt_br",
  ru: "ru",
  it: "it",
  ar: "ar",
}
