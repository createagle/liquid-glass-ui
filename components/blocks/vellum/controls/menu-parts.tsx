"use client"
"use no memo"

import * as React from "react"
import { Palette, type LucideIcon } from "lucide-react"
import { cn } from "cn"

import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"

import type { VellumMessages } from "../i18n"
import { ColorPanel } from "./color-field"

export interface MenuChoice<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

/**
 * 菜单里的单选列表（对齐、存储方式、导图布局……）：当前项右侧显示勾选，
 * 选完即关闭菜单。与 `renderBlockOptions()` 一样须作为函数调用。
 */
export function renderMenuChoices<T extends string>({
  items,
  value,
  onSelect,
}: {
  items: readonly MenuChoice<T>[]
  value: T | ""
  onSelect: (value: T) => void
}) {
  return (
    <DropdownMenuRadioGroup value={value}>
      {items.map((item) => (
        <DropdownMenuRadioItem
          key={item.value}
          value={item.value}
          closeOnClick
          onClick={() => onSelect(item.value)}
        >
          {item.icon && <item.icon />}
          {item.label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  )
}

/**
 * 放在菜单里的表单（取色、比例输入……）。点击不关闭菜单；除 Esc 外的按键留给
 * 表单自己，否则方向键会切换菜单项、输入的字会被当成菜单的首字母查找。
 */
export function MenuForm({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-3 p-4 md:p-2", className)}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation()
      }}
      {...props}
    />
  )
}

/** 块菜单里的一项颜色设置：子菜单（手机端为抽屉的下一页）里直接是取色面板。 */
export function ColorSubmenu({
  label,
  messages: m,
  value,
  onValueChange,
}: {
  label: string
  messages: VellumMessages
  value: string
  onValueChange: (value: string) => void
}) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Palette />
        {label}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-64">
        <MenuForm>
          <ColorPanel
            clearLabel={m.colorClear}
            placeholder={m.colorPlaceholder}
            value={value}
            onValueChange={onValueChange}
          />
        </MenuForm>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
