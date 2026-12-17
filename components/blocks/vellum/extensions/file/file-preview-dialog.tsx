"use client"

import * as React from "react"
import { FilePreview, PreviewDialog } from "@/components/blocks/file-preview"
import { storageErrorMessage, type FileStorageAdapter } from "../../storage"
import type { VellumMessages } from "../../i18n"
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
  messages: VellumMessages
}) {
  const [resolved, setResolved] = React.useState<{
    src: string
    url: string
  } | null>(null)
  /** The source that failed, with the adapter's `VellumStorageError` text if any. */
  const [failed, setFailed] = React.useState<{
    src: string
    message?: string
  } | null>(null)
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
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setFailed({ src: source, message: storageErrorMessage(error) })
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
            role={failed?.src === file.src ? "alert" : "status"}
            className="p-6 pe-24 text-sm text-muted-foreground"
          >
            {failed?.src === file.src
              ? (failed.message ?? m.fileFailed)
              : m.fileLoading}
          </p>
        ))}
    </PreviewDialog>
  )
}
