"use client"

import * as React from "react"
import type { PreviewPlugin } from "@open-file-viewer/core"
import { DownloadIcon, FileWarningIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  liquidPanelGlassClassName,
  LiquidSurfaceBackdrop,
  OverGlass,
  useGlassPanel,
} from "@/components/ui/liquid-surface"
import { Spinner } from "@/components/ui/spinner"
import {
  LiquidGlassComponentConfig,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"

import { useFilePreviewMessages, type FilePreviewMessages } from "./messages"
import type {
  FilePreviewCadAssets,
  FilePreviewPluginName,
} from "./plugin-names"

export interface FilePreviewProps {
  /** `http(s):`, `blob:` or a same-origin path. Other schemes are refused. */
  source: string
  /** File name: shown in the fallback and used to pick the format with `mimeType`. */
  name: string
  mimeType: string
  /** Fires when the preview fails (load error, timeout, unsupported format). */
  onError?: (error: Error) => void
  /**
   * Replaces the built-in download, both the toolbar button and the button of
   * the fallback card. For a cross-origin `source`, whose `download` attribute
   * browsers ignore: they open the file instead.
   */
  onDownload?: () => void
  /**
   * Format families to leave out; they show the download card instead.
   * The viewer stays one lazily loaded chunk either way.
   */
  excludePlugins?: readonly FilePreviewPluginName[]
  /** LibreDWG (WASM + worker) for the CAD plugin; defaults to jsDelivr. */
  cadAssets?: FilePreviewCadAssets
  /**
   * Replaces the whole plugin list (advanced). Build it once at module level
   * in a lazily loaded module: a new array recreates the viewer.
   */
  plugins?: PreviewPlugin[]
  /**
   * Language of the viewer's own texts (text / office / archive panels).
   * Defaults to `zh-CN` when `<html lang>` starts with `zh`, else `en-US`.
   */
  viewerLocale?: "zh-CN" | "en-US"
  /** UI language of the preview; overrides the global `locale`. */
  locale?: LiquidGlassLocaleInput
  messages?: Partial<FilePreviewMessages>
  /**
   * Apple Liquid Glass surface (`medium` material, like `Card`) with glass
   * toolbar controls; `false` renders both 100% opaque. Unset, it follows the
   * surface it sits on. Document pages themselves stay paper-white.
   * @default true
   */
  glass?: boolean
}

/**
 * Controls `PreviewDialog` hands to the viewer: maximize and close live at the
 * end of the viewer's toolbar. `null` outside a `PreviewDialog`.
 */
export interface PreviewDialogControls {
  maximized: boolean
  toggleMaximized: () => void
  close: () => void
  /** The viewer reports whether its toolbar is up; without it the dialog shows its own close button. */
  setToolbar: (shown: boolean) => void
}

export const PreviewDialogContext =
  React.createContext<PreviewDialogControls | null>(null)

export function PreviewLoading({
  messages,
}: {
  messages?: Partial<FilePreviewMessages>
}) {
  const text = useFilePreviewMessages(messages)
  return (
    <div
      role="status"
      className="flex size-full min-h-40 items-center justify-center gap-2 p-6 text-[15px] text-muted-foreground md:text-[13px]"
    >
      <Spinner className="size-4" />
      {text.loading}
    </div>
  )
}

/** Only these schemes are ever rendered, even as a download link. */
export function isSafePreviewSource(source: string) {
  return /^(https?:|blob:|\/(?!\/))/i.test(source)
}

export function PreviewFallback({
  source,
  name,
  reason,
  messages,
  onDownload,
}: Pick<FilePreviewProps, "source" | "name" | "messages" | "onDownload"> & {
  reason?: string
}) {
  const text = useFilePreviewMessages(messages)
  const safeSource = isSafePreviewSource(source) ? source : undefined
  return (
    <div
      role="alert"
      className="flex size-full min-h-40 flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <FileWarningIcon className="size-9 text-muted-foreground/70" />
      <div className="flex max-w-sm flex-col gap-1">
        <p className="truncate text-[15px] font-semibold text-foreground md:text-[14px]">
          {name}
        </p>
        <p className="text-[14px] text-muted-foreground md:text-[13px]">
          {reason ? `${reason} ` : ""}
          {text.failed}
        </p>
      </div>
      {onDownload ? (
        <Button variant="secondary" size="sm" onClick={onDownload}>
          <DownloadIcon />
          {text.download}
        </Button>
      ) : safeSource ? (
        <Button
          variant="secondary"
          size="sm"
          render={
            <a
              href={safeSource}
              download={name}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <DownloadIcon />
          {text.download}
        </Button>
      ) : null}
    </div>
  )
}

class PreviewBoundary extends React.Component<
  Pick<FilePreviewProps, "source" | "name" | "messages" | "onError" | "onDownload"> & {
    children: React.ReactNode
  },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error) {
    this.props.onError?.(error)
  }
  render() {
    return this.state.failed ? (
      <PreviewFallback
        source={this.props.source}
        name={this.props.name}
        messages={this.props.messages}
        onDownload={this.props.onDownload}
      />
    ) : (
      this.props.children
    )
  }
}

// The viewer (open-file-viewer core + its CSS) is a separate chunk, fetched the
// first time a preview is shown; each format's heavy library is a further
// dynamic import inside its plugin.
const Viewer = React.lazy(() => import("./viewer"))

