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
import { Field, FieldError } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

import type { VellumMessages } from "../../i18n"

interface MermaidInputDialogProps {
  /** Existing code when editing; empty for a fresh insert. */
  value?: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (code: string) => void
  messages: VellumMessages
}

export function MermaidInputDialog({
  value,
  isOpen,
  onOpenChange,
  onSubmit,
  messages: m,
}: MermaidInputDialogProps) {
  const [code, setCode] = React.useState(value ?? "")
  const [error, setError] = React.useState<string>()
  const isEditing = !!value

  const [isOpenSnapshot, setisOpenSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (isOpenSnapshot?.[0] !== isOpen || isOpenSnapshot?.[1] !== value) {
    setisOpenSnapshot([isOpen, value])
    if (isOpen) {
      setCode(value ?? "")
      setError(undefined)
    }
  }

  const handleSubmit = async () => {
    setError(undefined)
    try {
      const { default: mermaid } = await import("mermaid")
      await mermaid.parse(code)
      onSubmit(code)
    } catch (parseError) {
      setError(
        parseError instanceof Error ? parseError.message : m.mermaidError,
      )
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? m.mermaidDialogUpdateTitle : m.mermaidDialogTitle}
          </DialogTitle>
        </DialogHeader>
        <Field data-invalid={Boolean(error) || undefined}>
          <Textarea
            aria-label={m.mermaid}
            aria-invalid={Boolean(error) || undefined}
            placeholder={m.mermaidPlaceholder}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            spellCheck={false}
            className="max-h-[50dvh] min-h-56 font-mono"
          />
          <FieldError className="font-mono wrap-anywhere whitespace-pre-wrap">
            {error}
          </FieldError>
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
            disabled={code.trim().length === 0}
            onClick={handleSubmit}
          >
            {isEditing ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
