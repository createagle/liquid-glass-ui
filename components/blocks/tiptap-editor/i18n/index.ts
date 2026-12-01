"use client"

import * as React from "react"

import { useLiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

import { TIPTAP_EDITOR_MESSAGES, type TiptapEditorMessages } from "./messages"

export * from "./messages"

/** Active locale's messages merged with the caller's overrides (memoized on both). */
export function useTiptapEditorMessages(
  local?: Partial<TiptapEditorMessages>,
): TiptapEditorMessages {
  const locale = useLiquidGlassLocale()
  return useMergedMessages(TIPTAP_EDITOR_MESSAGES[locale], local)
}

function useMergedMessages(
  base: TiptapEditorMessages,
  local?: Partial<TiptapEditorMessages>,
) {
  return React.useMemo(() => (local ? { ...base, ...local } : base), [base, local])
}
