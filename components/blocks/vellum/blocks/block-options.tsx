"use client"
"use no memo"

import * as React from "react"
import type { LucideIcon } from "lucide-react"

import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

import type { VellumMessages } from "../i18n"

export type BlockCategoryKey =
  | "text"
  | "list"
  | "structure"
  | "media"
  | "diagram"

const BLOCK_CATEGORY_ORDER: BlockCategoryKey[] = [
  "text",
  "list",
  "structure",
  "media",
  "diagram",
]

export function getBlockCategoryLabel(
  m: VellumMessages,
  category: BlockCategoryKey,
): string {
  switch (category) {
    case "text":
      return m.blockCategoryText
    case "list":
      return m.blockCategoryList
    case "structure":
      return m.blockCategoryStructure
    case "media":
      return m.blockCategoryMedia
    case "diagram":
      return m.blockCategoryDiagram
  }
}

/** 按固定顺序分组；没有条目的分组不出现。 */
export function groupBlocksByCategory<T extends { category?: BlockCategoryKey }>(
  items: T[],
) {
  return BLOCK_CATEGORY_ORDER.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0)
}

/**
 * 一个节点选项的内容：图标底框 + 标题 + 描述。斜杠菜单、工具栏、气泡菜单与
 * 块手柄菜单共用，所在行高亮（`data-highlighted`）时自动反白。
 */
export function BlockOption({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-black/[0.05] in-data-highlighted:bg-white/20 md:size-8 md:rounded-[7px] dark:bg-white/[0.1] dark:in-data-highlighted:bg-white/20">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px]/[21px] md:text-[13px]/[18px] md:font-medium">
          {title}
        </span>
        <span className="mt-0.5 block truncate text-[13px]/[18px] font-normal text-muted-foreground in-data-highlighted:text-white/80 md:mt-0 md:text-[11.5px]/[15px]">
          {description}
        </span>
      </span>
    </>
  )
}

/** 放节点选项的下拉菜单尺寸（桌面端，与斜杠菜单一致；手机端为底部抽屉）。 */
export const blockOptionsMenuClassName = "max-h-80 w-72"

const itemClassName =
  "max-md:min-h-14 max-md:px-3 max-md:py-2 md:gap-2.5 md:ps-2"

export interface BlockOptionItem {
  key: string
  label: string
  description: string
  icon: LucideIcon
  category: BlockCategoryKey
}

/**
 * `DropdownMenuContent` / `DropdownMenuSubContent` 的内容：分组的节点选项。
 * 传 `value` 时当前项右侧显示勾选。须作为函数调用而不是写成组件：手机端菜单
 * 靠直接子元素识别分组。
 */
export function renderBlockOptions<T extends BlockOptionItem>({
  items,
  messages: m,
  value,
  onSelect,
}: {
  items: T[]
  messages: VellumMessages
  value?: string
  onSelect: (item: T) => void
}) {
  return groupBlocksByCategory(items).map((group, index) => (
    <React.Fragment key={group.category}>
      {index > 0 && <DropdownMenuSeparator />}
      <DropdownMenuGroup>
        <DropdownMenuLabel className="max-md:px-1 max-md:font-medium max-md:text-muted-foreground">
          {getBlockCategoryLabel(m, group.category)}
        </DropdownMenuLabel>
        {value === undefined ? (
          group.items.map((item) => (
            <DropdownMenuItem
              key={item.key}
              className={itemClassName}
              onClick={() => onSelect(item)}
            >
              <BlockOption
                icon={item.icon}
                title={item.label}
                description={item.description}
              />
            </DropdownMenuItem>
          ))
        ) : (
          <DropdownMenuRadioGroup value={value}>
            {group.items.map((item) => (
              <DropdownMenuRadioItem
                key={item.key}
                value={item.key}
                closeOnClick
                className={itemClassName}
                onClick={() => onSelect(item)}
              >
                <BlockOption
                  icon={item.icon}
                  title={item.label}
                  description={item.description}
                />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        )}
      </DropdownMenuGroup>
    </React.Fragment>
  ))
}
