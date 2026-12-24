"use client"
"use no memo"

import * as React from "react"
import { Pencil, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

/** 块节点（图表、嵌入、文件……）以及对话框内预览区共用的外框，与 styles.css 中阅读态的外框一致。 */
export const nodeFrameClassName =
  "rounded-(--vellum-radius) bg-(--vellum-well) shadow-[var(--vellum-hairline)]"

/** 可编辑块右上角的「编辑」按钮。 */
export function NodeEditButton({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={label}
      title={label}
      className="absolute top-2 end-2 z-10"
      onClick={onClick}
    >
      <Pencil />
    </Button>
  )
}

/** 底边中间的高度拖动条；外框须带 `group/node`，悬停外框时出现。 */
export function NodeHeightHandle({
  label,
  onPointerDown,
}: {
  label: string
  onPointerDown: (event: React.PointerEvent) => void
}) {
  return (
    <div
      contentEditable={false}
      role="separator"
      aria-orientation="horizontal"
      aria-label={label}
      title={label}
      onPointerDown={onPointerDown}
      className="vellum-edit-only absolute bottom-1 left-1/2 h-1.5 w-16 -translate-x-1/2 cursor-ns-resize touch-none rounded-full bg-border opacity-0 transition-opacity group-hover/node:opacity-100 hover:bg-muted-foreground/60 [@media(any-hover:none)]:opacity-100"
    />
  )
}

/** 块无法显示时的说明：标题 + 原因 / 原始内容。 */
export function NodeError({
  title,
  detail,
}: {
  title: string
  detail?: React.ReactNode
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 p-4 pe-12 text-sm text-(--liquid-red)"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <div className="font-medium">{title}</div>
        {detail && (
          <div className="mt-1 font-mono text-xs wrap-anywhere whitespace-pre-wrap opacity-80">
            {detail}
          </div>
        )}
      </div>
    </div>
  )
}
