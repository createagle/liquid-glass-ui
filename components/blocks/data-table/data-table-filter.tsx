"use client"

import * as React from "react"
import type { RowData } from "@tanstack/react-table"
import { format } from "date-fns"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  StarIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, type CalendarRangeEdge } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { ColorPickerPanel } from "@/components/ui/color-picker"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useLiquidGlassLocaleTag } from "@/components/ui/liquid-glass-provider"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  usePopoverIsMobile,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { TreeSelect } from "@/components/ui/tree"

import type {
  DataFilterChoice,
  DataFilterColorOption,
  DataFilterComboboxOption,
  DataFilterDateTimeOption,
  DataFilterDateTimeRangeOption,
  DataFilterMonthOption,
  DataFilterMultiSelectOption,
  DataFilterNumberOption,
  DataFilterNumberRangeOption,
  DataFilterOption,
  DataFilterRatingOption,
  DataFilterSliderOption,
  DataFilterSliderRangeOption,
  DataFilterTagsOption,
  DataFilterTreeSelectOption,
  DataFilterYearOption,
  DataTableColumn,
  DateRangeValue,
  NumberRangeValue,
  SliderRangeValue,
  TimeRangeValue,
} from "./features"
import { useDataTableMessages, type DataTableMessages } from "./messages"

const DEFAULT_TAG_SEPARATORS = [",", "，", ";", "；", "、"] as const
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/**
 * Per-option label cache shared across column header filters and the toolbar
 * filter panel so async-fetched options keep showing human-readable labels even
 * after a later search replaces the fetched list.
 */
const optionLabelCache = new WeakMap<
  DataFilterOption,
  Map<string, React.ReactNode>
>()

function getOptionLabelCache(
  option: DataFilterOption
): Map<string, React.ReactNode> {
  let map = optionLabelCache.get(option)
  if (!map) {
    map = new Map()
    optionLabelCache.set(option, map)
  }
  return map
}

function extractComboboxItemValue(
  option: DataFilterComboboxOption,
  item: unknown
): string {
  if (typeof option.valueKey === "function") return option.valueKey(item)
  if (typeof item === "string" || typeof item === "number") return String(item)
  if (item && typeof item === "object") {
    const rec = item as Record<string, unknown>
    if (option.valueKey !== undefined && rec[option.valueKey] !== undefined && rec[option.valueKey] !== null) {
      return String(rec[option.valueKey])
    }
    if (rec.value !== undefined && rec.value !== null) return String(rec.value)
    if (rec.id !== undefined && rec.id !== null) return String(rec.id)
    if (rec.key !== undefined && rec.key !== null) return String(rec.key)
  }
  return ""
}

function extractComboboxItemLabel(
  option: DataFilterComboboxOption,
  item: unknown
): React.ReactNode {
  if (typeof option.labelKey === "function") return option.labelKey(item)
  if (typeof item === "string" || typeof item === "number") return String(item)
  if (item && typeof item === "object") {
    const rec = item as Record<string, unknown>
    if (option.labelKey && rec[option.labelKey] !== undefined) {
      return rec[option.labelKey] as React.ReactNode
    }
    if (rec.label !== undefined) return rec.label as React.ReactNode
    if (rec.name !== undefined) return rec.name as React.ReactNode
    if (rec.title !== undefined) return rec.title as React.ReactNode
  }
  return extractComboboxItemValue(option, item)
}

function extractComboboxItemDescription(
  option: DataFilterComboboxOption,
  item: unknown
): React.ReactNode {
  if (!option.descriptionKey) return undefined
  if (typeof option.descriptionKey === "function") return option.descriptionKey(item)
  if (item && typeof item === "object") {
    return (item as Record<string, unknown>)[option.descriptionKey] as React.ReactNode
  }
  return undefined
}

function resolveFallbackLabel(
  val: string,
  fallback?:
    | React.ReactNode
    | Record<string, React.ReactNode>
    | ((value: string) => React.ReactNode)
): React.ReactNode | undefined {
  if (fallback === undefined || fallback === null) return undefined
  if (typeof fallback === "function") return fallback(val)
  if (
    typeof fallback === "object" &&
    !React.isValidElement(fallback) &&
    !Array.isArray(fallback)
  ) {
    return (fallback as Record<string, React.ReactNode>)[val]
  }
  return fallback
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime())
}

function choiceSearchText(choice: DataFilterChoice): string {
  if (choice.text !== undefined) return choice.text
  if (typeof choice.label === "string" || typeof choice.label === "number") {
    return String(choice.label)
  }
  return choice.value
}

function defaultTreeNodeId(node: unknown): string {
  if (typeof node === "object" && node !== null && "id" in node) {
    return String((node as { id: unknown }).id)
  }
  return ""
}

function defaultTreeNodeChildren(node: unknown): unknown[] | undefined {
  if (typeof node === "object" && node !== null && "children" in node) {
    const children = (node as { children?: unknown }).children
    return Array.isArray(children) ? children : undefined
  }
  return undefined
}

function defaultTreeNodeLabel(node: unknown): React.ReactNode {
  if (typeof node === "object" && node !== null) {
    const record = node as { label?: React.ReactNode; name?: React.ReactNode; id?: unknown }
    if (record.label !== undefined) return record.label
    if (record.name !== undefined) return record.name
    if (record.id !== undefined) return String(record.id)
  }
  return ""
}

function collectTreeLabels(
  option: DataFilterTreeSelectOption,
  targetIds: Set<string>
): Map<string, React.ReactNode> {
  const getId = option.getId ?? defaultTreeNodeId
  const getChildren = option.getChildren ?? defaultTreeNodeChildren
  const renderLabel = option.renderLabel ?? defaultTreeNodeLabel
  const result = new Map<string, React.ReactNode>()

  const walk = (nodes: readonly unknown[]) => {
    for (const node of nodes) {
      const id = getId(node)
      if (targetIds.has(id)) {
        result.set(id, renderLabel(node))
      }
      const children = getChildren(node)
      if (children?.length) walk(children)
    }
  }
  walk(option.treeData)
  return result
}

function joinNodes(nodes: React.ReactNode[]): React.ReactNode {
  if (nodes.length === 0) return ""
  if (nodes.length === 1) return nodes[0]
  if (nodes.every((node) => typeof node === "string" || typeof node === "number")) {
    return nodes.join(", ")
  }
  return (
    <>
      {nodes.map((node, index) => (
        <React.Fragment key={index}>
          {index > 0 ? ", " : null}
          {node}
        </React.Fragment>
      ))}
    </>
  )
}

function formatTimeFromDate(date: Date | undefined, fallback: string): string {
  if (!isValidDate(date)) return fallback
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  return `${hours}:${minutes}`
}

function applyTimeToDate(base: Date, time: string): Date {
  const [hStr, mStr, sStr] = time.split(":")
  const hours = Number(hStr)
  const minutes = Number(mStr)
  const seconds = sStr !== undefined ? Number(sStr) : 0
  const next = new Date(base.getTime())
  next.setHours(
    Number.isFinite(hours) ? hours : 0,
    Number.isFinite(minutes) ? minutes : 0,
    Number.isFinite(seconds) ? seconds : 0,
    0
  )
  return next
}

export function isWideFilterPopover(option?: DataFilterOption): boolean {
  if (!option) return false
  return (
    option.type === "date" ||
    option.type === "dateRange" ||
    option.type === "dateMultiple" ||
    option.type === "dateTime" ||
    option.type === "dateTimeRange"
  )
}

export function getFilterPopoverClassName(
  option: DataFilterOption | undefined,
  defaultWidth: string
): string {
  return cn(
    isWideFilterPopover(option) ? "md:w-auto" : defaultWidth,
    option?.popoverClassName
  )
}

