"use client"

import * as React from "react"
import type { FileStorageAdapter } from "../../storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Upload, UploadTrigger } from "@/components/ui/upload"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { TiptapEditorMessages } from "../../i18n"
import { safeFileUrl, type Attachment } from "./schema"

type Props = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  adapter?: FileStorageAdapter | null
  initialValue?: Attachment
  messages: TiptapEditorMessages
  onSubmit: (file: Attachment) => void
}
export function FileInputDialog(props: Props) {
  return (
    <Dialog open={props.isOpen} onOpenChange={props.onOpenChange}>
      {props.isOpen && <FileInput {...props} />}
    </Dialog>
  )
}
/**
 * DialogContent 只识别直接子级的 Header / Body / Footer，其余内容会被包进 DialogBody，
 * 所以整个 DialogContent 放在这里，让底栏不跟着内容滚动。关闭时卸载，下次打开重置草稿。
 */
function FileInput({
  initialValue,
  adapter,
  messages: m,
  onSubmit,
  onOpenChange,
}: Props) {
  const [draft, setDraft] = React.useState<Attachment>(
    initialValue ?? { src: "", name: "", mimeType: "", size: 0 },
  )
  const [progress, setProgress] = React.useState<number | null>(null)
  const [error, setError] = React.useState("")
  const pending = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => pending.current?.abort(), [])
  async function upload(file?: File) {
    if (!file || !adapter || pending.current) return
    const rejected = adapter.validate?.(file, { nodeType: "file" })
    if (rejected) {
      setError(rejected)
      return
    }
    const controller = new AbortController()
    pending.current = controller
    setError("")
    setProgress(0)
    try {
      const result = await adapter.upload(file, {
        nodeType: "file",
        signal: controller.signal,
        onProgress: (value) => {
          if (!controller.signal.aborted)
            setProgress(Math.min(100, Math.max(0, value)))
        },
      })
      if (!controller.signal.aborted)
        setDraft({
          src: result.value,
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          size: file.size,
        })
    } catch (error) {
      if (!controller.signal.aborted)
        setError(
          error instanceof Error && error.message
            ? error.message
            : m.fileFailed,
        )
    } finally {
      if (pending.current === controller) {
        pending.current = null
        if (!controller.signal.aborted) setProgress(null)
      }
    }
  }
  return (
    <DialogContent className="md:max-w-md">
      <DialogHeader>
        <DialogTitle>{m.file}</DialogTitle>
      </DialogHeader>
      <DialogBody className="space-y-3">
        <Input
          aria-label={m.fileUrl}
          placeholder={m.fileUrlPlaceholder}
          value={draft.src}
          disabled={progress !== null}
          onChange={(event) => {
            const src = event.target.value
            setDraft({ src, name: "", mimeType: "", size: 0 })
          }}
        />
        <Input
          aria-label={m.fileName}
          placeholder={m.fileNamePlaceholder}
          value={draft.name}
          disabled={progress !== null}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
        {adapter && (
          <Upload
            multiple={false}
            disabled={progress !== null}
            value={[]}
            onFilesAdded={(_items, rawFiles) => {
              void upload(rawFiles[0])
            }}
          >
            <UploadTrigger
              size="compact"
              title={m.fileUpload}
              description={draft.name || undefined}
              aria-label={m.fileUpload}
            />
          </Upload>
        )}
        {progress !== null && <Progress value={progress} />}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          {m.cancel}
        </Button>
        <Button
          disabled={!draft.src.trim() || progress !== null}
          onClick={() => {
            const src = draft.src.trim()
            if (
              !safeFileUrl(src) &&
              (!adapter || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(src))
            ) {
              setError(m.fileInvalidUrl)
              return
            }
            let inferredName = src.split("/").pop()?.split(/[?#]/)[0] || m.file
            try {
              inferredName = decodeURIComponent(inferredName)
            } catch {
              /* Keep the original filename. */
            }
            onSubmit({ ...draft, src, name: draft.name.trim() || inferredName })
          }}
        >
          {initialValue ? m.update : m.insert}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
