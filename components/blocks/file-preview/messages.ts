"use client"

import { useLiquidGlassLocales } from "@/components/ui/liquid-glass-provider"

/** All user-facing text of the file preview. Override via `<LiquidGlassProvider locales={{ filePreview }}>` or the `messages` prop. */
export interface FilePreviewMessages {
  loading: string
  failed: string
  download: string
  timeout: string
  requestFailed: string
  unsupported: string
  toolbar: string
  previous: string
  next: string
  zoomOut: string
  zoomIn: string
  zoomReset: string
  rotateLeft: string
  rotateRight: string
  downloadFile: string
  print: string
  search: string
  matches: (count: number) => string
  maximize: string
  restore: string
  close: string
  /** Code view (the viewer's own header). `{count}` / `{size}` are filled in. */
  codePlainText: string
  codeLineCount: string
  codeWrap: string
  codeCopy: string
  codeCopied: string
  codeCopyFailed: string
  codeTruncated: string
  codeHighlightSkipped: string
}

export const FILE_PREVIEW_MESSAGES_EN: FilePreviewMessages = {
  loading: "Loading preview…",
  failed: "This file could not be previewed. Download it to open locally.",
  download: "Download file",
  timeout: "The preview timed out.",
  requestFailed:
    "Could not read the file. Request a fresh link or check the network and cross-origin access configuration.",
  unsupported: "This format cannot be previewed.",
  toolbar: "File preview toolbar",
  previous: "Previous file",
  next: "Next file",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  zoomReset: "Reset zoom",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  downloadFile: "Download",
  print: "Print",
  search: "Search text",
  matches: (count) => (count === 1 ? "1 match" : `${count} matches`),
  maximize: "Maximize",
  restore: "Restore",
  close: "Close",
  codePlainText: "plain text",
  codeLineCount: "{count} lines",
  codeWrap: "Wrap",
  codeCopy: "Copy",
  codeCopied: "Copied",
  codeCopyFailed: "Copy failed",
  codeTruncated:
    "Large file, showing the first {size}. Copy and download still use the full content.",
  codeHighlightSkipped:
    "Large content, syntax highlighting was skipped to keep scrolling smooth.",
}

export function useFilePreviewMessages(
  local?: Partial<FilePreviewMessages>
): FilePreviewMessages {
  const provider = useLiquidGlassLocales()?.filePreview
  return { ...FILE_PREVIEW_MESSAGES_EN, ...provider, ...local }
}
