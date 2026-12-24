"use client"

import * as React from "react"

import { loadKatex, renderKatexSync } from "./render-katex"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

import type { VellumMessages } from "../../i18n"
import { nodeFrameClassName } from "../node-frame"

interface MathSymbol {
  /** LaTeX inserted into the input (cursor lands inside the first `{}`). */
  insert: string
  /** LaTeX rendered on the palette button; defaults to `insert`. */
  preview?: string
}

const SYMBOL_GROUPS: Array<{ key: string; symbols: MathSymbol[] }> = [
  {
    key: "common",
    symbols: [
      { insert: "\\frac{a}{b}" },
      { insert: "\\sqrt{x}" },
      { insert: "\\sqrt[n]{x}" },
      { insert: "x^{n}" },
      { insert: "x_{n}" },
      { insert: "\\sum_{i=1}^{n}", preview: "\\sum" },
      { insert: "\\prod_{i=1}^{n}", preview: "\\prod" },
      { insert: "\\int_{a}^{b}", preview: "\\int" },
      { insert: "\\lim_{x \\to \\infty}", preview: "\\lim" },
      { insert: "\\infty" },
      { insert: "\\log_{a}{b}", preview: "\\log" },
      { insert: "\\binom{n}{k}" },
    ],
  },
  {
    key: "greek",
    symbols: [
      { insert: "\\alpha" },
      { insert: "\\beta" },
      { insert: "\\gamma" },
      { insert: "\\delta" },
      { insert: "\\epsilon" },
      { insert: "\\zeta" },
      { insert: "\\eta" },
      { insert: "\\theta" },
      { insert: "\\lambda" },
      { insert: "\\mu" },
      { insert: "\\xi" },
      { insert: "\\pi" },
      { insert: "\\rho" },
      { insert: "\\sigma" },
      { insert: "\\tau" },
      { insert: "\\phi" },
      { insert: "\\psi" },
      { insert: "\\omega" },
      { insert: "\\Gamma" },
      { insert: "\\Delta" },
      { insert: "\\Theta" },
      { insert: "\\Lambda" },
      { insert: "\\Sigma" },
      { insert: "\\Omega" },
    ],
  },
  {
    key: "operators",
    symbols: [
      { insert: "\\times" },
      { insert: "\\div" },
      { insert: "\\pm" },
      { insert: "\\mp" },
      { insert: "\\cdot" },
      { insert: "\\leq" },
      { insert: "\\geq" },
      { insert: "\\neq" },
      { insert: "\\approx" },
      { insert: "\\equiv" },
      { insert: "\\propto" },
      { insert: "\\in" },
      { insert: "\\notin" },
      { insert: "\\subset" },
      { insert: "\\supset" },
      { insert: "\\cup" },
      { insert: "\\cap" },
      { insert: "\\emptyset" },
    ],
  },
  {
    key: "arrows",
    symbols: [
      { insert: "\\to" },
      { insert: "\\gets" },
      { insert: "\\Rightarrow" },
      { insert: "\\Leftarrow" },
      { insert: "\\Leftrightarrow" },
      { insert: "\\uparrow" },
      { insert: "\\downarrow" },
      { insert: "\\partial" },
      { insert: "\\nabla" },
      { insert: "\\forall" },
      { insert: "\\exists" },
      { insert: "\\neg" },
      { insert: "\\angle" },
      { insert: "\\perp" },
      { insert: "\\parallel" },
      { insert: "\\therefore" },
      { insert: "\\because" },
      { insert: "\\dots" },
    ],
  },
]

function renderKatex(latex: string, displayMode = false): string {
  return renderKatexSync(latex, displayMode) ?? latex
}

interface MathInputDialogProps {
  /** Existing LaTeX when editing; empty for a fresh insert. */
  value?: string
  display?: boolean
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (latex: string, display: boolean) => void
  messages: VellumMessages
  allowEmptySubmit?: boolean
}

