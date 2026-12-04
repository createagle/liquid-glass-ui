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
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useIsMobile } from "@/hooks/use-mobile"

export interface FilterPanelOption {
  value: string
  label: React.ReactNode
}

export interface FilterPanelRow {
  /** Key of this row in `values`. */
  key: string
  label: React.ReactNode
  options: readonly FilterPanelOption[]
  /** Values become arrays. Single choice by default; tapping the chosen option again clears it. */
  multiple?: boolean
  /** Shown when there are no options. */
  emptyText?: React.ReactNode
  /** Options are still loading: shows placeholder chips instead of `emptyText`. */
  loading?: boolean
}

/** Strings for single choice and search, arrays for multiple choice; empty means "no filter". */
export type FilterPanelValues = Record<string, string | string[] | undefined>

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
}

export const FILTER_PANEL_MESSAGES: Record<
  LiquidGlassLocale,
  FilterPanelMessages
> = {
  en: { search: "Search", clearSearch: "Clear search", expand: "More filters", collapse: "Fewer filters", reset: "Reset", resetCount: (count) => `Reset (${count})`, apply: "Search", active: (count) => `${count} filters on`, filter: "Filters", confirm: "Apply" },
  "zh-CN": { search: "搜索", clearSearch: "清空搜索", expand: "更多筛选", collapse: "收起筛选", reset: "重置", resetCount: (count) => `重置（${count}）`, apply: "查询", active: (count) => `已选 ${count} 项`, filter: "筛选", confirm: "确认" },
  "zh-TW": { search: "搜尋", clearSearch: "清除搜尋", expand: "更多篩選", collapse: "收合篩選", reset: "重設", resetCount: (count) => `重設（${count}）`, apply: "查詢", active: (count) => `已選 ${count} 項`, filter: "篩選", confirm: "確認" },
  ja: { search: "検索", clearSearch: "検索をクリア", expand: "その他のフィルタ", collapse: "フィルタを閉じる", reset: "リセット", resetCount: (count) => `リセット（${count}）`, apply: "検索", active: (count) => `${count} 件のフィルタ`, filter: "フィルタ", confirm: "適用" },
  ko: { search: "검색", clearSearch: "검색 지우기", expand: "필터 더 보기", collapse: "필터 접기", reset: "초기화", resetCount: (count) => `초기화(${count})`, apply: "검색", active: (count) => `필터 ${count}개 적용됨`, filter: "필터", confirm: "적용" },
  es: { search: "Buscar", clearSearch: "Borrar búsqueda", expand: "Más filtros", collapse: "Menos filtros", reset: "Restablecer", resetCount: (count) => `Restablecer (${count})`, apply: "Buscar", active: (count) => `${count} filtros activos`, filter: "Filtros", confirm: "Aplicar" },
  fr: { search: "Rechercher", clearSearch: "Effacer la recherche", expand: "Plus de filtres", collapse: "Moins de filtres", reset: "Réinitialiser", resetCount: (count) => `Réinitialiser (${count})`, apply: "Rechercher", active: (count) => `${count} filtres actifs`, filter: "Filtres", confirm: "Appliquer" },
  de: { search: "Suchen", clearSearch: "Suche löschen", expand: "Mehr Filter", collapse: "Weniger Filter", reset: "Zurücksetzen", resetCount: (count) => `Zurücksetzen (${count})`, apply: "Suchen", active: (count) => `${count} Filter aktiv`, filter: "Filter", confirm: "Anwenden" },
  pt: { search: "Pesquisar", clearSearch: "Limpar pesquisa", expand: "Mais filtros", collapse: "Menos filtros", reset: "Redefinir", resetCount: (count) => `Redefinir (${count})`, apply: "Pesquisar", active: (count) => `${count} filtros ativos`, filter: "Filtros", confirm: "Aplicar" },
  ru: { search: "Поиск", clearSearch: "Очистить поиск", expand: "Ещё фильтры", collapse: "Скрыть фильтры", reset: "Сбросить", resetCount: (count) => `Сбросить (${count})`, apply: "Найти", active: (count) => `Фильтров: ${count}`, filter: "Фильтры", confirm: "Применить" },
  it: { search: "Cerca", clearSearch: "Cancella ricerca", expand: "Più filtri", collapse: "Meno filtri", reset: "Ripristina", resetCount: (count) => `Ripristina (${count})`, apply: "Cerca", active: (count) => `${count} filtri attivi`, filter: "Filtri", confirm: "Applica" },
  ar: { search: "بحث", clearSearch: "مسح البحث", expand: "المزيد من الفلاتر", collapse: "إخفاء الفلاتر", reset: "إعادة ضبط", resetCount: (count) => `إعادة ضبط (${count})`, apply: "بحث", active: (count) => `${count} فلاتر نشطة`, filter: "الفلاتر", confirm: "تطبيق" },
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

const isEmpty = (value: FilterPanelValues[string]) =>
  value === undefined ||
  value === "" ||
  (Array.isArray(value) && value.length === 0)

/** Drops empty values, so two filter sets can be compared. */
function clean(values: FilterPanelValues) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => !isEmpty(value))
  ) as FilterPanelValues
}
const serialize = (values: FilterPanelValues) =>
  JSON.stringify(
    Object.entries(clean(values)).sort(([a], [b]) => a.localeCompare(b))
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
  const [synced, setSynced] = React.useState(() => serialize(values))
  if (synced !== serialize(values)) {
    setSynced(serialize(values))
    setDraft(values)
  }

  const set = (key: string, value: FilterPanelValues[string]) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const apply = () => onApply(clean(draft))
  const reset = () => {
    setDraft({})
    onApply({})
  }
  const count = (source: FilterPanelValues, list: readonly FilterPanelRow[]) =>
    list.filter((row) => !isEmpty(source[row.key])).length
  const alwaysRows = rows.slice(0, alwaysVisible)
  const moreRows = rows.slice(alwaysVisible)
  const hiddenActive = expanded ? 0 : count(values, moreRows)
  const appliedCount = count(values, rows)
  const canReset =
    Object.keys(clean(draft)).length > 0 ||
    Object.keys(clean(values)).length > 0
  const search = searchKey ? draft[searchKey] : undefined
  /** Phones: search applies on its own, on top of the applied filters. */
  const applySearch = (value: FilterPanelValues[string]) =>
    onApply(clean({ ...values, [searchKey!]: value }))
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
        {alwaysRows.map((row) => (
          <FilterRow
            key={row.key}
            row={row}
            value={draft[row.key]}
            onChange={(value) => set(row.key, value)}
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
                {moreRows.map((row) => (
                  <FilterRow
                    key={row.key}
                    row={row}
                    value={draft[row.key]}
                    onChange={(value) => set(row.key, value)}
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
  value: FilterPanelValues[string]
  onChange: (value: FilterPanelValues[string]) => void
}

/** Desktop: label and chips on one line of the panel's grid. */
function FilterRow(props: FilterFieldProps) {
  return (
    <div className={cn(ROW, "max-md:hidden")}>
      <div className={cn(LABEL, "pt-1")}>{props.row.label}</div>
      <FilterOptions {...props} />
    </div>
  )
}

function FilterOptions({ row, value, onChange }: FilterFieldProps) {
  const selected = isEmpty(value) ? [] : Array.isArray(value) ? value : [value!]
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
      aria-label={typeof row.label === "string" ? row.label : undefined}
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

/**
 * Phones: a group index on the leading side jumps to its section and follows
 * the scroll position; the sections list the chips. Reset only clears the
 * draft, Confirm applies it. Mounted anew on every visit.
 */
function FilterDrawerBody({
  rows,
  draft,
  text,
  onChange,
  onReset,
  onConfirm,
}: {
  rows: readonly FilterPanelRow[]
  draft: FilterPanelValues
  text: FilterPanelMessages
  onChange: (key: string, value: FilterPanelValues[string]) => void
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
  const count = rows.filter((row) => !isEmpty(draft[row.key])).length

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
              {!isEmpty(draft[row.key]) ? (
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
          {rows.map((row) => (
            <section
              key={row.key}
              ref={(element) => {
                if (element) sections.current.set(row.key, element)
                else sections.current.delete(row.key)
              }}
              className="pt-5"
            >
              <h3 className="mb-3 text-[15px] leading-tight font-semibold">
                {row.label}
              </h3>
              <FilterOptions
                row={row}
                value={draft[row.key]}
                onChange={(value) => onChange(row.key, value)}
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
