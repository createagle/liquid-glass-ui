import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight"
import { ReactNodeViewRenderer } from "@tiptap/react"
import { common, createLowlight } from "lowlight"

import type { TiptapEditorMessages } from "../../i18n"
import { createCodeBlockView } from "./code-block-view"

const lowlight = createLowlight(common)

/**
 * Code block with lowlight syntax highlighting and a Notion-style header
 * (language picker, copy, delete) rendered by a React node view.
 */
export function createCodeBlock(getMessages: () => TiptapEditorMessages) {
  return CodeBlockLowlight.extend({
    addNodeView() {
      return ReactNodeViewRenderer(createCodeBlockView(getMessages))
    },
  }).configure({
    lowlight,
    defaultLanguage: "plaintext",
    enableTabIndentation: true,
    tabSize: 2,
    HTMLAttributes: {
      spellcheck: "false",
    },
  })
}
