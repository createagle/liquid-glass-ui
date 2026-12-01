"use client"

import { useLiquidGlassTranslation } from "@/components/ui/liquid-glass-provider"

import { TIPTAP_EDITOR_MESSAGES, type TiptapEditorMessages } from "./messages"

export * from "./messages"

/**
 * The editor's text: built-in translations for the active locale, the global
 * `messages.tiptapEditor`, the editor's `locale` / `messages` props, then
 * `local` (highest), deep-merged.
 */
export function useTiptapEditorMessages(
  local?: Partial<TiptapEditorMessages>,
): TiptapEditorMessages {
  return useLiquidGlassTranslation("tiptapEditor", TIPTAP_EDITOR_MESSAGES, {
    messages: local,
  })
}
