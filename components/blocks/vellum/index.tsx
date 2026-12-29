"use client"
"use no memo"

import * as React from "react"
import { createPortal } from "react-dom"
import type { Editor } from "@tiptap/core"
import { EditorContent, useEditor } from "@tiptap/react"
import { DrawerPagesContext } from "@/hooks/use-drawer-page"
import { useDialogContentContext } from "@/components/ui/dialog"

import type { FileStorageAdapter } from "./storage"
import {
  describeResourceError,
  getResourceSettings,
  type ResourceMode,
} from "./resources"
import { toast } from "@/components/ui/toast"
import { cn } from "cn"

import { isDocJson } from "./document/doc"
import { BlockDragHandle } from "./blocks/drag-handle"
import { SelectionBubbleMenu } from "./toolbar/selection-bubble-menu"
import { createVellumExtensions } from "./extensions"
import {
  createVellumFeatures,
  type VellumBlockType,
  type VellumFormat,
} from "./features"
import {
  LiquidGlassComponentConfig,
  useLiquidGlassLocale,
  useLiquidGlassPortalProps,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
} from "@/components/ui/liquid-surface"

import { useVellumMessages, type VellumMessages } from "./i18n"
import {
  collectRemoteFiles,
  REMOTE_FILES_SCAN_EVENT,
  storeLocalFiles,
  type RemoteFile,
} from "./remote-files"
import { RemoteFilesDialog } from "./remote-files/remote-files-dialog"
import { EditorToolbar, type EditorToolbarProps } from "./toolbar"
import "katex/dist/katex.min.css"
import "./styles.css"

export type VellumEditorTheme = "light" | "dark"

/** Identifies the concrete editor instance that emitted an event. */
export interface VellumEditorEventContext {
  instance: object
  isFocused: boolean
  hasBeenFocused: boolean
}

// Module-level: useEditor()'s option diffing treats a fresh object literal
// as a real change (compareOptions does `!==` on non-extensions keys) and
// calls editor.setOptions() whenever it differs, so this must stay one
// stable reference across renders, same reasoning as the `extensions` memo
// below.
const EDITOR_PROPS = { attributes: { class: "vellum-content" } }

/** 把外部 value（JSON 字符串 / 历史 HTML / 空串）转成 setContent 可用的形态。 */
function toEditorContent(value: string | undefined) {
  if (!value?.trim()) return ""
  if (isDocJson(value)) {
    try {
      return JSON.parse(value)
    } catch {
      return value
    }
  }
  return value
}

export interface VellumEditorProps {
  /** Editor content as a ProseMirror JSON string (legacy HTML is tolerated). */
  value?: string
  /** Called with the latest document JSON string whenever the document changes. */
  onChange?: (doc: string, context: VellumEditorEventContext) => void
  /** Called with the latest markdown whenever the document changes. */
  onChangeMarkdown?: (markdown: string) => void
  /** Called once the editor instance is ready. */
  onCreate?: (editor: Editor, context: VellumEditorEventContext) => void
  /** Overrides the built-in localized placeholder. */
  placeholder?: string
  editable?: boolean
  className?: string
  /** Extra classes for the built-in toolbar. */
  toolbarClassName?: string
  /**
   * Custom controls rendered at the end of the built-in toolbar's scrollable
   * area (before the fullscreen toggle). Pass a render function to access the
   * `editor` instance.
   */
  toolbarExtra?: EditorToolbarProps["extra"]
  /** Extra classes for the scrollable content area (e.g. to set a height). */
  contentClassName?: string
  /**
   * Render the built-in toolbar above the editor content. Set to false when
   * rendering <EditorToolbar /> externally (for sticky page-level placement).
   */
  showToolbar?: boolean
  /**
   * Show the fullscreen toggle at the far end of the built-in toolbar.
   * @default true
   */
  showFullscreenButton?: boolean
  /** Controlled fullscreen state (expands the editor to fill the viewport). */
  fullscreen?: boolean
  /** Initial fullscreen state when uncontrolled. @default false */
  defaultFullscreen?: boolean
  /** Called whenever the fullscreen state changes. */
  onFullscreenChange?: (fullscreen: boolean) => void
  /** Uploads files and resolves durable image/attachment references at display time. */
  fileStorageAdapter?: FileStorageAdapter
  /**
   * Where new image and diagram nodes keep their whole resource: `"upload"`
   * stores it through `fileStorageAdapter` and keeps only the key in the node,
   * `"inline"` embeds it in the document. Each node can be switched from its
   * block menu. Without an adapter everything is inline.
   * @default "upload"
   */
  resourceMode?: ResourceMode
  /**
   * Block types the editor offers. The rest disappear from the toolbar and
   * menus and from the schema, so pasted or typed content of those types keeps
   * only its text. Paragraphs are always available. Read once, when the editor
   * is created. Unset offers everything.
   */
  blocks?: readonly VellumBlockType[]
  /**
   * Text formats the editor offers, with the same rules as `blocks`.
   * `textAlign` also covers the vertical alignment in the block menu.
   */
  formats?: readonly VellumFormat[]
  /** UI language of the editor; overrides the global `<LiquidGlassProvider locale>`. */
  locale?: LiquidGlassLocaleInput
  /** Overrides individual built-in strings; merged over the global `messages.vellum`. */
  messages?: Partial<VellumMessages>
  /**
   * Liquid Glass surface (`medium` material, like `Card`). `false` keeps the
   * same surface fully opaque; inside another glass surface it turns into a
   * flat Over-Glass well. Menus and dialogs opened from the editor inherit it.
   * @default true
   */
  glass?: boolean
}

