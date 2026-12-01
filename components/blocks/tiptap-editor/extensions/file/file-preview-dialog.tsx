"use client"

import * as React from "react"
import { FilePreview, PreviewDialog } from "@/components/blocks/file-preview"
import { type FileStorageAdapter } from "../../storage"
import type { TiptapEditorMessages } from "../../i18n"
import { safeFileUrl, type Attachment } from "./schema"

export function FilePreviewDialog({
  file,
  adapter,
  onClose,
  messages: m,
}: {
  file: Attachment | null
  adapter?: FileStorageAdapter | null
  onClose: () => void
  messages: TiptapEditorMessages
}) {
  const [resolved, setResolved] = React.useState<{
    src: string
    url: string
  } | null>(null)
  const [failed, setFailed] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!file) return
    const controller = new AbortController()
    const source = file.src
    const pending = safeFileUrl(source)
      ? Promise.resolve(source)
      : adapter
        ? adapter.resolve(source, { nodeType: "file", signal: controller.signal })
        : Promise.reject(new Error("Missing storage adapter"))
    void pending
      .then((url) => {
        if (!safeFileUrl(url)) throw new Error("Invalid file URL")
        if (!controller.signal.aborted) setResolved({ src: source, url })
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(source)
      })
    return () => controller.abort()
  }, [file, adapter])
  return (
    <PreviewDialog
      open={file !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
          setResolved(null)
          setFailed(null)
        }
      }}
      title={file?.name || m.file}
    >
      {file &&
        (resolved?.src === file.src ? (
          <FilePreview
            bare
            source={resolved.url}
            name={file.name}
            mimeType={file.mimeType}
          />
        ) : (
          // 右侧给叠在上面的全屏、关闭按钮留位置。
          <p
            role={failed === file.src ? "alert" : "status"}
            className="p-6 pr-24 text-sm text-muted-foreground"
          >
            {failed === file.src ? m.fileFailed : m.fileLoading}
          </p>
        ))}
    </PreviewDialog>
  )
}
