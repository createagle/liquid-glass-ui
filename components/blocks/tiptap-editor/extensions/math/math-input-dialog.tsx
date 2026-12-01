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
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

import type { TiptapEditorMessages } from "../../i18n"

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
  messages: TiptapEditorMessages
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

        <div className="flex flex-col gap-3">
          {/* Symbol palette */}
          <Tabs defaultValue="common">
            <TabsList className="w-full">
              {SYMBOL_GROUPS.map((group) => (
                <TabsTrigger key={group.key} value={group.key}>
                  {groupLabels[group.key]}
                </TabsTrigger>
              ))}
            </TabsList>
            {SYMBOL_GROUPS.map((group) => (
              <TabsContent key={group.key} value={group.key}>
                <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto rounded-lg border border-border p-2">
                  {group.symbols.map((symbol) => (
                    <button
                      key={symbol.insert}
                      type="button"
                      title={symbol.insert}
                      onClick={() => insertSymbol(symbol.insert)}
                      className="flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-md px-1.5 text-sm hover:bg-(--tiptap-well)"
                      dangerouslySetInnerHTML={{
                        __html: renderKatex(symbol.preview ?? symbol.insert),
                      }}
                    />
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>

          {/* LaTeX input */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="tiptap-math-latex">{m.mathLatexLabel}</Label>
            <Textarea
              id="tiptap-math-latex"
              ref={textareaRef}
              value={latex}
              onChange={(event) => setLatex(event.target.value)}
              placeholder={m.mathPlaceholder}
              spellCheck={false}
              className="min-h-20 font-mono text-sm"
            />
          </div>

          {/* Live preview */}
          <div
            className={cn(
              "flex min-h-16 items-center justify-center overflow-x-auto rounded-lg border border-border bg-(--tiptap-well) p-3",
              !latex.trim() && "text-sm text-muted-foreground",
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

          <div className="flex items-center gap-2">
            <Switch
              id="tiptap-math-display"
              checked={display}
              onCheckedChange={setDisplay}
            />
            <Label htmlFor="tiptap-math-display">{m.mathDisplayMode}</Label>
          </div>
        </div>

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
