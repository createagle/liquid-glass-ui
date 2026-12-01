"use client"
"use no memo"

import {
  NodeViewContent,
  NodeViewWrapper,
  type ReactNodeViewProps,
} from "@tiptap/react"

import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"
import {
  CARD_BODY_CLASS,
  cardAccentClass,
  cardCustomColor,
  normalizeCardVariant,
} from "./icon"

const CARD_BASE_CLASS =
  "group/card relative flex flex-col rounded-[16px] border bg-(--tiptap-well) p-4 transition-colors duration-200 ease-apple"

function CardViewBase({ node }: ReactNodeViewProps) {
  const variant = normalizeCardVariant(node.attrs.variant)
  const customColor = cardCustomColor(node.attrs)

  return (
    <NodeViewWrapper
      data-content-type="card"
      data-variant={variant}
      {...(customColor ? { "data-color": customColor } : {})}
      className={cn(CARD_BASE_CLASS, cardAccentClass(node.attrs))}
      style={
        customColor
          ? {
              borderLeftColor: customColor,
              backgroundColor: `color-mix(in oklch, ${customColor} 4%, transparent)`,
            }
          : undefined
      }
    >
      <NodeViewContent as="div" className={CARD_BODY_CLASS} />
    </NodeViewWrapper>
  )
}

/** Bind the locale accessor once so the node view can stay a plain component. */
export function createCardView(getMessages: () => TiptapEditorMessages) {
  // Keep the extension option contract stable; locale is now consumed by the
  // shared block menu rather than this visual-only NodeView.
  void getMessages
  return function CardView(props: ReactNodeViewProps) {
    return <CardViewBase {...props} />
  }
}
