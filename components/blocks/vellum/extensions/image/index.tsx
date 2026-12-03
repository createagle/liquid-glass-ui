"use client"

import * as React from "react"
import Image, { type ImageOptions } from "@tiptap/extension-image"
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from "@tiptap/react"

import { ImageDisplay } from "../../media/image-display"
import { Button } from "@/components/ui/button"
import { Pencil } from "lucide-react"
import { getResourceSettings, imageResourceMode } from "../../resources"
import { isDirectUrl } from "../../storage"
import { cn } from "cn"

import {
  BLOCK_NODE_DELETE_EVENT,
  BLOCK_NODE_EDIT_EVENT,
  useBlockNodeEvent,
} from "../../blocks/block-node-events"
import type { VellumMessages } from "../../i18n"
import { ImageInputDialog } from "./image-input-dialog"

export interface StorageImageOptions extends ImageOptions {
  /** 静态 HTML 转换时暂存直链，避免 DOMSerializer 创建离屏 img 就触发请求。 */
  deferLoading: boolean
  /** Ref-backed getter so the node view follows the editor locale. */
  getMessages: () => VellumMessages
}

function StorageImageView({
  node,
  editor,
  extension,
  getPos,
  updateAttributes,
  selected,
}: ReactNodeViewProps) {
  const options = extension.options as StorageImageOptions
  const [editOpen, setEditOpen] = React.useState(false)
  // Width being dragged, shown live before it commits to node attrs on
  // pointerup (committing every move would spam the undo history).
  const [draftWidth, setDraftWidth] = React.useState<number | null>(null)
  const wrapperRef = React.useRef<HTMLDivElement | null>(null)
  const { src, alt, title, width } = node.attrs as {
    src?: string
    alt?: string
    title?: string
    width?: number | null
  }
  // 适配器与资源方式由 ResourceStorage 扩展携带。替换图片时沿用节点当前的方式
  // （data URL 为内嵌、存储 key 为上传），外链图片用编辑器默认方式。
  const { adapter, mode: defaultMode } = getResourceSettings(editor)
  const imageInline =
    (imageResourceMode(src) ?? defaultMode) === "inline" || !adapter

  const displayWidth = draftWidth ?? (typeof width === "number" ? width : null)

  // Drop the draft once the committed attribute catches up, so the image
  // never flashes back to the old width between pointerup and re-render.
  const [widthSnapshot, setwidthSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (widthSnapshot?.[0] !== width) {
    setwidthSnapshot([width])
    setDraftWidth(null)
  }

  // The drag listeners live on `window`; unmounting mid-drag (node deleted,
  // editor torn down) would otherwise leave them dangling and a later
  // pointerup would call updateAttributes on a dead node view.
  const dragCleanupRef = React.useRef<(() => void) | null>(null)
  React.useEffect(() => () => dragCleanupRef.current?.(), [])

  // Only width is stored; height stays `auto`, so the browser preserves the
  // image's intrinsic aspect ratio — dragging scales it proportionally.
  const startResize = (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    // The handle sits on the trailing edge: dragging left enlarges in RTL
    const sign =
      getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1
    const startWidth = wrapperRef.current?.offsetWidth ?? displayWidth ?? 0
    // Never let the image outgrow the editor's content column.
    const maxWidth = editor.view.dom.clientWidth || startWidth
    const clamp = (w: number) =>
      Math.max(48, Math.min(Math.round(maxWidth), Math.round(w)))
    let latest = clamp(startWidth)
    const onMove = (ev: PointerEvent) => {
      latest = clamp(startWidth + (ev.clientX - startX) * sign)
      setDraftWidth(latest)
    }
    const onUp = () => {
      dragCleanupRef.current = null
      window.removeEventListener("pointermove", onMove)
      updateAttributes({ width: latest })
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp, { once: true })
    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }

  // Only removes the node: stored files are never deleted from here, since
  // undo can bring the node back. Clean up in your own save flow.
  const deleteNode = () => {
    const pos = getPos()
    if (pos === undefined) return
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.delete(pos, pos + node.nodeSize)
        return true
      })
      .run()
  }

  useBlockNodeEvent(wrapperRef, BLOCK_NODE_EDIT_EVENT, () => setEditOpen(true))
  useBlockNodeEvent(wrapperRef, BLOCK_NODE_DELETE_EVENT, () => {
    deleteNode()
  })

  return (
    <NodeViewWrapper
      ref={wrapperRef}
      className="group/storage-image relative w-fit max-w-full"
      data-drag-handle
    >
      {editor.isEditable && (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={options.getMessages().edit}
          title={options.getMessages().edit}
          className="absolute top-2 end-2 z-10"
          onClick={() => setEditOpen(true)}
        >
          <Pencil />
        </Button>
      )}
      <ImageDisplay
        src={src}
        adapter={adapter ?? undefined}
        messages={options.getMessages()}
        alt={alt ?? ""}
        title={title}
        // Read-only editors get the hover view chip + click-to-fullscreen;
        // in edit mode clicks must keep selecting the node for drag/edit.
        preview={!editor.isEditable}
        // Unloaded images have no intrinsic size; hold a full-width box
        // (or the set display width) until the bytes arrive.
        skeletonClassName="w-full min-h-32"
        style={displayWidth ? { width: displayWidth } : undefined}
        className={cn(
          "min-h-10 h-auto max-w-full rounded-[0.6rem] object-contain",
          selected && "outline-2 outline-offset-2 outline-primary",
        )}
      />
      {editor.isEditable && (
        <span
          contentEditable={false}
          role="separator"
          aria-orientation="vertical"
          aria-label={options.getMessages().imageResize}
          title={options.getMessages().imageResize}
          onPointerDown={startResize}
          className="absolute end-1 bottom-1 size-3.5 cursor-nwse-resize touch-none rtl:cursor-nesw-resize rounded-sm border-2 border-background bg-(--liquid-blue) opacity-0 shadow-sm transition-opacity group-hover/storage-image:opacity-100 focus-visible:opacity-100 [@media(any-hover:none)]:opacity-100"
        />
      )}
      {editOpen && (
        <ImageInputDialog
          isOpen={editOpen}
          onOpenChange={setEditOpen}
          adapter={adapter}
          inline={imageInline}
          initialValue={src ?? ""}
          messages={options.getMessages()}
          onSubmit={(next) => {
            updateAttributes({ src: next })
            setEditOpen(false)
          }}
        />
      )}
    </NodeViewWrapper>
  )
}

