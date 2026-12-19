"use client"

import * as React from "react"
import { ChevronDownIcon, ListFilterIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  useLiquidGlassTranslation,
  useLiquidReducedMotion,
  type LiquidGlassLocale,
  LiquidGlassComponentConfig,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"

export interface FilterPanelOption {
  value: string
  label: React.ReactNode
}

interface FilterPanelRowBase {
  /** Key of this row in `values`. */
  key: string
  label: React.ReactNode
}

/** Option chips (the default when `type` is omitted). Value: `string`, or `string[]` with `multiple`. */
export interface FilterPanelChipsRow extends FilterPanelRowBase {
  type?: "chips"
  options: readonly FilterPanelOption[]
  /** Values become arrays. Single choice by default; tapping the chosen option again clears it. */
  multiple?: boolean
  /** Shown when there are no options. */
  emptyText?: React.ReactNode
  /** Options are still loading: shows placeholder chips instead of `emptyText`. */
  loading?: boolean
}

/** Dropdown for long option lists (a drawer page on phones). Value: `string`. */
export interface FilterPanelSelectRow extends FilterPanelRowBase {
  type: "select"
  options: readonly FilterPanelOption[]
  /** Shown while nothing is chosen; defaults to the "Any" text, which is also the first item and clears the row. */
  placeholder?: string
  /** Options are still loading: the trigger shows a spinner and the list a loading row. */
  loading?: boolean
}

interface FilterPanelSliderRowBase extends FilterPanelRowBase {
  min: number
  max: number
  /** @default 1 */
  step?: number
  /** Formats the numbers shown beside the slider, e.g. `(v) => `$${v}``. */
  formatValue?: (value: number) => React.ReactNode
}

/** One-thumb slider. Value: `number`. */
export interface FilterPanelSliderRow extends FilterPanelSliderRowBase {
  type: "slider"
}

/** Two-thumb slider. Value: `[from, to]`; dragging back to the full range clears the row. */
export interface FilterPanelSliderRangeRow extends FilterPanelSliderRowBase {
  type: "sliderRange"
}

/** Value of a `numberRange` row: either end may be missing. */
export interface FilterPanelNumberRange {
  min?: number
  max?: number
}

/** Two number fields, lowest to highest. Value: `{ min?, max? }`. */
export interface FilterPanelNumberRangeRow extends FilterPanelRowBase {
  type: "numberRange"
  min?: number
  max?: number
  step?: number
  /** Shown inside each field before / after the number, e.g. `$` or `kg`. */
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  minPlaceholder?: string
  maxPlaceholder?: string
}

/** On / off. Value: `true` while on; off means "no filter". */
export interface FilterPanelSwitchRow extends FilterPanelRowBase {
  type: "switch"
  /** Text beside the switch, e.g. "Only in-stock items". */
  text?: React.ReactNode
}

export interface FilterPanelCustomRenderProps {
  /** This row's draft value; `undefined` while not set. */
  value: unknown
  /** Writes the draft; pass `undefined` to clear the row. Applied on Search like the other rows. */
  onChange: (value: unknown) => void
  /** `true` inside the phone drawer, `false` in the desktop panel. */
  isMobile: boolean
  /** Id of the row label: give it to your control as `aria-labelledby`. */
  labelId: string
}

/** Your own control. Value: whatever `render` passes to `onChange`. */
export interface FilterPanelCustomRow extends FilterPanelRowBase {
  type: "custom"
  render: (props: FilterPanelCustomRenderProps) => React.ReactNode
  /**
   * Whether a value means "no filter" (dropped from `onApply`, not counted).
   * Default: `undefined`, `null`, `""`, `NaN`, an empty array, or a plain object whose fields are all empty.
   */
  isEmpty?: (value: unknown) => boolean
}

export type FilterPanelRow =
  | FilterPanelChipsRow
  | FilterPanelSelectRow
  | FilterPanelSliderRow
  | FilterPanelSliderRangeRow
  | FilterPanelNumberRangeRow
  | FilterPanelSwitchRow
  | FilterPanelCustomRow

/**
 * Row key → value. Built-in rows store `string` (single chip, select, search), `string[]`
 * (multiple chips), `number` (slider), `[number, number]` (sliderRange),
 * `FilterPanelNumberRange` (numberRange) or `true` (switch); custom rows store whatever
 * they like. Empty values mean "no filter" and are dropped from `onApply`.
 */
export type FilterPanelValues = Record<string, unknown>

/** All user-facing text. Resolves automatically from `<LiquidGlassProvider locale={...}>`; override via `messages`. */
export interface FilterPanelMessages {
  search: string
  clearSearch: string
  expand: string
  collapse: string
  reset: string
  resetCount: (count: number) => string
  apply: string
  active: (count: number) => string
  /** Phones: the button that opens the filter drawer, and the drawer's title. */
  filter: string
  /** Phones: applies the drawer's choices and closes it. */
  confirm: string
  /** A select, slider or number range row with nothing set. */
  any: string
  /** Clears one slider row. */
  clearValue: string
  /** Placeholders of the two `numberRange` fields. */
  min: string
  max: string
}

export const FILTER_PANEL_MESSAGES: Record<
  LiquidGlassLocale,
  FilterPanelMessages
> = {
  en: { search: "Search", clearSearch: "Clear search", expand: "More filters", collapse: "Fewer filters", reset: "Reset", resetCount: (count) => `Reset (${count})`, apply: "Search", active: (count) => `${count} filters on`, filter: "Filters", confirm: "Apply", any: "Any", clearValue: "Clear", min: "Min", max: "Max" },
  "zh-CN": { search: "搜索", clearSearch: "清空搜索", expand: "更多筛选", collapse: "收起筛选", reset: "重置", resetCount: (count) => `重置（${count}）`, apply: "查询", active: (count) => `已选 ${count} 项`, filter: "筛选", confirm: "确认", any: "不限", clearValue: "清除", min: "最低", max: "最高" },
  "zh-TW": { search: "搜尋", clearSearch: "清除搜尋", expand: "更多篩選", collapse: "收合篩選", reset: "重設", resetCount: (count) => `重設（${count}）`, apply: "查詢", active: (count) => `已選 ${count} 項`, filter: "篩選", confirm: "確認", any: "不限", clearValue: "清除", min: "最低", max: "最高" },
  ja: { search: "検索", clearSearch: "検索をクリア", expand: "その他のフィルタ", collapse: "フィルタを閉じる", reset: "リセット", resetCount: (count) => `リセット（${count}）`, apply: "検索", active: (count) => `${count} 件のフィルタ`, filter: "フィルタ", confirm: "適用", any: "指定なし", clearValue: "クリア", min: "最小", max: "最大" },
  ko: { search: "검색", clearSearch: "검색 지우기", expand: "필터 더 보기", collapse: "필터 접기", reset: "초기화", resetCount: (count) => `초기화(${count})`, apply: "검색", active: (count) => `필터 ${count}개 적용됨`, filter: "필터", confirm: "적용", any: "제한 없음", clearValue: "지우기", min: "최소", max: "최대" },
  es: { search: "Buscar", clearSearch: "Borrar búsqueda", expand: "Más filtros", collapse: "Menos filtros", reset: "Restablecer", resetCount: (count) => `Restablecer (${count})`, apply: "Buscar", active: (count) => `${count} filtros activos`, filter: "Filtros", confirm: "Aplicar", any: "Cualquiera", clearValue: "Borrar", min: "Mín.", max: "Máx." },
  fr: { search: "Rechercher", clearSearch: "Effacer la recherche", expand: "Plus de filtres", collapse: "Moins de filtres", reset: "Réinitialiser", resetCount: (count) => `Réinitialiser (${count})`, apply: "Rechercher", active: (count) => `${count} filtres actifs`, filter: "Filtres", confirm: "Appliquer", any: "Indifférent", clearValue: "Effacer", min: "Min", max: "Max" },
  de: { search: "Suchen", clearSearch: "Suche löschen", expand: "Mehr Filter", collapse: "Weniger Filter", reset: "Zurücksetzen", resetCount: (count) => `Zurücksetzen (${count})`, apply: "Suchen", active: (count) => `${count} Filter aktiv`, filter: "Filter", confirm: "Anwenden", any: "Beliebig", clearValue: "Löschen", min: "Min.", max: "Max." },
  pt: { search: "Pesquisar", clearSearch: "Limpar pesquisa", expand: "Mais filtros", collapse: "Menos filtros", reset: "Redefinir", resetCount: (count) => `Redefinir (${count})`, apply: "Pesquisar", active: (count) => `${count} filtros ativos`, filter: "Filtros", confirm: "Aplicar", any: "Qualquer", clearValue: "Limpar", min: "Mín.", max: "Máx." },
  ru: { search: "Поиск", clearSearch: "Очистить поиск", expand: "Ещё фильтры", collapse: "Скрыть фильтры", reset: "Сбросить", resetCount: (count) => `Сбросить (${count})`, apply: "Найти", active: (count) => `Фильтров: ${count}`, filter: "Фильтры", confirm: "Применить", any: "Любой", clearValue: "Очистить", min: "Мин.", max: "Макс." },
  it: { search: "Cerca", clearSearch: "Cancella ricerca", expand: "Più filtri", collapse: "Meno filtri", reset: "Ripristina", resetCount: (count) => `Ripristina (${count})`, apply: "Cerca", active: (count) => `${count} filtri attivi`, filter: "Filtri", confirm: "Applica", any: "Qualsiasi", clearValue: "Cancella", min: "Min", max: "Max" },
  ar: { search: "بحث", clearSearch: "مسح البحث", expand: "المزيد من الفلاتر", collapse: "إخفاء الفلاتر", reset: "إعادة ضبط", resetCount: (count) => `إعادة ضبط (${count})`, apply: "بحث", active: (count) => `${count} فلاتر نشطة`, filter: "الفلاتر", confirm: "تطبيق", any: "الكل", clearValue: "مسح", min: "الحد الأدنى", max: "الحد الأقصى" },
}

export const FILTER_PANEL_MESSAGES_EN: FilterPanelMessages =
  FILTER_PANEL_MESSAGES.en

export interface FilterPanelProps {
  /** The applied filters, usually parsed from the URL; the draft resets whenever they change. */
  values: FilterPanelValues
  /** Receives the whole set on Search, Enter in the search field, or Reset; write it back to the URL. */
  onApply: (values: FilterPanelValues) => void
  rows: readonly FilterPanelRow[]
  /** Key of the search field in `values`; omit to hide the search field. */
  searchKey?: string
  searchPlaceholder?: string
  /** Rows that stay visible while collapsed. Default `0`: only the search field. Desktop only: phones keep every row in the drawer. */
  alwaysVisible?: number
  /** Desktop only. */
  defaultExpanded?: boolean
  /**
   * Liquid Glass panel (a glass `Card`); `false` renders it 100% opaque.
   * Unset, it is inherited from the surrounding surface.
   * @default true
   */
  glass?: boolean
  /** UI language of this component; overrides the global `locale`. */
  locale?: LiquidGlassLocaleInput
  messages?: Partial<FilterPanelMessages>
  className?: string
}

/** Default "no filter" test: also used for keys without a row, such as the search field. */
function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return true
  if (typeof value === "number") return Number.isNaN(value)
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype)
    return Object.values(value).every(isEmptyValue)
  return false
}

