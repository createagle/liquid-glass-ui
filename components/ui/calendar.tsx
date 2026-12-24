"use client"

import * as React from "react"
import { cn } from "cn"
import {
  DayPicker,
  getDefaultClassNames,
  type DateRange,
  type DayButton,
  type DropdownProps,
  type Locale,
  type Modifiers,
} from "react-day-picker"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  LiquidGlassComponentConfig,
  resolveLiquidGlassLocale,
  useLiquidGlassLocaleTag,
  useLiquidGlassTranslation,
  type LiquidGlassLocale,
  type LiquidGlassLocaleInput,
  type LiquidGlassTextProps,
} from "@/components/ui/liquid-glass-provider"
import {
  LiquidOpaqueSurface,
  liquidOpaqueSurfaceProps,
  LiquidSurfaceBackdrop,
  OverGlass,
  useInheritedGlass,
  useOverGlass,
} from "@/components/ui/liquid-surface"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface CalendarMessages {
  /** Month dropdown, and the title of its list on phones. */
  month: string
  /** Year dropdown, and the title of its list on phones. */
  year: string
  previousMonth: string
  nextMonth: string
  /** Read out before today's date. */
  today: string
  /** Read out after a selected date. */
  selected: string
}

const CALENDAR_MESSAGES: Record<LiquidGlassLocale, CalendarMessages> = {
  en: {
    month: "Month",
    year: "Year",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    today: "Today",
    selected: "Selected",
  },
  "zh-CN": {
    month: "月份",
    year: "年份",
    previousMonth: "上个月",
    nextMonth: "下个月",
    today: "今天",
    selected: "已选择",
  },
  "zh-TW": {
    month: "月份",
    year: "年份",
    previousMonth: "上個月",
    nextMonth: "下個月",
    today: "今天",
    selected: "已選取",
  },
  ja: {
    month: "月",
    year: "年",
    previousMonth: "前の月",
    nextMonth: "次の月",
    today: "今日",
    selected: "選択中",
  },
  ko: {
    month: "월",
    year: "연도",
    previousMonth: "이전 달",
    nextMonth: "다음 달",
    today: "오늘",
    selected: "선택됨",
  },
  es: {
    month: "Mes",
    year: "Año",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    today: "Hoy",
    selected: "Seleccionado",
  },
  fr: {
    month: "Mois",
    year: "Année",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    today: "Aujourd’hui",
    selected: "Sélectionné",
  },
  de: {
    month: "Monat",
    year: "Jahr",
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    today: "Heute",
    selected: "Ausgewählt",
  },
  pt: {
    month: "Mês",
    year: "Ano",
    previousMonth: "Mês anterior",
    nextMonth: "Próximo mês",
    today: "Hoje",
    selected: "Selecionado",
  },
  ru: {
    month: "Месяц",
    year: "Год",
    previousMonth: "Предыдущий месяц",
    nextMonth: "Следующий месяц",
    today: "Сегодня",
    selected: "Выбрано",
  },
  it: {
    month: "Mese",
    year: "Anno",
    previousMonth: "Mese precedente",
    nextMonth: "Mese successivo",
    today: "Oggi",
    selected: "Selezionato",
  },
  ar: {
    month: "الشهر",
    year: "السنة",
    previousMonth: "الشهر السابق",
    nextMonth: "الشهر التالي",
    today: "اليوم",
    selected: "محدد",
  },
}

/** `mode="range"`: the end of the range the next click sets. */
export type CalendarRangeEdge = "start" | "end"

/**
 * The range after clicking `date` while editing `edge`. Clicks alternate start → end:
 * the start keeps the end unless it moves past it, the end restarts the range when it
 * falls before the start. Unlike react-day-picker's default, where a click is applied
 * to the end whenever it lands after the start, the result never depends on where the
 * click lands relative to the current range.
 */
export function pickRangeEdge(
  range: DateRange | undefined,
  date: Date,
  edge: CalendarRangeEdge
): { range: DateRange; edge: CalendarRangeEdge } {
  const from = range?.from
  const to = range?.to
  const day = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  if (!from || edge === "start") {
    return {
      range: { from: date, to: to && day(date) <= day(to) ? to : undefined },
      edge: "end",
    }
  }
  if (day(date) < day(from)) {
    return { range: { from: date, to: undefined }, edge: "end" }
  }
  return { range: { from, to: date }, edge: "start" }
}

