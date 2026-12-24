"use client"

import * as React from "react"

import { ImagePlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Upload, UploadTrigger } from "@/components/ui/upload"

import type { VellumMessages } from "../i18n"
import { INLINE_IMAGE_TYPE, readFileAsDataUrl } from "../resources"
import { storageErrorMessage, type FileStorageAdapter } from "../storage"
import { ImageDisplay } from "./image-display"

export interface ImageUploadProps {
  adapter?: FileStorageAdapter | null
  /**
   * Embed picked files as data URLs instead of uploading them (inline
   * resource mode, or nodes that keep images inline such as mind maps).
   */
  inline?: boolean
  messages: VellumMessages
  value?: string
  onValueChange: (value: string) => void
}

/** Link-or-upload picker for editor images; values stay drafts until the caller saves. */
export function ImageUpload({
  adapter,
  inline = false,
  messages: m,
  value = "",
  onValueChange,
}: ImageUploadProps) {
  const id = React.useId()
  const [url, setUrl] = React.useState("")
  const [error, setError] = React.useState("")
  const [progress, setProgress] = React.useState<number | null>(null)
  const controller = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => controller.current?.abort(), [])

  async function upload(file?: File) {
    if (!file || controller.current) return
    if (!file.type.startsWith("image/")) {
      setError(m.imageInvalid)
      return
    }
    if (inline) {
      // 只内嵌阅读页能显示的格式（SVG 等会被清洗掉）。
      if (!INLINE_IMAGE_TYPE.test(file.type)) {
        setError(m.imageInlineUnsupported)
        return
      }
      try {
        setError("")
        onValueChange(await readFileAsDataUrl(file))
      } catch {
        setError(m.imageUploadFailed)
      }
      return
    }
    if (!adapter) return
    const rejected = adapter.validate?.(file, { nodeType: "image" })
    if (rejected) {
      setError(rejected)
      return
    }
    const pending = new AbortController()
    controller.current = pending
    setError("")
    setProgress(0)
    try {
      const result = await adapter.upload(file, {
        nodeType: "image",
        signal: pending.signal,
        onProgress: (percent) => {
          if (!pending.signal.aborted) setProgress(percent)
        },
      })
      if (!pending.signal.aborted) onValueChange(result.value)
    } catch (error) {
      if (!pending.signal.aborted)
        setError(storageErrorMessage(error) ?? m.imageUploadFailed)
    } finally {
      if (controller.current === pending) {
        controller.current = null
        setProgress(null)
      }
    }
  }

  return (
    <FieldGroup className="gap-4">
      {value && (
        <ImageDisplay
          src={value}
          adapter={adapter}
          messages={m}
          alt=""
          className="max-h-52 w-full rounded-xl object-contain"
        />
      )}
      <Field>
        <FieldLabel htmlFor={id}>{m.imageUrl}</FieldLabel>
        <div className="flex gap-2">
          <Input
            id={id}
            placeholder={m.imageUrlPlaceholder}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            disabled={progress !== null}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={progress !== null || !url.trim()}
            onClick={() => {
              if (!/^https?:\/\/\S+$/i.test(url.trim())) {
                setError(m.imageInvalid)
                return
              }
              setError("")
              onValueChange(url.trim())
            }}
          >
            {m.imageApply}
          </Button>
        </div>
      </Field>
      {(inline || adapter) && (
        <Upload
          multiple={false}
          accept="image/*"
          disabled={progress !== null}
          value={[]}
          onFilesAdded={(_items, rawFiles) => {
            void upload(rawFiles[0])
          }}
          onReject={() => setError(m.imageInvalid)}
        >
          <UploadTrigger
            size="compact"
            icon={<ImagePlusIcon />}
            title={m.imageUpload}
            aria-label={m.imageUpload}
          />
        </Upload>
      )}
      {progress !== null && (
        <div className="flex items-center gap-3">
          <Progress value={progress} className="flex-1" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              controller.current?.abort()
              controller.current = null
              setProgress(null)
            }}
          >
            {m.imageUploadCancel}
          </Button>
        </div>
      )}
      {value && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="self-start"
          disabled={progress !== null}
          onClick={() => onValueChange("")}
        >
          {m.imageRemove}
        </Button>
      )}
      <FieldError>{error}</FieldError>
    </FieldGroup>
  )
}