/**
 * The stock Image extension, plus display-time resolution of object-storage
 * keys and an in-place edit affordance. The document keeps whatever the
 * user inserted — a direct URL or a storage key (see
 * src/components/image/storage.ts for the value contract); serialization
 * (getHTML/getMarkdown) is untouched, so keys persist and signed URLs never
 * leak into saved content. The node view resolves keys via ImageDisplay and
 * exposes edit/delete to the shared block drag-handle menu while keeping the
 * resize affordance directly on the image.
 */
export const StorageImage = Image.extend<StorageImageOptions>({
  addOptions() {
    return {
      // The base Image extension always provides its options object; the
      // cast only papers over `parent` being typed as possibly undefined.
      ...(this.parent?.() as ImageOptions),
      deferLoading: false,
      getMessages: () => {
        throw new Error("StorageImage: getMessages option is required")
      },
    }
  },

  // data: 图片是内嵌模式的正常取值，予以保留；上传模式下编辑器随后会把它上传换成 key。
  // 存储 key 输出在 data-storage-src 上（见 src 属性），这里一并识别。
  parseHTML() {
    return [{ tag: "img[src]" }, { tag: "img[data-storage-src]" }]
  },

  addAttributes() {
    return {
      ...this.parent?.(),
      // 存储 key 不是可访问的地址，不能写进 src：节点视图就绪前 ProseMirror 会先用 renderHTML
      // 把图片插进页面，浏览器随即按相对路径请求一次（404）。key 改放 data-storage-src，
      // 阅读态渲染器会换成展示地址；直接链接照常输出 src。
      src: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute("src") ?? element.getAttribute("data-storage-src"),
        renderHTML: (attributes) => {
          const src = attributes.src as string | null
          if (!src) return {}
          return isDirectUrl(src) && !this.options.deferLoading
            ? { src }
            : { "data-storage-src": src }
        },
      },
      // User-set display width in px (null = intrinsic size). Only width is
      // stored; height renders `auto` so the aspect ratio is preserved and
      // resizing stays proportional. Serialized to the img so the read-only
      // renderer shows the same size.
      width: {
        default: null,
        parseHTML: (element) => {
          const attr = element.getAttribute("width")
          if (attr) {
            const n = Number.parseInt(attr, 10)
            if (Number.isFinite(n)) return n
          }
          const styleWidth = element.style?.width
          if (styleWidth && styleWidth.endsWith("px")) {
            const n = Number.parseInt(styleWidth, 10)
            if (Number.isFinite(n)) return n
          }
          return null
        },
        renderHTML: (attributes) => {
          const width = attributes.width as number | null
          if (!width) return {}
          return {
            width,
            style: `width: ${width}px; height: auto;`,
          }
        },
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(StorageImageView)
  },
})