// Keeps DayPicker's `mode` union intact (a plain `Omit` would collapse it).
type DayPickerPropsWithoutLocale<T = React.ComponentProps<typeof DayPicker>> =
  T extends unknown ? Omit<T, "locale"> : never

type CalendarImplProps = DayPickerPropsWithoutLocale & {
  /**
   * Calendar language. A language tag (`"ja"`, `"zh-CN"`, `"vi"`, ...) formats
   * month and weekday names with `Intl`; a date-fns / react-day-picker `Locale`
   * object is used as is. Defaults to the global `<LiquidGlassProvider locale>`.
   */
  locale?: Partial<Locale> | LiquidGlassLocaleInput
  /**
   * Button variant used for previous/next month navigation controls.
   * @default "ghost"
   */
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
  /**
   * `mode="range"`: the end the next click sets. Clicks alternate start → end and
   * days preview the resulting range on hover. Pass it with `onRangeEdgeChange` to
   * let the user pick the end to edit (e.g. "Start" / "End" fields). Ignored when
   * `min`, `max` or `excludeDisabled` is set (react-day-picker's own rules apply).
   */
  rangeEdge?: CalendarRangeEdge
  onRangeEdgeChange?: (edge: CalendarRangeEdge) => void
  /**
   * Renders the Apple 27 Liquid Glass container surface when standalone.
   * Inside a Liquid Glass surface (Popover, Drawer, glass Card, ...) it yields
   * automatically: Apple never stacks glass on glass.
   * @default true
   */
  glass?: boolean
}

export type CalendarProps = CalendarImplProps &
  Pick<LiquidGlassTextProps<CalendarMessages>, "messages">

/**
 * `Intl`-based captions and weekday names for a language tag, so the calendar
 * follows the global language without bundling date-fns locales. English
 * keeps react-day-picker's own formatting.
 */
function getCalendarIntl(tag: string) {
  const locale = resolveLiquidGlassLocale(tag)
  let lang = tag
  try {
    lang = Intl.getCanonicalLocales(tag)[0] ?? tag
  } catch {
    lang = locale
  }
  const dir: "rtl" | undefined = locale === "ar" ? "rtl" : undefined
  let weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined
  try {
    const info = new Intl.Locale(lang) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number }
      weekInfo?: { firstDay: number }
    }
    const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay
    if (firstDay) weekStartsOn = (firstDay % 7) as typeof weekStartsOn
  } catch {
    // Older engines: keep react-day-picker's default (Sunday)
  }
  if (lang.toLowerCase().startsWith("en")) {
    return {
      lang,
      dir,
      weekStartsOn,
      fullDate: undefined,
      labels: undefined,
      formatters: undefined,
    }
  }
  const caption = new Intl.DateTimeFormat(lang, {
    year: "numeric",
    month: "long",
  })
  const weekdayShort = new Intl.DateTimeFormat(lang, { weekday: "short" })
  const weekdayNarrow = new Intl.DateTimeFormat(lang, { weekday: "narrow" })
  const weekdayLong = new Intl.DateTimeFormat(lang, { weekday: "long" })
  const fullDate = new Intl.DateTimeFormat(lang, { dateStyle: "full" })
  return {
    lang,
    dir,
    weekStartsOn,
    fullDate,
    labels: {
      labelGrid: (month: Date) => caption.format(month),
      labelWeekday: (weekday: Date) => weekdayLong.format(weekday),
    },
    formatters: {
      formatCaption: (month: Date) => caption.format(month),
      // Short names where they fit a day cell ("周一", "Mo."), else narrow ("L")
      formatWeekdayName: (weekday: Date) => {
        const short = weekdayShort.format(weekday)
        return short.length <= 3 ? short : weekdayNarrow.format(weekday)
      },
    },
  }
}

function Calendar({ messages, ...props }: CalendarProps) {
  // The component's own settings reach everything it renders (parts, children, overlays)
  return (
    <LiquidGlassComponentConfig
      component="calendar"
      glass={props.glass}
      locale={
        typeof props.locale === "object" ? props.locale.code : props.locale
      }
      messages={messages}
    >
      <CalendarImpl {...props} />
    </LiquidGlassComponentConfig>
  )
}

