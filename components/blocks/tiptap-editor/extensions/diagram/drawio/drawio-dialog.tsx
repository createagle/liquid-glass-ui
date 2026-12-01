"use client"

import * as React from "react"
import { useLiquidGlassLocale } from "@/components/ui/liquid-glass-provider"

import { drawioLang } from "../../../i18n/messages"

import {
  Dialog,
  DialogContent,
  DialogBody,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"

import type { DiagramEditDialogProps } from "../diagram-view"
import { stripDrawioSvgSource } from "./drawio-svg"
import { normalizeSvgSize } from "../viewer/svg-utils"

const DRAWIO_ORIGIN = "https://embed.diagrams.net"

function decodeSvgDataUri(dataUri: string): string {
  const base64 = dataUri.split(",")[1] ?? ""
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/**
 * Embeds the diagrams.net editor via its JSON postMessage protocol.
 * Saving inside draw.io exports an SVG (with the source XML embedded) and
 * closes the dialog. Requires network access to embed.diagrams.net.
 */
export function DrawioDialog({
  data,
  isOpen,
  onOpenChange,
  onSubmit,
  isDark,
  messages: m,
}: DiagramEditDialogProps) {
  const locale = useLiquidGlassLocale()
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null)
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    if (!isOpen) return

    const post = (message: Record<string, unknown>) => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify(message),
        DRAWIO_ORIGIN,
      )
    }

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== DRAWIO_ORIGIN ||
        event.source !== iframeRef.current?.contentWindow ||
        typeof event.data !== "string"
      ) {
        return
      }

      let message: { event?: string; xml?: string; data?: string }
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }

      switch (message.event) {
        case "init":
          setReady(true)
          // The stored XML is self-contained (images inline as data URIs).
          post({ action: "load", xml: data || "" })
          break
        case "save":
          // User hit save inside draw.io — ask for an SVG export that
          // embeds the XML source.
          post({ action: "export", format: "xmlsvg" })
          break
        case "export":
          if (message.data) {
            const svg = decodeSvgDataUri(message.data)
            // Persist draw.io's own XML (images inline) and the render SVG
            // with its redundant embedded-XML copy stripped.
            onSubmit(
              message.xml ?? data,
              normalizeSvgSize(stripDrawioSvgSource(svg)),
            )
          }
          break
        case "exit":
          onOpenChange(false)
          break
      }
    }

    window.addEventListener("message", handleMessage)
    return () => {
      window.removeEventListener("message", handleMessage)
      setReady(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- wire once per dialog open
  }, [isOpen])

  // Editing UI follows the app theme; the exported SVG stays theme-neutral
  // either way — draw.io emits light-dark() colors resolved at display time
  // by the color-scheme rules in styles.css (verified: exports from the dark
  // and light UI are byte-identical for the same diagram).
  const src = `${DRAWIO_ORIGIN}/?embed=1&lang=${drawioLang(locale)}&proto=json&spin=1&saveAndExit=1&noSaveBtn=0&ui=${
    isDark ? "dark" : "atlas"
  }`

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="h-[85dvh] w-[calc(100%-2rem)] md:max-w-6xl">
        <DialogHeader>
          <DialogTitle>{m.drawio}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex min-h-0 flex-1 flex-col gap-3 space-y-0">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-background shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)]">
            {!ready && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                <Spinner />
                {m.drawioLoading}
              </div>
            )}
            <iframe
              ref={iframeRef}
              src={src}
              title={m.drawio}
              className="h-full w-full border-0"
            />
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