function isRowEmpty(row: FilterPanelRow | undefined, value: unknown): boolean {
  switch (row?.type) {
    case "custom":
      return value === undefined || (row.isEmpty ?? isEmptyValue)(value)
    case "switch":
      return value !== true
    case "sliderRange":
      return (
        !Array.isArray(value) ||
        value.length < 2 ||
        (value[0] <= row.min && value[1] >= row.max)
      )
    default:
      return isEmptyValue(value)
  }
}

/** Drops empty values, so two filter sets can be compared. */
function clean(values: FilterPanelValues, rows: readonly FilterPanelRow[]) {
  const byKey = new Map(rows.map((row) => [row.key, row]))
  return Object.fromEntries(
    Object.entries(values).filter(
      ([key, value]) => !isRowEmpty(byKey.get(key), value)
    )
  ) as FilterPanelValues
}
const serialize = (
  values: FilterPanelValues,
  rows: readonly FilterPanelRow[]
) =>
  JSON.stringify(
    Object.entries(clean(values, rows)).sort(([a], [b]) => a.localeCompare(b))
  )

const LABEL =
  "font-medium whitespace-nowrap text-muted-foreground text-[14px] md:text-[13px]"
/**
 * One row of the two-column grid. The label column takes the width of the
 * longest label so every option list starts on the same line.
 */
