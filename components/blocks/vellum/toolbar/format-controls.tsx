"use client"
"use no memo"

import * as React from "react"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  type PopoverContentProps,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import type { VellumMessages } from "../i18n"

/** 工具栏与选区气泡菜单共用的按钮、分隔线与面板，两处外观与内容保持一致。 */

/** 桌面悬浮提示；移动端 Tooltip 不拦截点击，按钮照常立即执行。 */
export function FormatTooltip({
  label,
  side = "bottom",
  children,
}: {
  label: string
  side?: "top" | "bottom"
  children: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}

export interface FormatButtonProps extends React.ComponentProps<typeof Button> {
  label: string
  /** 该格式已作用于当前选区：强调色底。 */
  active?: boolean
}

/** 格式按钮：平时灰色图标，格式生效时为强调色底。也用作面板与菜单的触发器。 */
export function FormatButton({
  label,
  active = false,
  className,
  ...props
}: FormatButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      // 打开面板的按钮用 aria-expanded 表达状态，不是开关
      aria-pressed={props["aria-haspopup"] ? undefined : active}
      className={cn(
        "text-muted-foreground hover:text-foreground aria-expanded:bg-(--liquid-fill-over-glass) aria-expanded:text-foreground",
        active &&
          "bg-(--liquid-blue) text-white hover:bg-(--liquid-blue) hover:text-white active:bg-(--liquid-blue-pressed) aria-expanded:bg-(--liquid-blue) aria-expanded:text-white",
        className,
      )}
      {...props}
    />
  )
}

export function FormatSeparator() {
  return <Separator orientation="vertical" className="mx-1 h-5! self-center!" />
}

/** 取色按钮的图标：下方一条当前颜色；白边使它在强调色底上也看得清。 */
export function ColorIcon({
  icon: Icon,
  color,
}: {
  icon: LucideIcon
  /** 当前颜色，未设置时为空字符串。 */
  color?: string
}) {
  return (
    <>
      <Icon />
      {color && (
        <span
          aria-hidden
          className="absolute inset-x-1.5 bottom-1 h-[3px] rounded-full shadow-[0_0_0_1px_white]"
          style={{ backgroundColor: color }}
        />
      )}
    </>
  )
}

/** 格式面板的浮层：标题 + 内容；手机端为同标题的底部抽屉。 */
export function FormatPanel({
  title,
  children,
  ...props
}: Omit<PopoverContentProps, "mobileTitle"> & { title: string }) {
  return (
    <PopoverContent align="start" className="w-72" {...props}>
      <PopoverHeader>
        <PopoverTitle>{title}</PopoverTitle>
      </PopoverHeader>
      {children}
    </PopoverContent>
  )
}

/** 链接表单；随浮层挂载，每次打开都从当前链接开始。 */
export function LinkForm({
  href,
  messages: m,
  onApply,
  onRemove,
}: {
  /** 选区当前的链接，没有时为空字符串。 */
  href: string
  messages: VellumMessages
  onApply: (href: string) => void
  onRemove: () => void
}) {
  const [url, setUrl] = React.useState(href)
  const apply = () => {
    const next = url.trim()
    if (next) onApply(next)
    else onRemove()
  }

  return (
    <>
      <Input
        autoFocus
        aria-label={m.link}
        value={url}
        inputMode="url"
        placeholder={m.linkPlaceholder}
        onChange={(event) => setUrl(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            apply()
          }
        }}
      />
      <div className="flex items-center justify-end gap-2">
        {href && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="me-auto"
            onClick={onRemove}
          >
            {m.removeLink}
          </Button>
        )}
        <Button type="button" size="sm" onClick={apply}>
          {m.applyLink}
        </Button>
      </div>
    </>
  )
}