function CalendarImpl({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  glass: glassProp,
  locale: localeProp,
  formatters,
  labels,
  components,
  rangeEdge: rangeEdgeProp,
  onRangeEdgeChange,
  ...props
}: CalendarImplProps) {
  const defaultClassNames = getDefaultClassNames()
  const range = useRangeEdges(props, rangeEdgeProp, onRangeEdgeChange)
  const t = useLiquidGlassTranslation("calendar", CALENDAR_MESSAGES)
  const globalTag = useLiquidGlassLocaleTag()
  // A date-fns locale object wins; otherwise format with Intl in the given
  // (or global) language.
  const locale = typeof localeProp === "object" ? localeProp : undefined
  const tag = typeof localeProp === "string" ? localeProp : globalTag
  const intl = React.useMemo(
    () => (locale ? null : getCalendarIntl(tag)),
    [locale, tag]
  )
  const onGlass = useOverGlass()
  const resolvedGlass = useInheritedGlass(glassProp)
  // A surface unless it sits on glass; `glass={false}` renders it opaque
  const glass = !onGlass
  const opaque = glass && !resolvedGlass

  // Stable across renders: new component types would remount every day button (and
  // the glass backdrop) on each render, e.g. while hovering previews a range.
  const localeCode = locale?.code ?? intl?.lang
  const dayPickerComponents = React.useMemo<
    React.ComponentProps<typeof DayPicker>["components"]
  >(
    () => ({
      Root: ({
        className: rootClassName,
        rootRef,
        children: rootChildren,
        ...rootProps
      }) => {
        return (
          <div
            data-slot="calendar"
            data-glass={glass ? "true" : "false"}
            ref={rootRef}
            className={cn(
              "relative isolate min-h-0 min-w-0 overflow-clip rounded-[24px]",
              glass
                ? [
                    "bg-transparent text-neutral-900 dark:text-white",
                    "shadow-[0_18px_46px_-10px_var(--liquid-panel-shadow),0_4px_14px_-2px_var(--liquid-panel-shadow-contact),0_0_0_0.5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]",
                    "dark:shadow-[0_22px_54px_-10px_rgba(0,0,0,0.62),0_0_0_0.5px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.22)]",
                  ]
                : "bg-transparent text-foreground",
              "in-data-[slot=popover-content]:rounded-none! in-data-[slot=popover-content]:border-0! in-data-[slot=popover-content]:bg-transparent! in-data-[slot=popover-content]:shadow-none!",
              "in-data-[slot=drawer-content]:rounded-none! in-data-[slot=drawer-content]:border-0! in-data-[slot=drawer-content]:bg-transparent! in-data-[slot=drawer-content]:shadow-none!",
              "in-data-[slot=card-content]:rounded-none! in-data-[slot=card-content]:border-0! in-data-[slot=card-content]:bg-transparent! in-data-[slot=card-content]:shadow-none!",
              rootClassName
            )}
            {...liquidOpaqueSurfaceProps(opaque)}
            {...rootProps}
          >
            <LiquidOpaqueSurface enabled={opaque}>
              {glass ? (
                <LiquidSurfaceBackdrop
                  radius={24}
                  bezel={20}
                  size="medium"
                />
              ) : null}
            </LiquidOpaqueSurface>
            <OverGlass enabled={glass} opaque={opaque}>
              {rootChildren}
            </OverGlass>
          </div>
        )
      },
      Chevron: ({ className: chevronClassName, orientation, ...chevronProps }) => {
        if (orientation === "left") {
          return (
            <ChevronLeftIcon
              className={cn("size-4.5 md:size-4", chevronClassName)}
              {...chevronProps}
            />
          )
        }

        if (orientation === "right") {
          return (
            <ChevronRightIcon
              className={cn("size-4.5 md:size-4", chevronClassName)}
              {...chevronProps}
            />
          )
        }

        return (
          <ChevronDownIcon
            className={cn("size-3.5", chevronClassName)}
            {...chevronProps}
          />
        )
      },
      DayButton: ({ ...dayProps }) => (
        <CalendarDayButton
          localeCode={locale?.code ?? intl?.lang}
          {...dayProps}
        />
      ),
      Dropdown: CalendarDropdown,
      WeekNumber: ({ children: weekChildren, ...weekProps }) => {
        return (
          <td {...weekProps}>
            <div className="flex size-(--cell-size) items-center justify-center text-center text-[11px] text-foreground/45 tabular-nums">
              {weekChildren}
            </div>
          </td>
        )
      },
      ...components,
    }),
    [glass, opaque, localeCode, components]
  )

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar p-3.5 [--cell-radius:9999px] [--cell-size:2.5rem] md:p-3 md:[--cell-size:2rem]",
        // Centered in the full width of a bottom drawer
        "in-data-[slot=drawer-content]:mx-auto",
        "in-data-[slot=popover-content]:p-0 in-data-[slot=drawer-content]:p-0 in-data-[slot=card-content]:p-0",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      lang={intl?.lang}
      dir={intl?.dir}
      weekStartsOn={intl?.weekStartsOn}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code ?? intl?.lang, { month: "short" }),
        ...intl?.formatters,
        ...formatters,
      }}
      labels={{
        ...intl?.labels,
        labelNav: () => t.month,
        labelMonthDropdown: () => t.month,
        labelYearDropdown: () => t.year,
        labelPrevious: () => t.previousMonth,
        labelNext: () => t.nextMonth,
        labelDayButton: (date, modifiers, _options, dateLib) =>
          [
            modifiers.today && t.today,
            intl?.fullDate?.format(date) ??
              dateLib?.format(date, "PPPP") ??
              date.toDateString(),
            modifiers.selected && t.selected,
          ]
            .filter(Boolean)
            .join(", "),
        ...labels,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-3", defaultClassNames.month),
        nav: cn(
          "pointer-events-none absolute inset-x-0 top-0 flex h-9 w-full items-center justify-between gap-1 md:h-7",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant, size: "icon" }),
          "pointer-events-auto size-9 rounded-full p-0 text-(--liquid-blue) select-none hover:bg-black/[0.06] aria-disabled:opacity-35 md:size-7 dark:hover:bg-white/[0.1]",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant, size: "icon" }),
          "pointer-events-auto size-9 rounded-full p-0 text-(--liquid-blue) select-none hover:bg-black/[0.06] aria-disabled:opacity-35 md:size-7 dark:hover:bg-white/[0.1]",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-9 w-full items-center justify-center px-10 md:h-7 md:px-8",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "relative z-10 flex h-9 w-full items-center justify-center gap-1.5 text-[15px] font-semibold tracking-[-0.01em] md:h-7 md:text-[13px]",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative inline-flex items-center rounded-full bg-black/[0.05] px-2.5 py-1 transition-colors hover:bg-black/[0.09] focus-within:ring-2 focus-within:ring-(--liquid-blue)/45 dark:bg-white/[0.09] dark:hover:bg-white/[0.14]",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 size-full cursor-pointer opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "font-semibold tracking-[-0.015em] text-foreground select-none",
          captionLayout === "label"
            ? "text-[16px] md:text-[14px]"
            : "pointer-events-none flex items-center gap-1 text-[14px] md:text-[13px] [&>svg]:size-3.5 [&>svg]:text-foreground/55",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 pb-1 text-center text-[12px] font-semibold text-foreground/45 select-none md:text-[11px]",
          defaultClassNames.weekday
        ),
        week: cn("mt-1 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[11px] text-foreground/45 tabular-nums select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full rounded-full p-0 text-center select-none",
          defaultClassNames.day
        ),
        range_start: cn(
          "relative isolate z-0 rounded-s-full before:pointer-events-none before:absolute before:inset-y-0 before:end-0 before:start-1/2 before:-z-10 before:bg-(--liquid-blue)/14 dark:before:bg-(--liquid-blue)/22 [&:has([data-range-end=true])]:before:hidden",
          defaultClassNames.range_start
        ),
        range_middle: cn(
          "relative isolate z-0 rounded-none bg-(--liquid-blue)/14 first:rounded-s-full last:rounded-e-full dark:bg-(--liquid-blue)/22",
          defaultClassNames.range_middle
        ),
        range_end: cn(
          "relative isolate z-0 rounded-e-full before:pointer-events-none before:absolute before:inset-y-0 before:end-1/2 before:start-0 before:-z-10 before:bg-(--liquid-blue)/14 dark:before:bg-(--liquid-blue)/22 [&:has([data-range-start=true])]:before:hidden",
          defaultClassNames.range_end
        ),
        today: cn("rounded-full", defaultClassNames.today),
        outside: cn(
          "text-foreground/30 aria-selected:text-foreground/45",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-foreground/30 opacity-45",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={dayPickerComponents}
      {...props}
      // Spread last: replaces the range click rules (an untyped object keeps `mode` intact)
      {...(range as object)}
    />
  )
}