export function getFilterDescription(
  option: DataFilterOption,
  t: DataTableMessages
): string {
  const placeholder =
    "placeholder" in option && typeof option.placeholder === "string"
      ? option.placeholder
      : undefined
  return option.description ?? placeholder ?? t.filterHints[option.type]
}

export function isEmptyFilter(option: DataFilterOption, value: unknown): boolean {
  if (value === undefined || value === null) return true

  switch (option.type) {
    case "input":
    case "select":
    case "radio":
      return typeof value !== "string" || value === ""
    case "time":
    case "month":
    case "color":
      return typeof value !== "string" || value.trim() === ""
    case "tags":
    case "multiSelect":
      return !Array.isArray(value) || value.length === 0
    case "combobox":
    case "chips":
    case "treeSelect":
      return option.multiple
        ? !Array.isArray(value) || value.length === 0
        : typeof value !== "string" || value === ""
    case "number":
    case "slider":
    case "year":
    case "rating":
      return typeof value !== "number" || Number.isNaN(value)
    case "numberRange": {
      const range = value as NumberRangeValue
      const hasMin = typeof range.min === "number" && !Number.isNaN(range.min)
      const hasMax = typeof range.max === "number" && !Number.isNaN(range.max)
      return !hasMin && !hasMax
    }
    case "sliderRange":
      return (
        !Array.isArray(value) ||
        value.length < 2 ||
        typeof value[0] !== "number" ||
        typeof value[1] !== "number" ||
        Number.isNaN(value[0]) ||
        Number.isNaN(value[1])
      )
    case "boolean":
      return typeof value !== "boolean"
    case "switch":
      return value !== true
    case "date":
    case "dateTime":
      return !isValidDate(value)
    case "dateRange":
    case "dateTimeRange": {
      const range = value as DateRangeValue
      return !isValidDate(range.from) && !isValidDate(range.to)
    }
    case "dateMultiple":
      return !Array.isArray(value) || value.filter(isValidDate).length === 0
    case "timeRange": {
      const range = value as TimeRangeValue
      return !range.from?.trim() && !range.to?.trim()
    }
    case "custom":
      if (option.isEmpty) return option.isEmpty(value)
      return (
        value === "" || (Array.isArray(value) && value.length === 0)
      )
  }
}

function formatNumberWithAffixes(
  value: number | undefined,
  prefix?: React.ReactNode,
  suffix?: React.ReactNode
): React.ReactNode {
  if (value === undefined || Number.isNaN(value)) return "…"
  return (
    <>
      {prefix}
      {value}
      {suffix}
    </>
  )
}

export function formatFilterLabel(
  option: DataFilterOption,
  value: unknown,
  t: DataTableMessages
): React.ReactNode {
  if (option.formatValue) return option.formatValue(value)

  switch (option.type) {
    case "input":
      return String(value)
    case "tags":
      return (value as string[]).join(", ")
    case "number":
      return (
        <span dir="ltr" className="tabular-nums">
          {formatNumberWithAffixes(
            value as number,
            option.prefix,
            option.suffix
          )}
        </span>
      )
    case "numberRange": {
      const { min, max } = value as NumberRangeValue
      return (
        <span dir="ltr" className="tabular-nums">
          {formatNumberWithAffixes(min, option.prefix, option.suffix)}
          {" – "}
          {formatNumberWithAffixes(max, option.prefix, option.suffix)}
        </span>
      )
    }
    case "slider": {
      const num = value as number
      return (
        <span dir="ltr" className="tabular-nums">
          {option.formatNumber ? option.formatNumber(num) : num}
        </span>
      )
    }
    case "sliderRange": {
      const [min, max] = value as SliderRangeValue
      return (
        <span dir="ltr" className="tabular-nums">
          {option.formatNumber ? option.formatNumber(min) : min}
          {" – "}
          {option.formatNumber ? option.formatNumber(max) : max}
        </span>
      )
    }
    case "select":
    case "radio":
      return (
        option.options?.find((item) => item.value === value)?.label ??
        String(value)
      )
    case "multiSelect": {
      const selected = value as string[]
      const cache = optionLabelCache.get(option)
      const map = new Map(
        (option.options ?? []).map((item) => [item.value, item.label])
      )
      return joinNodes(
        selected.map(
          (val) =>
            cache?.get(val) ??
            map.get(val) ??
            resolveFallbackLabel(val, option.fallbackLabel) ??
            val
        )
      )
    }
    case "combobox": {
      const cache = optionLabelCache.get(option)
      const seedList = [
        ...(option.fallbackOptions ?? []),
        ...(option.options ?? []),
      ]
      const map = new Map(
        seedList.map((item) => [
          extractComboboxItemValue(option, item),
          extractComboboxItemLabel(option, item),
        ])
      )
      const resolve = (val: string) =>
        cache?.get(val) ??
        map.get(val) ??
        resolveFallbackLabel(val, option.fallbackLabel) ??
        val
      if (Array.isArray(value)) {
        return joinNodes(value.map((val) => resolve(String(val))))
      }
      return resolve(String(value))
    }
    case "chips": {
      const map = new Map(
        (option.options ?? []).map((item) => [item.value, item.label])
      )
      if (Array.isArray(value)) {
        return joinNodes(value.map((val) => map.get(val) ?? String(val)))
      }
      return map.get(String(value)) ?? String(value)
    }
    case "boolean":
      return value
        ? (option.trueLabel ?? t.yes)
        : (option.falseLabel ?? t.no)
    case "switch":
      return option.trueLabel ?? t.yes
    case "date":
      return (
        <span dir="ltr" className="tabular-nums">
          {format(value as Date, "yyyy-MM-dd")}
        </span>
      )
    case "dateRange": {
      const { from, to } = value as DateRangeValue
      const day = (date?: Date) =>
        isValidDate(date) ? format(date, "yyyy-MM-dd") : "…"
      return (
        <span dir="ltr" className="tabular-nums">
          {`${day(from)} – ${day(to)}`}
        </span>
      )
    }
    case "dateMultiple": {
      const dates = (value as Date[]).filter(isValidDate)
      if (dates.length === 1) {
        return (
          <span dir="ltr" className="tabular-nums">
            {format(dates[0], "yyyy-MM-dd")}
          </span>
        )
      }
      return t.selected(dates.length)
    }
    case "dateTime":
      return (
        <span dir="ltr" className="tabular-nums">
          {format(value as Date, "yyyy-MM-dd HH:mm")}
        </span>
      )
    case "dateTimeRange": {
      const { from, to } = value as DateRangeValue
      const dt = (date?: Date) =>
        isValidDate(date) ? format(date, "yyyy-MM-dd HH:mm") : "…"
      return (
        <span dir="ltr" className="tabular-nums">
          {`${dt(from)} – ${dt(to)}`}
        </span>
      )
    }
    case "time":
      return (
        <span dir="ltr" className="tabular-nums">
          {String(value)}
        </span>
      )
    case "timeRange": {
      const { from, to } = value as TimeRangeValue
      return (
        <span dir="ltr" className="tabular-nums">
          {`${from || "…"} – ${to || "…"}`}
        </span>
      )
    }
    case "month":
    case "year":
      return (
        <span dir="ltr" className="tabular-nums">
          {String(value)}
        </span>
      )
    case "treeSelect": {
      const ids = Array.isArray(value) ? (value as string[]) : [String(value)]
      const labels = collectTreeLabels(option, new Set(ids))
      return joinNodes(ids.map((id) => labels.get(id) ?? id))
    }
    case "color": {
      const hex = String(value)
      return (
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full border border-black/15 dark:border-white/20"
            style={{ backgroundColor: hex }}
          />
          <span dir="ltr" className="truncate font-mono">
            {hex}
          </span>
        </span>
      )
    }
    case "rating": {
      const score = value as number
      return (
        <span dir="ltr" className="tabular-nums">
          {option.atLeast ? `${score}+ ★` : `${score} ★`}
        </span>
      )
    }
    case "custom":
      return String(value)
  }
}