export interface FilePreviewElementProps extends FilePreviewProps {
  /**
   * Borderless and filling its parent: the form `PreviewDialog` uses, where
   * the whole dialog is the viewer.
   */
  bare?: boolean
  className?: string
}

/**
 * Previews a file in place: images, video, audio, PDF, Office (Word / Excel /
 * PowerPoint), OFD, EPUB, XPS, archives, e-mail, drawings, XMind, CAD, 3D
 * models, GIS data and source code. Unsupported or failing files show a
 * download card. The viewer loads lazily on first render.
 */
export function FilePreview({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof FilePreviewRoot> & LiquidGlassTextProps<FilePreviewMessages>) {
  return (
    <LiquidGlassComponentConfig
      component="filePreview"
      locale={locale}
      messages={messages}
    >
      <FilePreviewRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function FilePreviewRoot({
  bare = false,
  className,
  ...props
}: FilePreviewElementProps) {
  const { surface, isGlass, opaque } = useGlassPanel(props.glass)
  const viewer = (
    <PreviewBoundary
      key={`${props.source}\0${props.name}\0${props.mimeType}`}
      source={props.source}
      name={props.name}
      messages={props.messages}
      onError={props.onError}
      onDownload={props.onDownload}
    >
      <React.Suspense fallback={<PreviewLoading messages={props.messages} />}>
        <Viewer {...props} />
      </React.Suspense>
    </PreviewBoundary>
  )

  // Inside PreviewDialog the dialog is the surface: no second one.
  if (bare) {
    return (
      <div
        data-slot="file-preview"
        data-bare=""
        className={cn(
          "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
          className
        )}
      >
        {viewer}
      </div>
    )
  }

  return (
    <div
      data-slot="file-preview"
      data-glass={isGlass ? "true" : undefined}
      data-surface={surface}
      className={cn(
        "relative isolate flex h-[70vh] min-h-80 min-w-0 shrink-0 flex-col overflow-clip rounded-[26px] md:rounded-[22px]",
        isGlass
          ? liquidPanelGlassClassName
          : // Over-Glass: a flat well on the enclosing glass surface
            "bg-black/[0.035] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-white/[0.055] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.09)]",
        className
      )}
      {...liquidOpaqueSurfaceProps(opaque)}
    >
      <LiquidOpaqueSurface enabled={opaque}>
        {isGlass ? (
          <LiquidSurfaceBackdrop
            radius="auto"
            bezel={24}
            size="medium"
          />
        ) : null}
        <OverGlass enabled={isGlass} opaque={opaque}>
          {viewer}
        </OverGlass>
      </LiquidOpaqueSurface>
    </div>
  )
}

export interface PreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** For screen readers only; not shown. */
  title: React.ReactNode
  /** Shown under the viewer, e.g. a "Refresh link" action after an error. */
  notice?: React.ReactNode
  /** Glass dialog surface; `false` renders it 100% opaque. @default true */
  glass?: boolean
  className?: string
  /** UI language of the dialog; overrides the global `locale`. */
  locale?: LiquidGlassLocaleInput
  messages?: Partial<FilePreviewMessages>
  /** Usually `<FilePreview bare … />`, or your own loading / error state. */
  children: React.ReactNode
}

/**
 * A dialog that is all viewer: no title bar or padding. Maximize and close are
 * the last buttons of the viewer's toolbar (maximize fills the viewport, also
 * on iPhone where the Fullscreen API is unavailable). Until a toolbar is up
 * (loading, error, unsupported format) a close button floats top-right.
 */
export function PreviewDialog({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof PreviewDialogRoot> & LiquidGlassTextProps<FilePreviewMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="filePreview"
      locale={locale}
      messages={messages}
    >
      <PreviewDialogRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function PreviewDialogRoot({
  open,
  onOpenChange,
  title,
  notice,
  glass,
  className,
  messages,
  children,
}: PreviewDialogProps) {
  const text = useFilePreviewMessages(messages)
  const [maximized, setMaximized] = React.useState(false)
  const [toolbar, setToolbar] = React.useState(false)
  const controls = React.useMemo<PreviewDialogControls>(
    () => ({
      maximized,
      toggleMaximized: () => setMaximized((value) => !value),
      close: () => onOpenChange(false),
      setToolbar,
    }),
    [maximized, onOpenChange]
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setMaximized(false)
        onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        showMaximizeButton={false}
        maximized={maximized}
        onMaximizedChange={setMaximized}
        glass={glass}
        className={cn(
          "h-[85dvh] gap-0 p-0 md:h-[82dvh] md:max-w-[min(92vw,72rem)]",
          className
        )}
      >
        <DialogBody className="relative flex flex-col overflow-hidden">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <PreviewDialogContext.Provider value={controls}>
            {children}
          </PreviewDialogContext.Provider>
          {notice ? (
            <div className="shrink-0 border-t border-black/[0.06] p-3 dark:border-white/[0.08]">
              {notice}
            </div>
          ) : null}
          {!toolbar ? (
            <DialogClose
              render={
                <Button
                  variant="secondary"
                  size="icon-sm"
                  aria-label={text.close}
                  title={text.close}
                  className="absolute top-3 end-3 z-10"
                />
              }
            >
              <XIcon />
            </DialogClose>
          ) : null}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
