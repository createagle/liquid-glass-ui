import { Extension, type JSONContent } from "@tiptap/core"
import { Plugin, PluginKey } from "@tiptap/pm/state"

import type { FileStorageAdapter } from "../storage"

import { getVellumFeatures } from "../features"
import { createLocalFileUrl } from "../remote-files"
import { INLINE_IMAGE_TYPE } from "../resources"

export interface FilePasteOptions {
  getAdapter: () => FileStorageAdapter | null | undefined
}

/** 浏览器能直接显示的图片插成图片节点，其余（含 HEIC、TIFF）插成附件。 */
const DISPLAYABLE_IMAGE = /^image\/(png|jpeg|gif|webp|svg\+xml|avif|bmp)$/i

function toNodes(files: File[]): JSONContent[] {
  return files.map((file) => {
    const src = createLocalFileUrl(file)
    return DISPLAYABLE_IMAGE.test(file.type)
      ? { type: "image", attrs: { src } }
      : {
          type: "file",
          attrs: {
            src,
            name: file.name,
            mimeType: file.type || "application/octet-stream",
            size: file.size,
          },
        }
  })
}

/** 有适配器时什么都能存；没有时只能内嵌阅读页可显示的图片。编辑器没有开放对应的块时也不接管。 */
function acceptedFiles(
  files: File[],
  adapter: FileStorageAdapter | null | undefined,
  hasBlock: (key: string) => boolean,
) {
  const storable = adapter || files.every((file) => INLINE_IMAGE_TYPE.test(file.type))
  const insertable = files.every((file) =>
    hasBlock(DISPLAYABLE_IMAGE.test(file.type) ? "image" : "file"),
  )
  return storable && insertable ? files : []
}

/** 带文字的富文本（网页、表格连文字一起复制）照常粘贴，其中的外链图片交给外链检测。 */
function hasRichText(html: string) {
  if (!html) return false
  return !!new DOMParser().parseFromString(html, "text/html").body.textContent?.trim()
}

/**
 * 粘贴截图、单独复制的图片，或从访达拖入文件时，先用 blob 地址插入显示；
 * 编辑器随后按资源方式把图片内嵌或上传、附件上传（见 remote-files 的 storeLocalFiles）。
 * 没有存储适配器时只接管能内嵌的图片，其余保持浏览器默认行为。
 */
export const FilePaste = Extension.create<FilePasteOptions>({
  name: "filePaste",

  addOptions() {
    return { getAdapter: () => null }
  },

  addProseMirrorPlugins() {
    const { editor, options } = this
    const accept = (files: Iterable<File>) =>
      acceptedFiles([...files], options.getAdapter(), getVellumFeatures(editor).hasBlock)
    return [
      new Plugin({
        key: new PluginKey("filePaste"),
        props: {
          handlePaste: (_view, event) => {
            const data = event.clipboardData
            const files = accept(data?.files ?? [])
            if (!data || !files.length) return false
            if (hasRichText(data.getData("text/html"))) return false
            return editor.chain().focus().insertContent(toNodes(files)).run()
          },
          handleDrop: (view, event, _slice, moved) => {
            const files = accept(event.dataTransfer?.files ?? [])
            if (moved || !files.length) return false
            const target = view.posAtCoords({ left: event.clientX, top: event.clientY })
            if (!target) return false
            event.preventDefault()
            return editor.chain().focus().insertContentAt(target.pos, toNodes(files)).run()
          },
        },
      }),
    ]
  },
})