const ROW = "col-span-full grid grid-cols-subgrid items-start"

/**
 * Filter area: a search field plus rows of option chips. Changes stay in a
 * draft until Search (or Enter in the search field); Reset clears and applies
 * at once. On phones only the search field and a Filters button stay on the
 * page; the rows move into a bottom drawer with a group index. Business-agnostic:
 * parse the URL into `values` and write `onApply`'s result back.
 */
export function FilterPanel({
  locale,
  messages,
  ...props
}: React.ComponentProps<typeof FilterPanelRoot> & LiquidGlassTextProps<FilterPanelMessages>) {
  return (
    <LiquidGlassComponentConfig
      glass={props.glass}
      component="filterPanel"
      locale={locale}
      messages={messages}
    >
      <FilterPanelRoot {...props} />
    </LiquidGlassComponentConfig>
  )
}

function FilterPanelRoot({
  values,
  onApply,
  rows,
  searchKey,
  searchPlaceholder,
  alwaysVisible = 0,
  defaultExpanded = false,
  glass,
  messages: messagesProp,
  className,
}: FilterPanelProps) {
  const reduceMotion = useLiquidReducedMotion()
  const text = useLiquidGlassTranslation("filterPanel", FILTER_PANEL_MESSAGES, {
    messages: messagesProp,
  })
  const id = React.useId()
  const isMobile = useIsMobile()
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [expanded, setExpanded] = React.useState(defaultExpanded)
  const [draft, setDraft] = React.useState(values)
  // The applied filters changed elsewhere (back / forward, another control): restart the draft from them.
  const appliedKey = serialize(values, rows)
  const [synced, setSynced] = React.useState(appliedKey)
  if (synced !== appliedKey) {
    setSynced(appliedKey)
    setDraft(values)
  }

  const set = (key: string, value: unknown) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const apply = () => onApply(clean(draft, rows))
  const reset = () => {
    setDraft({})
    onApply({})
  }
  const count = (source: FilterPanelValues, list: readonly FilterPanelRow[]) =>
    list.filter((row) => !isRowEmpty(row, source[row.key])).length
  const alwaysRows = rows.slice(0, alwaysVisible)
  const moreRows = rows.slice(alwaysVisible)
  const hiddenActive = expanded ? 0 : count(values, moreRows)
  const appliedCount = count(values, rows)
  const canReset =
    Object.keys(clean(draft, rows)).length > 0 ||
    Object.keys(clean(values, rows)).length > 0
  const search = searchKey ? draft[searchKey] : undefined
  /** Phones: search applies on its own, on top of the applied filters. */
  const applySearch = (value: unknown) =>
    onApply(clean({ ...values, [searchKey!]: value }, rows))
  const onDrawerOpenChange = (open: boolean) => {
    // Every visit starts from the applied filters; text typed in the search field stays.
    if (open) setDraft(searchKey ? { ...values, [searchKey]: search } : values)
    setDrawerOpen(open)
  }
  const filterButton =
    rows.length > 0 ? (
      <Drawer open={drawerOpen && isMobile} onOpenChange={onDrawerOpenChange}>
        <DrawerTrigger
          render={
            <Button
              type="button"
              variant="secondary"
              // Icon only beside the search field, which needs the width
              size={searchKey ? "icon" : "default"}
              aria-label={
                appliedCount
                  ? `${text.filter}, ${text.active(appliedCount)}`
                  : text.filter
              }
              className={cn(
                "overflow-visible text-foreground md:hidden",
                !searchKey && "col-span-full"
              )}
            />
          }
        >
          <ListFilterIcon />
          {searchKey ? null : text.filter}
          {appliedCount > 0 ? (
            <span
              aria-hidden
              className="absolute -end-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-(--liquid-red) px-1 text-[11px] leading-none font-semibold text-white tabular-nums"
            >
              {appliedCount}
            </span>
          ) : null}
        </DrawerTrigger>
        <DrawerContent>
          <FilterDrawerBody
            idPrefix={id}
            rows={rows}
            draft={draft}
            text={text}
            onChange={set}
            onReset={() => setDraft(searchKey ? { [searchKey]: search } : {})}
            onConfirm={() => {
              apply()
              setDrawerOpen(false)
            }}
          />
        </DrawerContent>
      </Drawer>
    ) : null

  return (
    <Card
      data-slot="filter-panel"
      glass={glass}
      className={cn("gap-0 py-0", className)}
    >
      {/* Rows are spaced with margins, not row-gap, so the collapsed (0-height) area adds no gap. */}
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2.5 p-3 md:grid-cols-[auto_minmax(0,1fr)] md:gap-x-4 md:px-5 md:pt-4 md:pb-3.5",
          "md:[&>*+*]:mt-3"
        )}
      >
        {searchKey ? (
          <div className={cn(ROW, "items-center")}>
            <label
              htmlFor={`${id}-search`}
              className={cn(LABEL, "max-md:sr-only")}
            >
              {text.search}
            </label>
            <InputGroup
              className={cn("md:max-w-xl", !filterButton && "max-md:col-span-full")}
            >
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                id={`${id}-search`}
                value={typeof search === "string" ? search : ""}
                placeholder={searchPlaceholder}
                autoComplete="off"
                enterKeyHint="search"
                onChange={(event) => set(searchKey, event.target.value)}
                onKeyDown={(event) => {
                  // Enter that confirms an IME candidate is not a submit.
                  if (event.key !== "Enter" || event.nativeEvent.isComposing)
                    return
                  if (!isMobile) return apply()
                  applySearch(search)
                  // Puts the on-screen keyboard away.
                  event.currentTarget.blur()
                }}
              />
              {search ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label={text.clearSearch}
                    onClick={() => {
                      set(searchKey, undefined)
                      if (isMobile) applySearch(undefined)
                    }}
                  >
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              ) : null}
            </InputGroup>
            {filterButton}
          </div>
        ) : (
          filterButton
        )}
        {alwaysRows.map((row, index) => (
          <FilterRow
            key={row.key}
            row={row}
            value={draft[row.key]}
            onChange={(value) => set(row.key, value)}
            text={text}
            labelId={`${id}-row-${index}`}
          />
        ))}
        {moreRows.length > 0 ? (
          <div
            id={`${id}-more`}
            className={cn(
              "col-span-full mt-0! grid grid-cols-subgrid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none max-md:hidden",
              reduceMotion && "transition-none",
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            )}
          >
            <div
              className="col-span-full grid min-h-0 grid-cols-subgrid overflow-hidden"
              inert={!expanded}
            >
              <div
                className={cn(
                  "col-span-full grid grid-cols-subgrid items-start pt-3",
                  "[&>*+*]:mt-3"
                )}
              >
                {moreRows.map((row, index) => (
                  <FilterRow
                    key={row.key}
                    row={row}
                    value={draft[row.key]}
                    onChange={(value) => set(row.key, value)}
                    text={text}
                    labelId={`${id}-row-${alwaysVisible + index}`}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-t border-black/[0.06] px-4 py-2 max-md:hidden dark:border-white/[0.08]">
        <div />
        {moreRows.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={expanded}
            aria-controls={`${id}-more`}
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? text.collapse : text.expand}
            {hiddenActive > 0 ? (
              <Badge
                glass={false}
                title={text.active(hiddenActive)}
                className="h-[18px] min-w-[18px] px-1.5 text-[11px]"
              >
                {hiddenActive}
              </Badge>
            ) : null}
            <ChevronDownIcon
              className={cn(
                "transition-transform duration-300 motion-reduce:transition-none",
                reduceMotion && "transition-none",
                expanded && "rotate-180"
              )}
            />
          </Button>
        ) : (
          <div />
        )}
        <div className="flex items-center gap-1.5 justify-self-end">
          {canReset ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-(--liquid-red)"
              onClick={reset}
            >
              {appliedCount ? text.resetCount(appliedCount) : text.reset}
            </Button>
          ) : null}
          <Button type="button" size="sm" onClick={apply}>
            <SearchIcon />
            {text.apply}
          </Button>
        </div>
      </div>
    </Card>
  )
}

