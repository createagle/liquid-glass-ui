"use client"

import * as React from "react"
import { useLiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

import { excalidrawLangCode } from "../../i18n/messages"
import "@excalidraw/excalidraw/index.css"
import type {
  BinaryFileData,
  BinaryFiles,
  ExcalidrawImperativeAPI,
  ExcalidrawInitialDataState,
} from "@excalidraw/excalidraw/types"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"

import type { DiagramEditDialogProps } from "./diagram-view"
import { normalizeSvgSize } from "./viewer/svg-utils"

const Excalidraw = React.lazy(() =>
  import("@excalidraw/excalidraw").then((module) => ({
    default: module.Excalidraw,
  })),
)

/**
 * The scene is self-contained: every image an element references is stored
 * inline as a dataURL in `files`, so the node carries everything it needs and
 * can live in the document or be moved elsewhere as one payload.
 */
interface StoredScene {
  elements: ExcalidrawInitialDataState["elements"]
  files: Record<string, BinaryFileData> | null
}

function parseScene(data: string): ExcalidrawInitialDataState | undefined {
  if (!data) return undefined
  try {
    const parsed = JSON.parse(data) as Partial<StoredScene>
    return {
      elements: parsed.elements ?? [],
      files: (parsed.files ?? {}) as BinaryFiles,
    }
  } catch {
    return undefined
  }
}

export function ExcalidrawDialog({
  data,
  isOpen,
  onOpenChange,
  onSubmit,
  isDark,
  messages: m,
}: DiagramEditDialogProps) {
  const locale = useLiquidGlassLocale()
  const apiRef = React.useRef<ExcalidrawImperativeAPI | null>(null)
  const [saving, setSaving] = React.useState(false)
  const initialScene = React.useMemo(() => parseScene(data), [data])

  const handleSave = async () => {
    const api = apiRef.current
    if (!api) return
    setSaving(true)

    try {
      const { exportToSvg } = await import("@excalidraw/excalidraw")
      const elements = api.getSceneElements()
      const files = api.getFiles()

      const svgElement = await exportToSvg({
        elements,
        files,
        appState: {
          exportBackground: false,
          exportWithDarkMode: false,
          exportPadding: 12,
        },
      })

      // Keep only the files the scene still references, inline as dataURLs.
      const referencedIds = new Set(
        elements
          .filter((element) => element.type === "image" && element.fileId)
          .map((element) => (element as { fileId: string }).fileId),
      )
      const persistedFiles: Record<string, BinaryFileData> = {}
      for (const fileId of referencedIds) {
        const file = files[fileId]
        if (file) persistedFiles[fileId] = file
      }

      onSubmit(
        JSON.stringify({ elements, files: persistedFiles }),
        elements.length > 0 ? normalizeSvgSize(svgElement.outerHTML) : "",
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="h-[85dvh] w-[calc(100%-2rem)] md:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{m.excalidraw}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex min-h-0 flex-1 flex-col gap-3 space-y-0">
          <div data-vellum-excalidraw="" className="min-h-0 flex-1 overflow-hidden rounded-xl bg-background shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)]">
            <React.Suspense
              fallback={
                <div className="flex h-full items-center justify-center">
                  <Spinner />
                </div>
              }
            >
              <Excalidraw
                excalidrawAPI={(api) => {
                  apiRef.current = api
                }}
                initialData={initialScene}
                langCode={excalidrawLangCode(locale)}
                // Editing UI follows the app theme; element colors are stored
                // theme-independent (dark mode is a display filter), and the
                // save path always exports light-canvas colors
                // (exportWithDarkMode: false) which styles.css re-adapts for
                // dark display.
                theme={isDark ? "dark" : "light"}
              />
            </React.Suspense>
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose
            render={
              <Button type="button" variant="secondary">
                {m.cancel}
              </Button>
            }
          />
          <Button type="button" disabled={saving} onClick={handleSave}>
            {saving && <Spinner data-icon="inline-start" />}
            {data ? m.update : m.insert}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
