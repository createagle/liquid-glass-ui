"use client"

import * as React from "react"
import type { Editor } from "@tiptap/core"
import { CheckIcon, FileIcon, ImageOffIcon, LinkIcon } from "lucide-react"

import type { FileStorageAdapter } from "../storage"
import { ImageDisplay } from "../media/image-display"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../i18n"
import {
  downloadRemoteFile,
  remoteNodeType,
  replaceRemoteFile,
  UPLOAD_CONCURRENCY,
  type RemoteFile,
} from "."

type Status =
  | { state: "saving"; progress: number }
  | { state: "saved" }
  | { state: "failed"; error: string }


interface RemoteFilesDialogProps {
  editor: Editor
  /** 检测到的外链文件；空数组时关闭。 */
  files: RemoteFile[]
  adapter: FileStorageAdapter
  messages: TiptapEditorMessages
  onClose: () => void
}

/** 粘贴、导入内容后列出外链文件，勾选的下载后存到调用方的存储目录，并替换文中链接。 */
export function RemoteFilesDialog(props: RemoteFilesDialogProps) {
  const open = props.files.length > 0
  return (
    <Dialog open={open} onOpenChange={(next) => !next && props.onClose()}>
      {open && <RemoteFilesContent {...props} />}
    </Dialog>
  )
}

/**
 * 整个 DialogContent 放在这里：DialogContent 只识别直接子级的 Header / Body / Footer，
 * 其余内容会被包进一层 DialogBody，嵌套后负边距叠加会出现横向滚动、底栏也会跟着滚动。
 * 关闭时卸载，下次打开重置勾选和上传状态。
 */
