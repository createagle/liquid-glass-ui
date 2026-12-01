"use client"

import { useLiquidGlassTranslation } from "@/components/ui/liquid-glass-provider"

import { VELLUM_MESSAGES, type VellumMessages } from "./messages"

export * from "./messages"

/**
 * The editor's text: built-in translations for the active locale, the global
 * `messages.vellum`, the editor's `locale` / `messages` props, then
 * `local` (highest), deep-merged.
 */
export function useVellumMessages(
  local?: Partial<VellumMessages>,
): VellumMessages {
  return useLiquidGlassTranslation("vellum", VELLUM_MESSAGES, {
    messages: local,
  })
}
