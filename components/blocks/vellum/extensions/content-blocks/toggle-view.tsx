"use client"
"use no memo"

import { useEffect, useId, useRef, useState } from "react"
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from "@tiptap/react"
import { ChevronRight } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { useLiquidReducedMotion } from "@/components/ui/liquid-glass-provider"

import type { VellumMessages } from "../../i18n"
import { cardAccentClass, cardCustomColor, normalizeCardVariant } from "./icon"
import { ToggleNode, TOGGLE_OPEN_EVENT } from "./toggle"

function ToggleView({
  node,
  editor,
  getPos,
  messages: m,
}: ReactNodeViewProps & { messages: VellumMessages }) {
  const reduceMotion = useLiquidReducedMotion()
  // Authoring visibility is local; readers use the separately stored default.
  const [expanded, setExpanded] = useState(true)
  const bodyId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const color = cardCustomColor(node.attrs)

  useEffect(() => {
    const root = rootRef.current
    const revealBody = () => setExpanded(true)
    root?.addEventListener(TOGGLE_OPEN_EVENT, revealBody)
    return () => {
      root?.removeEventListener(TOGGLE_OPEN_EVENT, revealBody)
    }
  }, [])

  return (
    <NodeViewWrapper
      ref={rootRef}
      data-content-type="toggle"
      data-variant={normalizeCardVariant(node.attrs.variant)}
      data-expanded={expanded}
      className={cn(
        "vellum-toggle relative rounded-[16px] border bg-(--vellum-well)",
        cardAccentClass(node.attrs),
      )}
      style={
        color
          ? {
              borderInlineStartColor: color,
              backgroundColor: `color-mix(in oklch, ${color} 4%, transparent)`,
            }
          : undefined
      }
    >
      <div className="absolute start-3 top-3 z-10" contentEditable={false}>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={expanded ? m.toggleCollapse : m.toggleExpand}
          aria-expanded={expanded}
          aria-controls={bodyId}
          className="size-9 text-muted-foreground hover:text-foreground md:size-9"
          onClick={() => {
            const pos = getPos()
            if (expanded && typeof pos === "number") {
              editor.commands.setNodeSelection(pos)
            }
            setExpanded((value) => !value)
          }}
        >
          <ChevronRight
            className={cn(
              "size-4 transition-transform motion-reduce:transition-none",
              reduceMotion && "transition-none",
              expanded ? "rotate-90" : "rtl:rotate-180",
            )}
          />
        </Button>
      </div>
      <div id={bodyId} className="vellum-toggle-content">
        <NodeViewContent />
      </div>
    </NodeViewWrapper>
  )
}

export const Toggle = ToggleNode.extend({
  addNodeView() {
    const getMessages = this.options.getMessages
    return ReactNodeViewRenderer(function LocalizedToggleView(props) {
      return <ToggleView {...props} messages={getMessages()} />
    })
  },
})