function RemoteFilesContent({ editor, files, adapter, messages: m, onClose }: RemoteFilesDialogProps) {
  // 记未勾选的：之后追加进来的新文件默认勾选。
  const [unchecked, setUnchecked] = React.useState<ReadonlySet<string>>(new Set())
  const [statuses, setStatuses] = React.useState<Record<string, Status>>({})
  const [saving, setSaving] = React.useState(false)
  const controllerRef = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => controllerRef.current?.abort(), [])

  const pending = files.filter((file) => statuses[file.url]?.state !== "saved")
  const selected = pending.filter((file) => !unchecked.has(file.url))
  const hasFailed = pending.some((file) => statuses[file.url]?.state === "failed")
  const setStatus = (url: string, status: Status) =>
    setStatuses((current) => ({ ...current, [url]: status }))

  const toggle = (url: string, checked: boolean) =>
    setUnchecked((current) => {
      const next = new Set(current)
      if (checked) next.delete(url)
      else next.add(url)
      return next
    })

  async function saveOne(file: RemoteFile, signal: AbortSignal) {
    setStatus(file.url, { state: "saving", progress: 0 })
    let local: File
    try {
      local = await downloadRemoteFile(file, adapter, signal)
    } catch (error) {
      if (!signal.aborted)
        setStatus(file.url, {
          state: "failed",
          error: error instanceof Error && error.message ? error.message : m.remoteFilesBlocked,
        })
      return false
    }
    try {
      const nodeType = remoteNodeType(file)
      const rejected = adapter.validate?.(local, { nodeType })
      if (rejected) throw new Error(rejected)
      const result = await adapter.upload(local, {
        nodeType,
        signal,
        onProgress: (progress) => setStatus(file.url, { state: "saving", progress }),
      })
      replaceRemoteFile(editor, file.url, {
        src: result.value,
        name: local.name,
        mimeType: local.type,
        size: local.size,
      })
      setStatus(file.url, { state: "saved" })
      return true
    } catch (error) {
      if (!signal.aborted)
        setStatus(file.url, {
          state: "failed",
          error: error instanceof Error && error.message ? error.message : m.fileFailed,
        })
      return false
    }
  }

  async function save() {
    if (saving || !selected.length) return
    const controller = new AbortController()
    controllerRef.current = controller
    setSaving(true)
    const queue = [...selected]
    let failed = 0
    await Promise.all(
      Array.from({ length: Math.min(UPLOAD_CONCURRENCY, queue.length) }, async () => {
        for (let file = queue.shift(); file; file = queue.shift()) {
          if (controller.signal.aborted) return
          if (!(await saveOne(file, controller.signal))) failed++
        }
      }),
    )
    if (controller.signal.aborted) return
    controllerRef.current = null
    setSaving(false)
    if (!failed) onClose()
  }

  const allChecked = selected.length === pending.length
  return (
    <DialogContent className="md:max-w-lg">
      <DialogHeader>
        <DialogTitle>{m.remoteFilesTitle}</DialogTitle>
        <DialogDescription>{m.remoteFilesDescription}</DialogDescription>
      </DialogHeader>
      <DialogBody className="max-h-[min(60vh,28rem)] space-y-0">
        <label className="flex items-center gap-3 border-b border-border/60 px-1 pb-2.5 text-[13px] text-muted-foreground">
          <Checkbox
            checked={pending.length > 0 && allChecked}
            indeterminate={selected.length > 0 && !allChecked}
            disabled={saving || !pending.length}
            onCheckedChange={(checked) =>
              setUnchecked(checked ? new Set() : new Set(pending.map((file) => file.url)))
            }
          />
          {m.remoteFilesSelectAll}
          <span className="ml-auto tabular-nums">
            {selected.length}/{files.length}
          </span>
        </label>
        <ul className="divide-y divide-border/40">
          {files.map((file) => {
            const status = statuses[file.url]
            const saved = status?.state === "saved"
            return (
              <li key={file.url}>
                <label className="flex items-center gap-3 px-1 py-2.5">
                  <Checkbox
                    checked={saved || !unchecked.has(file.url)}
                    disabled={saving || saved}
                    onCheckedChange={(checked) => toggle(file.url, checked)}
                  />
                  <Thumbnail file={file} messages={m} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium" title={file.url}>
                      {file.name}
                    </p>
                    <p
                      className={cn(
                        "truncate text-[12px]",
                        status?.state === "failed" ? "text-destructive" : "text-muted-foreground/70",
                      )}
                      title={status?.state === "failed" ? status.error : file.url}
                    >
                      {status?.state === "failed"
                        ? status.error
                        : `${kindLabel(file, m)} · ${hostOf(file.url)}`}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] text-muted-foreground/70 tabular-nums">
                    {status?.state === "saving" && `${Math.round(status.progress)}%`}
                    {saved && (
                      <span className="flex items-center gap-1 text-(--tiptap-green)">
                        <CheckIcon className="size-3.5" />
                        {m.remoteFilesSaved}
                      </span>
                    )}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          {hasFailed && !saving ? m.remoteFilesClose : m.remoteFilesKeep}
        </Button>
        <Button disabled={saving || !selected.length} onClick={() => void save()}>
          {saving ? m.remoteFilesSaving : hasFailed ? m.remoteFilesRetry : m.remoteFilesSave}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function kindLabel(file: RemoteFile, m: TiptapEditorMessages) {
  if (file.kind === "image") return m.remoteFilesImage
  if (file.kind === "link") return m.remoteFilesLink
  return m.remoteFilesAttachment
}

function hostOf(value: string) {
  try {
    return new URL(value).hostname
  } catch {
    return value
  }
}

const IMAGE_EXTENSION = /\.(png|jpe?g|gif|webp|svg|avif|bmp|ico|heic)$/i

/** 图片（含指向图片的链接）直接用外链显示缩略图，加载失败显示破损图标；其他文件显示类型图标。 */
function Thumbnail({
  file,
  messages,
}: {
  file: RemoteFile
  messages: TiptapEditorMessages
}) {
  const [broken, setBroken] = React.useState(false)
  const isImage =
    file.kind === "image" || IMAGE_EXTENSION.test(new URL(file.url).pathname)
  return (
    <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-(--tiptap-well) text-muted-foreground/70">
      {isImage && !broken ? (
        <ImageDisplay
          src={file.url}
          messages={messages}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      ) : isImage ? (
        <ImageOffIcon className="size-4" />
      ) : file.kind === "link" ? (
        <LinkIcon className="size-4" />
      ) : (
        <FileIcon className="size-4" />
      )}
    </div>
  )
}