export function VellumEditor({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof VellumEditorRoot> & LiquidGlassTextProps<VellumMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="vellum"
      locale={locale}
      messages={messages}
    >
      <VellumEditorRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function VellumEditorRoot({
  value,
  onChange,
  onChangeMarkdown,
  onCreate,
  placeholder,
  editable = true,
  className,
  toolbarClassName,
  toolbarExtra,
  contentClassName,
  showToolbar = true,
  showFullscreenButton = true,
  fullscreen: controlledFullscreen,
  defaultFullscreen = false,
  onFullscreenChange,
  fileStorageAdapter: storageAdapter,
  resourceMode,
  blocks,
  formats,
  messages: messagesProp,
  glass,
}: VellumEditorProps) {
  const isFullscreenControlled = controlledFullscreen !== undefined
  const [uncontrolledFullscreen, setUncontrolledFullscreen] =
    React.useState(defaultFullscreen)
  const isFullscreen = isFullscreenControlled
    ? Boolean(controlledFullscreen)
    : uncontrolledFullscreen

  const portalProps = useLiquidGlassPortalProps()
  const dialogCtx = useDialogContentContext()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  const hostRef = React.useRef<HTMLDivElement>(null)
  const [placeholderHeight, setPlaceholderHeight] = React.useState<
    number | undefined
  >(undefined)

  React.useLayoutEffect(() => {
    if (isFullscreen) return
    const height = hostRef.current?.getBoundingClientRect().height
    if (height && height > 0) setPlaceholderHeight(height)
  }, [isFullscreen])

  const setFullscreen = React.useCallback(
    (next: boolean) => {
      if (next && !isFullscreen) {
        const height = hostRef.current?.getBoundingClientRect().height
        if (height && height > 0) setPlaceholderHeight(height)
      }
      if (!isFullscreenControlled) {
        setUncontrolledFullscreen(next)
      }
      onFullscreenChange?.(next)
    },
    [isFullscreen, isFullscreenControlled, onFullscreenChange],
  )

  const toggleFullscreen = React.useCallback(() => {
    setFullscreen(!isFullscreen)
  }, [isFullscreen, setFullscreen])

  const { surface, isGlass, opaque } = useGlassPanel(
    glass,
    isFullscreen ? "default" : undefined,
  )
  const portaled = isFullscreen && mounted
  const locale = useLiquidGlassLocale()
  const messages = useVellumMessages(messagesProp)
  const instanceRef = React.useRef<object>({})
  const hasBeenFocusedRef = React.useRef(false)

  // Refs keep extension callbacks reading the latest props without
  // recreating the editor when locale / placeholder / onChange change.
  const messagesRef = React.useRef(messages)
  const placeholderRef = React.useRef(placeholder)
  const onChangeRef = React.useRef(onChange)
  const onChangeMarkdownRef = React.useRef(onChangeMarkdown)
  const onCreateRef = React.useRef(onCreate)
  const adapterRef = React.useRef(storageAdapter)
  const resourceModeRef = React.useRef(resourceMode)

  React.useEffect(() => {
    messagesRef.current = messages
    placeholderRef.current = placeholder
    onChangeRef.current = onChange
    onChangeMarkdownRef.current = onChangeMarkdown
    onCreateRef.current = onCreate
    adapterRef.current = storageAdapter
    resourceModeRef.current = resourceMode
  })

  // Fixed when the editor is created: the schema cannot change afterwards.
  const [features] = React.useState(() => createVellumFeatures(blocks, formats))

  // Stable across renders (`features` never changes): every dynamic bit (locale, adapter,
  // callbacks) is read through the refs above, so the extension instances
  // themselves never need to change identity. They must not — @tiptap/react's
  // useEditor() diffs `extensions` by per-item reference on every render
  // (EditorInstanceManager.compareOptions) and calls editor.setOptions() the
  // moment any element differs, which rebuilds the plugin set and tears down
  // stateful ProseMirror plugin views (e.g. the slash command's Suggestion
  // plugin) — reproduced as: typing "/" opens the menu for a single frame,
  // then it's immediately destroyed as an unrelated recreated plugin's
  // view.destroy() unconditionally fires the old view's onExit. A fresh
  // array literal here on every render (the previous code) recreated all of
  // these on every keystroke, since onUpdate -> onChange/onChangeMarkdown
  // -> parent re-render -> this component re-renders.
  const extensions = React.useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs -- getters run inside editor callbacks, never during render
      createVellumExtensions({
        getMessages: () => messagesRef.current,
        getAdapter: () => adapterRef.current,
        getResourceMode: () => resourceModeRef.current,
        getPlaceholder: () => placeholderRef.current,
        features,
      }),
    [features],
  )

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editable,
    content: toEditorContent(value),
    extensions,
    editorProps: EDITOR_PROPS,
    onCreate: ({ editor }) => {
      onCreateRef.current?.(editor, {
        instance: instanceRef.current,
        isFocused: editor.isFocused,
        hasBeenFocused: hasBeenFocusedRef.current,
      })
    },
    onFocus: () => {
      hasBeenFocusedRef.current = true
    },
    onUpdate: ({ editor }) => {
      onChangeRef.current?.(JSON.stringify(editor.getJSON()), {
        instance: instanceRef.current,
        isFocused: editor.isFocused,
        hasBeenFocused: hasBeenFocusedRef.current,
      })
      onChangeMarkdownRef.current?.(editor.getMarkdown())
    },
  })

  React.useEffect(() => {
    editor?.setEditable(editable)
  }, [editor, editable])

  // 粘贴、拖入或导入内容后：本地文件（blob: / data:）按资源方式内嵌或上传；
  // 有存储适配器时，新出现的外链文件（图片、附件、指向文件的链接）列出来，由用户勾选保存到本站存储。
  const [remoteFiles, setRemoteFiles] = React.useState<RemoteFile[]>([])
  const uploadingRef = React.useRef(new Set<string>())
  React.useEffect(() => {
    if (!editor || !editable) return
    const isOwnUrl = storageAdapter?.isOwnUrl
    const dom = editor.view.dom
    const show = (known: ReadonlySet<string>) => {
      if (editor.isDestroyed) return
      void storeLocalFiles(
        editor,
        getResourceSettings(editor),
        uploadingRef.current,
        (error) =>
          toast.add({
            title: messagesRef.current.localFileFailed,
            description: describeResourceError(error, messagesRef.current),
            type: "error",
          }),
      )
      if (!storageAdapter) return
      const found = collectRemoteFiles(editor.state.doc, isOwnUrl).filter(
        (file) => !known.has(file.url),
      )
      if (!found.length) return
      setRemoteFiles((current) => {
        const listed = new Set(current.map((file) => file.url))
        return [...current, ...found.filter((file) => !listed.has(file.url))]
      })
    }
    // 粘贴、拖放在事件回调里同步写入文档，下一轮任务里对比前后的外链即可找到新增的。
    const onInsert = () => {
      const known = new Set(
        collectRemoteFiles(editor.state.doc, isOwnUrl).map((file) => file.url),
      )
      setTimeout(() => show(known))
    }
    const onScan = () => show(new Set())
    dom.addEventListener("paste", onInsert, true)
    dom.addEventListener("drop", onInsert, true)
    dom.addEventListener(REMOTE_FILES_SCAN_EVENT, onScan)
    return () => {
      dom.removeEventListener("paste", onInsert, true)
      dom.removeEventListener("drop", onInsert, true)
      dom.removeEventListener(REMOTE_FILES_SCAN_EVENT, onScan)
    }
  }, [editor, editable, storageAdapter])

  // Sync external value changes (skip when it already matches, so typing
  // doesn't reset the caret). JSON 值和 onChange 输出同为 stringify(getJSON())，
  // 逐字符比对即可；历史 HTML 值退回 getHTML() 比对。
  React.useEffect(() => {
    if (!editor || editor.isDestroyed || value === undefined) return
    const current =
      value && isDocJson(value)
        ? JSON.stringify(editor.getJSON())
        : editor.getHTML()
    if (value !== current) {
      editor.commands.setContent(toEditorContent(value), { emitUpdate: false })
    }
  }, [editor, value])

  // Placeholder text lives in decorations that only recompute on
  // transactions — nudge them when the locale changes.
  React.useEffect(() => {
    if (editor && !editor.isDestroyed) {
      editor.view.dispatch(editor.state.tr)
    }
  }, [editor, locale, placeholder])

  // Expand an enclosing Dialog to full viewport while fullscreen so the
  // editor can stay inside the dialog's focus trap and dismiss boundary.
  React.useEffect(() => {
    if (!isFullscreen || !dialogCtx) return
    dialogCtx.setFullscreenOverlay(true)
    return () => {
      dialogCtx.setFullscreenOverlay(false)
    }
  }, [isFullscreen, dialogCtx])

  // Lock background page scroll and allow Escape to exit fullscreen when no
  // inner dialog, menu, popover, or native fullscreen element is active.
  React.useEffect(() => {
    if (!isFullscreen) return
    const hostPopup = dialogCtx?.popupRef.current
    const previousOverflow = hostPopup ? null : document.body.style.overflow
    if (!hostPopup) {
      document.body.style.overflow = "hidden"
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        document.fullscreenElement
      ) {
        return
      }
      const overlays = document.querySelectorAll(
        '[data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="drawer-content"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="select-content"], [data-slot="combobox-content"], [data-slot="slash-menu"]',
      )
      const hasBlockingOverlay = Array.from(overlays).some(
        (el) => el !== hostPopup,
      )
      if (hasBlockingOverlay) {
        return
      }
      if (hostPopup) {
        event.preventDefault()
        event.stopPropagation()
      }
      setFullscreen(false)
    }

    window.addEventListener("keydown", onKeyDown, true)
    return () => {
      if (previousOverflow !== null) {
        document.body.style.overflow = previousOverflow
      }
      window.removeEventListener("keydown", onKeyDown, true)
    }
  }, [isFullscreen, setFullscreen, dialogCtx])

  const surfaceNode = (
    <div
      ref={portaled ? undefined : hostRef}
      data-slot="vellum"
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      data-fullscreen={isFullscreen ? "true" : undefined}
      className={cn(
        "relative isolate flex min-h-0 min-w-0 flex-col overflow-clip rounded-[26px] text-foreground md:rounded-[22px]",
        isGlass
          ? "bg-transparent shadow-[0_14px_38px_-10px_var(--liquid-panel-shadow),0_2px_10px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.88)] dark:shadow-[0_18px_44px_-10px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]"
          : // Over-Glass: a flat well on the enclosing glass surface
            "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)]",
        className,
        isFullscreen && [
          "fixed! inset-0! z-[45] m-0! h-dvh! max-h-dvh! w-full! max-w-none! rounded-none! shadow-none!",
          "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        ],
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? (
          <LiquidSurfaceBackdrop
            key={isFullscreen ? "fullscreen" : "inline"}
            radius={isFullscreen ? 0 : "auto"}
            bezel={24}
            size={isFullscreen ? "large" : "medium"}
            // Edge to edge: the rim and its refraction stay outside the screen
            className={isFullscreen ? "-inset-16" : undefined}
          />
        ) : null}
        <OverGlass enabled={isGlass} opaque={opaque}>
          {showToolbar && editor && editable && (
            <EditorToolbar
              editor={editor}
              messages={messages}
              fileStorageAdapter={storageAdapter}
              fullscreen={isFullscreen}
              onFullscreenToggle={
                showFullscreenButton ? toggleFullscreen : undefined
              }
              extra={toolbarExtra}
              className={toolbarClassName}
            />
          )}
          <div
            className={cn(
              "relative min-h-64 flex-auto overflow-y-auto",
              contentClassName,
              isFullscreen &&
                "h-auto! max-h-none! min-h-0 flex-1 overscroll-contain",
            )}
          >
            {editor && editable && (
              <>
                <BlockDragHandle editor={editor} messages={messages} />
                <SelectionBubbleMenu editor={editor} messages={messages} />
              </>
            )}
            <EditorContent editor={editor} className="h-full" />
          </div>
          {editor && storageAdapter && (
            <RemoteFilesDialog
              editor={editor}
              files={remoteFiles}
              adapter={storageAdapter}
              messages={messages}
              onClose={() => setRemoteFiles([])}
            />
          )}
        </OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )

  if (!portaled) return surfaceNode

  const portalTarget = dialogCtx?.popupRef.current ?? document.body

  return (
    <>
      {/* Hold the inline box height so outer scrollers don't jump on enter/exit. */}
      <div
        aria-hidden="true"
        data-slot="vellum-placeholder"
        className={cn("pointer-events-none invisible", className)}
        style={placeholderHeight ? { height: placeholderHeight } : undefined}
      />
      {createPortal(
        <div className="contents" {...portalProps}>
          {/* Menus opened in fullscreen sit above it, not inside a background drawer. */}
          <DrawerPagesContext.Provider value={null}>
            {surfaceNode}
          </DrawerPagesContext.Provider>
        </div>,
        portalTarget,
      )}
    </>
  )
}

export {
  VellumRenderer,
  type VellumRendererProps,
} from "./renderer"
export { docToHtml, htmlToDoc, isDocJson } from "./document/doc"
export {
  VELLUM_MESSAGES,
  getVellumMessages,
  useVellumMessages,
  type VellumMessages,
} from "./i18n"
export {
  EditorToolbar,
  EditorToolbarButton,
  EditorToolbarSeparator,
  type EditorToolbarButtonProps,
  type EditorToolbarProps,
} from "./toolbar"
export {
  downloadVellumDocument,
  loadVellumDocument,
  parseVellumDocument,
  pickVellumDocument,
  serializeVellumDocument,
  type PickVellumDocumentResult,
  type VellumDocumentFile,
} from "./document/storage"
export {
  downloadVellumHtml,
  downloadVellumMarkdown,
  exportVellumHtml,
  exportVellumMarkdown,
  type VellumExportAssetNodeType,
  type VellumExportedAsset,
  type VellumExportHtmlOptions,
  type VellumExportImageFormat,
  type VellumExportImageNodeType,
  type VellumExportOptions,
  type VellumExportResult,
  type VellumExportSource,
  type VellumExportTheme,
} from "./document/export"
export {
  importVellumFile,
  importVellumHtml,
  importVellumMarkdown,
  pickVellumFile,
  type PickVellumFileResult,
  type VellumImportedDocument,
  type VellumImportFormat,
  type VellumImportOptions,
} from "./document/import"

export type { ResourceMode } from "./resources"
export {
  VELLUM_BLOCK_TYPES,
  VELLUM_FORMATS,
  type VellumBlockType,
  type VellumFormat,
} from "./features"
export type {
  FileStorageAdapter,
  FileUploadOptions,
  FileUploadResult,
} from "./storage"
export { VellumStorageError } from "./storage"
export type { Attachment as VellumFileAttachment } from "./extensions/file/schema"
export { requestRemoteFileScan } from "./remote-files"
