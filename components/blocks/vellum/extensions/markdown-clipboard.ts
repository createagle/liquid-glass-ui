import { Extension } from "@tiptap/core"
import { Plugin, PluginKey } from "@tiptap/pm/state"

import { docToHtml } from "../document/doc"
import { importVellumMarkdown } from "../document/import"
import { getVellumFeatures } from "../features"

/**
 * Rough check for markdown syntax so plain prose pastes stay untouched.
 * Matches headings, fences, tables, lists, quotes, links/images, bold, and
 * inline code.
 */
export function looksLikeMarkdown(text: string): boolean {
  return (
    /(^|\n)\s{0,3}(#{1,6}\s|```|~~~|>\s|\|.+\|\s*\n\s*\|?[\s:-]*-{3,}|[-*+]\s+\S|\d+\.\s+\S)/.test(
      text,
    ) ||
    /\*\*[^*\n]+\*\*|__[^_\n]+__|!?\[[^\]\n]+\]\([^)\n]+\)|`[^`\n]+`/.test(text)
  )
}

/**
 * Markdown-aware clipboard behavior:
 * - Copy: the plain-text clipboard flavor is the markdown serialization of
 *   the selection (the HTML flavor is untouched), so pasting into markdown
 *   files or chat apps keeps the formatting.
 * - Paste: plain text that looks like markdown is parsed into rich blocks.
 *   With `blocks` / `formats` limited, the parsed result would contain nodes
 *   the schema lacks and insert nothing, so it goes in as HTML instead, where
 *   unavailable blocks and formats fall back to their text.
 *
 * Requires the `Markdown` extension from `@tiptap/markdown` to be registered.
 */
export const MarkdownClipboard = Extension.create({
  name: "markdownClipboard",

  addProseMirrorPlugins() {
    const { editor } = this

    return [
      new Plugin({
        key: new PluginKey("markdownClipboard"),
        props: {
          clipboardTextSerializer: (slice) => {
            const fallback = () =>
              slice.content.textBetween(0, slice.content.size, "\n\n")
            const manager = editor.markdown
            if (!manager) return fallback()
            try {
              return manager.serialize(slice.content.toJSON()).trim()
            } catch {
              return fallback()
            }
          },
          handlePaste: (view, event) => {
            const clipboard = event.clipboardData
            if (!clipboard) return false

            // Rich HTML pastes and code-block targets keep default behavior.
            if (clipboard.getData("text/html")) return false
            if (editor.isActive("codeBlock")) return false

            const text = clipboard.getData("text/plain")
            if (!text || !looksLikeMarkdown(text)) return false

            try {
              if (getVellumFeatures(editor).limited) {
                const html = docToHtml(JSON.stringify(importVellumMarkdown(text)))
                return !!html && view.pasteHTML(html)
              }
              return editor
                .chain()
                .focus()
                .insertContent(text, { contentType: "markdown" })
                .run()
            } catch {
              return false
            }
          },
        },
      }),
    ]
  },
})
