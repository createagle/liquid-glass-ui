"use client"

import * as React from "react"
import type { Editor } from "@tiptap/core"

export const BLOCK_NODE_EDIT_EVENT = "vellum:block-node-edit"
export const BLOCK_NODE_DELETE_EVENT = "vellum:block-node-delete"
export const BLOCK_NODE_FULLSCREEN_EVENT = "vellum:block-node-fullscreen"

type BlockNodeEventName =
  | typeof BLOCK_NODE_EDIT_EVENT
  | typeof BLOCK_NODE_DELETE_EVENT
  | typeof BLOCK_NODE_FULLSCREEN_EVENT

/**
 * Dispatch an action to the React/vanilla NodeView that owns `pos`.
 * `preventDefault()` is used as the acknowledgement bit, allowing the shared
 * block menu to fall back to a generic ProseMirror transaction when a NodeView
 * has no specialized handler.
 */
export function dispatchBlockNodeEvent(
  editor: Editor,
  pos: number,
  type: BlockNodeEventName,
): boolean {
  const dom = editor.view.nodeDOM(pos)
  const root =
    dom instanceof HTMLElement
      ? dom
      : dom instanceof Node
        ? dom.parentElement
        : null
  if (!root) return false

  // ReactNodeViewRenderer may put a lightweight outer DOM node in
  // ProseMirror's position map while the component ref lives on its
  // `data-node-view-wrapper` descendant. Try both without relying on that
  // implementation detail.
  const candidates = [
    root,
    ...root.querySelectorAll<HTMLElement>(
      "[data-node-view-wrapper], [data-content-type]",
    ),
  ]

  for (const element of new Set(candidates)) {
    const event = new CustomEvent(type, { cancelable: true })
    element.dispatchEvent(event)
    if (event.defaultPrevented) return true
  }

  return false
}

/** Keep NodeView-local dialog/cleanup state while exposing it to the menu. */
export function useBlockNodeEvent(
  ref: React.RefObject<HTMLElement | null>,
  type: BlockNodeEventName,
  handler: () => void,
) {
  const handlerRef = React.useRef(handler)

  React.useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  React.useEffect(() => {
    const element = ref.current
    if (!element) return

    const onEvent = (event: Event) => {
      event.preventDefault()
      handlerRef.current()
    }

    element.addEventListener(type, onEvent)
    return () => element.removeEventListener(type, onEvent)
  }, [ref, type])
}