interface FilterFieldProps {
  row: FilterPanelRow
  value: unknown
  onChange: (value: unknown) => void
  text: FilterPanelMessages
  /** Id of the row label, for `aria-labelledby`. */
  labelId: string
}

/** Single-line controls sit centred against the label; chips and custom rows may wrap, so they start at the top. */
const isSingleLine = (row: FilterPanelRow) =>
  row.type !== undefined && row.type !== "chips" && row.type !== "custom"

/** Desktop: label and control on one line of the panel's grid. */
function FilterRow(props: FilterFieldProps) {
  const singleLine = isSingleLine(props.row)
  return (
    <div className={cn(ROW, singleLine && "items-center", "max-md:hidden")}>
      <div id={props.labelId} className={cn(LABEL, !singleLine && "pt-1")}>
        {props.row.label}
      </div>
      <FilterControl {...props} isMobile={false} />
    </div>
  )
}

function FilterControl({
  isMobile,
  ...props
}: FilterFieldProps & { isMobile: boolean }) {
  const { row } = props
  switch (row.type) {
    case undefined:
    case "chips":
      return <ChipsControl {...props} row={row} />
    case "select":
      return <SelectControl {...props} row={row} />
    case "slider":
    case "sliderRange":
      return <SliderControl {...props} row={row} isMobile={isMobile} />
    case "numberRange":
      return <NumberRangeControl {...props} row={row} />
    case "switch":
      return <SwitchControl {...props} row={row} />
    case "custom":
      return (
        <div className="min-w-0">
          {row.render({
            value: props.value,
            onChange: props.onChange,
            isMobile,
            labelId: props.labelId,
          })}
        </div>
      )
  }
}

