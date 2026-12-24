"use client"

import * as React from "react"

import { ImageUpload } from "../../media/image-upload"
import type { FileStorageAdapter } from "../../storage"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import type { VellumMessages } from "../../i18n"

interface ImageInputDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** Called with the value to apply: a direct URL or a storage key. */
  onSubmit: (src: string) => void
  /** Uploads picked files through the adapter (unless `inline`). */
  adapter?: FileStorageAdapter | null
  /** Embed picked files as data URLs instead of uploading them. */
  inline?: boolean
  /** Current value when editing an existing image; empty for inserts. */
  initialValue?: string
  messages: VellumMessages
}

/**
 * Image source picker for the editor: upload through the storage adapter or
 * paste a link (ImageUpload owns both flows and their validation). Choices
 * stay a draft — with a live preview and replace/remove — until the footer
 * button confirms, so it serves both inserting and editing an existing
 * image node.
 */
export function ImageInputDialog({
  isOpen,
  onOpenChange,
  onSubmit,
  adapter,
  inline = false,
  initialValue = "",
  messages: m,
}: ImageInputDialogProps) {
  const [draft, setDraft] = React.useState(initialValue)

  const [isOpenSnapshot, setisOpenSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (isOpenSnapshot?.[0] !== isOpen || isOpenSnapshot?.[1] !== initialValue) {
    setisOpenSnapshot([isOpen, initialValue])
    if (isOpen) setDraft(initialValue)
  }

  const submit = () => {
    const value = draft.trim()
    if (value) onSubmit(value)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialValue ? m.imageDialogUpdateTitle : m.imageDialogTitle}
          </DialogTitle>
        </DialogHeader>
        <ImageUpload
          adapter={adapter ?? undefined}
          inline={inline || !adapter}
          messages={m}
          value={draft}
          onValueChange={setDraft}
        />
        <DialogFooter>
          <DialogClose
            render={
              <Button type="button" variant="secondary">
                {m.cancel}
              </Button>
            }
          />
          <Button
            type="button"
            disabled={draft.trim().length === 0}
            onClick={submit}
          >
            {initialValue ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
