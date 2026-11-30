"use client"

import * as React from "react"
import type { RowData } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useIsMobile } from "@/hooks/use-mobile"

import type {
  DataFilterOption,
  DataTableColumn,
  DateRangeValue,
} from "./features"
import { useDataTableMessages } from "./messages"

export function isEmptyFilter(option: DataFilterOption, value: unknown) {
  return (
    value === undefined ||
    value === "" ||
    (option.type === "dateRange" &&
      !(value as DateRangeValue).from &&
      !(value as DateRangeValue).to)
  )
}

/**
 * 单个字段的筛选表单：改完点「确定」写进表格的筛选草稿，中途关掉不影响；
 * 草稿要点工具栏的「查询」才会发请求。
 */
export function FilterForm({
  option,
  defaultValue,
  onApply,
  onClear,
}: {
  option: DataFilterOption
  defaultValue: unknown
  onApply: (value: unknown) => void
  onClear: () => void
}) {
  const { local, provider } = useDataTableMessages()
  const isMobile = useIsMobile()
  const [draft, setDraft] = React.useState(defaultValue)
  const selectItems = React.useMemo(
    () =>
      Object.fromEntries(
        (option.options ?? []).map((item) => [item.value, item.label])
      ),
    [option.options]
  )

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        onApply(draft)
      }}
    >
      {option.type === "input" && (
        <Input
          autoFocus={!isMobile}
          value={typeof draft === "string" ? draft : ""}
          placeholder={option.placeholder}
          onChange={(event) => setDraft(event.target.value)}
        />
      )}
      {option.type === "select" && (
        <Select
          items={selectItems}
          value={typeof draft === "string" ? draft : null}
          onValueChange={(value) => setDraft(value ?? undefined)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={option.placeholder} />
          </SelectTrigger>
          <SelectContent title={option.title}>
            {option.options?.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {option.type === "dateRange" && (
        <Calendar
          mode="range"
          numberOfMonths={isMobile ? 1 : 2}
          className="mx-auto"
          selected={
            draft
              ? {
                  from: (draft as DateRangeValue).from,
                  to: (draft as DateRangeValue).to,
                }
              : undefined
          }
          onSelect={(range) => setDraft(range)}
        />
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onClear}>
          {local?.reset ?? provider?.reset ?? "Reset"}
        </Button>
        <Button type="submit" size="sm">
          {local?.apply ?? provider?.apply ?? "Apply"}
        </Button>
      </div>
    </form>
  )
}

/**
 * 某一列的筛选弹层。手机上 Popover 自己会变成底部抽屉，这里不用分开处理。
 * `trigger` 是打开它的元素：列头的漏斗按钮。
 */
export function DataTableFilter<TData extends RowData>({
  column,
  option,
  trigger,
}: {
  column: DataTableColumn<TData>
  option: DataFilterOption
  trigger: React.ReactElement
}) {
  "use no memo"
  const { local, provider } = useDataTableMessages()
  const defaultFilterHints = {
    input: "Matches any record containing what you type.",
    select: "Only records matching the choice are shown.",
    dateRange: "Pick a start and end date; either end can be left open.",
  } as const
  const [open, setOpen] = React.useState(false)
  // 每次打开都用当前的筛选值重新起一份草稿。
  const [session, setSession] = React.useState(0)

  const apply = (value: unknown) => {
    column.setFilterValue(isEmptyFilter(option, value) ? undefined : value)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setSession((value) => value + 1)
        setOpen(next)
      }}
    >
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="start"
        className={option.type === "dateRange" ? "md:w-auto" : "md:w-72"}
      >
        <PopoverHeader>
          <PopoverTitle>{option.title}</PopoverTitle>
          <PopoverDescription>
            {option.description ??
              option.placeholder ??
              local?.filterHints?.[option.type] ??
              provider?.filterHints?.[option.type] ??
              defaultFilterHints[option.type]}
          </PopoverDescription>
        </PopoverHeader>
        <FilterForm
          key={session}
          option={option}
          defaultValue={column.getFilterValue()}
          onApply={apply}
          onClear={() => apply(undefined)}
        />
      </PopoverContent>
    </Popover>
  )
}