/**
 * `mode="range"`: replaces react-day-picker's click rules with `pickRangeEdge` and
 * previews the range a click would produce. Returns DayPicker props to spread last.
 */
function useRangeEdges(
  props: DayPickerPropsWithoutLocale,
  edgeProp: CalendarRangeEdge | undefined,
  onEdgeChange: ((edge: CalendarRangeEdge) => void) | undefined
): Record<string, unknown> | null {
  const active =
    props.mode === "range" &&
    props.min === undefined &&
    props.max === undefined &&
    !props.excludeDisabled
  const controlled = active ? (props.selected as DateRange | undefined) : undefined
  // Uncontrolled like react-day-picker: `selected` left undefined keeps its own state
  const [own, setOwn] = React.useState<DateRange | undefined>(undefined)
  // Once the caller holds the value, a later `undefined` means cleared, not "use mine"
  if (controlled !== undefined && own !== undefined) setOwn(undefined)
  const current = controlled ?? own
  const [ownEdge, setOwnEdge] = React.useState<CalendarRangeEdge>(() =>
    current?.from && !current.to ? "end" : "start"
  )
  // Cleared from outside (a "Reset" button): start over
  if (!current?.from && edgeProp === undefined && ownEdge !== "start") {
    setOwnEdge("start")
  }
  const edge = edgeProp ?? ownEdge
  const [hovered, setHovered] = React.useState<Date | null>(null)

  if (!active || props.mode !== "range") return null

  const from = current?.from
  const to = current?.to
  // The range a click on the hovered day would produce, and the selected days it drops
  const shift = (date: Date, days: number) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
  let preview: DateRange | undefined
  let dropped: DateRange | undefined
  // Compared by calendar day: a date-time range ends at 23:59, not at midnight
  const day = (date: Date) => shift(date, 0).getTime()
  if (hovered && from && edge === "end" && day(hovered) > day(from)) {
    preview = { from, to: hovered }
    if (to && day(hovered) < day(to)) dropped = { from: shift(hovered, 1), to }
  } else if (hovered && to && edge === "start" && day(hovered) < day(to)) {
    preview = { from: hovered, to }
    if (from && day(hovered) > day(from)) dropped = { from, to: shift(hovered, -1) }
  }
  const { onSelect, onDayMouseEnter, onDayMouseLeave, modifiers, modifiersClassNames } =
    props

  return {
    selected: current,
    onSelect: (
      _next: DateRange | undefined,
      triggerDate: Date,
      dayModifiers: Modifiers,
      event: React.MouseEvent | React.KeyboardEvent
    ) => {
      const picked = pickRangeEdge(current, triggerDate, edge)
      setOwn(picked.range)
      setOwnEdge(picked.edge)
      onEdgeChange?.(picked.edge)
      onSelect?.(picked.range, triggerDate, dayModifiers, event)
    },
    onDayMouseEnter: (
      date: Date,
      dayModifiers: Modifiers,
      event: React.MouseEvent
    ) => {
      // Only a day that can preview something re-renders the calendar
      const previewable =
        !dayModifiers.disabled &&
        ((edge === "end" && !!from) || (edge === "start" && !!to))
      const next = previewable ? date : null
      if (next?.getTime() !== hovered?.getTime()) setHovered(next)
      onDayMouseEnter?.(date, dayModifiers, event)
    },
    onDayMouseLeave: (
      date: Date,
      dayModifiers: Modifiers,
      event: React.MouseEvent
    ) => {
      if (hovered) setHovered(null)
      onDayMouseLeave?.(date, dayModifiers, event)
    },
    modifiers: {
      ...modifiers,
      range_preview: preview ?? false,
      range_preview_edge: preview ? (hovered as Date) : false,
      range_preview_dropped: dropped ?? false,
    },
    modifiersClassNames: {
      ...modifiersClassNames,
      range_preview:
        "bg-(--liquid-blue)/[0.07] first:rounded-s-full last:rounded-e-full dark:bg-(--liquid-blue)/[0.12]",
      // Outlined: the day becomes the new start / end
      range_preview_edge: cn(
        edge === "end" ? "rounded-e-full" : "rounded-s-full",
        "[&>button]:shadow-[inset_0_0_0_1.5px_var(--liquid-blue)]"
      ),
      range_preview_dropped: "opacity-40",
    },
  }
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  localeCode,
  onAnimationStart: _onAnimationStart,
  onDrag: _onDrag,
  onDragStart: _onDragStart,
  onDragEnd: _onDragEnd,
  ...props
}: React.ComponentProps<typeof DayButton> & { localeCode?: string }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      // Day cells are part of the calendar surface, never their own glass
      glass={false}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString(localeCode)}
      // The solid selection wins over the tint of today's date
      data-today={
        (modifiers.today && (!modifiers.selected || modifiers.range_middle)) ||
        undefined
      }
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "relative isolate z-10 flex aspect-square size-(--cell-size) w-full min-w-(--cell-size) flex-col gap-0.5 rounded-full border-0 p-0 text-[15px] leading-none font-normal text-foreground tabular-nums md:text-[13px]",
        "hover:bg-black/[0.07] hover:text-foreground dark:hover:bg-white/[0.12]",
        "group-data-[outside=true]/day:text-foreground/30",
        "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-3 group-data-[focused=true]/day:ring-(--liquid-blue)/40",
        "data-[today=true]:bg-(--liquid-blue)/12! data-[today=true]:font-semibold data-[today=true]:text-(--liquid-blue)!",
        "data-[range-middle=true]:rounded-full data-[range-middle=true]:bg-transparent data-[range-middle=true]:font-medium data-[range-middle=true]:text-foreground data-[range-middle=true]:hover:bg-(--liquid-blue)/18!",
        "data-[selected-single=true]:bg-(--liquid-blue)! data-[selected-single=true]:font-semibold data-[selected-single=true]:text-white! data-[selected-single=true]:shadow-[0_4px_12px_-2px_color-mix(in_srgb,var(--liquid-blue)_52%,transparent),inset_0_1px_0_rgba(255,255,255,0.3)]",
        "data-[range-start=true]:bg-(--liquid-blue)! data-[range-start=true]:font-semibold data-[range-start=true]:text-white! data-[range-start=true]:shadow-[0_4px_12px_-2px_color-mix(in_srgb,var(--liquid-blue)_52%,transparent),inset_0_1px_0_rgba(255,255,255,0.3)]",
        "data-[range-end=true]:bg-(--liquid-blue)! data-[range-end=true]:font-semibold data-[range-end=true]:text-white! data-[range-end=true]:shadow-[0_4px_12px_-2px_color-mix(in_srgb,var(--liquid-blue)_52%,transparent),inset_0_1px_0_rgba(255,255,255,0.3)]",
        "[&>span]:text-[11px] [&>span]:opacity-75",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

function CalendarDropdown({
  options,
  value,
  onChange,
  disabled,
  "aria-label": ariaLabel,
  className,
}: DropdownProps) {
  const handleValueChange = React.useCallback(
    (next: string | null) => {
      if (next === null || !onChange) return
      onChange({
        target: { value: next },
      } as React.ChangeEvent<HTMLSelectElement>)
    },
    [onChange]
  )

  return (
    <Select
      value={value !== undefined ? String(value) : null}
      onValueChange={handleValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        glass={false}
        size="sm"
        aria-label={ariaLabel}
        className={cn(
          "h-8 gap-1 rounded-full bg-black/[0.05] px-2.5 text-[14px] font-semibold tracking-[-0.01em] text-foreground shadow-none hover:bg-black/[0.09] md:h-7 md:rounded-full md:px-2.5 md:text-[13px] dark:bg-white/[0.09] dark:hover:bg-white/[0.14]",
          className
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        align="center"
        title={ariaLabel}
        className="md:max-h-60 md:min-w-28"
      >
        <SelectGroup>
          {options?.map((option) => (
            <SelectItem
              key={option.value}
              value={String(option.value)}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export { Calendar, CalendarDayButton, CalendarDropdown }
