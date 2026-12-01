import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight"
import { ReactNodeViewRenderer } from "@tiptap/react"
import { createLowlight } from "lowlight"

import type { TiptapEditorMessages } from "../../i18n"
import { createCodeBlockView } from "./code-block-view"

/** Empty lowlight instance — grammars load lazily on first code block use. */
const lowlight = createLowlight()

/** Standard `lowlight` common language list without eagerly bundling grammars. */
export const CODE_BLOCK_LANGUAGES = [
  "plaintext",
  "arduino",
  "bash",
  "c",
  "cpp",
  "csharp",
  "css",
  "diff",
  "go",
  "graphql",
  "ini",
  "java",
  "javascript",
  "json",
  "kotlin",
  "less",
  "lua",
  "makefile",
  "markdown",
  "objectivec",
  "perl",
  "php",
  "php-template",
  "python",
  "python-repl",
  "r",
  "ruby",
  "rust",
  "scss",
  "shell",
  "sql",
  "swift",
  "typescript",
  "vbnet",
  "wasm",
  "xml",
  "yaml",
] as const

let grammarsLoaded = false
let grammarsPromise: Promise<void> | null = null

/** Lazily loads and registers lowlight's `common` grammars once. */
export function ensureLowlightGrammars(): Promise<boolean> {
  if (grammarsLoaded) return Promise.resolve(false)
  if (!grammarsPromise) {
    grammarsPromise = import("lowlight")
      .then(({ common }) => {
        lowlight.register(common)
        grammarsLoaded = true
      })
      .catch(() => {
        grammarsPromise = null
      })
  }
  return grammarsPromise.then(() => grammarsLoaded)
}

/**
 * Code block with lazily loaded lowlight syntax highlighting and an Apple
 * Liquid Glass `CodeBlock` chrome rendered by a React node view.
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