type ControlProps<TRow> = Omit<FilterFieldProps, "row"> & { row: TRow }

function ChipsControl({
  row,
  value,
  onChange,
  labelId,
}: ControlProps<FilterPanelChipsRow>) {
  const selected = isEmptyValue(value)
    ? []
    : Array.isArray(value)
      ? value.map(String)
      : [String(value)]
  if (row.loading)
    return (
      <div className="flex gap-2" aria-busy>
        {[16, 20, 14].map((width) => (
          <Skeleton
            key={width}
            className="h-[34px] rounded-full md:h-6"
            style={{ width: `${width * 4}px` }}
          />
        ))}
      </div>
    )
  if (!row.options.length)
    return (
      <p className="text-[14px] text-muted-foreground/70 md:pt-1 md:text-[13px]">
        {row.emptyText}
      </p>
    )
  return (
    // Apple 27 filter chips: Bordered capsules, the chosen ones in the solid accent fill
    <ToggleGroup
      multiple={row.multiple}
      spacing={2}
      value={selected}
      onValueChange={(next: string[]) =>
        onChange(row.multiple ? next : next[0])
      }
      aria-labelledby={labelId}
      className="min-w-0 flex-wrap"
    >
      {row.options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          variant="outline"
          size="sm"
          className="px-3.5 md:px-2.5"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function SelectControl({
  row,
  value,
  onChange,
  text,
  labelId,
}: ControlProps<FilterPanelSelectRow>) {
  const placeholder = row.placeholder ?? text.any
  // "" is the "Any" item: choosing it clears the row.
  const items = Object.fromEntries([
    ["", text.any],
    ...row.options.map((option) => [option.value, option.label]),
  ])
  return (
    <Select
      items={items}
      loading={row.loading}
      value={typeof value === "string" ? value : ""}
      onValueChange={(next) => onChange(next || undefined)}
    >
      <SelectTrigger
        size="sm"
        aria-labelledby={labelId}
        className="w-full md:w-56"
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent title={row.label}>
        <SelectItem value="">{text.any}</SelectItem>
        {row.options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function SliderControl({
  row,
  value,
  onChange,
  text,
  labelId,
  isMobile,
}: ControlProps<FilterPanelSliderRow | FilterPanelSliderRangeRow> & {
  isMobile: boolean
}) {
  const range = row.type === "sliderRange"
  const format = (number: number) =>
    row.formatValue ? row.formatValue(number) : number
  const from = Array.isArray(value) ? toNumber(value[0]) : undefined
  const to = Array.isArray(value) ? toNumber(value[1]) : undefined
  const pair =
    from !== undefined && to !== undefined
      ? ([from, to] as [number, number])
      : undefined
  const single = toNumber(value)
  const set = range ? pair !== undefined : single !== undefined

  const slider = (
    <Slider
      aria-labelledby={labelId}
      className="min-w-0 flex-1"
      min={row.min}
      max={row.max}
      step={row.step ?? 1}
      // Not set: the thumbs rest at the ends.
      value={range ? (pair ?? [row.min, row.max]) : (single ?? row.min)}
      onValueChange={(next) => {
        if (range) {
          if (!Array.isArray(next) || next.length < 2) return
          const [from, to] = next as number[]
          // Back to the full range: no filter.
          onChange(from <= row.min && to >= row.max ? undefined : [from, to])
        } else {
          const number = Array.isArray(next) ? next[0] : next
          if (typeof number === "number") onChange(number)
        }
      }}
    />
  )
  const current = (
    <span
      dir={set ? "ltr" : undefined}
      className={cn(
        "shrink-0 text-[15px] tabular-nums md:min-w-[4.5em] md:text-end md:text-[13px]",
        set ? "font-medium text-(--liquid-blue)" : "text-muted-foreground"
      )}
    >
      {range && pair ? (
        <>
          {format(pair[0])} – {format(pair[1])}
        </>
      ) : single !== undefined ? (
        format(single)
      ) : (
        text.any
      )}
    </span>
  )
  const clear = (
    // Kept in place while hidden so nothing shifts when it appears.
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={text.clearValue}
      tabIndex={set ? undefined : -1}
      aria-hidden={set ? undefined : true}
      className={cn("text-muted-foreground md:-ms-1", !set && "invisible")}
      onClick={() => onChange(undefined)}
    >
      <XIcon />
    </Button>
  )

  // Phones: the slider takes the whole width, with the bounds and the value on a line above it.
  if (isMobile)
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span
            dir="ltr"
            className="me-auto text-[13px] text-muted-foreground tabular-nums"
          >
            {format(row.min)} – {format(row.max)}
          </span>
          {current}
          {clear}
        </div>
        {slider}
      </div>
    )
  return (
    <div className="flex min-w-0 max-w-md items-center gap-2.5">
      {slider}
      {current}
      {clear}
    </div>
  )
}

/** A finite number, also from a numeric string (values parsed from the URL). */
function toNumber(value: unknown): number | undefined {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN
  return Number.isFinite(number) ? number : undefined
}
function toNumberRange(value: unknown): FilterPanelNumberRange {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  const { min, max } = value as Record<string, unknown>
  return { min: toNumber(min), max: toNumber(max) }
}
const numberText = (number: number | undefined) =>
  number === undefined ? "" : String(number)

function NumberRangeControl({
  row,
  value,
  onChange,
  text,
  labelId,
}: ControlProps<FilterPanelNumberRangeRow>) {
  const range = toNumberRange(value)
  // The fields keep what was typed ("-", "1."), which is not a number yet.
  const [raw, setRaw] = React.useState(() => ({
    min: numberText(range.min),
    max: numberText(range.max),
  }))
  // Changed elsewhere (Reset, back / forward): show the new value.
  if (toNumber(raw.min) !== range.min || toNumber(raw.max) !== range.max) {
    setRaw({ min: numberText(range.min), max: numberText(range.max) })
  }
  const update = (end: "min" | "max", next: string) => {
    const nextRaw = { ...raw, [end]: next }
    setRaw(nextRaw)
    const min = toNumber(nextRaw.min)
    const max = toNumber(nextRaw.max)
    onChange(min === undefined && max === undefined ? undefined : { min, max })
  }
  const field = (end: "min" | "max") => {
    const placeholder =
      end === "min"
        ? (row.minPlaceholder ?? text.min)
        : (row.maxPlaceholder ?? text.max)
    const input = {
      type: "number",
      inputMode: "decimal",
      dir: "ltr",
      min: row.min,
      max: row.max,
      step: row.step,
      value: raw[end],
      placeholder,
      "aria-label": placeholder,
      "aria-describedby": labelId,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
        update(end, event.target.value),
    } as const
    if (!row.prefix && !row.suffix)
      return <Input {...input} className="min-w-0 tabular-nums" />
    return (
      <InputGroup className="min-w-0">
        {row.prefix ? (
          <InputGroupAddon className="text-muted-foreground">
            {row.prefix}
          </InputGroupAddon>
        ) : null}
        <InputGroupInput {...input} className="min-w-0 tabular-nums" />
        {row.suffix ? (
          <InputGroupAddon
            align="inline-end"
            className="text-muted-foreground"
          >
            {row.suffix}
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    )
  }
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 md:max-w-xs">
      {field("min")}
      <span aria-hidden className="text-muted-foreground">
        –
      </span>
      {field("max")}
    </div>
  )
}

function SwitchControl({
  row,
  value,
  onChange,
  labelId,
}: ControlProps<FilterPanelSwitchRow>) {
  const textId = React.useId()
  return (
    <label className="flex w-fit cursor-pointer items-center gap-3 text-[15px] md:gap-2.5 md:text-[13px]">
      <Switch
        size="sm"
        checked={value === true}
        // Off is "no filter", not `false`.
        onCheckedChange={(checked) => onChange(checked ? true : undefined)}
        aria-labelledby={row.text ? `${labelId} ${textId}` : labelId}
      />
      {row.text ? <span id={textId}>{row.text}</span> : null}
    </label>
  )
}

/**
 * Phones: a group index on the leading side jumps to its section and follows
 * the scroll position; the sections list the chips. Reset only clears the
 * draft, Confirm applies it. Mounted anew on every visit.
 */
function FilterDrawerBody({
  idPrefix,
  rows,
  draft,
  text,
  onChange,
  onReset,
  onConfirm,
}: {
  idPrefix: string
  rows: readonly FilterPanelRow[]
  draft: FilterPanelValues
  text: FilterPanelMessages
  onChange: (key: string, value: unknown) => void
  onReset: () => void
  onConfirm: () => void
}) {
  const reduceMotion = useLiquidReducedMotion()
  const [current, setCurrent] = React.useState<string | undefined>(
    rows[0]?.key
  )
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const sections = React.useRef(new Map<string, HTMLElement>())
  // After a jump the tapped group stays current, even if it is too close to the end to reach the top.
  const jumped = React.useRef(false)
  const releaseJump = () => {
    jumped.current = false
  }
  const count = rows.filter((row) => !isRowEmpty(row, draft[row.key])).length

  const jump = (key: string) => {
    jumped.current = true
    setCurrent(key)
    bodyRef.current?.scrollTo({
      top: sections.current.get(key)?.offsetTop ?? 0,
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (jumped.current) return
    const body = event.currentTarget
    const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 1
    const passed = rows.filter(
      (row) =>
        (sections.current.get(row.key)?.offsetTop ?? 0) <= body.scrollTop + 64
    )
    setCurrent((atEnd ? rows : passed).at(-1)?.key)
  }

  return (
    <>
      <DrawerHeader className="border-b border-black/[0.06] pt-3 pb-3 dark:border-white/[0.08]">
        <DrawerTitle>
          {text.filter}
          {count > 0 ? ` · ${count}` : null}
        </DrawerTitle>
      </DrawerHeader>
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label={text.filter}
          className="w-[104px] shrink-0 overflow-y-auto overscroll-contain border-e border-black/[0.06] bg-black/[0.03] [scrollbar-width:none] dark:border-white/[0.08] dark:bg-white/[0.03]"
        >
          {rows.map((row) => (
            <button
              key={row.key}
              type="button"
              aria-current={current === row.key || undefined}
              onClick={() => jump(row.key)}
              className={cn(
                "relative flex min-h-[52px] w-full cursor-pointer items-center gap-1.5 px-3.5 py-2.5 text-start text-[15px] leading-tight font-medium text-muted-foreground outline-none select-none",
                "transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-(--liquid-blue)/45 focus-visible:ring-inset",
                "before:absolute before:inset-y-3 before:start-0 before:w-[3px] before:rounded-e-full before:bg-(--liquid-blue) before:opacity-0 before:transition-opacity before:duration-200",
                "aria-[current]:bg-white/60 aria-[current]:font-semibold aria-[current]:text-(--liquid-blue) aria-[current]:before:opacity-100 dark:aria-[current]:bg-white/[0.08]"
              )}
            >
              <span className="min-w-0 break-words">{row.label}</span>
              {!isRowEmpty(row, draft[row.key]) ? (
                <span
                  aria-hidden
                  className="size-1.5 shrink-0 rounded-full bg-(--liquid-red)"
                />
              ) : null}
            </button>
          ))}
        </nav>
        <div
          ref={bodyRef}
          onScroll={onScroll}
          onPointerDown={releaseJump}
          onWheel={releaseJump}
          onKeyDown={releaseJump}
          className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6"
        >
          {rows.map((row, index) => (
            <section
              key={row.key}
              ref={(element) => {
                if (element) sections.current.set(row.key, element)
                else sections.current.delete(row.key)
              }}
              className="pt-5"
            >
              <h3
                id={`${idPrefix}-drawer-row-${index}`}
                className="mb-3 text-[15px] leading-tight font-semibold"
              >
                {row.label}
              </h3>
              <FilterControl
                row={row}
                value={draft[row.key]}
                onChange={(value) => onChange(row.key, value)}
                text={text}
                labelId={`${idPrefix}-drawer-row-${index}`}
                isMobile
              />
            </section>
          ))}
        </div>
      </div>
      <DrawerFooter className="flex-row gap-3 border-t border-black/[0.06] px-4 pt-3 dark:border-white/[0.08]">
        <Button
          type="button"
          size="lg"
          variant="secondary"
          className="min-w-28 text-(--liquid-red)"
          disabled={count === 0}
          onClick={onReset}
        >
          {text.reset}
        </Button>
        <Button type="button" size="lg" className="flex-1" onClick={onConfirm}>
          {text.confirm}
        </Button>
      </DrawerFooter>
    </>
  )
}