export function MathInputDialog({
  value,
  display: initialDisplay,
  isOpen,
  onOpenChange,
  onSubmit,
  messages: m,
  allowEmptySubmit = false,
}: MathInputDialogProps) {
  const [latex, setLatex] = React.useState(value ?? "")
  const [display, setDisplay] = React.useState(initialDisplay ?? false)
  const [katexReady, setKatexReady] = React.useState(
    () => renderKatexSync("x") !== null,
  )
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const isEditing = !!value
  const id = React.useId()

  React.useEffect(() => {
    if (!isOpen || katexReady) return
    let cancelled = false
    void loadKatex().then(() => {
      if (!cancelled) setKatexReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [isOpen, katexReady])

  const [isOpenSnapshot, setisOpenSnapshot] = React.useState<
    readonly unknown[] | null
  >(null)
  if (
    isOpenSnapshot?.[0] !== isOpen ||
    isOpenSnapshot?.[1] !== value ||
    isOpenSnapshot?.[2] !== initialDisplay
  ) {
    setisOpenSnapshot([isOpen, value, initialDisplay])
    if (isOpen) {
      setLatex(value ?? "")
      setDisplay(initialDisplay ?? false)
    }
  }

  const groupLabels: Record<string, string> = {
    common: m.mathSymbolsCommon,
    greek: m.mathSymbolsGreek,
    operators: m.mathSymbolsOperators,
    arrows: m.mathSymbolsArrows,
  }

  const insertSymbol = (snippet: string) => {
    const textarea = textareaRef.current
    const start = textarea?.selectionStart ?? latex.length
    const end = textarea?.selectionEnd ?? latex.length
    const next = latex.slice(0, start) + snippet + latex.slice(end)
    setLatex(next)

    // Land the cursor inside the first `{}` of the snippet, if any.
    const braces = snippet.indexOf("{}")
    const cursor = braces >= 0 ? start + braces + 1 : start + snippet.length
    requestAnimationFrame(() => {
      textarea?.focus()
      textarea?.setSelectionRange(cursor, cursor)
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? m.mathDialogUpdateTitle : m.mathDialogTitle}
          </DialogTitle>
        </DialogHeader>

        <FieldGroup className="gap-4">
          {/* Symbol palette */}
          <Tabs defaultValue="common">
            {/* Four labels are wider than a phone in most languages */}
            <div className="no-scrollbar -m-1 overflow-x-auto p-1">
              <TabsList className="w-max min-w-full">
                {SYMBOL_GROUPS.map((group) => (
                  <TabsTrigger key={group.key} value={group.key}>
                    {groupLabels[group.key]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {SYMBOL_GROUPS.map((group) => (
              <TabsContent key={group.key} value={group.key}>
                <div
                  className={cn(
                    "flex max-h-32 flex-wrap gap-1 overflow-y-auto p-2",
                    nodeFrameClassName,
                  )}
                >
                  {group.symbols.map((symbol) => (
                    <Button
                      key={symbol.insert}
                      type="button"
                      variant="ghost"
                      size="sm"
                      title={symbol.insert}
                      onClick={() => insertSymbol(symbol.insert)}
                      className="h-9 min-w-9 px-2 text-foreground md:h-9 md:min-w-9 md:px-2"
                    >
                      <span
                        dangerouslySetInnerHTML={{
                          __html: renderKatex(symbol.preview ?? symbol.insert),
                        }}
                      />
                    </Button>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>

          {/* LaTeX input */}
          <Field>
            <FieldLabel htmlFor={`${id}-latex`}>{m.mathLatexLabel}</FieldLabel>
            <Textarea
              id={`${id}-latex`}
              ref={textareaRef}
              value={latex}
              onChange={(event) => setLatex(event.target.value)}
              placeholder={m.mathPlaceholder}
              spellCheck={false}
              className="min-h-20 font-mono"
            />
          </Field>

          {/* Live preview */}
          <div
            className={cn(
              "flex min-h-16 items-center justify-center overflow-x-auto p-3",
              nodeFrameClassName,
              !latex.trim() && "text-muted-foreground",
            )}
          >
            {latex.trim() ? (
              <span
                dangerouslySetInnerHTML={{
                  __html: renderKatex(latex, display),
                }}
              />
            ) : (
              m.mathPreviewEmpty
            )}
          </div>

          <Field orientation="horizontal">
            <FieldLabel htmlFor={`${id}-display`}>
              {m.mathDisplayMode}
            </FieldLabel>
            <Switch
              id={`${id}-display`}
              checked={display}
              onCheckedChange={setDisplay}
            />
          </Field>
        </FieldGroup>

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
            disabled={!allowEmptySubmit && latex.trim().length === 0}
            onClick={() => onSubmit(latex.trim(), display)}
          >
            {isEditing ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