/* -------------------------------------------------------------------------- */
/*                          Dedicated Filter Controls                         */
/* -------------------------------------------------------------------------- */

function TagsFilterControl({
  option,
  value,
  onChange,
  commitRef,
  isMobile,
  t,
}: {
  option: DataFilterTagsOption
  value: string[]
  onChange: (next: string[] | undefined) => void
  commitRef: React.MutableRefObject<(() => string[] | undefined) | null>
  isMobile: boolean
  t: DataTableMessages
}) {
  const [input, setInput] = React.useState("")
  const separators = option.separators ?? DEFAULT_TAG_SEPARATORS
  const maxReached = option.maxTags !== undefined && value.length >= option.maxTags

  const addTags = React.useCallback(
    (raw: string): string[] => {
      const parts = raw
        .split(
          new RegExp(
            `[${separators.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("")}]`
          )
        )
        .map((item) => item.trim())
        .filter(Boolean)
      if (parts.length === 0) return value
      const next = [...value]
      for (const part of parts) {
        if (option.maxTags !== undefined && next.length >= option.maxTags) break
        if (!next.includes(part)) next.push(part)
      }
      return next
    },
    [option.maxTags, separators, value]
  )

  const commitPending = React.useCallback(() => {
    if (!input.trim()) return value.length > 0 ? value : undefined
    const next = addTags(input)
    setInput("")
    onChange(next.length > 0 ? next : undefined)
    return next.length > 0 ? next : undefined
  }, [addTags, input, onChange, value])

  React.useEffect(() => {
    commitRef.current = commitPending
    return () => {
      commitRef.current = null
    }
  }, [commitPending, commitRef])

  return (
    <div className="flex flex-col gap-2">
      <Input
        autoFocus={!isMobile}
        disabled={maxReached}
        value={input}
        placeholder={option.placeholder ?? t.addTagPlaceholder}
        onChange={(event) => {
          const raw = event.target.value
          if (separators.some((sep) => raw.includes(sep))) {
            const next = addTags(raw)
            setInput("")
            onChange(next.length > 0 ? next : undefined)
          } else {
            setInput(raw)
          }
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === "Enter" && input.trim()) {
            event.preventDefault()
            commitPending()
          } else if (event.key === "Backspace" && !input && value.length > 0) {
            const next = value.slice(0, -1)
            onChange(next.length > 0 ? next : undefined)
          }
        }}
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <Badge
              key={tag}
              glass={false}
              variant="secondary"
              size="sm"
              className="gap-1 pe-1"
            >
              <span className="max-w-44 truncate">{tag}</span>
              <button
                type="button"
                aria-label={`${t.removeTag} ${tag}`}
                className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/15"
                onClick={() => {
                  const next = value.filter((item) => item !== tag)
                  onChange(next.length > 0 ? next : undefined)
                }}
              >
                <XIcon className="size-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

function NumberFilterControl({
  option,
  value,
  onChange,
  isMobile,
}: {
  option: DataFilterNumberOption
  value: number | undefined
  onChange: (next: number | undefined) => void
  isMobile: boolean
}) {
  const [text, setText] = React.useState(() =>
    value !== undefined && !Number.isNaN(value) ? String(value) : ""
  )

  const handleChange = (raw: string) => {
    setText(raw)
    if (raw.trim() === "") {
      onChange(undefined)
      return
    }
    const parsed = Number(raw)
    if (!Number.isNaN(parsed)) onChange(parsed)
  }

  if (option.prefix || option.suffix) {
    return (
      <InputGroup>
        {option.prefix ? (
          <InputGroupAddon className="text-muted-foreground">
            {option.prefix}
          </InputGroupAddon>
        ) : null}
        <InputGroupInput
          autoFocus={!isMobile}
          type="number"
          dir="ltr"
          className="tabular-nums"
          min={option.min}
          max={option.max}
          step={option.step}
          value={text}
          placeholder={option.placeholder}
          onChange={(event) => handleChange(event.target.value)}
        />
        {option.suffix ? (
          <InputGroupAddon align="inline-end" className="text-muted-foreground">
            {option.suffix}
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    )
  }

  return (
    <Input
      autoFocus={!isMobile}
      type="number"
      dir="ltr"
      className="tabular-nums"
      min={option.min}
      max={option.max}
      step={option.step}
      value={text}
      placeholder={option.placeholder}
      onChange={(event) => handleChange(event.target.value)}
    />
  )
}

function NumberRangeFilterControl({
  option,
  value,
  onChange,
  isMobile,
  t,
}: {
  option: DataFilterNumberRangeOption
  value: NumberRangeValue | undefined
  onChange: (next: NumberRangeValue | undefined) => void
  isMobile: boolean
  t: DataTableMessages
}) {
  const [minText, setMinText] = React.useState(() =>
    value?.min !== undefined && !Number.isNaN(value.min) ? String(value.min) : ""
  )
  const [maxText, setMaxText] = React.useState(() =>
    value?.max !== undefined && !Number.isNaN(value.max) ? String(value.max) : ""
  )

  const emit = (nextMinRaw: string, nextMaxRaw: string) => {
    const parsedMin = nextMinRaw.trim() === "" ? undefined : Number(nextMinRaw)
    const parsedMax = nextMaxRaw.trim() === "" ? undefined : Number(nextMaxRaw)
    const min = parsedMin !== undefined && !Number.isNaN(parsedMin) ? parsedMin : undefined
    const max = parsedMax !== undefined && !Number.isNaN(parsedMax) ? parsedMax : undefined
    onChange(min === undefined && max === undefined ? undefined : { min, max })
  }

  const renderField = (
    raw: string,
    onTextChange: (next: string) => void,
    placeholder: string,
    autoFocus: boolean
  ) => {
    if (option.prefix || option.suffix) {
      return (
        <InputGroup className="min-w-0">
          {option.prefix ? (
            <InputGroupAddon className="text-muted-foreground">
              {option.prefix}
            </InputGroupAddon>
          ) : null}
          <InputGroupInput
            autoFocus={autoFocus}
            type="number"
            dir="ltr"
            className="min-w-0 tabular-nums"
            min={option.min}
            max={option.max}
            step={option.step}
            value={raw}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(event) => onTextChange(event.target.value)}
          />
          {option.suffix ? (
            <InputGroupAddon align="inline-end" className="text-muted-foreground">
              {option.suffix}
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      )
    }

    return (
      <Input
        autoFocus={autoFocus}
        type="number"
        dir="ltr"
        className="min-w-0 tabular-nums"
        min={option.min}
        max={option.max}
        step={option.step}
        value={raw}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onTextChange(event.target.value)}
      />
    )
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
      {renderField(
        minText,
        (next) => {
          setMinText(next)
          emit(next, maxText)
        },
        option.minPlaceholder ?? t.min,
        !isMobile
      )}
      <span aria-hidden className="text-muted-foreground">
        –
      </span>
      {renderField(
        maxText,
        (next) => {
          setMaxText(next)
          emit(minText, next)
        },
        option.maxPlaceholder ?? t.max,
        false
      )}
    </div>
  )
}

function SliderFilterControl({
  option,
  value,
  onChange,
  t,
}: {
  option: DataFilterSliderOption
  value: number | undefined
  onChange: (next: number) => void
  t: DataTableMessages
}) {
  const fmt = (num: number) => (option.formatNumber ? option.formatNumber(num) : num)
  const current = typeof value === "number" && !Number.isNaN(value) ? value : option.min

  return (
    <div className="flex flex-col gap-2.5 px-0.5 pt-1">
      <div className="flex items-baseline justify-between gap-2 text-[13px] md:text-[12px]">
        <span dir="ltr" className="text-muted-foreground tabular-nums">
          {fmt(option.min)} – {fmt(option.max)}
        </span>
        <span
          dir="ltr"
          className={cn(
            "tabular-nums",
            value !== undefined
              ? "font-semibold text-(--liquid-blue)"
              : "text-muted-foreground"
          )}
        >
          {value !== undefined ? fmt(value) : t.notSet}
        </span>
      </div>
      <Slider
        min={option.min}
        max={option.max}
        step={option.step ?? 1}
        ticks={option.ticks}
        value={current}
        onValueChange={(next) => {
          const num = Array.isArray(next) ? next[0] : next
          if (typeof num === "number") onChange(num)
        }}
      />
    </div>
  )
}

function SliderRangeFilterControl({
  option,
  value,
  onChange,
  t,
}: {
  option: DataFilterSliderRangeOption
  value: SliderRangeValue | undefined
  onChange: (next: SliderRangeValue) => void
  t: DataTableMessages
}) {
  const fmt = (num: number) => (option.formatNumber ? option.formatNumber(num) : num)
  const current: SliderRangeValue =
    Array.isArray(value) && value.length >= 2
      ? [value[0], value[1]]
      : [option.min, option.max]

  return (
    <div className="flex flex-col gap-2.5 px-0.5 pt-1">
      <div className="flex items-baseline justify-between gap-2 text-[13px] md:text-[12px]">
        <span dir="ltr" className="text-muted-foreground tabular-nums">
          {fmt(option.min)} – {fmt(option.max)}
        </span>
        <span
          dir="ltr"
          className={cn(
            "tabular-nums",
            value !== undefined
              ? "font-semibold text-(--liquid-blue)"
              : "text-muted-foreground"
          )}
        >
          {value !== undefined ? (
            <>
              {fmt(value[0])} – {fmt(value[1])}
            </>
          ) : (
            t.notSet
          )}
        </span>
      </div>
      <Slider
        min={option.min}
        max={option.max}
        step={option.step ?? 1}
        ticks={option.ticks}
        value={current}
        onValueChange={(next) => {
          if (Array.isArray(next) && next.length >= 2) {
            onChange([next[0], next[1]])
          }
        }}
      />
    </div>
  )
}

function MultiSelectFilterControl({
  option,
  value,
  onChange,
  isMobile,
  t,
}: {
  option: DataFilterMultiSelectOption
  value: string[]
  onChange: (next: string[] | undefined) => void
  isMobile: boolean
  t: DataTableMessages
}) {
  const [query, setQuery] = React.useState("")
  const [asyncOptions, setAsyncOptions] = React.useState<
    readonly DataFilterChoice[] | null
  >(null)
  const [internalLoading, setInternalLoading] = React.useState(false)
  const hasAsync = Boolean(option.onSearch)
  const loading = Boolean(option.loading || internalLoading)

  const onSearchRef = React.useRef(option.onSearch)
  onSearchRef.current = option.onSearch
  const reqIdRef = React.useRef(0)
  const timerRef = React.useRef<number | null>(null)
  const mountedRef = React.useRef(true)

  const runSearch = React.useCallback((q: string) => {
    const fn = onSearchRef.current
    if (!fn) return
    const reqId = ++reqIdRef.current
    const outcome = fn(q)
    if (outcome && typeof (outcome as Promise<unknown>).then === "function") {
      setInternalLoading(true)
      Promise.resolve(outcome)
        .then((res) => {
          if (!mountedRef.current || reqIdRef.current !== reqId) return
          if (Array.isArray(res)) setAsyncOptions(res)
          setInternalLoading(false)
        })
        .catch(() => {
          if (!mountedRef.current || reqIdRef.current !== reqId) return
          setInternalLoading(false)
        })
    } else if (Array.isArray(outcome)) {
      setAsyncOptions(outcome)
    }
  }, [])

  React.useEffect(() => {
    mountedRef.current = true
    if (onSearchRef.current) runSearch("")
    return () => {
      mountedRef.current = false
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [runSearch])

  const options = asyncOptions ?? option.options ?? []
  const searchable = option.searchable ?? (hasAsync || options.length > 6)
  const selectedSet = new Set(value)

  // Remember labels of loaded options for summary display.
  React.useEffect(() => {
    const cache = getOptionLabelCache(option)
    for (const item of options) cache.set(item.value, item.label)
  }, [option, options])

  const filtered = React.useMemo(() => {
    if (hasAsync) return options
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((item) =>
      choiceSearchText(item).toLowerCase().includes(q)
    )
  }, [hasAsync, options, query])

  const toggle = (item: DataFilterChoice) => {
    getOptionLabelCache(option).set(item.value, item.label)
    const next = selectedSet.has(item.value)
      ? value.filter((v) => v !== item.value)
      : [...value, item.value]
    onChange(next.length > 0 ? next : undefined)
  }

  const enabledItems = options.filter((item) => !item.disabled)
  const enabledValues = enabledItems.map((item) => item.value)
  const allSelected =
    enabledValues.length > 0 && enabledValues.every((v) => selectedSet.has(v))

  return (
    <div className="flex flex-col gap-2">
      {searchable && (
        <InputGroup>
          <InputGroupAddon className="text-muted-foreground">
            {loading ? (
              <Spinner className="size-3.5" />
            ) : (
              <SearchIcon className="size-3.5" />
            )}
          </InputGroupAddon>
          <InputGroupInput
            autoFocus={!isMobile}
            value={query}
            placeholder={option.searchPlaceholder ?? option.placeholder ?? t.searchOptions}
            onChange={(event) => {
              const next = event.target.value
              setQuery(next)
              if (onSearchRef.current) {
                if (timerRef.current !== null) window.clearTimeout(timerRef.current)
                const delay = option.debounceMs ?? 250
                if (delay <= 0) runSearch(next)
                else {
                  timerRef.current = window.setTimeout(() => {
                    timerRef.current = null
                    runSearch(next)
                  }, delay)
                }
              }
            }}
          />
        </InputGroup>
      )}
      <div className="flex flex-col gap-0.5 overflow-y-auto overscroll-contain pe-0.5 md:max-h-56">
        {loading && filtered.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-4 text-[13px] text-muted-foreground md:text-[12px]">
            <Spinner className="size-3.5" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-4 text-center text-[13px] text-muted-foreground md:text-[12px]">
            {t.noMatches}
          </p>
        ) : (
          filtered.map((item) => {
            const checked = selectedSet.has(item.value)
            return (
              <label
                key={item.value}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[15px] transition-colors select-none hover:bg-black/[0.04] active:bg-black/[0.07] md:min-h-8 md:rounded-lg md:text-[13px] dark:hover:bg-white/[0.06] dark:active:bg-white/[0.09]",
                  item.disabled && "pointer-events-none opacity-45"
                )}
              >
                <Checkbox
                  checked={checked}
                  disabled={item.disabled}
                  onCheckedChange={() => toggle(item)}
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </label>
            )
          })
        )}
      </div>
      {enabledValues.length > 1 && (
        <div className="flex items-center justify-between border-t border-black/[0.06] pt-2 text-[12px] text-muted-foreground dark:border-white/[0.08]">
          <span>{value.length > 0 ? t.selected(value.length) : t.notSet}</span>
          <button
            type="button"
            className="cursor-pointer font-medium text-(--liquid-blue) hover:underline"
            onClick={() => {
              const cache = getOptionLabelCache(option)
              for (const item of enabledItems) cache.set(item.value, item.label)
              onChange(allSelected ? undefined : enabledValues)
            }}
          >
            {allSelected ? t.reset : t.selectAll}
          </button>
        </div>
      )}
    </div>
  )
}

function ComboboxFilterControl({
  option,
  value,
  onChange,
  t,
}: {
  option: DataFilterComboboxOption
  value: unknown
  onChange: (next: unknown) => void
  t: DataTableMessages
}) {
  const anchor = useComboboxAnchor()
  const [fetchedItems, setFetchedItems] = React.useState<readonly unknown[] | null>(
    null
  )
  const rawItems = React.useMemo(
    () => fetchedItems ?? option.options ?? [],
    [fetchedItems, option.options]
  )
  const entries = React.useMemo(
    () =>
      rawItems.map((raw) => {
        const val = extractComboboxItemValue(option, raw)
        const label = extractComboboxItemLabel(option, raw)
        const description = extractComboboxItemDescription(option, raw)
        const disabled =
          typeof raw === "object" && raw !== null && "disabled" in raw
            ? Boolean((raw as { disabled?: unknown }).disabled)
            : false
        const text =
          typeof raw === "object" &&
          raw !== null &&
          "text" in raw &&
          typeof (raw as { text?: unknown }).text === "string"
            ? ((raw as { text: string }).text)
            : typeof label === "string" || typeof label === "number"
              ? String(label)
              : val
        return { raw, value: val, label, description, disabled, text }
      }),
    [option, rawItems]
  )

  const values = React.useMemo(() => entries.map((item) => item.value), [entries])
  const entryByValue = React.useMemo(
    () => new Map(entries.map((item) => [item.value, item])),
    [entries]
  )

  // Seed cache from fallbackOptions and loaded entries.
  React.useEffect(() => {
    const cache = getOptionLabelCache(option)
    for (const raw of option.fallbackOptions ?? []) {
      const id = extractComboboxItemValue(option, raw)
      if (id) cache.set(id, extractComboboxItemLabel(option, raw))
    }
    for (const entry of entries) {
      if (entry.value) cache.set(entry.value, entry.label)
    }
  }, [entries, option])

  const handleAsyncSearch = React.useMemo(() => {
    if (!option.onSearch) return undefined
    const fn = option.onSearch
    return async (query: string) => {
      const res = await fn(query)
      if (Array.isArray(res)) {
        const cache = getOptionLabelCache(option)
        for (const raw of res) {
          const id = extractComboboxItemValue(option, raw)
          if (id) cache.set(id, extractComboboxItemLabel(option, raw))
        }
        setFetchedItems(res)
        return res.map((raw) => extractComboboxItemValue(option, raw))
      }
      return undefined
    }
  }, [option])

  const resolveLabel = React.useCallback(
    (val: string): React.ReactNode =>
      entryByValue.get(val)?.label ??
      optionLabelCache.get(option)?.get(val) ??
      resolveFallbackLabel(val, option.fallbackLabel) ??
      val,
    [entryByValue, option]
  )

  const itemToStringLabel = React.useCallback(
    (val: string) => {
      const entry = entryByValue.get(val)
      if (entry) return entry.text
      const resolved = resolveLabel(val)
      return typeof resolved === "string" || typeof resolved === "number"
        ? String(resolved)
        : val
    },
    [entryByValue, resolveLabel]
  )

  const renderItem = (val: string) => {
    const entry = entryByValue.get(val)
    if (!entry) {
      return (
        <ComboboxItem key={val} value={val}>
          {val}
        </ComboboxItem>
      )
    }
    return (
      <ComboboxItem key={val} value={val} disabled={entry.disabled}>
        {option.renderOption ? (
          option.renderOption(entry.raw)
        ) : entry.description ? (
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{entry.label}</span>
            <span className="truncate text-[12px] text-muted-foreground md:text-[11px]">
              {entry.description}
            </span>
          </div>
        ) : (
          entry.label
        )}
      </ComboboxItem>
    )
  }

  if (option.multiple) {
    const selected = Array.isArray(value) ? (value as string[]) : []
    return (
      <Combobox
        multiple
        items={values}
        value={selected}
        onSearch={handleAsyncSearch}
        loading={option.loading}
        debounceMs={option.debounceMs}
        minChars={option.minChars}
        searchOnOpen={option.searchOnOpen}
        itemToStringLabel={itemToStringLabel}
        itemToStringValue={(val: string) => val}
        onValueChange={(next: string[]) =>
          onChange(next.length > 0 ? next : undefined)
        }
      >
        <ComboboxChips ref={anchor} className="w-full">
          <ComboboxValue>
            {(items: string[]) => (
              <>
                {items.map((val) => (
                  <ComboboxChip key={val}>{resolveLabel(val)}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={
                    items.length === 0
                      ? (option.placeholder ?? t.searchOptions)
                      : ""
                  }
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor} mobileTitle={option.title}>
          <ComboboxEmpty>{t.noMatches}</ComboboxEmpty>
          <ComboboxList>{(val: string) => renderItem(val)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
  }

  return (
    <Combobox
      items={values}
      value={typeof value === "string" ? value : null}
      onSearch={handleAsyncSearch}
      loading={option.loading}
      debounceMs={option.debounceMs}
      minChars={option.minChars}
      searchOnOpen={option.searchOnOpen}
      itemToStringLabel={itemToStringLabel}
      itemToStringValue={(val: string) => val}
      onValueChange={(next: string | null) => onChange(next ?? undefined)}
    >
      <ComboboxInput
        className="w-full"
        placeholder={option.placeholder ?? t.searchOptions}
        showClear
      />
      <ComboboxContent mobileTitle={option.title}>
        <ComboboxEmpty>{t.noMatches}</ComboboxEmpty>
        <ComboboxList>{(val: string) => renderItem(val)}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function DateTimeFilterControl({
  value,
  onChange,
  t,
}: {
  option: DataFilterDateTimeOption
  value: Date | undefined
  onChange: (next: Date | undefined) => void
  t: DataTableMessages
}) {
  const valid = isValidDate(value) ? value : undefined
  const [time, setTime] = React.useState(() =>
    formatTimeFromDate(valid, "00:00")
  )

  return (
    <div className="flex flex-col gap-3">
      <Calendar
        mode="single"
        className="mx-auto"
        selected={valid}
        onSelect={(date) => {
          if (!date) {
            onChange(undefined)
            return
          }
          onChange(applyTimeToDate(date, time))
        }}
      />
      <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]">
        <span className="text-[13px] font-medium text-muted-foreground md:text-[12px]">
          {t.time}
        </span>
        <Input
          type="time"
          dir="ltr"
          className="w-36 tabular-nums"
          value={time}
          onChange={(event) => {
            const nextTime = event.target.value || "00:00"
            setTime(nextTime)
            onChange(applyTimeToDate(valid ?? new Date(), nextTime))
          }}
        />
      </div>
    </div>
  )
}

/**
 * 日期范围上方的「开始 / 结束」两格：显示两端的值，高亮的一格是下一次点日历要设置的一端，
 * 点另一格即可只改那一端。`children(edge)` 放在每格下面（日期时间范围的时间输入）。
 */
function RangeEdgeFields({
  from,
  to,
  edge,
  onEdgeChange,
  t,
  children,
}: {
  from: Date | undefined
  to: Date | undefined
  edge: CalendarRangeEdge
  onEdgeChange: (edge: CalendarRangeEdge) => void
  t: DataTableMessages
  children?: (edge: CalendarRangeEdge) => React.ReactNode
}) {
  const field = (which: CalendarRangeEdge, date: Date | undefined) => {
    const active = edge === which
    return (
      <div className="flex min-w-0 flex-col gap-1.5">
        <button
          type="button"
          aria-pressed={active}
          onClick={() => onEdgeChange(which)}
          className={cn(
            "flex min-w-0 cursor-pointer flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-start transition-[background-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/40 md:rounded-[10px] md:px-2.5 md:py-1.5",
            active
              ? "bg-(--liquid-blue)/10 shadow-[inset_0_0_0_1.5px_var(--liquid-blue)] dark:bg-(--liquid-blue)/18"
              : "bg-black/[0.04] hover:bg-black/[0.07] dark:bg-white/[0.07] dark:hover:bg-white/[0.1]"
          )}
        >
          <span
            className={cn(
              "text-[12px] font-medium md:text-[11px]",
              active ? "text-(--liquid-blue)" : "text-muted-foreground"
            )}
          >
            {which === "start" ? t.from : t.to}
          </span>
          <span
            dir="ltr"
            className={cn(
              "truncate text-[15px] font-semibold tabular-nums md:text-[13px]",
              !date && "font-normal text-muted-foreground"
            )}
          >
            {date ? format(date, "yyyy-MM-dd") : t.notSet}
          </span>
        </button>
        {children?.(which)}
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {field("start", from)}
      {field("end", to)}
    </div>
  )
}

function DateRangeFilterControl({
  value,
  onChange,
  isMobile,
  t,
}: {
  value: DateRangeValue | undefined
  onChange: (next: DateRangeValue | undefined) => void
  isMobile: boolean
  t: DataTableMessages
}) {
  const from = isValidDate(value?.from) ? value?.from : undefined
  const to = isValidDate(value?.to) ? value?.to : undefined
  // 已有开始、没有结束时接着选结束，否则从开始选起
  const [edge, setEdge] = React.useState<CalendarRangeEdge>(
    from && !to ? "end" : "start"
  )

  return (
    <div className="flex flex-col gap-3">
      <RangeEdgeFields
        from={from}
        to={to}
        edge={edge}
        onEdgeChange={setEdge}
        t={t}
      />
      <Calendar
        mode="range"
        numberOfMonths={isMobile ? 1 : 2}
        className="mx-auto"
        defaultMonth={edge === "end" ? (to ?? from) : from}
        selected={from || to ? { from, to } : undefined}
        rangeEdge={edge}
        onRangeEdgeChange={setEdge}
        onSelect={(range) =>
          onChange(range?.from || range?.to ? range : undefined)
        }
      />
    </div>
  )
}

function DateTimeRangeFilterControl({
  value,
  onChange,
  isMobile,
  t,
}: {
  option: DataFilterDateTimeRangeOption
  value: DateRangeValue | undefined
  onChange: (next: DateRangeValue | undefined) => void
  isMobile: boolean
  t: DataTableMessages
}) {
  const fromValid = isValidDate(value?.from) ? value?.from : undefined
  const toValid = isValidDate(value?.to) ? value?.to : undefined
  const [fromTime, setFromTime] = React.useState(() =>
    formatTimeFromDate(fromValid, "00:00")
  )
  const [toTime, setToTime] = React.useState(() =>
    formatTimeFromDate(toValid, "23:59")
  )
  const [edge, setEdge] = React.useState<CalendarRangeEdge>(
    fromValid && !toValid ? "end" : "start"
  )

  return (
    <div className="flex flex-col gap-3">
      <RangeEdgeFields
        from={fromValid}
        to={toValid}
        edge={edge}
        onEdgeChange={setEdge}
        t={t}
      >
        {(which) => (
          <Input
            type="time"
            dir="ltr"
            aria-label={which === "start" ? t.from : t.to}
            className="tabular-nums"
            value={which === "start" ? fromTime : toTime}
            onChange={(event) => {
              if (which === "start") {
                const nextTime = event.target.value || "00:00"
                setFromTime(nextTime)
                if (fromValid) {
                  onChange({
                    from: applyTimeToDate(fromValid, nextTime),
                    to: toValid,
                  })
                }
              } else {
                const nextTime = event.target.value || "23:59"
                setToTime(nextTime)
                if (toValid) {
                  onChange({
                    from: fromValid,
                    to: applyTimeToDate(toValid, nextTime),
                  })
                }
              }
            }}
          />
        )}
      </RangeEdgeFields>
      <Calendar
        mode="range"
        numberOfMonths={isMobile ? 1 : 2}
        className="mx-auto"
        defaultMonth={edge === "end" ? (toValid ?? fromValid) : fromValid}
        selected={
          fromValid || toValid ? { from: fromValid, to: toValid } : undefined
        }
        rangeEdge={edge}
        onRangeEdgeChange={setEdge}
        onSelect={(range) => {
          if (!range?.from && !range?.to) {
            onChange(undefined)
            return
          }
          onChange({
            from: range.from ? applyTimeToDate(range.from, fromTime) : undefined,
            to: range.to ? applyTimeToDate(range.to, toTime) : undefined,
          })
        }}
      />
    </div>
  )
}

function MonthFilterControl({
  option,
  value,
  onChange,
  t,
}: {
  option: DataFilterMonthOption
  value: string | undefined
  onChange: (next: string | undefined) => void
  t: DataTableMessages
}) {
  const localeTag = useLiquidGlassLocaleTag()
  const parsed = value?.match(/^(\d{4})-(\d{2})$/)
  const selectedYear = parsed ? Number(parsed[1]) : undefined
  const selectedMonth = parsed ? Number(parsed[2]) : undefined
  const [viewYear, setViewYear] = React.useState(
    () => selectedYear ?? new Date().getFullYear()
  )

  const monthLabels = React.useMemo(() => {
    const formatter = new Intl.DateTimeFormat(localeTag, { month: "short" })
    return Array.from({ length: 12 }, (_, index) =>
      formatter.format(new Date(2000, index, 1))
    )
  }, [localeTag])

  const canPrev = option.minYear === undefined || viewYear > option.minYear
  const canNext = option.maxYear === undefined || viewYear < option.maxYear

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t.previousYear}
          disabled={!canPrev}
          onClick={() => setViewYear((y) => y - 1)}
        >
          <ChevronLeftIcon className="size-4 rtl:rotate-180" />
        </Button>
        <span dir="ltr" className="text-[14px] font-semibold tabular-nums">
          {viewYear}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t.nextYear}
          disabled={!canNext}
          onClick={() => setViewYear((y) => y + 1)}
        >
          <ChevronRightIcon className="size-4 rtl:rotate-180" />
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {monthLabels.map((label, index) => {
          const monthNum = index + 1
          const active = selectedYear === viewYear && selectedMonth === monthNum
          const key = `${viewYear}-${String(monthNum).padStart(2, "0")}`
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? undefined : key)}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center rounded-xl text-[14px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 md:h-8 md:rounded-lg md:text-[13px]",
                active
                  ? "bg-(--liquid-blue) text-white"
                  : "hover:bg-black/[0.06] active:bg-black/[0.1] dark:hover:bg-white/[0.1] dark:active:bg-white/[0.14]"
              )}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function YearFilterControl({
  option,
  value,
  onChange,
  t,
}: {
  option: DataFilterYearOption
  value: number | undefined
  onChange: (next: number | undefined) => void
  t: DataTableMessages
}) {
  const initialYear = value ?? new Date().getFullYear()
  const [startYear, setStartYear] = React.useState(
    () => Math.floor(initialYear / 12) * 12
  )
  const years = Array.from({ length: 12 }, (_, i) => startYear + i)
  const canPrev = option.minYear === undefined || startYear > option.minYear
  const canNext =
    option.maxYear === undefined || startYear + 11 < option.maxYear

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t.previousYears}
          disabled={!canPrev}
          onClick={() => setStartYear((y) => y - 12)}
        >
          <ChevronLeftIcon className="size-4 rtl:rotate-180" />
        </Button>
        <span dir="ltr" className="text-[14px] font-semibold tabular-nums">
          {startYear} – {startYear + 11}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t.nextYears}
          disabled={!canNext}
          onClick={() => setStartYear((y) => y + 12)}
        >
          <ChevronRightIcon className="size-4 rtl:rotate-180" />
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {years.map((year) => {
          const disabled =
            (option.minYear !== undefined && year < option.minYear) ||
            (option.maxYear !== undefined && year > option.maxYear)
          const active = value === year
          return (
            <button
              key={year}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onChange(active ? undefined : year)}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center rounded-xl text-[14px] font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 disabled:pointer-events-none disabled:opacity-35 md:h-8 md:rounded-lg md:text-[13px]",
                active
                  ? "bg-(--liquid-blue) text-white"
                  : "hover:bg-black/[0.06] active:bg-black/[0.1] dark:hover:bg-white/[0.1] dark:active:bg-white/[0.14]"
              )}
            >
              {year}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ColorFilterControl({
  option,
  value,
  onChange,
}: {
  option: DataFilterColorOption
  value: string | undefined
  onChange: (next: string | undefined) => void
}) {
  const [text, setText] = React.useState(() => value ?? "")
  const current = value ?? ""

  return (
    <div className="flex flex-col gap-3">
      <ColorPickerPanel
        value={current}
        presets={option.presets}
        onValueChange={(next) => {
          setText(next)
          onChange(next || undefined)
        }}
      />
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="size-7 shrink-0 rounded-full border border-black/15 dark:border-white/20"
          style={{
            backgroundColor: HEX_COLOR.test(current) ? current : "transparent",
          }}
        />
        <Input
          dir="ltr"
          className="font-mono"
          value={text}
          placeholder={option.placeholder ?? "#0088FF"}
          onChange={(event) => {
            const raw = event.target.value
            setText(raw)
            const trimmed = raw.trim()
            if (!trimmed) {
              onChange(undefined)
            } else if (HEX_COLOR.test(trimmed)) {
              onChange(trimmed.toUpperCase())
            }
          }}
        />
      </div>
    </div>
  )
}

function RatingFilterControl({
  option,
  value,
  onChange,
  t,
}: {
  option: DataFilterRatingOption
  value: number | undefined
  onChange: (next: number | undefined) => void
  t: DataTableMessages
}) {
  const max = Math.max(1, Math.min(10, option.max ?? 5))
  const [hovered, setHovered] = React.useState<number | null>(null)
  const display = hovered ?? value ?? 0

  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <div
        className="flex items-center gap-1"
        onMouseLeave={() => setHovered(null)}
      >
        {Array.from({ length: max }, (_, index) => {
          const star = index + 1
          const filled = star <= display
          return (
            <button
              key={star}
              type="button"
              aria-label={`${star} / ${max}`}
              aria-pressed={value === star}
              onMouseEnter={() => setHovered(star)}
              onClick={() => onChange(value === star ? undefined : star)}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 active:scale-95 md:size-8"
            >
              <StarIcon
                className={cn(
                  "size-6 transition-colors md:size-5",
                  filled
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/45"
                )}
              />
            </button>
          )
        })}
      </div>
      <span
        dir="ltr"
        className={cn(
          "text-[13px] tabular-nums md:text-[12px]",
          value !== undefined
            ? "font-semibold text-(--liquid-blue)"
            : "text-muted-foreground"
        )}
      >
        {value !== undefined
          ? option.atLeast
            ? `${value}+ ★`
            : `${value} ★`
          : t.notSet}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 FilterForm                                 */
/* -------------------------------------------------------------------------- */

/**
 * 单个字段的筛选表单，中途关掉不影响。`submit="search"`（列头漏斗）时按钮为「查询」，
 * 点了直接发请求；`"apply"`（「筛选」面板）时为「确定」，只写进草稿，回到列表统一查询。
 */
export function FilterForm({
  option,
  defaultValue,
  onApply,
  onClear,
  submit = "apply",
  isMobile: isMobileProp,
}: {
  option: DataFilterOption
  defaultValue: unknown
  onApply: (value: unknown) => void
  onClear: () => void
  submit?: "apply" | "search"
  /** 不在 Popover 里时（如「筛选」下拉菜单）由调用方传入当前形态；默认跟随所在的 Popover。 */
  isMobile?: boolean
}) {
  const t = useDataTableMessages()
  const popoverIsMobile = usePopoverIsMobile()
  const isMobile = isMobileProp ?? popoverIsMobile
  const [draft, setDraft] = React.useState(defaultValue)
  const tagsCommitRef = React.useRef<(() => string[] | undefined) | null>(null)

  const selectItems = React.useMemo(
    () =>
      option.type === "select"
        ? Object.fromEntries(
            (option.options ?? []).map((item) => [item.value, item.label])
          )
        : {},
    [option]
  )

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (option.type === "tags" && tagsCommitRef.current) {
          onApply(tagsCommitRef.current())
          return
        }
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

      {option.type === "tags" && (
        <TagsFilterControl
          option={option}
          value={Array.isArray(draft) ? (draft as string[]) : []}
          onChange={setDraft}
          commitRef={tagsCommitRef}
          isMobile={isMobile}
          t={t}
        />
      )}

      {option.type === "number" && (
        <NumberFilterControl
          option={option}
          value={typeof draft === "number" ? draft : undefined}
          onChange={setDraft}
          isMobile={isMobile}
        />
      )}

      {option.type === "numberRange" && (
        <NumberRangeFilterControl
          option={option}
          value={draft as NumberRangeValue | undefined}
          onChange={setDraft}
          isMobile={isMobile}
          t={t}
        />
      )}

      {option.type === "slider" && (
        <SliderFilterControl
          option={option}
          value={typeof draft === "number" ? draft : undefined}
          onChange={setDraft}
          t={t}
        />
      )}

      {option.type === "sliderRange" && (
        <SliderRangeFilterControl
          option={option}
          value={draft as SliderRangeValue | undefined}
          onChange={setDraft}
          t={t}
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
              <SelectItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {option.type === "multiSelect" && (
        <MultiSelectFilterControl
          option={option}
          value={Array.isArray(draft) ? (draft as string[]) : []}
          onChange={setDraft}
          isMobile={isMobile}
          t={t}
        />
      )}

      {option.type === "combobox" && (
        <ComboboxFilterControl
          option={option}
          value={draft}
          onChange={setDraft}
          t={t}
        />
      )}

      {option.type === "radio" && (
        <RadioGroup
          value={typeof draft === "string" ? draft : ""}
          onValueChange={(next) =>
            setDraft(typeof next === "string" && next ? next : undefined)
          }
          className={cn(
            option.orientation === "horizontal"
              ? "flex flex-wrap gap-3"
              : "overflow-y-auto overscroll-contain gap-1 md:max-h-56"
          )}
        >
          {(option.options ?? []).map((item) => (
            <label
              key={item.value}
              className={cn(
                "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1 text-[15px] transition-colors select-none hover:bg-black/[0.04] md:min-h-8 md:rounded-lg md:text-[13px] dark:hover:bg-white/[0.06]",
                item.disabled && "pointer-events-none opacity-45"
              )}
            >
              <RadioGroupItem value={item.value} disabled={item.disabled} />
              <span className="min-w-0 truncate">{item.label}</span>
            </label>
          ))}
        </RadioGroup>
      )}

      {option.type === "chips" && (
        <ToggleGroup
          multiple={option.multiple}
          spacing={2}
          value={
            option.multiple
              ? Array.isArray(draft)
                ? (draft as string[])
                : []
              : typeof draft === "string" && draft
                ? [draft]
                : []
          }
          onValueChange={(next: string[]) =>
            setDraft(
              option.multiple
                ? next.length > 0
                  ? next
                  : undefined
                : next[0]
            )
          }
          className="min-w-0 flex-wrap"
        >
          {(option.options ?? []).map((item) => (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              variant="outline"
              size="sm"
              className="px-3 md:px-2.5"
            >
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}

      {option.type === "boolean" && (
        <ToggleGroup
          spacing={2}
          value={
            draft === true ? ["true"] : draft === false ? ["false"] : []
          }
          onValueChange={(next: string[]) => {
            const picked = next[0]
            setDraft(
              picked === "true" ? true : picked === "false" ? false : undefined
            )
          }}
          className="w-full"
        >
          <ToggleGroupItem value="true" variant="outline" className="flex-1">
            {option.trueLabel ?? t.yes}
          </ToggleGroupItem>
          <ToggleGroupItem value="false" variant="outline" className="flex-1">
            {option.falseLabel ?? t.no}
          </ToggleGroupItem>
        </ToggleGroup>
      )}

      {option.type === "switch" && (
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-black/[0.04] px-3 py-2.5 select-none dark:bg-white/[0.06]">
          <span className="text-[15px] font-medium md:text-[13px]">
            {option.label ?? option.title}
          </span>
          <Switch
            checked={draft === true}
            onCheckedChange={(checked) => setDraft(checked ? true : undefined)}
          />
        </label>
      )}

      {option.type === "date" && (
        <Calendar
          mode="single"
          className="mx-auto"
          selected={isValidDate(draft) ? draft : undefined}
          onSelect={(date) => setDraft(date)}
        />
      )}

      {option.type === "dateRange" && (
        <DateRangeFilterControl
          value={draft as DateRangeValue | undefined}
          onChange={setDraft}
          isMobile={isMobile}
          t={t}
        />
      )}

      {option.type === "dateMultiple" && (
        <Calendar
          mode="multiple"
          className="mx-auto"
          selected={
            Array.isArray(draft) ? (draft as Date[]).filter(isValidDate) : undefined
          }
          onSelect={(dates) => setDraft(dates?.length ? dates : undefined)}
        />
      )}

      {option.type === "dateTime" && (
        <DateTimeFilterControl
          option={option}
          value={isValidDate(draft) ? draft : undefined}
          onChange={setDraft}
          t={t}
        />
      )}

      {option.type === "dateTimeRange" && (
        <DateTimeRangeFilterControl
          option={option}
          value={draft as DateRangeValue | undefined}
          onChange={setDraft}
          isMobile={isMobile}
          t={t}
        />
      )}

      {option.type === "time" && (
        <Input
          autoFocus={!isMobile}
          type="time"
          dir="ltr"
          step={option.step}
          className="tabular-nums"
          value={typeof draft === "string" ? draft : ""}
          onChange={(event) => setDraft(event.target.value || undefined)}
        />
      )}

      {option.type === "timeRange" && (
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
          <Input
            autoFocus={!isMobile}
            type="time"
            dir="ltr"
            step={option.step}
            aria-label={t.from}
            className="min-w-0 tabular-nums"
            value={(draft as TimeRangeValue | undefined)?.from ?? ""}
            onChange={(event) => {
              const from = event.target.value || undefined
              const to = (draft as TimeRangeValue | undefined)?.to
              setDraft(!from && !to ? undefined : { from, to })
            }}
          />
          <span aria-hidden className="text-muted-foreground">
            –
          </span>
          <Input
            type="time"
            dir="ltr"
            step={option.step}
            aria-label={t.to}
            className="min-w-0 tabular-nums"
            value={(draft as TimeRangeValue | undefined)?.to ?? ""}
            onChange={(event) => {
              const from = (draft as TimeRangeValue | undefined)?.from
              const to = event.target.value || undefined
              setDraft(!from && !to ? undefined : { from, to })
            }}
          />
        </div>
      )}

      {option.type === "month" && (
        <MonthFilterControl
          option={option}
          value={typeof draft === "string" ? draft : undefined}
          onChange={setDraft}
          t={t}
        />
      )}

      {option.type === "year" && (
        <YearFilterControl
          option={option}
          value={typeof draft === "number" ? draft : undefined}
          onChange={setDraft}
          t={t}
        />
      )}

      {option.type === "treeSelect" &&
        (option.multiple ? (
          <TreeSelect
            multiple
            data={option.treeData as unknown[]}
            value={Array.isArray(draft) ? (draft as string[]) : []}
            onValueChange={(next) =>
              setDraft(next.length > 0 ? next : undefined)
            }
            checkStrictly={option.checkStrictly}
            getId={option.getId}
            getChildren={option.getChildren}
            renderLabel={option.renderLabel}
            renderIcon={option.renderIcon}
            defaultExpandedIds={option.defaultExpandedIds}
            mobileLayout={option.mobileLayout}
            placeholder={option.placeholder}
            title={option.title}
            allowClear
            className="w-full"
          />
        ) : (
          <TreeSelect
            data={option.treeData as unknown[]}
            value={typeof draft === "string" ? draft : null}
            onValueChange={(next) => setDraft(next ?? undefined)}
            getId={option.getId}
            getChildren={option.getChildren}
            renderLabel={option.renderLabel}
            renderIcon={option.renderIcon}
            defaultExpandedIds={option.defaultExpandedIds}
            mobileLayout={option.mobileLayout}
            placeholder={option.placeholder}
            title={option.title}
            allowClear
            className="w-full"
          />
        ))}

      {option.type === "color" && (
        <ColorFilterControl
          option={option}
          value={typeof draft === "string" ? draft : undefined}
          onChange={setDraft}
        />
      )}

      {option.type === "rating" && (
        <RatingFilterControl
          option={option}
          value={typeof draft === "number" ? draft : undefined}
          onChange={setDraft}
          t={t}
        />
      )}

      {option.type === "custom" &&
        option.render({
          value: draft,
          onChange: setDraft,
          onApply,
          onClear,
          isMobile,
        })}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onClear}>
          {t.reset}
        </Button>
        <Button type="submit" size="sm">
          {submit === "search" ? (
            <>
              <SearchIcon />
              {t.search}
            </>
          ) : (
            t.apply
          )}
        </Button>
      </div>
    </form>
  )
}

/**
 * 某一列的筛选弹层。手机上 Popover 自己会变成底部抽屉，这里不用分开处理。
 * `trigger` 是打开它的元素：列头的漏斗按钮。点「查询」/「重置」直接交给 `onSearch` 发请求；
 * 没传 `onSearch` 时只改表格的筛选值。
 */
export function DataTableFilter<TData extends RowData>({
  column,
  option,
  trigger,
  onSearch,
}: {
  column: DataTableColumn<TData>
  option: DataFilterOption
  trigger: React.ReactElement
  onSearch?: (columnId: string, value: unknown) => void
}) {
  "use no memo"
  const t = useDataTableMessages()
  const [open, setOpen] = React.useState(false)
  // 每次打开都用当前的筛选值重新起一份草稿。
  const [session, setSession] = React.useState(0)

  const apply = (value: unknown) => {
    const next = isEmptyFilter(option, value) ? undefined : value
    if (onSearch) onSearch(column.id, next)
    else column.setFilterValue(next)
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
        className={getFilterPopoverClassName(option, "md:w-72")}
      >
        <PopoverHeader>
          <PopoverTitle>{option.title}</PopoverTitle>
          <PopoverDescription>
            {getFilterDescription(option, t)}
          </PopoverDescription>
        </PopoverHeader>
        <FilterForm
          key={session}
          option={option}
          defaultValue={column.getFilterValue()}
          onApply={apply}
          onClear={() => apply(undefined)}
          submit={onSearch ? "search" : "apply"}
        />
      </PopoverContent>
    </Popover>
  )
}
