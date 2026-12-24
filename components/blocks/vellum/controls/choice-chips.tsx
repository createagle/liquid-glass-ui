"use client"
"use no memo"

import * as React from "react"
import { cn } from "cn"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export interface ChoiceChip<T extends string> {
  value: T
  label: React.ReactNode
}

/**
 * 一组单选标签：字号、行高、嵌入比例、图表类型共用。再次点击当前项时
 * `onValueChange` 收到 `null`，由调用方决定是恢复默认还是忽略。
 * 列数用 `className` 写（`grid-cols-4` 等）。
 */
export function ChoiceChips<T extends string>({
  label,
  items,
  value,
  onValueChange,
  className,
}: {
  /** 无障碍名称。 */
  label: string
  items: readonly ChoiceChip<T>[]
  value: T | null
  onValueChange: (value: T | null) => void
  className?: string
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="sm"
      spacing={1}
      value={value === null ? [] : [value]}
      onValueChange={(next) => onValueChange((next[0] as T | undefined) ?? null)}
      className={cn("grid w-full rounded-none", className)}
    >
      {items.map((item) => (
        <ToggleGroupItem
          key={item.value}
          value={item.value}
          // `aspect-auto`: an icon next to a label is not an icon-only button
          className="aspect-auto min-w-0 px-1.5 md:px-1.5"
        >
          {item.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
