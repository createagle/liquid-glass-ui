"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

import type { VellumMessages } from "../../i18n"
import { parseEmbedInput, type ResolvedEmbed } from "./providers"

interface EmbedInputDialogProps {
  /** Existing embed src when editing; empty for a fresh insert. */
  value?: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (embed: ResolvedEmbed) => void
  messages: VellumMessages
}

/**
 * Insert/edit dialog for embed blocks. Accepts either a page link
 * (video page, Figma file) or the full `<iframe>` embed snippet from the
 * platform's share dialog — both normalize to the same canonical src.
 */
export function EmbedInputDialog({
  value,
  isOpen,
  onOpenChange,
  onSubmit,
  messages: m,
}: EmbedInputDialogProps) {
  const [input, setInput] = React.useState(value ?? "")
  const [invalid, setInvalid] = React.useState(false)
  const isEditing = !!value
  const id = React.useId()

  const [isOpenSnapshot, setisOpenSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (isOpenSnapshot?.[0] !== isOpen || isOpenSnapshot?.[1] !== value) {
    setisOpenSnapshot([isOpen, value])
    if (isOpen) {
      setInput(value ?? "")
      setInvalid(false)
    }
  }

  const handleSubmit = () => {
    const resolved = parseEmbedInput(input)
    if (!resolved) {
      setInvalid(true)
      return
    }
    onSubmit(resolved)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? m.embedDialogUpdateTitle : m.embedDialogTitle}
          </DialogTitle>
        </DialogHeader>
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor={id}>{m.embedInputLabel}</FieldLabel>
          <Textarea
            id={id}
            aria-invalid={invalid || undefined}
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setInvalid(false)
            }}
            placeholder={m.embedPlaceholder}
            spellCheck={false}
            className="field-sizing-fixed max-h-48 min-h-24 max-w-full resize-y break-all"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                handleSubmit()
              }
            }}
          />
          {invalid && <FieldError>{m.embedInvalid}</FieldError>}
        </Field>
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
            disabled={input.trim().length === 0}
            onClick={handleSubmit}
          >
            {isEditing ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
